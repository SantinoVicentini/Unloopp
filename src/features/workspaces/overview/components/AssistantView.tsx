"use client";

import { InviteUnlooppBox } from "@/features/workspaces/overview/components/InviteUnlooppBox";

type Props = {
  workspaceId: string;
  clientId: string | null;
};

export function AssistantView({ workspaceId, clientId }: Props) {
  if (!workspaceId) {
    return null;
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex h-full flex-col gap-5 rounded-3xl border border-white/10 bg-white/5 p-6 text-white shadow-[0_24px_60px_rgba(15,23,42,0.55)] backdrop-blur">
        <header className="space-y-2">
          <p className="text-[11px] uppercase tracking-[0.24em] text-white/50">Asistente IA</p>
          <h2 className="text-xl font-semibold text-white">Invita a Unloopp a tu reunión</h2>
          <p className="text-sm text-white/65">
            Comparte el enlace de la reunión para generar notas automáticas de cada encuentro.
          </p>
        </header>
        <div className="flex-1 min-h-0 overflow-y-auto pr-1">
          <InviteUnlooppBox
            workspaceId={workspaceId}
            clientId={clientId ?? undefined}
            className="space-y-4"
          />
        </div>
      </div>
    </div>
  );
}
