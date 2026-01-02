import type { ClientUpload } from "@/types/share";

import { formatDate, formatSize } from "../utils";

interface UploadsListProps {
  uploads: ClientUpload[];
  onRefresh: () => void | Promise<void>;
  variant?: "light" | "dark";
}

export function UploadsList({ uploads, onRefresh, variant = "light" }: UploadsListProps) {
  const isDark = variant === "dark";

  return (
    <div className="mt-6 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className={`text-sm font-semibold ${isDark ? "text-white" : "text-slate-900"}`}>
          Archivos adjuntos ({uploads.length})
        </h3>
        <button
          type="button"
          onClick={() => {
            void onRefresh();
          }}
          className={`text-xs font-medium underline ${isDark ? "text-white/70" : "text-slate-500"}`}
        >
          Actualizar
        </button>
      </div>

      {uploads.length === 0 ? (
        <p
          className={`rounded-xl border border-dashed px-4 py-3 text-xs ${
            isDark ? "border-white/15 bg-white/5 text-white/70" : "border-slate-200 bg-slate-50 text-slate-500"
          }`}
        >
          Todavía no subiste archivos. Podés cargarlos junto con tu comentario.
        </p>
      ) : (
        <ul className={`space-y-2 text-sm ${isDark ? "text-white/70" : "text-slate-600"}`}>
          {uploads.map((upload) => (
            <li
              key={upload.id}
              className={`flex items-center justify-between rounded-xl border px-4 py-2 ${
                isDark ? "border-white/10 bg-black/30" : "border-slate-200 bg-white"
              }`}
            >
              <div className="truncate">
                <p className={`truncate font-medium ${isDark ? "text-white" : "text-slate-800"}`}>
                  {upload.fileName || "Archivo sin nombre"}
                </p>
                <p className={isDark ? "text-white/60 text-xs" : "text-xs text-slate-500"}>
                  {formatDate(upload.createdAt)} - {formatSize(upload.size)}
                </p>
              </div>
              <span className={`text-xs uppercase tracking-[0.18em] ${isDark ? "text-white/40" : "text-slate-400"}`}>
                {upload.status}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
