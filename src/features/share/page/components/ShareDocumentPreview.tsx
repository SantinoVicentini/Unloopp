"use client";

import WorkspaceAIDisplay from "@/features/workspaces/ai/WorkspaceAIDisplay";
import type { WorkspaceAIDocument } from "@/types/ai";
import type { Workspace } from "@/types/workspace";

type Props = {
  workspace: Workspace;
  document: WorkspaceAIDocument | null;
};

export function ShareDocumentPreview({ workspace, document }: Props) {
  if (document) {
    return (
      <div className="rounded-3xl border border-white/10 bg-black/30 p-6 text-white shadow-[0_30px_80px_rgba(5,8,15,0.65)] backdrop-blur">
        <WorkspaceAIDisplay
          doc={document}
          collabWorkspaceId={workspace.id}
          allowPublish={false}
          showHeaderActions={false}
        />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center">
      <div className="w-full rounded-3xl border border-dashed border-white/15 bg-white/5 px-8 py-16 text-center text-white/70">
        <p className="text-lg font-semibold text-white">Todavía no hay una propuesta publicada.</p>
        <p className="mt-3 text-sm">
          Apenas la agencia apruebe un documento vas a verlo automáticamente en este espacio.
        </p>
      </div>
    </div>
  );
}
