"use client";

import { useCallback, useMemo, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";
import { publishWorkspaceDocument } from "@/lib/services/workspaces";
import { useInlineToast } from "@/hooks/useInlineToast";
import type { WorkspaceAIDocument } from "@/types/ai";
import { WorkspaceAIHeader } from "./components/WorkspaceAIHeader";
import { WorkspaceAISections } from "./components/WorkspaceAISections";
import { PdfExportDialog } from "./components/PdfExportDialog";
import { useWorkspacePdfExport, buildSuggestedPdfName } from "./hooks/useWorkspacePdfExport";
import { coerceSections, mapSectionsByKey } from "./utils/sections";
import type { SectionsByKey } from "./utils/sections";
import type { AiSection } from "@/types/ai";

type WorkspaceAIDisplayProps = {
  doc: WorkspaceAIDocument;
  collabWorkspaceId?: string;
  allowPublish?: boolean;
  name?: string;
  showHeaderActions?: boolean;
};

type NormalizedContent =
  | { kind: "raw"; text: string }
  | { kind: "sections"; sections: AiSection[]; sectionsByKey: SectionsByKey };

export default function WorkspaceAIDisplay({
  doc,
  collabWorkspaceId,
  allowPublish = true,
  name,
  showHeaderActions = true,
}: WorkspaceAIDisplayProps) {
  const normalizedContent = useMemo<NormalizedContent>(() => {
    if (typeof doc.sections === "string") {
      const trimmed = doc.sections.trim();
      if (trimmed.length > 0) {
        return { kind: "raw", text: doc.sections };
      }
    }

    const structured = coerceSections(doc.sections);
    if (structured.length > 0) {
      return { kind: "sections", sections: structured, sectionsByKey: mapSectionsByKey(structured) };
    }

    if (typeof doc.sections === "string") {
      return { kind: "raw", text: doc.sections };
    }

    return { kind: "sections", sections: [], sectionsByKey: {} };
  }, [doc.sections]);

  const supabase = useClerkSupabaseClient();
  const { user } = useUser();
  const { toast, showError, showSuccess } = useInlineToast();

  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [pdfDialogOpen, setPdfDialogOpen] = useState(false);
  const [pdfExporting, setPdfExporting] = useState(false);

  const canPublish = allowPublish && Boolean(collabWorkspaceId);
  const isPublished = doc.status === "approved";

  const exportToPDF = useWorkspacePdfExport({
    doc,
    sections: normalizedContent.kind === "sections" ? normalizedContent.sectionsByKey : {},
    rawContent: normalizedContent.kind === "raw" ? normalizedContent.text : null,
    documentName: name,
    onSuccess: showSuccess,
    onError: showError,
  });
  const pdfSuggestedName = buildSuggestedPdfName(name);

  const handleExportPdf = useCallback(() => {
    setPdfDialogOpen(true);
  }, []);

  const handleConfirmPdf = useCallback(
    async (fileName: string) => {
      setPdfExporting(true);
      try {
        const success = await exportToPDF({ fileName });
        if (success) {
          setPdfDialogOpen(false);
        }
      } finally {
        setPdfExporting(false);
      }
    },
    [exportToPDF]
  );

  const publish = useCallback(async () => {
    if (!canPublish || !collabWorkspaceId) return;
    if (!user?.id) {
      setPublishError("Necesitas iniciar sesion para publicar.");
      return;
    }

    setPublishing(true);
    setPublishError(null);

    try {
      await publishWorkspaceDocument(supabase, {
        documentId: doc.id,
        privateWorkspaceId: doc.workspace_id,
        collabWorkspaceId,
        approvedBy: user.id,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo publicar la propuesta.";
      setPublishError(message);
    } finally {
      setPublishing(false);
    }
  }, [
    canPublish,
    collabWorkspaceId,
    doc.id,
    doc.workspace_id,
    supabase,
    user?.id,
  ]);

  return (
    <>
      <div className="space-y-6">
        <WorkspaceAIHeader
          name={name}
          createdAt={doc.created_at}
          canPublish={canPublish}
          isPublished={isPublished}
          publishing={publishing}
          allowPublish={allowPublish}
          collabWorkspaceId={collabWorkspaceId}
          onPublish={publish}
          onExportPdf={handleExportPdf}
          showActions={showHeaderActions}
        />

        {publishError && (
          <div className="rounded-xl border border-rose-400/40 bg-rose-400/10 px-4 py-3 text-xs text-rose-200">
            {publishError}
          </div>
        )}

        {normalizedContent.kind === "raw" ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-5 text-sm leading-7 text-white/90 whitespace-pre-wrap">
            {normalizedContent.text}
          </div>
        ) : (
          <WorkspaceAISections sections={normalizedContent.sectionsByKey} />
        )}
      </div>

      {toast ? (
        <div
          className={`fixed bottom-6 right-6 z-50 rounded-full px-4 py-2 text-sm font-medium shadow-lg transition ${
            toast.variant === "success"
              ? "bg-emerald-100 text-emerald-800"
              : "bg-rose-100 text-rose-700"
          }`}
        >
          {toast.text}
        </div>
      ) : null}

      <PdfExportDialog
        open={pdfDialogOpen}
        defaultName={pdfSuggestedName}
        busy={pdfExporting}
        onConfirm={handleConfirmPdf}
        onClose={() => setPdfDialogOpen(false)}
      />
    </>
  );
}
