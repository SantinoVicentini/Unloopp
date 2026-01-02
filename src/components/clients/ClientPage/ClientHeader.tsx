"use client";

import { useClientDetailData } from "@/hooks/proposal/useClientDetailData";
import { Building2, Mail, Calendar, ArrowLeft, UsersRound } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface Props {
  clientId: string;
  /** si queres fijarlo arriba al scrollear */
  sticky?: boolean;
  /** offset desde el top si tenes navbar sticky */
  top?: number | string;
  /** a donde volver (ruta del menu principal) */
  backHref?: string; // ej: "/dashboard" o "/"
  /** texto del boton de volver */
  backLabel?: string;
}

export default function ClientHeader({
  clientId,
  sticky = false,
  top = 0,
  backHref = "/dashboard/clients",
  backLabel = "Volver al menu",
}: Props) {
  const { data, loading, error } = useClientDetailData(Number(clientId));

  if (loading) {
    return (
      <header
        className={`${sticky ? "sticky z-30" : ""} w-full border-b border-white/10 bg-slate-950/80 backdrop-blur`}
        style={{ top }}
      >
        <div className="px-10 py-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-white/10 animate-pulse" />
            <div className="space-y-2">
              <div className="h-5 w-48 rounded bg-white/10 animate-pulse" />
              <div className="h-4 w-64 rounded bg-white/5 animate-pulse" />
            </div>
          </div>
        </div>
      </header>
    );
  }

  if (error || !data) {
    return (
      <header
        className={`${sticky ? "sticky z-30" : ""} w-full border-b border-white/10 bg-slate-950/80 backdrop-blur`}
        style={{ top }}
      >
        <div className="px-10 py-6 text-sm text-red-400">Error al cargar cliente.</div>
      </header>
    );
  }

  const createdLabel = data.createdAt
    ? new Date(data.createdAt).toLocaleDateString("es-AR")
    : null;

  return (
    <header
      className={`${sticky ? "sticky z-30" : ""} w-full border-b border-white/10 bg-gradient-to-r from-slate-950/90 via-slate-950/75 to-slate-950/90 backdrop-blur`}
      style={{ top }}
    >
      <div className="px-10 py-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-white shadow-[0_12px_30px_rgba(56,189,248,0.25)]">
              <Building2 className="h-6 w-6" />
            </span>

            <div className="space-y-3 leading-tight text-white">
              <h1 className="text-3xl font-semibold" style={{ fontFamily: "var(--font-display)" as any }}>
                {data.clientName}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-white/60">
                {data.email && (
                  <a
                    href={`mailto:${data.email}`}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-white/80 transition hover:border-white/40 hover:bg-white/10 hover:text-white"
                  >
                    <Mail className="h-4 w-4" />
                    {data.email}
                  </a>
                )}
                {createdLabel && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                    <Calendar className="h-4 w-4" /> Alta {createdLabel}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-white/80">
              <UsersRound className="h-4 w-4" />
              <span className="text-sm">Workspace y relaciones</span>
            </div>
            <Link href={backHref} aria-label={backLabel}>
              <Button
                variant="ghost"
                className="gap-2 rounded-full border border-white/15 bg-white/5 text-white transition hover:border-white/40 hover:bg-white/15"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="text-sm font-medium">{backLabel}</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
