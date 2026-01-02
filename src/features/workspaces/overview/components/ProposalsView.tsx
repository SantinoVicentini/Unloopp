"use client";

import { useEffect, useState } from "react";

import WorkspaceAIDisplay from "@/features/workspaces/ai/WorkspaceAIDisplay";
import type { WorkspaceAIDocument } from "@/types/ai";
import { useAppStore } from "@/stores/useAppStores";

type ProposalRow = {
  id: number;
  workspace_id: string | null;
  client_id: number | null;
  output: unknown;
  created_at?: string | null;
};

function mapProposalToDoc(p: ProposalRow, fallbackWorkspaceId?: string) {
  const proposalOutput = p?.output as
    | {
        sections?: unknown;
        name?: unknown;
        title?: unknown;
        resumen?: unknown;
      }
    | undefined;

  const sections = (proposalOutput?.sections ?? proposalOutput ?? []) as WorkspaceAIDocument["sections"];
  const fromOutput =
    proposalOutput?.name ?? proposalOutput?.title ?? proposalOutput?.resumen ?? null;
  const proposalName =
    typeof fromOutput === "string" && fromOutput.trim().length > 0
      ? fromOutput.trim()
      : `Propuesta ${new Date(p.created_at ?? Date.now()).toLocaleDateString("es-AR")}`;
  const doc: WorkspaceAIDocument = {
    id: `proposal-${p.id}`,
    workspace_id: p.workspace_id ?? (fallbackWorkspaceId || ""),
    model: null,
    notes_text: null,
    sections,
    created_at: p.created_at ?? new Date().toISOString(),
    status: "draft",
    published_workspace_id: null,
    approved_by: null,
    approved_at: null,
    published_at: null,
  };
  return { doc, name: proposalName };
}

type Props = {
  workspaceId: string;
  clientId: string | null;
};

export function ProposalsView({ workspaceId, clientId }: Props) {
  const clientIdNum = clientId != null ? Number(clientId) : null;
  const proposalsByClient = useAppStore((s) => s.proposals);
  const list: ProposalRow[] =
    (clientIdNum != null && proposalsByClient[clientIdNum]) || [];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index >= list.length) {
      setIndex(Math.max(0, list.length - 1));
    }
  }, [list.length, index]);

  const selected = list.length > 0 ? list[index] : null;
  const { doc, name } = selected
    ? mapProposalToDoc(selected, workspaceId)
    : ({ doc: null, name: null } as { doc: WorkspaceAIDocument | null; name: string | null });

  return (
    <div className="flex h-full min-h-0 gap-6">
      <div className="w-full max-w-xs flex-shrink-0 rounded-2xl border border-white/10 bg-white/6 p-4">
        <header className="mb-3">
          <p className="text-[11px] uppercase tracking-[0.2em] text-white/50">Propuestas</p>
          <h4 className="text-sm font-semibold text-white">{list.length} guardadas</h4>
        </header>
        {list.length === 0 ? (
          <div className="text-sm text-white/60">No hay propuestas guardadas.</div>
        ) : (
          <ul className="space-y-2">
            {list.map((proposal, i) => {
              const { name } = mapProposalToDoc(proposal, workspaceId);
              const active = i === index;
              return (
                <li key={proposal.id}>
                  <button
                    type="button"
                    className={`w-full text-left rounded-lg border px-3 py-2 text-sm transition ${
                      active
                        ? "border-white/50 bg-white/10 text-white"
                        : "border-white/10 bg-white/5 text-white/80 hover:border-white/30 hover:bg-white/10"
                    }`}
                    title={name}
                    onClick={() => setIndex(i)}
                  >
                    <div className="truncate">{name}</div>
                    <div className="text-xs text-white/60">
                      {proposal.created_at
                        ? new Date(proposal.created_at).toLocaleDateString("es-AR")
                        : "Sin fecha"}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="flex-1 min-h-0 rounded-2xl border border-white/10 bg-white/6 p-5">
        {selected && doc ? (
          <>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">{name}</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="rounded-full border border-white/20 px-3 py-1.5 text-sm text-white/80 hover:border-white/50 hover:bg-white/10"
                  onClick={() => setIndex((i) => Math.max(0, i - 1))}
                  disabled={index <= 0}
                >
                  Anterior
                </button>
                <button
                  type="button"
                  className="rounded-full border border-white/20 px-3 py-1.5 text-sm text-white/80 hover:border-white/50 hover:bg-white/10"
                  onClick={() => setIndex((i) => Math.min(list.length - 1, i + 1))}
                  disabled={index >= list.length - 1}
                >
                  Siguiente
                </button>
              </div>
            </div>
            <div className="min-h-0">
              <div className="max-h-[70vh] overflow-y-auto pr-1">
                <WorkspaceAIDisplay
                  doc={doc}
                  name={name ?? undefined}
                  allowPublish={false}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="text-sm text-white/70">Selecciona una propuesta para verla.</div>
        )}
      </div>
    </div>
  );
}
