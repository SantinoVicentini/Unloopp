"use client";

import { Copy, MessageSquare, ThumbsUp, Wand2 } from "lucide-react";
import { useMemo } from "react";

import type { AiSection, WorkspaceAIDocument } from "@/types/ai";
import { coerceSections } from "@/features/workspaces/ai/utils/sections";

type GenerativeWorkspaceProps = {
  document: WorkspaceAIDocument;
  contextLabel?: string;
};

type NormalizedContent =
  | { kind: "raw"; text: string }
  | { kind: "sections"; sections: AiSection[] };

export function GenerativeWorkspace({ document, contextLabel }: GenerativeWorkspaceProps) {
  const normalizedContent = useMemo<NormalizedContent>(() => {
    const rawSections = document.sections;
    if (typeof rawSections === "string") {
      return { kind: "raw", text: rawSections };
    }
    return { kind: "sections", sections: coerceSections(rawSections) };
  }, [document.sections]);

  const paragraphs = useMemo(
    () =>
      normalizedContent.kind === "sections"
        ? mapSectionsToParagraphs(normalizedContent.sections)
        : [],
    [normalizedContent]
  );

  const suggestions = useMemo(
    () =>
      normalizedContent.kind === "sections"
        ? normalizedContent.sections
            .map((section) => section.title)
            .filter(Boolean)
            .slice(0, 3)
        : [],
    [normalizedContent]
  );

  return (
    <article className="space-y-6 text-sm leading-7 text-white/85">
      <header className="flex flex-wrap items-center gap-4 text-xs uppercase tracking-[0.28em] text-white/45">
        <span className="flex items-center gap-2 text-white">
          Done <span className="text-white/50">· Conversación privada</span>
        </span>
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-[11px] text-white/65">
          <Wand2 className="h-4 w-4 text-sky-300" />
          {contextLabel ?? "Contexto general"}
        </span>
      </header>

      <div className="space-y-4">
        {normalizedContent.kind === "raw" ? (
          <pre className="whitespace-pre-wrap font-sans text-sm leading-7 text-white/85">
            {normalizedContent.text}
          </pre>
        ) : (
          paragraphs.map((text, index) => <p key={`paragraph-${index}`}>{text}</p>)
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs text-white/60">
        <button className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1 transition hover:border-white/40 hover:text-white">
          <ThumbsUp className="h-3.5 w-3.5" />
          Bien
        </button>
        <button className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1 transition hover:border-white/40 hover:text-white">
          <Copy className="h-3.5 w-3.5" />
          Copiar
        </button>
        <button className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1 transition hover:border-white/40 hover:text-white">
          <MessageSquare className="h-3.5 w-3.5" />
          Comentar
        </button>
      </div>

      {suggestions.length > 0 ? (
        <div className="flex flex-wrap gap-3 text-sm text-white/75">
          {suggestions.map((title) => (
            <span key={title} className="rounded-2xl border border-white/10 px-4 py-2">
              {title}
            </span>
          ))}
        </div>
      ) : null}
    </article>
  );
}

function mapSectionsToParagraphs(sections: AiSection[]): string[] {
  const paragraphs: string[] = [];
  sections.forEach((section) => {
    if (section.title) paragraphs.push(section.title);

    if (Array.isArray(section.content)) {
      section.content.forEach((item) => {
        if (typeof item === "string") {
          paragraphs.push(item);
        } else if (item && typeof item === "object" && "text" in item) {
          paragraphs.push(String(item.text));
        }
      });
    } else if (typeof section.content === "string") {
      paragraphs.push(section.content);
    }
  });
  return paragraphs;
}
