"use client";

import Link from "next/link";
import { ChevronRight, Mail, ArrowUpRight } from "lucide-react";
import type { ClientStatus } from "@/types/clients";

interface Props {
  id: number;
  name: string;
  email?: string | null;
  status: ClientStatus;
  onDelete: () => void;
  onPromote?: () => void;
}

export default function ClientCard({ id, name, email, status, onDelete, onPromote }: Props) {
  const isProspect = status === "prospect";

  return (
    <div className="group relative flex w-full max-w-md flex-col gap-5 overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 text-white shadow-[0_20px_45px_rgba(15,23,42,0.45)] transition-all duration-200 hover:border-white/30 hover:bg-white/10">
      <div className="absolute -right-14 -top-14 h-32 w-32 rounded-full bg-white/5 blur-3xl transition-opacity duration-200 group-hover:opacity-80" />
      <div className="relative flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <h3 className="text-lg font-semibold tracking-tight">{name}</h3>
          {email && (
            <p className="flex items-center gap-2 text-sm text-white/60">
              <Mail className="h-4 w-4" />
              {email}
            </p>
          )}
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-widest ${
            isProspect
              ? "bg-amber-200 text-amber-900"
              : "bg-emerald-200 text-emerald-900"
          }`}
        >
          {isProspect ? "Prospecto" : "Cliente"}
        </span>
      </div>

      <div className="relative flex items-center justify-between gap-3">
        <div className="flex gap-2">
          {isProspect && onPromote && (
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-full bg-emerald-300/20 px-3 py-1.5 text-sm font-medium text-emerald-200 transition hover:bg-emerald-300/30"
              onClick={onPromote}
            >
              Convertir <ArrowUpRight className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-3 py-1.5 text-sm font-medium text-red-300 transition hover:bg-red-500/25"
            onClick={() => {
              console.log("Eliminar clickeado para:", id);
              onDelete();
            }}
          >
            Eliminar
          </button>
        </div>

        <Link
          href={`/dashboard/clients/${id}`}
          className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 text-sm font-medium text-white/90 transition hover:border-white/60 hover:bg-white/10"
        >
          Ver <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
