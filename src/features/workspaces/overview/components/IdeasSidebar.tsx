import type { WorkspaceIdea } from "@/lib/services/workspaces/ideas";
import { formatDateTime } from "@/lib/formatters";

type IdeasSidebarProps = {
  title: string;
  text: string;
  saving: boolean;
  loadingIdeas: boolean;
  ideas: WorkspaceIdea[];
  deletingId: string | null;
  selectedIdea: WorkspaceIdea | null;
  onTitleChange: (value: string) => void;
  onTextChange: (value: string) => void;
  onSave: () => void;
  onSelectIdea: (idea: WorkspaceIdea) => void;
  onUseIdea: (idea: WorkspaceIdea) => void;
  onDeleteIdea: (ideaId: string) => void;
};

export function IdeasSidebar({
  title,
  text,
  saving,
  loadingIdeas,
  ideas,
  deletingId,
  selectedIdea,
  onTitleChange,
  onTextChange,
  onSave,
  onSelectIdea,
  onUseIdea,
  onDeleteIdea,
}: IdeasSidebarProps) {
  const canSave = Boolean(title.trim()) && Boolean(text.trim()) && !saving;

  return (
    <aside className="w-full max-w-sm flex-shrink-0 rounded-2xl border border-white/10 bg-white/6 p-4">
      <header className="mb-3">
        <p className="text-[11px] uppercase tracking-[0.2em] text-white/50">
          Ideas IA
        </p>
        <h4 className="text-sm font-semibold text-white">Nueva consulta</h4>
      </header>

      <div className="space-y-2">
        <input
          value={title}
          onChange={(event) => onTitleChange(event.target.value)}
          placeholder="Titulo de la consulta"
          className="w-full rounded-md border border-white/15 bg-white/10 px-3 py-2 text-sm text-white placeholder-white/50 focus:outline-none"
        />
        <textarea
          value={text}
          onChange={(event) => onTextChange(event.target.value)}
          placeholder="Describe la consulta o idea"
          rows={4}
          className="w-full rounded-md border border-white/15 bg-white/10 px-3 py-2 text-sm text-white placeholder-white/50 focus:outline-none"
        />
        <button
          type="button"
          onClick={onSave}
          disabled={!canSave}
          className="w-full rounded-lg bg-[linear-gradient(90deg,#2563EB_0%,#60A5FA_100%)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
        >
          {saving ? "Guardando..." : "Guardar consulta"}
        </button>
      </div>

      <div className="mt-6">
        <h5 className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/60">
          Consultas guardadas
        </h5>
        {loadingIdeas ? (
          <div className="text-sm text-white/60">Cargando...</div>
        ) : ideas.length === 0 ? (
          <div className="text-sm text-white/60">
            Todavia no guardaste consultas.
          </div>
        ) : (
          <ul className="space-y-2">
            {ideas.map((idea) => {
              const isActive = selectedIdea?.id === idea.id;
              return (
                <li
                  key={idea.id}
                  className={`rounded-md border p-2 ${
                    isActive
                      ? "border-white/50 bg-white/10"
                      : "border-white/10 bg-white/5"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      className="min-w-0 flex-1 truncate text-left text-sm text-white hover:underline"
                      onClick={() => onSelectIdea(idea)}
                      title={idea.title}
                    >
                      {idea.title}
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="text-xs rounded-md border border-white/20 px-2 py-1 text-white/80 hover:border-white/50 hover:bg-white/10"
                        onClick={() => onUseIdea(idea)}
                        title="Usar en el chat"
                      >
                        Usar
                      </button>
                      <button
                        type="button"
                        className="text-xs rounded-md border border-red-400/30 px-2 py-1 text-red-200 hover:border-red-400/60 hover:bg-red-400/10 disabled:opacity-60"
                        onClick={() => onDeleteIdea(idea.id)}
                        disabled={deletingId === idea.id}
                        title="Eliminar"
                      >
                        {deletingId === idea.id ? "Eliminando..." : "Eliminar"}
                      </button>
                    </div>
                  </div>
                  <div className="text-[11px] text-white/50">
                    {formatDateTime(idea.created_at, { fallback: "-" })}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
