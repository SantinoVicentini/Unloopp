import clsx from "clsx";
import { Sparkles } from "lucide-react";

import GenerateProposalWrapper from "@/components/clients/GenerateProposalWrapper";
import AnalysisFilePicker from "@/features/workspaces/shared/components/AnalysisFilePicker";

interface EmptyWorkspaceContentProps {
  clientId: number | string;
  workspaceId: string;
  triggerGenerate: () => void;
  variant?: "light" | "dark";
}

export function EmptyWorkspaceContent({
  clientId,
  workspaceId,
  triggerGenerate,
  variant = "light",
}: EmptyWorkspaceContentProps) {
  const isDark = variant === "dark";

  const supportingCard = clsx(
    "rounded-2xl border shadow-sm",
    isDark
      ? "border-white/10 bg-white/[0.05] text-white"
      : "border-slate-200/60 bg-card text-foreground"
  );

  const mutedText = isDark ? "text-white/70" : "text-muted-foreground";

  const noteCard = clsx(
    "overflow-hidden rounded-3xl border shadow-xl ring-1 ring-black/5",
    isDark
      ? "border-white/10 bg-white/[0.04] text-white backdrop-blur-sm"
      : "border-slate-200 bg-white text-slate-900"
  );

  const noteHeader = clsx(
    "border-b px-6 py-5",
    isDark ? "border-white/10 bg-white/10" : "border-slate-200 bg-slate-50"
  );

  const noteBody = "flex-1 px-6 py-6";

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <section className={clsx(noteCard, "min-h-[420px]")}>
        <div className="flex h-full flex-col">
          <header className={noteHeader}>
            <h3 className="text-lg font-semibold">Notas y propuesta</h3>
            <p className={clsx("mt-2 text-sm leading-relaxed", mutedText)}>
              Escribi sin limites como si fuera tu bloc de notas. Estas ideas se guardan
              automaticamente para que puedas transformarlas en una propuesta cuando estes
              listo.
            </p>
          </header>
          <div className={clsx(noteBody, "flex-1")}>
            <GenerateProposalWrapper
              clientId={String(clientId)}
              workspaceId={workspaceId}
              externalTrigger
              variant={variant}
              textareaClassName="min-h-[340px] lg:min-h-[420px]"
            />
          </div>
        </div>
      </section>

      <div className="space-y-4">
        <section className={clsx(supportingCard, "p-5")}>
          <h3 className="text-base font-semibold">Como empezar</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {[
              "Subi los archivos clave del proyecto.",
              "Selecciona los documentos que queres analizar con IA.",
              "Deja notas extensas para guiar la siguiente propuesta.",
              "Genera requisitos y objetivos cuando estes listo.",
            ].map((step, index) => (
              <li key={step} className="flex items-start gap-3">
                <span className="mt-1 h-2.5 w-2.5 rounded-full bg-white/40" />
                <span className={mutedText}>
                  <span className="font-medium text-foreground">
                    {index + 1}.
                  </span>{" "}
                  {step}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className={clsx(supportingCard, "p-5")}>
          <h3 className="text-base font-semibold">Elegir archivos a analizar</h3>
          <p className={clsx("mb-4 mt-1 text-sm", mutedText)}>
            Selecciona los documentos que queres incluir en la proxima version generada
            por IA.
          </p>
          <AnalysisFilePicker clientId={clientId} />
        </section>

        <section className={clsx(supportingCard, "p-5")}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-base font-semibold">
                ¿Listo para generar la propuesta?
              </p>
              <p className={clsx("text-sm", mutedText)}>
                Podes iterar todas las veces necesarias junto a tu cliente.
              </p>
            </div>
            <button
              type="button"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(90deg,#2563EB_0%,#60A5FA_100%)] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 sm:w-auto"
              onClick={triggerGenerate}
            >
              <Sparkles className="h-4 w-4" />
              Generar requisitos y objetivos
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

