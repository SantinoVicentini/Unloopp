"use client";

import { useMemo } from "react";

import type { Workspace } from "@/types/workspace";

import type { WorkspaceOverviewInbox } from "../types";

export type UseWorkspaceInboxResult = WorkspaceOverviewInbox & {
  hasInbox: boolean;
};

type UseWorkspaceInboxParams = {
  workspace: Workspace;
  inbox?: WorkspaceOverviewInbox;
};

export function useWorkspaceInbox({
  workspace,
  inbox,
}: UseWorkspaceInboxParams): UseWorkspaceInboxResult {
  return useMemo(() => {
    const fallback: WorkspaceOverviewInbox = {
      notes: [],
      uploads: [],
      loading: false,
      error: null,
      onResolveNote: async () => undefined,
      onResolveUpload: async () => undefined,
      onForwardUpload: null,
      hasCollab: Boolean(workspace.linked_workspace_id),
    };

    if (!inbox) {
      return {
        ...fallback,
        hasInbox: false,
      };
    }

    return {
      ...fallback,
      ...inbox,
      onForwardUpload: inbox.onForwardUpload ?? fallback.onForwardUpload,
      hasInbox: true,
    };
  }, [inbox, workspace.linked_workspace_id]);
}
