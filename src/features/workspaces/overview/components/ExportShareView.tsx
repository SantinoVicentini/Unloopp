"use client";

import ExportSharePanel from "@/features/workspaces/access/ExportSharePanel";

type Props = {
  workspaceId?: string;
  clientId: string | null;
};

export function ExportShareView({ workspaceId, clientId }: Props) {
  const resolvedClientId = clientId ?? "";
  const hasClient = resolvedClientId.length > 0;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex h-full flex-col gap-5 rounded-3xl border border-white/10 bg-white/5 p-6 text-white shadow-[0_24px_60px_rgba(15,23,42,0.55)] backdrop-blur">
        <header className="space-y-2">
          <p className="text-[11px] uppercase tracking-[0.24em] text-white/50">Compartir resultados</p>
          <h2 className="text-xl font-semibold text-white">Exportá o enviá el progreso</h2>
          <p className="text-sm text-white/65">
            Elegí el formato ideal y enviá todo al canal del cliente en un solo paso.
          </p>
        </header>
        <div className="flex-1 min-h-0 overflow-y-auto pr-1">
          {hasClient ? (
            <ExportSharePanel clientId={resolvedClientId} workspaceId={workspaceId} />
          ) : (
            <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/5 p-8 text-center text-sm text-white/60">
              <p className="text-lg font-semibold text-white">Necesitás asignar un cliente.</p>
              <p className="mt-2 max-w-sm text-sm text-white/60">
                Vinculá este workspace a un cliente para habilitar los flujos de exportación y envío
                automático.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
