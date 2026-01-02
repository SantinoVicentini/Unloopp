"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

import { WorkspaceComposer } from "@/features/workspaces/page/components/WorkspaceComposer";
import {
  WorkspaceIntroExperience,
  type WorkspaceIntroStage,
} from "@/features/workspaces/page/components/WorkspaceIntroExperience";
import { GenerativeWorkspace } from "@/features/workspaces/page/components/GenerativeWorkspace";
import WorkspaceFilesPanel from "@/features/workspaces/shared/components/WorkspaceFilesPanel";
import { WorkspaceChatActions } from "@/features/workspaces/page/components/WorkspaceChatActions";
import { WorkspaceChatHistory } from "@/features/workspaces/page/components/WorkspaceChatHistory";

import { useWorkspacePage } from "./useWorkspacePage";
import { useWorkspaceDocumentActions } from "./useWorkspaceDocumentActions";
import { useProposalGenerator } from "@/hooks/proposal/useProposalGenerator";
import { useAnalysisSelection } from "@/stores/useAnalysisSelection";
import type { WorkspaceAIDocument } from "@/types/ai";
import { ANALYSIS_OPTIONS } from "@/features/workspaces/ai/constants/analysisOptions";

type Props = {
  workspaceId: string;
};

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: number;
};

export function WorkspacePage({ workspaceId }: Props) {
  const { workspace, loading, error, hydrated, activeDoc, selectedName } = useWorkspacePage(workspaceId);

  const [mounted, setMounted] = useState(false);
  const [chatDraft, setChatDraft] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [proposalNameInput, setProposalNameInput] = useState("");
  const [stableDoc, setStableDoc] = useState<WorkspaceAIDocument | null>(null);
  const [documentHistory, setDocumentHistory] = useState<WorkspaceAIDocument[]>([]);
  const lastRenderedDocIdRef = useRef<string | null>(null);
  const [introNotes, setIntroNotes] = useState("");
  const [analysisSelection, setAnalysisSelection] = useState<string[]>([]);
  const [showIntroExperience, setShowIntroExperience] = useState(false);
  const [introStage, setIntroStage] = useState<WorkspaceIntroStage>("collect");

  const layoutVars = {
    "--app-header-h": "72px",
  } as CSSProperties;
  const introStorageKey = useMemo(
    () => `unloopp:workspace:intro:${workspaceId}`,
    [workspaceId]
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!workspace || typeof window === "undefined") return;
    const seen = window.localStorage.getItem(introStorageKey) === "seen";
    if (!seen && !showIntroExperience) {
      setShowIntroExperience(true);
      setIntroStage("collect");
    }
  }, [workspace, introStorageKey, showIntroExperience]);

  const clientNumericId = Number(workspace?.client_id ?? 0);
  const selectedCount = useAnalysisSelection(
    (state) => state.selectedByClient[clientNumericId]?.size ?? 0
  );
  const previousContent = useMemo(() => serializeDocumentContent(activeDoc), [activeDoc]);
  const {
    notes,
    setNotes,
    generate,
    loading: generating,
    error: generatorError,
    result: generatorResult,
  } = useProposalGenerator(String(workspace?.client_id ?? ""), {
    workspaceId,
    getContext: () => previousContent,
  });
  const introHasContext = introNotes.trim().length > 0 || selectedCount > 0;

  const handleIntroNotesChange = useCallback(
    (value: string) => {
      setIntroNotes(value);
      setNotes(value);
    },
    [setNotes]
  );

  const handleIntroSubmitNotes = useCallback(
    (value: string) => {
      setIntroNotes(value);
      setNotes(value);
    },
    [setNotes]
  );

  const handleIntroContinue = useCallback(() => {
    if (!introHasContext) return;
    setIntroStage("analysis");
  }, [introHasContext]);

  const handleIntroBack = useCallback(() => {
    setIntroStage("collect");
  }, []);

  const handleIntroSkip = useCallback(() => {
    setShowIntroExperience(false);
    setIntroStage("collect");
    setAnalysisSelection([]);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(introStorageKey, "seen");
    }
  }, [introStorageKey]);

  const handleAnalysisToggle = useCallback((id: string) => {
    setAnalysisSelection((prev) =>
      prev.includes(id) ? prev.filter((value) => value !== id) : [...prev, id]
    );
  }, []);

  const generatorPersistedDoc = useMemo<WorkspaceAIDocument | null>(() => {
    if (
      generatorResult &&
      typeof generatorResult === "object" &&
      "persistedDoc" in generatorResult
    ) {
      const doc = (generatorResult as { persistedDoc?: WorkspaceAIDocument | null }).persistedDoc;
      return doc ?? null;
    }
    return null;
  }, [generatorResult]);

  useEffect(() => {
    if (!generatorPersistedDoc) return;
    setStableDoc((prev) => {
      if (prev?.id === generatorPersistedDoc.id) return prev;
      return generatorPersistedDoc;
    });
  }, [generatorPersistedDoc]);

  const docForActions = activeDoc ?? stableDoc ?? generatorPersistedDoc;

  useEffect(() => {
    if (activeDoc) {
      setStableDoc(activeDoc);
    }
  }, [activeDoc]);

  useEffect(() => {
    if (!stableDoc) return;
    setDocumentHistory((prev) => {
      if (prev.some((doc) => doc.id === stableDoc.id)) return prev;
      return [...prev, stableDoc];
    });
  }, [stableDoc]);

  const handleAnalysisGenerate = useCallback(async () => {
    if (!introHasContext || analysisSelection.length === 0) return;
    const selectedIds = useAnalysisSelection.getState().getSelected(clientNumericId);
    const modes = analysisSelection
      .map((id) => ANALYSIS_OPTIONS.find((option) => option.id === id)?.label ?? id)
      .filter((label) => typeof label === "string" && label.trim().length > 0);
    const trimmedNotes = introNotes.trim();
    setNotes(introNotes);
    const { success, persistedDoc } = await generate(
      selectedIds,
      trimmedNotes.length ? trimmedNotes : introNotes,
      {
        analysisModes: modes,
      }
    );
    if (!success) return;
    if (persistedDoc) {
      setStableDoc(persistedDoc);
    }
    setShowIntroExperience(false);
    setIntroStage("collect");
    setAnalysisSelection([]);
    setIntroNotes("");
    if (typeof window !== "undefined") {
      window.localStorage.setItem(introStorageKey, "seen");
    }
  }, [
    introHasContext,
    analysisSelection,
    clientNumericId,
    introNotes,
    generate,
    introStorageKey,
    setNotes,
    setStableDoc,
  ]);

  const {
    publish: publishChat,
    canPublish: canPublishChat,
    publishing: publishingChat,
    save: saveChat,
    saving: savingChat,
    toast: docToast,
  } = useWorkspaceDocumentActions({
    document: docForActions,
    clientId: workspace?.client_id ?? null,
    workspaceId,
    collabWorkspaceId: workspace?.linked_workspace_id ?? null,
    documentName: selectedName,
  });

  const prevGeneratingRef = useRef(false);
  useEffect(() => {
    const prev = prevGeneratingRef.current;
    if (!prev && generating) {
      window.dispatchEvent(new CustomEvent("generate-proposal:start"));
      window.dispatchEvent(new CustomEvent("ai-generating-start"));
    }
    if (prev && !generating) {
      const ok = !generatorError;
      window.dispatchEvent(new CustomEvent("generate-proposal:done", { detail: { ok } }));
      window.dispatchEvent(new CustomEvent("ai-generating-done", { detail: { ok } }));
      if (!ok && generatorError) {
        window.dispatchEvent(
          new CustomEvent("generate-proposal:error", { detail: { message: generatorError } })
        );
      }
    }
    prevGeneratingRef.current = generating;
  }, [generating, generatorError]);

  useEffect(() => {
    if (!generatorResult || generatorError) return;
    setChatDraft("");
  }, [generatorResult, generatorError]);

  const handleComposerChange = useCallback((value: string) => {
    setChatDraft(value);
  }, []);

  const handleComposerSubmit = useCallback(async () => {
    const value = chatDraft.trim();
    if (!value || generating) return;
    const userMessage = createChatMessage("user", value);
    const updatedMessages = [...chatMessages, userMessage];
    const transcript = buildChatTranscript(updatedMessages);
    setChatMessages(updatedMessages);
    setNotes(transcript);
    const selectedIds = useAnalysisSelection.getState().getSelected(clientNumericId);
    const { persistedDoc } = await generate(selectedIds, transcript);
    if (persistedDoc) {
      setStableDoc(persistedDoc);
    }
    setChatDraft("");
  }, [chatMessages, chatDraft, generating, generate, clientNumericId, setNotes, setStableDoc]);

  const handleNewChat = useCallback(() => {
    setChatMessages([]);
    setProposalNameInput("");
    setNotes("");
    setChatDraft("");
    setStableDoc(null);
    setDocumentHistory([]);
    setIntroNotes("");
    setAnalysisSelection([]);
    setShowIntroExperience(true);
    setIntroStage("collect");
    lastRenderedDocIdRef.current = null;
    if (typeof window === "undefined") return;
    window.dispatchEvent(
      new CustomEvent("workspace:new-proposal", {
        detail: { workspaceId },
      })
    );
  }, [setNotes, workspaceId]);

  const handleSaveChat = useCallback(() => {
    saveChat(proposalNameInput);
  }, [proposalNameInput, saveChat]);

  const handlePublishChat = useCallback(() => {
    publishChat();
  }, [publishChat]);

  const isLoading = loading && !hydrated;
  const previewDoc = useMemo<WorkspaceAIDocument | null>(() => {
    if (activeDoc || !generatorResult || generatorError || generatorPersistedDoc) return null;
    const sections = extractSectionsFromResult(generatorResult);
    if (!sections) return null;
    return {
      id: `preview-${generatorResult?.id ?? Date.now()}`,
      workspace_id: workspaceId,
      model: generatorResult?.model ?? null,
      notes_text: notes,
      sections,
      created_at: new Date().toISOString(),
      status: "draft",
      published_workspace_id: null,
      approved_by: null,
      approved_at: null,
      published_at: null,
    };
  }, [activeDoc, generatorResult, generatorError, workspaceId, notes, generatorPersistedDoc]);

  const displayDoc = previewDoc ?? stableDoc;
  const hasAnyDocument = documentHistory.length > 0 || Boolean(previewDoc);
  const contextLabel = selectedCount ? `${selectedCount} fuentes activas` : "Contexto general";

  useEffect(() => {
    if (!displayDoc) return;
    if (displayDoc.id === lastRenderedDocIdRef.current) return;
    lastRenderedDocIdRef.current = displayDoc.id;
    const text = serializeDocumentContent(displayDoc);
    if (!text) return;
    setChatMessages((prev) => [...prev, createChatMessage("assistant", text)]);
    if (!proposalNameInput.trim()) {
      const fallbackName =
        selectedName ??
        `Propuesta - ${new Date(displayDoc.created_at).toLocaleDateString("es-AR")}`;
      setProposalNameInput(fallbackName);
    }
  }, [displayDoc, selectedName, proposalNameInput]);
  const hasStoredDoc = Boolean(docForActions);
  const canSaveChat = hasStoredDoc;
  const canPublishAction = hasStoredDoc && canPublishChat;

  if (!mounted) {
    return (
      <div className="p-6 text-muted-foreground" suppressHydrationWarning>
        Cargando workspace.
      </div>
    );
  }

  if (isLoading) return <div className="p-6 text-muted-foreground">Cargando workspace.</div>;
  if (error || !workspace) return <div className="p-6 text-red-600">No se pudo cargar el workspace.</div>;
  if (showIntroExperience) {
    return (
      <WorkspaceIntroExperience
        stage={introStage}
        workspaceName={workspace.title || "Workspace"}
        notes={introNotes}
        onNotesChange={handleIntroNotesChange}
        onSubmitNotes={handleIntroSubmitNotes}
        onContinue={handleIntroContinue}
        onBack={handleIntroBack}
        onSkip={handleIntroSkip}
        onGenerate={handleAnalysisGenerate}
        analysisOptions={ANALYSIS_OPTIONS}
        selectedAnalyses={analysisSelection}
        onToggleAnalysis={handleAnalysisToggle}
        canContinue={introHasContext}
        canGenerate={introHasContext && analysisSelection.length > 0}
        generating={generating}
        selectedFileCount={selectedCount}
        clientId={clientNumericId}
        generatorError={generatorError}
      />
    );
  }

  return (
    <div className="relative min-h-screen bg-[#0b0f14] text-neutral-100" style={layoutVars}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.08),transparent_70%)]" />

      <div className="mr-0 min-h-screen overflow-hidden lg:mr-[360px]">
        <div className="flex min-h-screen flex-col">
          <div className="flex-1 overflow-y-auto scrollbar-none">
            <div className="mx-auto max-w-4xl px-8 pt-6 pb-[320px] space-y-8">
              <header className="sticky top-0 z-20 flex flex-wrap items-center gap-4 rounded-3xl border border-white/5 bg-gradient-to-r from-[#0b121b]/85 via-[#080d14]/80 to-[#05080d]/70 px-6 py-5 shadow-[0_25px_60px_rgba(5,8,13,0.65)] backdrop-blur-lg">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-neutral-500">Workspace</p>
                  <h1 className="mt-2 text-xl font-semibold tracking-tight text-neutral-100">
                    {workspace.title || "Workspace"}
                  </h1>
                </div>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-200">
                  {workspace.status ?? "Activo"}
                </span>
                <div className="ml-auto flex flex-wrap gap-4 text-xs text-neutral-500">
                  <span>
                    {workspace.updated_at
                      ? new Date(workspace.updated_at).toLocaleDateString("es-AR", { day: "2-digit", month: "short", year: "numeric" })
                      : "Sin fecha"}
                  </span>
                  <span>ID {workspace.id}</span>
                </div>
              </header>

              <section className="space-y-6 pb-24">
                {hasAnyDocument ? (
                  <>
                    {documentHistory.map((doc) => (
                      <article
                        key={doc.id}
                        className="rounded-3xl border border-neutral-800 bg-[#10161e] px-8 py-8 shadow-[0_0_10px_rgba(0,0,0,0.35)]"
                      >
                        <GenerativeWorkspace document={doc} contextLabel={contextLabel} />
                      </article>
                    ))}
                    {previewDoc ? (
                      <article className="rounded-3xl border border-neutral-700/70 bg-[#111923] px-8 py-8 shadow-[0_0_10px_rgba(0,0,0,0.45)]">
                        <GenerativeWorkspace document={previewDoc} contextLabel={contextLabel} />
                      </article>
                    ) : null}
                  </>
                ) : (
                  <div className="rounded-3xl border border-neutral-800 bg-[#10161e] px-8 py-8 shadow-[0_0_10px_rgba(0,0,0,0.35)]">
                    <div className="space-y-4 text-sm text-neutral-400">
                      <h2 className="text-base font-semibold text-neutral-100">Instrucciones</h2>
                      <p className="leading-relaxed">
                        Contale a la IA qué necesitás usando la barra inferior. Adjuntá archivos relevantes desde el panel derecho para dar contexto.
                      </p>
                      <ul className="space-y-2">
                        <li>1. Contá el objetivo o pregunta.</li>
                        <li>2. Seleccioná archivos relevantes en “Fuentes”.</li>
                        <li>3. Enviá el prompt para ejecutar la IA.</li>
                        <li>4. Revisá la respuesta en este panel.</li>
                      </ul>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      </div>

      <aside className="fixed right-0 top-0 bottom-0 hidden w-[360px] border-l border-neutral-800 bg-[#0d1117]/90 backdrop-blur-md shadow-[0_25px_60px_rgba(0,0,0,0.45)] lg:flex">
        <div className="flex w-full flex-col gap-5 overflow-y-auto px-5 py-10 scrollbar-none">
          <WorkspaceChatHistory workspaceId={workspaceId} />
          <WorkspaceChatActions
            onNew={handleNewChat}
            onSave={handleSaveChat}
            onPublish={handlePublishChat}
            proposalName={proposalNameInput}
            onProposalNameChange={setProposalNameInput}
            canSave={canSaveChat}
            saving={savingChat}
            canPublish={canPublishAction}
            publishing={publishingChat}
            showPublishHint={!canPublishChat}
            toast={docToast}
          />
          <div className="space-y-2 rounded-2xl border border-neutral-800 bg-[#10161e] px-4 py-4 text-white/70 shadow-sm">
            <p className="text-[11px] uppercase tracking-[0.28em] text-neutral-400">Fuentes</p>
            <p className="text-xs text-neutral-400">
              Gestioná tus archivos y mantené sincronizada la información que recibe la IA.
            </p>
            <div
              id="workspace-files-panel"
              className="rounded-2xl border border-neutral-800 bg-[#0d141c] p-3"
            >
              <WorkspaceFilesPanel clientId={workspace.client_id} />
            </div>
          </div>

          <div className="rounded-2xl border border-neutral-800 bg-[#10161e] px-4 py-4 text-xs text-white/80 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-neutral-400">Fuentes activas</p>
            <p className="mt-2 text-neutral-300">
              {selectedCount === 0
                ? "No seleccionaste archivos."
                : `${selectedCount} archivo(s) se enviarán al webhook.`}
            </p>
          </div>
        </div>
      </aside>

      <div className="fixed inset-x-0 bottom-0 z-40 pointer-events-none">
        <div className="pointer-events-auto w-full px-4 sm:px-6 lg:px-8 lg:pr-[360px]">
          <div className="mx-auto max-w-4xl py-4">
            <div className="rounded-3xl border border-white/5 bg-black/40 px-4 py-3 shadow-[0_20px_45px_rgba(3,6,12,0.55)] backdrop-blur">
              <WorkspaceComposer
                value={chatDraft}
                onChange={handleComposerChange}
                onSubmit={handleComposerSubmit}
                sending={generating}
                placeholder="¿Qué te gustaría trabajar hoy?"
                onAttach={() =>
                  document
                    .getElementById("workspace-files-panel")
                    ?.scrollIntoView({ behavior: "smooth", block: "center" })
                }
              />
              {generatorError ? (
                <p className="mt-2 text-sm text-red-400">Error: {generatorError}</p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function serializeDocumentContent(doc: WorkspaceAIDocument | null): string | null {
  if (!doc || !doc.sections) return null;
  const { sections } = doc;

  if (typeof sections === "string") {
    const trimmed = sections.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  const chunks: string[] = [];

  if (Array.isArray(sections)) {
    sections.forEach((section) => {
      if (!section) return;
      if (section.title) chunks.push(section.title);
      const content = section.content;
      if (Array.isArray(content)) {
        content.forEach((item) => {
          if (typeof item === "string") {
            const text = item.trim();
            if (text) chunks.push(text);
          } else if (item && typeof item === "object" && "text" in item) {
            const text = String((item as Record<string, unknown>).text ?? "").trim();
            if (text) chunks.push(text);
          }
        });
      } else if (typeof content === "string") {
        const text = content.trim();
        if (text) chunks.push(text);
      }
    });
  } else if (typeof sections === "object") {
    Object.entries(sections as Record<string, unknown>).forEach(([key, value]) => {
      if (!value) return;
      chunks.push(key);
      if (Array.isArray(value)) {
        value.forEach((item) => {
          const text = String(item).trim();
          if (text) chunks.push(text);
        });
      } else {
        const text = String(value).trim();
        if (text) chunks.push(text);
      }
    });
  }

  const serialized = chunks.join("\n").trim();
  return serialized.length > 0 ? serialized : null;
}

function createChatMessage(role: "user" | "assistant", text: string): ChatMessage {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${role}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return {
    id,
    role,
    text,
    timestamp: Date.now(),
  };
}

function buildChatTranscript(messages: ChatMessage[]): string {
  if (!messages.length) return "";
  return messages
    .map((message, index) => {
      const speaker = message.role === "user" ? "Usuario" : "IA";
      return `${speaker} ${index + 1}: ${message.text}`;
    })
    .join("\n");
}

function extractSectionsFromResult(result: unknown): WorkspaceAIDocument["sections"] | null {
  if (!result) return null;
  if (typeof result === "string") {
    const trimmed = result.trim();
    return trimmed.length ? trimmed : null;
  }
  if (isRecord(result) && "persistedDoc" in result && result.persistedDoc) {
    const doc = result.persistedDoc as WorkspaceAIDocument | null;
    if (doc?.sections) return doc.sections;
  }
  if (isRecord(result) && "sections" in result && result.sections) {
    return result.sections as WorkspaceAIDocument["sections"];
  }

  const output = isRecord(result) ? (result.output as unknown) : null;
  if (!output) return null;

  if (isRecord(output) && "sections" in output && output.sections) {
    return output.sections as WorkspaceAIDocument["sections"];
  }

  if (typeof output === "string") {
    try {
      const parsed = JSON.parse(output);
      if (parsed && typeof parsed === "object" && "sections" in parsed) {
        return (parsed as { sections: WorkspaceAIDocument["sections"] }).sections;
      }
      return parsed as WorkspaceAIDocument["sections"];
    } catch {
      return output as unknown as WorkspaceAIDocument["sections"];
    }
  }

  return output as WorkspaceAIDocument["sections"];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
