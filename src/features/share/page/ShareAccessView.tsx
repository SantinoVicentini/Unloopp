"use client";

import { useCallback, useMemo, useState } from "react";
import { Download } from "lucide-react";

import { ClientCollaborationPanel } from "@/features/share/collaboration";
import {
  ShareDocumentPreview,
  ShareTipsPopup,
  ShareWorkspaceHeader,
} from "@/features/share/page/components";
import { PdfExportDialog } from "@/features/workspaces/ai/components/PdfExportDialog";
import { useWorkspacePdfExport, buildSuggestedPdfName } from "@/features/workspaces/ai/hooks/useWorkspacePdfExport";
import { coerceSections, mapSectionsByKey } from "@/features/workspaces/ai/utils/sections";
import type { SectionsByKey } from "@/features/workspaces/ai/utils/sections";
import { useInlineToast } from "@/hooks/useInlineToast";
import type { ShareContext } from "@/types/share";
import type { WorkspaceAIDocument } from "@/types/ai";

type ShareAccessViewProps = {
  token: string;
  workspace: NonNullable<ShareContext["workspace"]>;
  document: ShareContext["document"];
  workspaceTitle: string;
  clientName: string | null;
};

export function ShareAccessView({
  token,
  workspace,
  document,
  workspaceTitle,
  clientName,
}: ShareAccessViewProps) {
  return (
    <div className="relative min-h-screen bg-[#05070f] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.12),transparent_65%)]" />

      <div
        className="relative mx-auto w-full max-w-5xl px-6 py-12 md:px-10 transition-all duration-300"
        style={{ marginLeft: "var(--collab-panel-offset, 0px)" }}
      >
        <div className="space-y-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex-1">
              <ShareWorkspaceHeader title={workspaceTitle} />
            </div>
            {document ? (
              <SharePdfExportActions
                document={document}
                workspaceTitle={workspaceTitle}
              />
            ) : null}
          </div>

          <section className="w-full space-y-6">
            <ShareDocumentPreview workspace={workspace} document={document} />
          </section>
        </div>
      </div>

      <ClientCollaborationPanel token={token} clientName={clientName} />
      <ShareTipsPopup clientName={clientName} />
    </div>
  );
}

type ShareNormalizedContent =
  | { kind: "raw"; text: string }
  | { kind: "sections"; sectionsByKey: SectionsByKey };

function SharePdfExportActions({
  document,
  workspaceTitle,
}: {
  document: WorkspaceAIDocument;
  workspaceTitle: string;
}) {
  const normalizedContent = useMemo<ShareNormalizedContent>(() => {
    if (typeof document.sections === "string") {
      const trimmed = document.sections.trim();
      if (trimmed.length > 0) {
        return { kind: "raw", text: document.sections };
      }
    }

    const structured = coerceSections(document.sections);
    if (structured.length > 0) {
      return { kind: "sections", sectionsByKey: mapSectionsByKey(structured) };
    }

    if (typeof document.sections === "string") {
      return { kind: "raw", text: document.sections };
    }

    return { kind: "sections", sectionsByKey: {} };
  }, [document.sections]);

  const { toast, showError, showSuccess } = useInlineToast();
  const exportToPDF = useWorkspacePdfExport({
    doc: document,
    sections: normalizedContent.kind === "sections" ? normalizedContent.sectionsByKey : {},
    rawContent: normalizedContent.kind === "raw" ? normalizedContent.text : null,
    documentName: workspaceTitle,
    onSuccess: showSuccess,
    onError: showError,
  });

  const [open, setOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const suggestedName = buildSuggestedPdfName(workspaceTitle);

  const handleConfirm = useCallback(
    async (fileName: string) => {
      setExporting(true);
      try {
        const ok = await exportToPDF({ fileName });
        if (ok) {
          setOpen(false);
        }
      } finally {
        setExporting(false);
      }
    },
    [exportToPDF]
  );

  return (
    <>
      <div className="flex flex-col items-start gap-2 text-left md:items-end md:text-right">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2 text-sm font-semibold text-white/90 shadow-[0_18px_45px_rgba(5,8,15,0.35)] transition hover:border-white/40 hover:bg-white/10"
        >
          <Download className="h-4 w-4" />
          <span>Guardar como PDF</span>
        </button>
        <p className="text-xs text-white/60">Descarga una copia para compartirla donde quieras.</p>
      </div>

      <PdfExportDialog
        open={open}
        defaultName={suggestedName}
        busy={exporting}
        onConfirm={handleConfirm}
        onClose={() => setOpen(false)}
      />

      {toast ? (
        <div
          className={`fixed top-6 right-6 z-50 rounded-full px-4 py-2 text-xs font-medium shadow-lg transition ${
            toast.variant === "success"
              ? "bg-emerald-400/20 text-emerald-100"
              : "bg-rose-400/20 text-rose-100"
          }`}
        >
          {toast.text}
        </div>
      ) : null}
    </>
  );
}
