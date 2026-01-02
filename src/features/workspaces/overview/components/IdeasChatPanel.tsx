import type { WorkspaceIdea } from "@/lib/services/workspaces/ideas";
import type { ChatMessage } from "../hooks/useIdeasChat";

type IdeasChatPanelProps = {
  chat: ChatMessage[];
  input: string;
  sending: boolean;
  selectedIdea: WorkspaceIdea | null;
  onInputChange: (value: string) => void;
  onSend: () => void;
};

export function IdeasChatPanel({
  chat,
  input,
  sending,
  selectedIdea,
  onInputChange,
  onSend,
}: IdeasChatPanelProps) {
  return (
    <section className="flex-1 min-h-0 rounded-2xl border border-white/10 bg-white/6 p-5">
      <header className="mb-3">
        <h4 className="text-sm font-semibold text-white">Chat con IA</h4>
      </header>

      {selectedIdea ? (
        <div className="mb-3 rounded-lg border border-white/10 bg-white/5 p-3">
          <div className="mb-1 text-xs uppercase tracking-wider text-white/60">
            Consulta seleccionada
          </div>
          <div className="text-sm font-medium text-white">
            {selectedIdea.title}
          </div>
          <div className="mt-1 whitespace-pre-line text-sm text-white/80">
            {selectedIdea.text}
          </div>
        </div>
      ) : null}

      <div className="flex h-[60vh] min-h-0 flex-col rounded-lg border border-white/10 bg-white/5">
        <div className="flex-1 min-h-0 space-y-3 overflow-y-auto p-3">
          {chat.length === 0 ? (
            <div className="text-sm text-white/60">
              Escribe un mensaje para comenzar.
            </div>
          ) : (
            chat.map((message, index) => (
              <div
                key={`${message.role}-${index}-${message.at}`}
                className={`max-w-[80%] rounded-md px-3 py-2 text-sm ${
                  message.role === "user"
                    ? "ml-auto bg-sky-600/30 text-white"
                    : "mr-auto bg-white/10 text-white/90"
                }`}
              >
                {message.content}
                <div className="mt-1 text-[10px] opacity-60">
                  {new Date(message.at).toLocaleTimeString()}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-white/10 p-2">
          <form
            className="flex items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              void onSend();
            }}
          >
            <input
              value={input}
              onChange={(event) => onInputChange(event.target.value)}
              placeholder="Escribe tu mensaje..."
              className="flex-1 rounded-md border border-white/15 bg-white/10 px-3 py-2 text-sm text-white placeholder-white/50 focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="rounded-md border border-white/20 px-3 py-2 text-sm text-white/80 hover:border-white/50 hover:bg-white/10 disabled:opacity-60"
            >
              {sending ? "Enviando..." : "Enviar"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
