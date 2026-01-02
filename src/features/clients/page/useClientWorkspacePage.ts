import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import type { WorkspaceCenterView } from "@/components/clients/ClientPage/LeftSidebar";
import type { Workspace } from "@/types/workspace";
import { useClientWorkspace } from "@/hooks/workspaces/useClientWorkspace";
import { useClientInbox } from "@/hooks/workspaces/useClientInbox";

type UseClientWorkspacePageResult = {
  workspace: Workspace | null;
  collabWorkspaceId?: string;
  loadingWorkspace: boolean;
  creatingWorkspace: boolean;
  selectedView: WorkspaceCenterView;
  notificationsCount: number;
  setSelectedView: (view: WorkspaceCenterView) => void;
  handleCreateWorkspace: () => Promise<void>;
  inbox: ReturnType<typeof useClientInbox>;
  handleForwardUpload: (uploadId: string) => Promise<void>;
};

export function useClientWorkspacePage(clientId: string): UseClientWorkspacePageResult {
  const clientIdNum = useMemo(() => Number(clientId), [clientId]);
  const router = useRouter();

  const { workspace, collabWorkspace, loading, createWorkspace } = useClientWorkspace(clientIdNum);
  const [creatingWorkspace, setCreatingWorkspace] = useState(false);
  const [selectedView, setSelectedView] = useState<WorkspaceCenterView>("summary");

  const collabWorkspaceId =
    workspace?.linked_workspace_id ?? collabWorkspace?.id ?? undefined;

  const inbox = useClientInbox(collabWorkspaceId);

  const notificationsCount = inbox.notes.length + inbox.uploads.length;

  const handleCreateWorkspace = useCallback(async () => {
    setCreatingWorkspace(true);
    try {
      const result = await createWorkspace();
      if (result?.id) {
        router.push(`/dashboard/workspaces/${result.id}`);
      }
    } finally {
      setCreatingWorkspace(false);
    }
  }, [createWorkspace, router]);

  const handleForwardUpload = useCallback(
    async (uploadId: string) => {
      if (!collabWorkspaceId) {
        throw new Error("No hay workspace colaborativo configurado.");
      }
      const response = await fetch(
        `/api/workspaces/${collabWorkspaceId}/client-uploads/${uploadId}/forward`,
        { method: "POST" }
      );
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data?.error ?? "No se pudo agregar el archivo al bucket.");
      }
      await inbox.refetch();
    },
    [collabWorkspaceId, inbox]
  );

  return {
    workspace: workspace ?? null,
    collabWorkspaceId,
    loadingWorkspace: loading,
    creatingWorkspace,
    selectedView,
    notificationsCount,
    setSelectedView,
    handleCreateWorkspace,
    inbox,
    handleForwardUpload,
  };
}
