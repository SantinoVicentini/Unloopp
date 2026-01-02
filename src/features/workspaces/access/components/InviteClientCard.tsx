import clsx from "clsx";
import { AlertCircle, ShieldCheck } from "lucide-react";
import type {
  WorkspaceAccessLink,
  WorkspaceAccessStatus,
} from "@/types/access";
import { InviteCardStatusBadge } from "./InviteCardStatusBadge";
import { InviteCardLinkSection } from "./InviteCardLinkSection";
import { InviteCardActions } from "./InviteCardActions";

type InviteClientCardProps = {
  className?: string;
  status: WorkspaceAccessStatus;
  statusCopy: string;
  shareUrl: string | null;
  expiresCopy: string | null;
  link: WorkspaceAccessLink | null;
  copied: boolean;
  loading: boolean;
  error: string | null;
  onCopy: () => void;
  onCreate: () => void;
  onReactivate: () => void;
  onRevoke: () => void;
  showCreateButton: boolean;
  showReactivateButton: boolean;
  showRevokeButton: boolean;
};

export function InviteClientCard({
  className,
  status,
  statusCopy,
  shareUrl,
  expiresCopy,
  link,
  copied,
  loading,
  error,
  onCopy,
  onCreate,
  onReactivate,
  onRevoke,
  showCreateButton,
  showReactivateButton,
  showRevokeButton,
}: InviteClientCardProps) {
  return (
    <div
      className={clsx(
        "flex w-full flex-col gap-5 overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-slate-950 via-slate-950/95 to-slate-900/85 p-6 text-sm text-white shadow-[0_24px_55px_rgba(15,23,42,0.55)]",
        className
      )}
    >
      <header className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-white/40">
            <ShieldCheck className="h-4 w-4 text-sky-300" />
            Acceso compartido
          </div>
          <InviteCardStatusBadge status={status} />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white">
            Enlace para que el cliente entre al workspace
          </h3>
          <p className="mt-1 text-xs text-white/70">{statusCopy}</p>
        </div>
      </header>

      <InviteCardLinkSection
        shareUrl={shareUrl}
        link={link}
        copied={copied}
        loading={loading}
        onCopy={onCopy}
        expiresCopy={expiresCopy}
      />

      {error ? (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-100">
          <AlertCircle className="h-4 w-4 flex-none" />
          <span>{error}</span>
        </div>
      ) : null}

      <InviteCardActions
        link={link}
        loading={loading}
        showCreateButton={showCreateButton}
        showReactivateButton={showReactivateButton}
        showRevokeButton={showRevokeButton}
        onCreate={onCreate}
        onReactivate={onReactivate}
        onRevoke={onRevoke}
      />
    </div>
  );
}
