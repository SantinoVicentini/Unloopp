"use client";

import InviteClientToWorkspace from "@/features/workspaces/access/InviteClientToWorkspace";
import type { Workspace } from "@/types/workspace";

type Props = {
  workspace: Workspace;
};

export function ShareAccessView({ workspace }: Props) {
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex h-full flex-col gap-5 rounded-3xl border border-white/10 bg-white/5 p-6 text-white shadow-[0_24px_60px_rgba(15,23,42,0.55)] backdrop-blur">
        <header className="space-y-2">
          <p className="text-[11px] uppercase tracking-[0.24em] text-white/50">Acceso cliente</p>
          <h2 className="text-xl font-semibold text-white">Comparte el workspace con tu cliente</h2>
          <p className="text-sm text-white/65">
            Genera, revoca o reactiva el enlace seguro para que el cliente vea el espacio
            colaborativo y deje comentarios.
          </p>
        </header>
        <div className="flex-1 min-h-0 overflow-y-auto pr-1">
          <InviteClientToWorkspace
            className="w-full"
            collabWorkspaceId={workspace.linked_workspace_id ?? undefined}
            clientId={
              typeof workspace.client_id === "number"
                ? String(workspace.client_id)
                : workspace.client_id
            }
          />
        </div>
      </div>
    </div>
  );
}
