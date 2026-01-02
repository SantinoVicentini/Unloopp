import { Check, Download } from "lucide-react";
import { formatCreatedAt } from "../utils/format";

type WorkspaceAIHeaderProps = {
  name?: string;
  createdAt: string | number | Date;
  canPublish: boolean;
  isPublished: boolean;
  publishing: boolean;
  allowPublish: boolean;
  collabWorkspaceId?: string;
  onPublish: () => void;
  onExportPdf: () => void;
  showActions?: boolean;
};

export function WorkspaceAIHeader({
  name,
  createdAt,
  canPublish,
  isPublished,
  publishing,
  allowPublish,
  collabWorkspaceId,
  onPublish,
  onExportPdf,
  showActions = true,
}: WorkspaceAIHeaderProps) {
  return (
    <div className="rounded-2xl border bg-card/60 p-6 shadow-sm">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              {name ?? "Documento de IA"}
            </h3>
            <p className="text-sm text-muted-foreground">
              Generado el {formatCreatedAt(createdAt)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-widest ${
                isPublished
                  ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-200"
                  : "border-white/15 bg-white/5 text-white/70"
              }`}
            >
              {isPublished ? "Compartido con el cliente" : "Solo agencia"}
            </span>
            {canPublish && !isPublished && (
              <span>Publicalo para que el cliente lo vea.</span>
            )}
            {allowPublish && !collabWorkspaceId && (
              <span>Genera un enlace de acceso para habilitar la publicacion.</span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {showActions && canPublish && (
            <button
              type="button"
              onClick={onPublish}
              disabled={publishing || isPublished}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 ${
                isPublished
                  ? "border border-emerald-400/40 text-emerald-200"
                  : "bg-[linear-gradient(90deg,#059669_0%,#10B981_100%)] text-white hover:opacity-90"
              }`}
            >
              {publishing ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/80 border-t-transparent" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              {publishing
                ? "Publicando"
                : isPublished
                ? "Publicado"
                : "Publicar para el cliente"}
            </button>
          )}
          {showActions ? (
            <button
              type="button"
              onClick={onExportPdf}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2 border hover:bg-accent"
            >
              <Download className="h-4 w-4" />
              <span>Guardar como PDF</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
