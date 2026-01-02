"use client";

import { Button } from "@/components/ui/button";
import type { Workspace } from "@/types/workspace";
import { CalendarClock, ExternalLink, Sparkles, Users } from "lucide-react";

import { AssistantView } from "./components/AssistantView";
import { ExportShareView } from "./components/ExportShareView";
import { IdeasView } from "./components/IdeasView";
import { NotificationCenter } from "./components/NotificationCenter";
import { ProposalsView } from "./components/ProposalsView";
import { ShareAccessView } from "./components/ShareAccessView";
import { WorkspaceSummaryView } from "./components/WorkspaceSummaryView";
import { type WorkspaceOverviewInbox, type WorkspaceOverviewView } from "./types";
import { useWorkspaceOverview } from "./hooks/useWorkspaceOverview";

interface WorkspaceOverviewProps {
  workspace: Workspace;
  activeView?: WorkspaceOverviewView;
  inbox?: WorkspaceOverviewInbox;
  onOpenIdeas?: () => void;
  onOpenProposals?: () => void;
}

export default function WorkspaceOverview({
  workspace,
  activeView = "summary",
  inbox,
  onOpenIdeas,
  onOpenProposals,
}: WorkspaceOverviewProps) {
  const {
    statusLabel,
    lastActivityLabel,
    membersText,
    displayFontStyle,
    openWorkspace,
    inbox: {
      notes,
      uploads,
      loading: inboxLoading,
      error: inboxError,
      onResolveNote,
      onResolveUpload,
      onForwardUpload,
      hasCollab,
    },
  } = useWorkspaceOverview({ workspace, inbox });

  return (
    <section className="relative flex h-full w-full flex-1 flex-col overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950/90 p-8 text-white shadow-[0_45px_120px_rgba(15,23,42,0.65)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.22),transparent_55%),radial-gradient(circle_at_bottom_right,_rgba(99,102,241,0.18),transparent_55%)]" />
      <div className="pointer-events-none absolute -left-16 bottom-0 h-48 w-48 rounded-full bg-sky-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 top-10 h-40 w-40 rounded-full bg-indigo-500/20 blur-3xl" />

      <div className="relative flex h-full flex-col gap-8">
        <header className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-white/60">
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1">Workspace overview</span>
              <span className="rounded-full border border-emerald-300/40 bg-emerald-300/10 px-3 py-1 text-[11px] font-medium text-emerald-200">
                {statusLabel}
              </span>
            </div>
            <h2 className="text-3xl font-semibold leading-tight" style={displayFontStyle}>
              {workspace.title}
            </h2>
            <div className="flex flex-wrap items-center gap-4 text-sm text-white/70">
              <span className="inline-flex items-center gap-2">
                <CalendarClock className="h-4 w-4" /> {lastActivityLabel}
              </span>
              <span className="inline-flex items-center gap-2">
                <Users className="h-4 w-4" /> {membersText}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Button
              className="gap-2 rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 px-6 py-5 text-base font-semibold text-white shadow-[0_18px_40px_rgba(56,189,248,0.45)] transition hover:opacity-95"
              onClick={openWorkspace}
            >
              Abrir workspace <ExternalLink className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <div className="flex-1 min-h-0">
          {(() => {
            switch (activeView) {
              case "summary":
                return (
                  <WorkspaceSummaryView
                    workspace={workspace}
                    statusLabel={statusLabel}
                    lastActivity={lastActivityLabel}
                    membersText={membersText}
                    onOpenIdeas={onOpenIdeas}
                    onOpenProposals={onOpenProposals}
                  />
                );
              case "access":
                return <ShareAccessView workspace={workspace} />;
              case "ideas":
                return <IdeasView workspaceId={String(workspace.id)} />;
              case "proposals":
                return (
                  <ProposalsView
                    workspaceId={String(workspace.id)}
                    clientId={workspace.client_id != null ? String(workspace.client_id) : null}
                  />
                );
              case "assistant":
                return (
                  <AssistantView
                    workspaceId={String(workspace.id)}
                    clientId={workspace.client_id != null ? String(workspace.client_id) : null}
                  />
                );
              case "export":
                return (
                  <ExportShareView
                    workspaceId={workspace.id != null ? String(workspace.id) : undefined}
                    clientId={workspace.client_id != null ? String(workspace.client_id) : null}
                  />
                );
              case "notifications":
                return (
                  <NotificationCenter
                    notes={notes}
                    uploads={uploads}
                    loading={inboxLoading}
                    error={inboxError}
                    onResolveNote={onResolveNote}
                    onResolveUpload={onResolveUpload}
                    onForwardUpload={onForwardUpload}
                    hasCollab={hasCollab}
                  />
                );
              default:
                return <ComingSoonPanel view={activeView} />;
            }
          })()}
        </div>
      </div>
    </section>
  );
}

function ComingSoonPanel({ view }: { view: string }) {
  return (
    <div className="flex min-h-[18rem] items-center justify-center rounded-3xl border border-dashed border-white/15 bg-white/5 p-8 text-center text-white/70">
      <div className="space-y-3">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sky-400/15 text-sky-200">
          <Sparkles className="h-5 w-5" />
        </div>
        <p className="text-base font-semibold text-white">Proximamente en Unloopp</p>
        <p className="text-xs text-white/60">
          Estamos preparando la experiencia para <span className="font-semibold text-white/75">{view}</span>. Mientras tanto podes seguir trabajando con las otras herramientas del workspace.
        </p>
      </div>
    </div>
  );
}
