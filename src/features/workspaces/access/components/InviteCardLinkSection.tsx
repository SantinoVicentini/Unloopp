import { Button } from "@/components/ui/button";
import type { WorkspaceAccessLink } from "@/types/access";
import {
  Clock4,
  Copy,
  Info,
  LinkIcon,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import type { ReactNode } from "react";

type InviteCardLinkSectionProps = {
  shareUrl: string | null;
  link: WorkspaceAccessLink | null;
  copied: boolean;
  loading: boolean;
  expiresCopy: string | null;
  onCopy: () => void;
};

export function InviteCardLinkSection({
  shareUrl,
  link,
  copied,
  loading,
  expiresCopy,
  onCopy,
}: InviteCardLinkSectionProps) {
  return (
    <section className="w-full rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-white/40">
              Enlace para clientes
            </p>
            {link ? (
              <code className="mt-1 block w-full break-all rounded-lg bg-black/60 px-3 py-2 text-[11px] font-medium text-white">
                {shareUrl}
              </code>
            ) : (
              <p className="mt-1 text-sm text-white/70">
                Genera un enlace cuando necesites compartir el espacio.
              </p>
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="inline-flex items-center gap-2 rounded-full border-white/20 text-xs text-white/80 hover:border-white/40"
            onClick={onCopy}
            disabled={!shareUrl || loading}
          >
            {copied ? (
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {copied ? "Link copiado" : "Copiar link"}
          </Button>
        </div>

        {link ? (
          <div className="grid gap-3 rounded-xl border border-white/10 bg-black/40 px-3 py-3 text-[12px] text-white/70 sm:grid-cols-2">
            <InfoLine
              icon={<ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />}
              label="Seguridad"
            >
              El enlace es privado y solo lo comparte quien lo recibe.
            </InfoLine>
            <InfoLine
              icon={<RefreshCw className="h-3.5 w-3.5 text-sky-300" />}
              label="Control"
            >
              Puedes revocarlo o reactivarlo en cualquier momento.
            </InfoLine>
            <InfoLine
              icon={<Clock4 className="h-3.5 w-3.5 text-amber-300" />}
              label="Vence"
            >
              {expiresCopy ?? "Sin fecha de vencimiento configurada."}
            </InfoLine>
            <InfoLine
              icon={<LinkIcon className="h-3.5 w-3.5 text-indigo-300" />}
              label="Uso"
            >
              {link.usage_count > 0
                ? `Se uso ${link.usage_count} ${
                    link.usage_count === 1 ? "vez" : "veces"
                  }.`
                : "Aun nadie ingreso con este enlace."}
            </InfoLine>
          </div>
        ) : (
          <div className="flex items-start gap-2 rounded-xl border border-dashed border-white/15 bg-black/30 px-3 py-3 text-[12px] text-white/70">
            <Info className="mt-0.5 h-4 w-4 flex-none text-sky-300" />
            <p>
              Activa el enlace cuando quieras que tu cliente acceda. Puedes
              configurarlo las veces que necesites.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

function InfoLine({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/10">
        {icon}
      </span>
      <div>
        <p className="text-[11px] font-semibold uppercase text-white/50">
          {label}
        </p>
        <p className="text-[12px] text-white/70">{children}</p>
      </div>
    </div>
  );
}
