"use client";

import type { ReactNode } from "react";
import { UploadCloud, Link2 } from "lucide-react";

type SourceItem = {
  id: string;
  name: string;
  meta?: string;
  icon?: ReactNode;
};

type WorkspaceSourcesPanelProps = {
  onUpload?: () => void;
  sources?: SourceItem[];
  related?: SourceItem[];
};

export function WorkspaceSourcesPanel({
  onUpload,
  sources = [],
  related = [],
}: WorkspaceSourcesPanelProps) {
  return (
    <aside className="flex h-full flex-col gap-4 rounded-[28px] border border-white/10 bg-white/5 p-4 text-white shadow-[0_30px_70px_rgba(15,23,42,0.55)] backdrop-blur">
      <div className="rounded-2xl border border-dashed border-white/15 bg-black/20 p-4 text-center">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
          <UploadCloud className="h-5 w-5 text-white/80" />
        </div>
        <p className="text-sm font-semibold text-white">
          Seleccioná fuentes
        </p>
        <p className="mt-1 text-xs text-white/60">
          Conecta archivos o notas para que el asistente los use en el contexto.
        </p>
        <div className="mt-4 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={onUpload}
            className="rounded-full border border-white/20 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-white/70 transition hover:border-white/40 hover:text-white"
          >
            Subir archivo
          </button>
          <button
            type="button"
            className="rounded-full border border-transparent px-3 py-1.5 text-xs text-white/70 transition hover:text-white"
          >
            Ver existentes
          </button>
        </div>
      </div>

      <PanelSection title="Fuentes conectadas" emptyLabel="Todavía no hay archivos vinculados.">
        {sources.map((item) => (
          <SourceRow key={item.id} {...item} />
        ))}
      </PanelSection>

      <PanelSection title="Relacionados" emptyLabel="La IA mostrará referencias acá.">
        {related.map((item) => (
          <SourceRow key={item.id} icon={<Link2 className="h-3.5 w-3.5" />} {...item} />
        ))}
      </PanelSection>
    </aside>
  );
}

function PanelSection({
  title,
  emptyLabel,
  children,
}: {
  title: string;
  emptyLabel: string;
  children: ReactNode;
}) {
  const isEmpty = Array.isArray(children)
    ? (children as unknown[]).length === 0
    : !children;
  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <h3 className="text-xs font-semibold uppercase tracking-[0.24em] text-white/60">
        {title}
      </h3>
      <div className="mt-3 space-y-2 text-sm text-white/80">
        {isEmpty ? <p className="text-xs text-white/40">{emptyLabel}</p> : children}
      </div>
    </section>
  );
}

function SourceRow({
  name,
  meta,
  icon,
}: {
  name: string;
  meta?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/25 px-3 py-2">
      <div className="flex items-center gap-2">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-white/80">
          {icon ?? name.charAt(0).toUpperCase()}
        </span>
        <div className="flex flex-col">
          <span className="text-sm font-medium text-white">{name}</span>
          {meta ? <span className="text-[11px] text-white/50">{meta}</span> : null}
        </div>
      </div>
    </div>
  );
}
