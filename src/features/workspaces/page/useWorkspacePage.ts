import { useCallback, useEffect, useMemo, useState } from "react";

import { useWorkspaceById } from "@/hooks/workspaces/useWorkspaceById";
import { useWorkspaceAIDoc } from "@/hooks/workspaces/useWorkspaceAIDoc";
import type { WorkspaceAIDocument } from "@/types/ai";

type WorkspacePageState = {
  workspace: ReturnType<typeof useWorkspaceById>["workspace"];
  loading: boolean;
  error: ReturnType<typeof useWorkspaceById>["error"];
  hydrated: boolean;
  creatingNew: boolean;
  activeDoc: WorkspaceAIDocument | null;
  selectedDoc: WorkspaceAIDocument | null;
  selectedName: string | null;
  triggerGenerate: () => void;
};

export function useWorkspacePage(workspaceId: string): WorkspacePageState {
  const { workspace, loading, error } = useWorkspaceById(workspaceId);
  const [hydrated, setHydrated] = useState(false);

  const { doc: aiDoc, refetch: refetchAIDoc } = useWorkspaceAIDoc(workspaceId);
  const [creatingNew, setCreatingNew] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<WorkspaceAIDocument | null>(null);
  const [selectedName, setSelectedName] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && workspace) {
      setHydrated(true);
    }
  }, [loading, workspace]);

  useEffect(() => {
    const handleNewProposal = (event: Event) => {
      const detail = (event as CustomEvent<{ workspaceId?: string }>).detail;
      const wid = detail?.workspaceId;
      if (!wid || String(wid) === String(workspaceId)) {
        setSelectedDoc(null);
        setSelectedName(null);
        setCreatingNew(true);
      }
    };

    const handleGenerationDone = () => {
      setCreatingNew(false);
      try {
        refetchAIDoc();
      } catch {
        // noop
      }
    };

    const handleOpenProposal = (event: Event) => {
      const detail = (event as CustomEvent<{ workspaceId?: string; proposal?: any }>).detail;
      const wid = detail?.workspaceId;
      if (wid && String(wid) !== String(workspaceId)) return;

      const proposal = detail?.proposal;
      if (!proposal) return;

      const sections = proposal?.output?.sections ?? proposal?.output ?? [];
      const fromOutput =
        proposal?.output?.name ?? proposal?.output?.title ?? proposal?.output?.resumen ?? null;

      const proposalName =
        typeof fromOutput === "string" && fromOutput.trim().length > 0
          ? fromOutput.trim()
          : `Propuesta ${new Date(proposal.created_at).toLocaleDateString("es-AR")}`;

      const doc: WorkspaceAIDocument = {
        id: `proposal-${proposal.id}`,
        workspace_id: proposal.workspace_id ?? workspaceId,
        model: null,
        notes_text: null,
        sections,
        created_at: proposal.created_at,
        status: "draft",
        published_workspace_id: null,
        approved_by: null,
        approved_at: null,
        published_at: null,
      };

      setCreatingNew(false);
      setSelectedDoc(doc);
      setSelectedName(proposalName);
      try {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {
        // ignore
      }
    };

    window.addEventListener("workspace:new-proposal", handleNewProposal as EventListener);
    window.addEventListener("ai-generating-done", handleGenerationDone as EventListener);
    window.addEventListener("workspace:open-proposal", handleOpenProposal as EventListener);

    return () => {
      window.removeEventListener("workspace:new-proposal", handleNewProposal as EventListener);
      window.removeEventListener("ai-generating-done", handleGenerationDone as EventListener);
      window.removeEventListener("workspace:open-proposal", handleOpenProposal as EventListener);
    };
  }, [workspaceId, refetchAIDoc]);

  const activeDoc = useMemo<WorkspaceAIDocument | null>(() => {
    if (creatingNew) return null;
    if (selectedDoc) return selectedDoc;
    return aiDoc ?? null;
  }, [creatingNew, selectedDoc, aiDoc]);

  const triggerGenerate = useCallback(() => {
    if (typeof window === "undefined") return;
    window.dispatchEvent(new CustomEvent("generate-proposal"));
  }, []);

  return {
    workspace,
    loading,
    error,
    hydrated,
    creatingNew,
    activeDoc,
    selectedDoc,
    selectedName,
    triggerGenerate,
  };
}
