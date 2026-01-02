"use client";

import { useClientDetailData } from "@/hooks/proposal/useClientDetailData";
import { Building2, Mail, Calendar, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface Props {
  clientId: string;
  /** si querÃ©s fijarlo arriba al scrollear */
  sticky?: boolean;
  /** offset desde el top si tenÃ©s navbar sticky */
  top?: number | string;
  /** a dÃ³nde volver (ruta del menÃº principal) */
  backHref?: string; // ej: "/dashboard" o "/"
  /** texto del botÃ³n de volver */
  backLabel?: string;
}

export default function ClientHeader({
  clientId,
  sticky = false,
  top = 0,
  backHref = "/dashboard/clients",
  backLabel = "Volver al menú"
}: Props) {
  const { data, loading, error } = useClientDetailData(Number(clientId));

  // Skeleton simple
  if (loading) {
    return (
      <header className={`${sticky ? "sticky" : ""} w-full border-b bg-card/70 backdrop-blur supports-[backdrop-filter]:bg-card/50`} style={{ top }}>
        <div className="px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-slate-200 animate-pulse" />
            <div className="space-y-2">
              <div className="h-5 w-40 rounded bg-slate-200 animate-pulse" />
              <div className="h-4 w-56 rounded bg-slate-100 animate-pulse" />
            </div>
          </div>
        </div>
      </header>
    );
  }

  if (error || !data) {
    return (
      <header className={`${sticky ? "sticky" : ""} w-full border-b bg-card/70 backdrop-blur supports-[backdrop-filter]:bg-card/50`} style={{ top }}>
        <div className="px-4 py-4 text-sm text-red-600">Error al cargar cliente.</div>
      </header>
    );
  }

  const createdLabel = data.createdAt ? new Date(data.createdAt).toLocaleDateString("es-AR") : null;

  return (
    <header className={`${sticky ? "sticky" : ""} w-full border-b bg-card/70 backdrop-blur supports-[backdrop-filter]:bg-card/50`} style={{ top }}>
      <div className="px-4 py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* IZQUIERDA: nombre + meta */}
          <div className="flex items-start gap-3">
            <span className="inline-grid h-9 w-9 place-items-center rounded-lg bg-primary/15 text-primary">
              <Building2 className="h-5 w-5" />
            </span>

            <div className="leading-tight">
              <h1 className="text-xl font-semibold text-foreground">{data.clientName}</h1>

              {/* Meta: email + fecha de alta */}
              <div className="mt-1 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                {data.email && (
                  <a href={`mailto:${data.email}`} className="inline-flex items-center gap-1 hover:underline">
                    <Mail className="h-4 w-4" />
                    {data.email}
                  </a>
                )}
                {createdLabel && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Alta: {createdLabel}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* DERECHA: botÃ³n Volver al menÃº */}
          <div className="flex items-center gap-2">
            <Link href={backHref} aria-label={backLabel}>
              <Button
                variant="brand" size="sm" className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="font-medium">Volver al menú</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}










