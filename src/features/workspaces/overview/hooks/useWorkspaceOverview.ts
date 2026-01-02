"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";

import type { Workspace } from "@/types/workspace";

import type { WorkspaceOverviewInbox } from "../types";
import { useWorkspaceInbox } from "./useWorkspaceInbox";

type UseWorkspaceOverviewParams = {
  workspace: Workspace;
  inbox?: WorkspaceOverviewInbox;
};

export function useWorkspaceOverview(params: UseWorkspaceOverviewParams) {
  const { workspace, inbox } = params;
  const router = useRouter();

  const inboxState = useWorkspaceInbox({ workspace, inbox });

  const statusLabel = useMemo(() => {
    switch (workspace.status) {
      case "active":
        return "Activo";
      case "paused":
        return "Pausado";
      case "archived":
        return "Archivado";
      default:
        return workspace.status;
    }
  }, [workspace.status]);

  const lastActivityLabel = useMemo(() => {
    if (!workspace.last_activity_at) return "Sin actividad";
    try {
      return new Date(workspace.last_activity_at).toLocaleString("es-AR");
    } catch {
      return "Sin actividad";
    }
  }, [workspace.last_activity_at]);

  const membersText = useMemo(() => {
    const summary = (workspace.summary as Record<string, unknown> | null | undefined) ?? {};
    const membersRaw = summary["membersLabel"];
    if (typeof membersRaw === "string" && membersRaw.trim().length > 0) {
      return membersRaw.trim();
    }
    return "Miembros: solo vos (por ahora)";
  }, [workspace.summary]);

  const openWorkspace = () => {
    router.push(`/dashboard/workspaces/${workspace.id}`);
  };

  return {
    statusLabel,
    lastActivityLabel,
    membersText,
    displayFontStyle: { fontFamily: "var(--font-display)" } as const,
    openWorkspace,
    inbox: inboxState,
  };
}
