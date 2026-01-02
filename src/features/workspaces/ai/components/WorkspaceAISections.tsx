import { FileText, HelpCircle, Lightbulb } from "lucide-react";
import { SectionCard } from "./SectionCard";
import { SectionList } from "./SectionList";
import type { SectionsByKey } from "../utils/sections";

type WorkspaceAISectionsProps = {
  sections: SectionsByKey;
};

export function WorkspaceAISections({ sections }: WorkspaceAISectionsProps) {
  const resumen = sections.resumen;
  const alcance = sections.alcance;
  const preguntas = sections.preguntas;
  const ideas = sections.ideas;
  const extra = sections.extra;

  return (
    <>
      {resumen && (
        <SectionCard title="Resumen">
          <div className="flex gap-3">
            <FileText className="h-4 w-4 mt-[2px] opacity-70" />
            <p className="text-sm leading-relaxed text-foreground/90">
              {typeof resumen.content === "string" ? resumen.content : ""}
            </p>
          </div>
        </SectionCard>
      )}

      {alcance && Array.isArray(alcance.content) && (
        <SectionCard title="Alcance">
          <SectionList items={alcance.content} />
        </SectionCard>
      )}

      {preguntas && Array.isArray(preguntas.content) && (
        <SectionCard title="Preguntas clave">
          <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
            <HelpCircle className="h-4 w-4" />
            Sugerencias para alinear expectativas con el cliente.
          </div>
          <SectionList items={preguntas.content} />
        </SectionCard>
      )}

      {ideas && Array.isArray(ideas.content) && (
        <SectionCard title="Ideas y oportunidades">
          <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
            <Lightbulb className="h-4 w-4" />
            Puntos para diferenciar y aportar valor.
          </div>
          <SectionList items={ideas.content} />
        </SectionCard>
      )}

      {extra && (
        <SectionCard title="Extra">
          <p className="text-sm leading-relaxed text-foreground/90">
            {typeof extra.content === "string" ? extra.content : ""}
          </p>
        </SectionCard>
      )}
    </>
  );
}
