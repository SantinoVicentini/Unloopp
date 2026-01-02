"use client";

import { ArrowLeft, CheckCircle2, Sparkles } from "lucide-react";

import { WorkspaceComposer } from "./WorkspaceComposer";
import WorkspaceFilesPanel from "@/features/workspaces/shared/components/WorkspaceFilesPanel";
import type { AnalysisOption } from "@/features/workspaces/ai/constants/analysisOptions";

export type WorkspaceIntroStage = "collect" | "analysis";

type WorkspaceIntroExperienceProps = {
  stage: WorkspaceIntroStage;
  workspaceName: string;
  notes: string;
  onNotesChange: (value: string) => void;
  onSubmitNotes: (value: string) => void;
  onContinue: () => void;
  onBack: () => void;
  onSkip: () => void;
  onGenerate: () => void;
  analysisOptions: AnalysisOption[];
  selectedAnalyses: string[];
  onToggleAnalysis: (id: string) => void;
  canContinue: boolean;
  canGenerate: boolean;
  generating: boolean;
  selectedFileCount: number;
  clientId: number;
  generatorError?: string | null;
};

export function WorkspaceIntroExperience({
  stage,
  workspaceName,
  notes,
  onNotesChange,
  onSubmitNotes,
  onContinue,
  onBack,
  onSkip,
  onGenerate,
  analysisOptions,
  selectedAnalyses,
  onToggleAnalysis,
  canContinue,
  canGenerate,
  generating,
  selectedFileCount,
  clientId,
  generatorError,
}: WorkspaceIntroExperienceProps) {
  return (
    <div className="relative min-h-screen bg-[#06090f] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(14,116,144,0.15),transparent_70%)]" />
      <div className="relative mx-auto max-w-5xl px-6 py-10 space-y-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.32em] text-white/50">
              Setup inicial
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-white">{workspaceName}</h1>
            <p className="mt-1 text-sm text-white/60">
              Prepara las notas y archivos antes de pedirle algo a la IA.
            </p>
            <StepIndicator stage={stage} />
          </div>
          <button
            type="button"
            onClick={onSkip}
            className="rounded-full border border-white/20 px-4 py-2 text-sm text-white/70 transition hover:border-white/50 hover:text-white"
          >
            Entrar sin generar
          </button>
        </header>

        {stage === "collect" ? (
          <CollectStep
            notes={notes}
            onNotesChange={onNotesChange}
            onSubmitNotes={onSubmitNotes}
            onContinue={onContinue}
            canContinue={canContinue}
            generating={generating}
            clientId={clientId}
            selectedFileCount={selectedFileCount}
          />
        ) : (
          <AnalysisStep
            notes={notes}
            selectedAnalyses={selectedAnalyses}
            analysisOptions={analysisOptions}
            onToggleAnalysis={onToggleAnalysis}
            onBack={onBack}
            onGenerate={onGenerate}
            canGenerate={canGenerate}
            generating={generating}
            selectedFileCount={selectedFileCount}
          />
        )}

        {generatorError ? (
          <p className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            Error: {generatorError}
          </p>
        ) : null}
      </div>
    </div>
  );
}

type CollectStepProps = {
  notes: string;
  onNotesChange: (value: string) => void;
  onSubmitNotes: (value: string) => void;
  onContinue: () => void;
  canContinue: boolean;
  generating: boolean;
  clientId: number;
  selectedFileCount: number;
};

function CollectStep({
  notes,
  onNotesChange,
  onSubmitNotes,
  onContinue,
  canContinue,
  generating,
  clientId,
  selectedFileCount,
}: CollectStepProps) {
  const filesPanelId = "workspace-intro-files-panel";

  return (
    <section className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-[0_30px_80px_rgba(2,6,23,0.35)]">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Sparkles className="h-4 w-4 text-emerald-300" />
          Notas iniciales
        </div>
        <p className="mt-2 text-sm text-white/60">
          Escribi un resumen de la situacion, preguntas o pedidos puntuales.
        </p>

        <div className="mt-4">
          <WorkspaceComposer
            value={notes}
            onChange={onNotesChange}
            onSubmit={async (value) => {
              onSubmitNotes(value);
              if (canContinue) onContinue();
            }}
            sending={generating}
            clearOnSubmit={false}
            placeholder="Ej: necesitamos resumir la investigacion de mercado para presentar manana."
            onAttach={() => {
              const el = document.getElementById(filesPanelId);
              el?.scrollIntoView({ behavior: "smooth", block: "center" });
            }}
          />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-white/60">
            {selectedFileCount === 0
              ? "todavia no seleccionaste archivos."
              : `${selectedFileCount} archivo(s) listos para usar.`}
          </div>
          <button
            type="button"
            onClick={onContinue}
            disabled={!canContinue || generating}
            className="inline-flex items-center gap-2 rounded-full bg-white/90 px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            Elegir tipo de analisis
          </button>
        </div>
      </div>

      <div
        id={filesPanelId}
        className="rounded-3xl border border-white/10 bg-[#0b131e] p-5 shadow-[0_30px_80px_rgba(2,6,23,0.35)]"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-white">Archivos y fuentes</p>
            <p className="text-xs text-white/60">
              Subi documentos o selecciona los ya cargados.
            </p>
          </div>
          <span className="rounded-full border border-white/15 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-white/50">
            Paso 1
          </span>
        </div>
        <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-3">
          <WorkspaceFilesPanel clientId={clientId} />
        </div>
      </div>
    </section>
  );
}

type AnalysisStepProps = {
  notes: string;
  selectedAnalyses: string[];
  analysisOptions: AnalysisOption[];
  onToggleAnalysis: (id: string) => void;
  onBack: () => void;
  onGenerate: () => void;
  canGenerate: boolean;
  generating: boolean;
  selectedFileCount: number;
};

function AnalysisStep({
  notes,
  selectedAnalyses,
  analysisOptions,
  onToggleAnalysis,
  onBack,
  onGenerate,
  canGenerate,
  generating,
  selectedFileCount,
}: AnalysisStepProps) {
  return (
    <section className="space-y-6 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-[0_30px_80px_rgba(2,6,23,0.35)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-white">Tipo de analisis</p>
          <p className="text-xs text-white/60">
            Elegi mas de uno para que la IA adapte el enfoque.
          </p>
        </div>
        <span className="rounded-full border border-white/15 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-white/50">
          Paso 2
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {analysisOptions.map((option) => {
          const selected = selectedAnalyses.includes(option.id);
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onToggleAnalysis(option.id)}
              className={`flex h-full flex-col rounded-2xl border px-4 py-4 text-left transition ${
                selected
                  ? "border-emerald-300/60 bg-emerald-300/10 text-white"
                  : "border-white/15 bg-black/10 text-white/80 hover:border-white/40"
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-semibold">
                {selected ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                ) : (
                  <span className="h-4 w-4 rounded-full border border-white/30" />
                )}
                {option.label}
              </div>
              <p className="mt-2 text-xs text-white/70">{option.description}</p>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-white/10 bg-black/30 p-4 text-sm text-white/70">
        <p className="font-semibold text-white">Contexto seleccionado</p>
        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs">
          <li>
            {notes.trim()
              ? `${Math.min(notes.trim().length, 280)} caracteres de notas iniciales.`
              : "Sin notas todavia."}
          </li>
          <li>
            {selectedFileCount === 0
              ? "No hay archivos adjuntos."
              : `${selectedFileCount} archivo(s) se enviaran al webhook.`}
          </li>
        </ul>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm text-white/70 transition hover:border-white/50 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver
        </button>
        <button
          type="button"
          onClick={onGenerate}
          disabled={!canGenerate || generating}
          className="inline-flex items-center gap-2 rounded-full bg-white/90 px-6 py-2 text-sm font-semibold text-slate-900 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {generating ? "Generando..." : "Ejecutar analisis"}
        </button>
      </div>
    </section>
  );
}

function StepIndicator({ stage }: { stage: WorkspaceIntroStage }) {
  return (
    <div className="mt-4 flex items-center gap-4 text-[11px] uppercase tracking-[0.32em] text-white/35">
      <span className={stage === "collect" ? "text-white" : ""}>1. Contexto</span>
      <span className="h-px flex-1 bg-white/20" />
      <span className={stage === "analysis" ? "text-white" : ""}>2. analisis</span>
      <span className="h-px flex-1 bg-white/20" />
      <span className="text-white/30">3. Canvas</span>
    </div>
  );
}
