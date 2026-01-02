import { Button } from "@/components/ui/button";
import type { WorkspaceAccessLink } from "@/types/access";
import { Ban, LinkIcon, RefreshCw } from "lucide-react";

type InviteCardActionsProps = {
  link: WorkspaceAccessLink | null;
  loading: boolean;
  showCreateButton: boolean;
  showReactivateButton: boolean;
  showRevokeButton: boolean;
  onCreate: () => void;
  onReactivate: () => void;
  onRevoke: () => void;
};

export function InviteCardActions({
  link,
  loading,
  showCreateButton,
  showReactivateButton,
  showRevokeButton,
  onCreate,
  onReactivate,
  onRevoke,
}: InviteCardActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {showCreateButton ? (
        <Button
          onClick={onCreate}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 px-4 py-2 text-sm font-semibold shadow-[0_12px_35px_rgba(56,189,248,0.35)]"
        >
          {loading ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/80 border-t-transparent" />
          ) : (
            <LinkIcon className="h-4 w-4" />
          )}
          {link ? "Activar enlace" : "Generar enlace"}
        </Button>
      ) : null}

      {showReactivateButton && !showCreateButton ? (
        <Button
          variant="secondary"
          disabled={loading}
          onClick={onReactivate}
          className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm"
        >
          {loading ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/60 border-t-transparent" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Reactivar acceso
        </Button>
      ) : null}

      {showRevokeButton ? (
        <Button
          variant="ghost"
          onClick={onRevoke}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-white/80 transition hover:border-rose-400 hover:text-rose-200"
        >
          {loading ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/60 border-t-transparent" />
          ) : (
            <Ban className="h-4 w-4 text-rose-300" />
          )}
          Revocar
        </Button>
      ) : null}
    </div>
  );
}
