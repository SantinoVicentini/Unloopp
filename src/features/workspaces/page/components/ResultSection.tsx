import clsx from "clsx";
import { Sparkles } from "lucide-react";

import WorkspaceAIDisplay from "@/features/workspaces/ai/WorkspaceAIDisplay";
import type { Workspace } from "@/types/workspace";
import type { WorkspaceAIDocument } from "@/types/ai";

interface ResultSectionProps {
  workspace: Workspace;
  document: WorkspaceAIDocument;
  triggerGenerate: () => void;
  documentName?: string;
  variant?: "light" | "dark";
}

export function ResultSection({
  workspace,
  document,
  triggerGenerate,
  documentName,
  variant = "light",
}: ResultSectionProps) {
  const isDark = variant === "dark";

  const wrapperClasses = clsx(
    "rounded-3xl border p-6 shadow-sm xl:col-span-12",
    isDark ? "border-white/10 bg-white/5 text-white" : "bg-card/80 text-foreground"
  );

  const labelClasses = clsx(
    "text-xs uppercase tracking-[0.2em]",
    isDark ? "text-white/60" : "text-muted-foreground"
  );

  const buttonClasses = clsx(
    "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition",
    isDark
      ? "border border-white/20 bg-white/10 text-white hover:bg-white/20"
      : "border border-white/10 bg-white/5 text-white hover:bg-white/10"
  );

  return (
    <section className={wrapperClasses}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className={labelClasses}>Resultado mas reciente</p>
          <h2 className="text-2xl font-semibold">
            {documentName ?? workspace.title ?? "Contenido del workspace"}
          </h2>
        </div>
        <button type="button" onClick={triggerGenerate} className={buttonClasses}>
          <Sparkles className="h-4 w-4" />
          Nueva propuesta
        </button>
      </div>
      <WorkspaceAIDisplay
        doc={document}
        name={documentName}
        collabWorkspaceId={workspace.linked_workspace_id ?? undefined}
      />
    </section>
  );
}
