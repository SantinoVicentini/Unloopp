import { Check, FolderPlus, Paperclip, X } from "lucide-react";

import { formatDateTime, formatFileSize } from "@/lib/formatters";
import type { WorkspaceClientUpload } from "@/types/access";

type Props = {
  upload: WorkspaceClientUpload;
  isUpdating: boolean;
  isForwarding: boolean;
  onResolve: (status: "accepted" | "dismissed") => void;
  onForward?: () => void;
};

export function NotificationUploadCard({
  upload,
  isUpdating,
  isForwarding,
  onResolve,
  onForward,
}: Props) {
  return (
    <article className="rounded-2xl border border-white/10 bg-white/6 p-5 text-sm text-white/80 shadow-[0_18px_45px_rgba(15,23,42,0.45)]">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-100">
          <Paperclip className="h-3.5 w-3.5" />
          Archivo
        </span>
        <span className="text-xs text-white/60">
          {formatDateTime(upload.created_at, { fallback: "Sin fecha" })}
        </span>
      </header>
      <p className="mt-3 text-base text-white">
        {upload.file_name || "Archivo sin nombre"}
      </p>
      <div className="mt-1 text-xs text-white/60">
        {formatFileSize(upload.size)} - {upload.mime || "Tipo no especificado"}
      </div>
      <div className="mt-3 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-[12px] text-white/60">
        Ruta de almacenamiento: {upload.storage_path || "sin ruta"}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {onForward ? (
          <button
            type="button"
            onClick={onForward}
            disabled={isForwarding}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-600 px-3 py-1 text-xs font-semibold text-slate-900 shadow-[0_12px_30px_rgba(16,185,129,0.35)] hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isForwarding ? (
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-900/60 border-t-transparent" />
            ) : (
              <FolderPlus className="h-3.5 w-3.5" />
            )}
            {isForwarding ? "Agregando..." : "Agregar al bucket"}
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => onResolve("accepted")}
          disabled={isUpdating || isForwarding}
          className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/15 px-3 py-1 text-xs font-medium text-emerald-200 hover:border-emerald-400 disabled:opacity-60"
        >
          <Check className="h-3.5 w-3.5" />
          {isUpdating ? "Procesando..." : "Aceptar"}
        </button>
        <button
          type="button"
          onClick={() => onResolve("dismissed")}
          disabled={isUpdating || isForwarding}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/70 hover:border-white/35 disabled:opacity-60"
        >
          <X className="h-3.5 w-3.5" />
          {isUpdating ? "Actualizando..." : "Descartar"}
        </button>
      </div>
    </article>
  );
}
