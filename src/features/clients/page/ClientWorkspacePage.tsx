"use client";

import { type CSSProperties } from "react";
import clsx from "clsx";

import ClientHeader from "@/components/clients/ClientPage/ClientHeader";
import LeftSidebar from "@/components/clients/ClientPage/LeftSidebar";
import WorkspaceEmptyState from "@/features/workspaces/shared/components/WorkspaceEmptyState";
import WorkspaceOverview from "@/features/workspaces/overview/WorkspaceOverview";

import { useClientWorkspacePage } from "./useClientWorkspacePage";

type Props = {
  clientId: string;
};

export function ClientWorkspacePage({ clientId }: Props) {
  const {
    workspace,
    collabWorkspaceId,
    loadingWorkspace,
    creatingWorkspace,
    selectedView,
    notificationsCount,
    setSelectedView,
    handleCreateWorkspace,
    inbox,
    handleForwardUpload,
  } = useClientWorkspacePage(clientId);

  const layoutVars = {
    "--app-header-h": "112px",
  } as CSSProperties;

  const contentAreaStyle = {
    height: "calc(100vh - var(--app-header-h, 112px))",
    minHeight: "calc(100vh - var(--app-header-h, 112px))",
  } as CSSProperties;

  const inboxProps = {
    notes: inbox.notes,
    uploads: inbox.uploads,
    loading: inbox.loading,
    error: inbox.error,
    onResolveNote: inbox.updateNote,
    onResolveUpload: inbox.updateUpload,
    onForwardUpload: handleForwardUpload,
    hasCollab: Boolean(collabWorkspaceId),
  };

  return (
    <div className="relative min-h-screen bg-slate-950 text-white" style={layoutVars}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.18),transparent_55%),_radial-gradient(circle_at_bottom_right,_rgba(99,102,241,0.16),transparent_55%)]" />

      <div className="relative flex min-h-screen flex-col">
        <ClientHeader clientId={clientId} sticky top={0} />

        <div className="flex-1 min-h-0 overflow-hidden px-6 pb-6 pt-6" style={contentAreaStyle}>
          <div
            className={clsx(
              "grid h-full min-h-0 w-full grid-cols-1 gap-6 items-stretch",
              "lg:grid-cols-[auto_minmax(0,1fr)]"
            )}
          >
            <LeftSidebar
              workspace={workspace ?? undefined}
              selectedView={selectedView}
              notificationsCount={notificationsCount}
              onSelectView={setSelectedView}
            />

            <main className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
              <div className="flex-1 min-h-0 overflow-y-auto pr-2">
                <div className="flex flex-col gap-6">
                  {!loadingWorkspace && !workspace ? (
                    <WorkspaceEmptyState
                      creating={creatingWorkspace}
                      onCreate={handleCreateWorkspace}
                    />
                  ) : null}

                  {!loadingWorkspace && workspace ? (
                    <WorkspaceOverview
                      workspace={workspace}
                      activeView={selectedView}
                      onOpenProposals={() => setSelectedView("proposals")}
                      onOpenIdeas={() => setSelectedView("ideas")}
                      inbox={inboxProps}
                    />
                  ) : null}
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
