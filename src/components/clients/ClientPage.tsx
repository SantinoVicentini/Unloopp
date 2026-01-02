"use client";

import React, { useMemo, useCallback, type CSSProperties } from "react";
import clsx from "clsx";
import { useRouter } from "next/navigation";
import LeftSidebar, { type WorkspaceCenterView } from "./ClientPage/LeftSidebar";
import ClientHeader from "./ClientHeader";
import { useClientWorkspace } from "@/hooks/workspaces/useClientWorkspace";
import WorkspaceEmptyState from "@/features/workspaces/shared/components/WorkspaceEmptyState";
import WorkspaceOverview from "@/features/workspaces/overview/WorkspaceOverview";
import { useClientInbox } from "@/hooks/workspaces/useClientInbox";

type Props = { clientId: string };

export default function ClientPage({ clientId }: Props) {
  const clientIdNum = useMemo(() => Number(clientId), [clientId]);
  const router = useRouter();
  const { workspace, collabWorkspace, loading, createWorkspace } =
    useClientWorkspace(clientIdNum);
  const [creating, setCreating] = React.useState(false);
  const [selectedView, setSelectedView] =
    React.useState<WorkspaceCenterView>("summary");

  const collabWorkspaceId =
    workspace?.linked_workspace_id ?? collabWorkspace?.id ?? undefined;

  const {
    notes,
    uploads,
    loading: inboxLoading,
    error: inboxError,
    refetch: refetchInbox,
    updateNote,
    updateUpload,
  } = useClientInbox(collabWorkspaceId);

  const notificationsCount = notes.length + uploads.length;

  const handleForwardUpload = useCallback(
    async (uploadId: string) => {
      if (!collabWorkspaceId) {
        throw new Error("No hay workspace colaborativo configurado.");
      }
      const res = await fetch(
        `/api/workspaces/${collabWorkspaceId}/client-uploads/${uploadId}/forward`,
        {
          method: "POST",
        }
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(
          data?.error ?? "No se pudo agregar el archivo al bucket."
        );
      }
      await refetchInbox();
    },
    [collabWorkspaceId, refetchInbox]
  );

  const gridCols = "lg:grid-cols-[auto_minmax(0,1fr)]";
  const headerHeight = 112;
  const layoutVars = {
    "--app-header-h": `${headerHeight}px`,
  } as CSSProperties;

  return (
    <div
      className="relative min-h-screen bg-slate-950 text-white"
      style={layoutVars}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.18),transparent_55%),_radial-gradient(circle_at_bottom_right,_rgba(99,102,241,0.16),transparent_55%)]" />

      <div className="relative flex min-h-screen flex-col">
        <ClientHeader clientId={clientId} sticky top={0} />

        <div className="flex-1 overflow-y-auto px-6 pb-6 pt-6">
          <div
            className={clsx(
              "grid min-h-0 w-full grid-cols-1 gap-6 items-start",
              gridCols
            )}
          >
            <LeftSidebar
              workspace={workspace}
              selectedView={selectedView}
              notificationsCount={notificationsCount}
              onSelectView={(view) => setSelectedView(view)}
            />

            <main className="flex min-h-0 flex-1 flex-col gap-6">
              {!loading && !workspace && (
                <WorkspaceEmptyState
                  creating={creating}
                  onCreate={async () => {
                    try {
                      setCreating(true);
                      const ws = await createWorkspace();
                      if (ws?.id) router.push(`/dashboard/workspaces/${ws.id}`);
                    } finally {
                      setCreating(false);
                    }
                  }}
                />
              )}

              {!loading && workspace && (
                <WorkspaceOverview
                  workspace={workspace}
                  activeView={selectedView}
                  inbox={{
                    notes,
                    uploads,
                    loading: inboxLoading,
                    error: inboxError,
                    onResolveNote: updateNote,
                    onResolveUpload: updateUpload,
                    onForwardUpload: handleForwardUpload,
                    hasCollab: Boolean(collabWorkspaceId),
                  }}
                />
              )}
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
