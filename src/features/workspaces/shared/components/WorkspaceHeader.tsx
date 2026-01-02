
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { CSSProperties } from "react";
import { ArrowLeft, CalendarClock, Layers } from "lucide-react";
import type { Workspace } from "@/types/workspace";

export default function WorkspaceHeader({
  workspace,
  backHref,
}: {
  workspace: Workspace;
  backHref: string;
}) {
  const last = workspace.last_activity_at
    ? new Date(workspace.last_activity_at).toLocaleString("es-AR")
    : "Sin actividad";

  const statusLabel =
    {
      active: "Activo",
      paused: "Pausado",
      archived: "Archivado",
    }[workspace.status] ?? workspace.status;

  const displayFontStyle: CSSProperties = {
    fontFamily: "var(--font-display)",
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-gradient-to-r from-slate-950/95 via-slate-950/80 to-slate-950/95 px-6 py-6 shadow-[0_24px_60px_rgba(15,23,42,0.55)] backdrop-blur supports-[backdrop-filter]:bg-gradient-to-r supports-[backdrop-filter]:from-slate-950/70 supports-[backdrop-filter]:via-slate-950/60 supports-[backdrop-filter]:to-slate-950/70">
      <div className="flex flex-col gap-6 text-white lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-white shadow-[0_16px_40px_rgba(56,189,248,0.25)]">
            <Layers className="h-6 w-6" />
          </span>
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <h1
                className="text-2xl font-semibold leading-tight"
                style={displayFontStyle}
              >
                {workspace.title}
              </h1>
              <span className="inline-flex items-center rounded-full border border-emerald-300/50 bg-emerald-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-emerald-200">
                {statusLabel}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm text-white/70">
              <span className="inline-flex items-center gap-2">
                <CalendarClock className="h-4 w-4" /> {last}
              </span>
              <span className="inline-flex items-center gap-2 text-white/60">
                ID {workspace.id}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link href={backHref}>
            <Button
              variant="ghost"
              className="gap-2 rounded-full border border-white/20 bg-white/5 text-white transition hover:border-white/50 hover:bg-white/15"
            >
              <ArrowLeft className="h-4 w-4" /> Volver al cliente
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
