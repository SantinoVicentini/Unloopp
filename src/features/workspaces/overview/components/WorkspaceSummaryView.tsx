import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AlertCircle, CalendarClock, CheckCircle2, FileText, Sparkles, Users } from "lucide-react";

import type { Workspace } from "@/types/workspace";
import { useAppStore } from "@/stores/useAppStores";

type SummaryMetric = {
  label: string;
  value: string;
  icon: ReactNode;
  accent: string;
  caption?: string;
};

type Props = {
  workspace: Workspace;
  statusLabel: string;
  lastActivity: string;
  membersText: string;
  onOpenIdeas?: () => void;
  onOpenProposals?: () => void;
};

export function WorkspaceSummaryView({
  workspace,
  statusLabel,
  lastActivity,
  membersText,
  onOpenIdeas,
  onOpenProposals,
}: Props) {
  const proposalsByClient = useAppStore((s) => s.proposals);

  const fallbackProposalsCount = useMemo(() => {
    const cid =
      typeof workspace.client_id === "number"
        ? workspace.client_id
        : Number(workspace.client_id);
    const list = proposalsByClient[cid] ?? [];
    return Array.isArray(list) ? list.length : 0;
  }, [proposalsByClient, workspace.client_id]);

  const [ideasCount, setIdeasCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        const res = await fetch(`/api/workspaces/${workspace.id}/ideas`, {
          method: "GET",
        });
        const json = await res.json();
        if (!cancelled) {
          const n = Array.isArray(json?.ideas) ? json.ideas.length : 0;
          setIdeasCount(n);
        }
      } catch {
        if (!cancelled) setIdeasCount(null);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [workspace.id]);

  const metrics = useMemo(
    () => buildWorkspaceSummaryMetrics(workspace, fallbackProposalsCount, ideasCount),
    [workspace, fallbackProposalsCount, ideasCount]
  );

  return (
    <div className="flex h-full flex-col gap-5 rounded-3xl border border-white/10 bg-white/5 p-6 text-white shadow-[0_24px_60px_rgba(15,23,42,0.55)] backdrop-blur">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/6 p-5">
          <header className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.24em] text-white/50">Resumen</p>
            <h3 className="text-xl font-semibold text-white">Estado general del proyecto</h3>
            <p className="text-sm text-white/60">
              Controla los indicadores clave antes de compartir avances con tu cliente.
            </p>
          </header>

          <div className="space-y-3">
            <SummaryHighlight
              icon={<CheckCircle2 className="h-4 w-4 text-emerald-300" />}
              label="Estado"
              value={statusLabel}
            />
            <SummaryHighlight
              icon={<CalendarClock className="h-4 w-4 text-sky-300" />}
              label="Ultima actividad"
              value={lastActivity}
            />
            <SummaryHighlight
              icon={<Users className="h-4 w-4 text-indigo-200" />}
              label="Equipo"
              value={membersText}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className={`flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/6 p-4 shadow-[0_18px_40px_rgba(15,23,42,0.45)] ${
                metric.label === "Propuestas" && onOpenProposals
                  ? "cursor-pointer hover:bg-white/10"
                  : metric.label === "Ideas IA" && onOpenIdeas
                    ? "cursor-pointer hover:bg-white/10"
                    : ""
              }`}
              onClick={() => {
                if (metric.label === "Propuestas" && onOpenProposals) onOpenProposals();
                if (metric.label === "Ideas IA" && onOpenIdeas) onOpenIdeas();
              }}
            >
              <div
                className={
                  "inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br " +
                  metric.accent
                }
              >
                {metric.icon}
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-white/50">
                  {metric.label}
                </p>
                <p className="text-2xl font-semibold text-white">{metric.value}</p>
              </div>
              {metric.caption ? <p className="text-xs text-white/60">{metric.caption}</p> : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SummaryHighlight({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/80">
        {icon}
      </div>
      <div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-white/50">{label}</p>
        <p className="text-sm font-semibold text-white">{value}</p>
      </div>
    </div>
  );
}

function buildWorkspaceSummaryMetrics(
  workspace: Workspace,
  proposalsOverride?: number | null,
  ideasOverride?: number | null
): SummaryMetric[] {
  const summary =
    (workspace.summary as Record<string, unknown> | null | undefined) ?? {};

  const proposals =
    typeof proposalsOverride === "number"
      ? proposalsOverride
      : typeof summary["proposalsCount"] === "number"
        ? (summary["proposalsCount"] as number)
        : null;

  const aiSuggestionsSource =
    typeof ideasOverride === "number"
      ? ideasOverride
      : typeof summary["aiInsightsCount"] === "number"
        ? summary["aiInsightsCount"]
        : typeof summary["suggestionsCount"] === "number"
          ? summary["suggestionsCount"]
          : null;

  const pendingItems =
    typeof summary["pendingItems"] === "number"
      ? summary["pendingItems"]
      : typeof summary["pendingTasks"] === "number"
        ? summary["pendingTasks"]
        : null;

  const progressPercent =
    typeof summary["progressPercent"] === "number"
      ? summary["progressPercent"]
      : typeof summary["progress"] === "number"
        ? summary["progress"]
        : null;

  const metrics: SummaryMetric[] = [
    {
      label: "Propuestas",
      value: proposals != null ? String(proposals) : "Sin datos",
      icon: <FileText className="h-4 w-4 text-sky-200" />,
      accent: "from-sky-400/25 via-sky-300/20 to-sky-200/10",
      caption:
        proposals != null
          ? "Total de propuestas compartidas con el cliente."
          : "Aun no registraste propuestas para este workspace.",
    },
    {
      label: "Ideas IA",
      value: aiSuggestionsSource != null ? String(aiSuggestionsSource) : "0",
      icon: <Sparkles className="h-4 w-4 text-amber-200" />,
      accent: "from-amber-400/25 via-amber-300/20 to-amber-200/10",
      caption:
        aiSuggestionsSource && aiSuggestionsSource > 0
          ? "Ideas guardadas desde la IA para este proyecto."
          : "Aun no generaste ideas con IA en este workspace.",
    },
    {
      label: "Pendientes",
      value: pendingItems != null ? String(pendingItems) : "Sin datos",
      icon: <AlertCircle className="h-4 w-4 text-rose-200" />,
      accent: "from-rose-400/25 via-rose-300/20 to-rose-200/10",
      caption:
        pendingItems != null
          ? "Acciones pendientes marcadas en el backlog."
          : "No registraste pendientes para este workspace.",
    },
    {
      label: "Avance",
      value:
        progressPercent != null
          ? `${Math.round(progressPercent)}%`
          : "Sin datos",
      icon: <CheckCircle2 className="h-4 w-4 text-emerald-200" />,
      accent: "from-emerald-400/25 via-emerald-300/20 to-emerald-200/10",
      caption:
        progressPercent != null
          ? "Porcentaje de avance agregado manualmente o por IA."
          : "Define un porcentaje de progreso para seguirlo acá.",
    },
  ];

  return metrics;
}
