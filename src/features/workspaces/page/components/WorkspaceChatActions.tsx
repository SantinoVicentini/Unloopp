import type { InlineToast } from "@/hooks/useInlineToast";

type Props = {
  onNew: () => void;
  onSave: () => void;
  onPublish: () => void;
  proposalName?: string;
  onProposalNameChange: (value: string) => void;
  canSave: boolean;
  saving: boolean;
  canPublish: boolean;
  publishing: boolean;
  showPublishHint?: boolean;
  toast?: InlineToast | null;
};

export function WorkspaceChatActions({
  onNew,
  onSave,
  onPublish,
  proposalName,
  onProposalNameChange,
  canSave,
  saving,
  canPublish,
  publishing,
  showPublishHint = false,
  toast,
}: Props) {
  const safeProposalName = typeof proposalName === "string" ? proposalName : "";

  return (
    <div className="rounded-2xl border border-white/15 bg-black/20 px-3 py-3 space-y-2 text-white/70">
      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-white/40">
        <span>Acciones</span>
        <span>Chat</span>
      </div>

      <label className="block text-[10px] uppercase tracking-[0.18em] text-white/40">
        TÃ­tulo
        <input
          type="text"
          value={safeProposalName}
          onChange={(event) => onProposalNameChange(event.target.value)}
          placeholder="Propuesta sin tÃ­tulo"
          className="mt-1 w-full rounded-lg border border-white/20 bg-black/40 px-2.5 py-1.5 text-xs text-white placeholder:text-white/30 focus:border-white/50 focus:outline-none"
        />
      </label>

      <div className="flex flex-col gap-1.5">
        <button
          type="button"
          onClick={onNew}
          className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs transition hover:border-white/40 hover:bg-white/5"
        >
          Nuevo
        </button>
        <button
          type="button"
          onClick={onSave}
          title="Guarda esta propuesta en el dashboard del cliente."
          disabled={!canSave || saving}
          className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs transition hover:border-white/40 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Guardando..." : "Guardar"}
        </button>
        <button
          type="button"
          onClick={onPublish}
          title="Publica la propuesta en el enlace compartido del cliente."
          disabled={!canPublish || publishing}
          className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
            canPublish
              ? "bg-white/90 text-slate-900 hover:bg-white"
              : "bg-white/10 text-white/50"
          }`}
        >
          {publishing ? "Publicando..." : "Publicar"}
        </button>
      </div>

      {showPublishHint ? (
        <p className="text-[11px] text-white/55">
          ConectÃ¡ un workspace colaborativo para publicar.
        </p>
      ) : null}

      {toast ? (
        <div
          className={`rounded-lg px-2.5 py-1.5 text-[11px] ${
            toast.variant === "success"
              ? "bg-emerald-400/15 text-emerald-200"
              : "bg-rose-400/15 text-rose-200"
          }`}
        >
          {toast.text}
        </div>
      ) : null}
    </div>
  );
}
