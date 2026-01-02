import clsx from "clsx";
import { AlertCircle, Ban, ShieldCheck } from "lucide-react";
import type { WorkspaceAccessStatus } from "@/types/access";

type InviteCardStatusBadgeProps = {
  status: WorkspaceAccessStatus;
};

export function InviteCardStatusBadge({
  status,
}: InviteCardStatusBadgeProps) {
  const base =
    "inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-widest";

  if (status === "active") {
    return (
      <span className={clsx(base, "bg-emerald-300/20 text-emerald-200")}>
        <ShieldCheck className="h-3 w-3" /> Activo
      </span>
    );
  }

  if (status === "expired") {
    return (
      <span className={clsx(base, "bg-amber-300/15 text-amber-200")}>
        <AlertCircle className="h-3 w-3" /> Expirado
      </span>
    );
  }

  return (
    <span className={clsx(base, "bg-rose-300/20 text-rose-200")}>
      <Ban className="h-3 w-3" /> Deshabilitado
    </span>
  );
}
