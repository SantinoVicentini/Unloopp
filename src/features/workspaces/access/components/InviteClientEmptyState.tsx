import clsx from "clsx";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw, UserPlus } from "lucide-react";

type InviteClientEmptyStateProps = {
  className?: string;
  error?: string | null;
  onRetry: () => void;
};

export function InviteClientEmptyState({
  className,
  error,
  onRetry,
}: InviteClientEmptyStateProps) {
  return (
    <div
      className={clsx(
        "rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/70",
        className
      )}
    >
      <div className="flex items-center gap-3 text-white">
        <UserPlus className="h-5 w-5 text-sky-300" />
        <p className="font-semibold">Genera acceso para el cliente</p>
      </div>
      <p className="mt-2 text-xs text-white/60">
        Crea primero el workspace privado para habilitar este panel y compartir
        el enlace.
      </p>
      {error ? (
        <p className="mt-3 inline-flex items-center gap-2 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4" />
          {error}
        </p>
      ) : null}
      <Button
        variant="outline"
        size="sm"
        onClick={onRetry}
        className="mt-4 text-xs"
      >
        <RefreshCw className="mr-2 h-3.5 w-3.5" />
        Reintentar
      </Button>
    </div>
  );
}
