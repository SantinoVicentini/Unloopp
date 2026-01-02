"use client";

import { useCallback, useEffect, useState } from "react";
import { useInlineToast } from "@/hooks/useInlineToast";
import { useWorkspaceIdeas } from "../hooks/useWorkspaceIdeas";
import { useIdeasChat } from "../hooks/useIdeasChat";
import { IdeasSidebar } from "./IdeasSidebar";
import { IdeasChatPanel } from "./IdeasChatPanel";

type Props = {
  workspaceId: string;
};

export function IdeasView({ workspaceId }: Props) {
  const {
    ideas,
    loading: loadingIdeas,
    saving,
    deletingId,
    selectedIdea,
    loadIdeas,
    createIdea,
    removeIdea,
    selectIdea,
  } = useWorkspaceIdeas(workspaceId);

  const {
    chat,
    input,
    sending,
    setInput,
    send,
    loadFromIdea,
  } = useIdeasChat(workspaceId);

  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const { toast, showError, showSuccess } = useInlineToast();

  useEffect(() => {
    loadIdeas().catch((error) => {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudieron cargar las ideas.";
      console.error("No se pudieron cargar las ideas", error);
      showError(`No se pudieron cargar las ideas: ${message}`);
    });
  }, [loadIdeas, showError]);

  const saveIdea = useCallback(async () => {
    const trimmedTitle = title.trim();
    const trimmedText = text.trim();
    if (!trimmedTitle || !trimmedText || saving) {
      return;
    }

    try {
      await createIdea({ title: trimmedTitle, text: trimmedText });
      setTitle("");
      setText("");
      showSuccess("Idea guardada.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Error desconocido";
      console.error("No se pudo guardar la consulta", error);
      showError(`No se pudo guardar la consulta: ${message}`);
    }
  }, [createIdea, saving, showError, showSuccess, text, title]);

  const deleteIdea = useCallback(
    async (id: string) => {
      try {
        await removeIdea(id);
        showSuccess("Idea eliminada.");
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Error desconocido";
        console.error("No se pudo eliminar la consulta", error);
        showError(`No se pudo eliminar la consulta: ${message}`);
      }
    },
    [removeIdea, showError, showSuccess]
  );

  return (
    <>
      <div className="flex h-full min-h-0 gap-6">
        <IdeasSidebar
          title={title}
          text={text}
          saving={saving}
          loadingIdeas={loadingIdeas}
          ideas={ideas}
          deletingId={deletingId}
          selectedIdea={selectedIdea}
          onTitleChange={setTitle}
          onTextChange={setText}
          onSave={() => {
            void saveIdea();
          }}
          onSelectIdea={(idea) => selectIdea(idea)}
          onUseIdea={(idea) => loadFromIdea(idea.text)}
          onDeleteIdea={(ideaId) => {
            void deleteIdea(ideaId);
          }}
        />

        <IdeasChatPanel
          chat={chat}
          input={input}
          sending={sending}
          selectedIdea={selectedIdea}
          onInputChange={setInput}
          onSend={() => {
            void send();
          }}
        />
      </div>

      {toast ? (
        <div
          className={`fixed bottom-6 right-6 z-50 rounded-full px-4 py-2 text-sm font-medium shadow-lg transition ${
            toast.variant === "success"
              ? "bg-emerald-100 text-emerald-800"
              : "bg-rose-100 text-rose-700"
          }`}
        >
          {toast.text}
        </div>
      ) : null}
    </>
  );
}
