"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import {
  FileDown,
  NotepadText,
  FileText,
  KanbanSquare,
  CheckSquare,
  Send,
} from "lucide-react";
import clsx from "clsx";

import {
  getWorkspaceExportTargetLabel,
  triggerWorkspaceExport,
  type WorkspaceExportTarget,
} from "@/lib/services/workspaces";

type What = "proposal" | "summary" | "requirements";

export default function ExportSharePanel({
  clientId,
  workspaceId,
}: {
  clientId: string;
  workspaceId?: string;
}) {
  const [what, setWhat] = useState<What>("proposal");
  const [busy, setBusy] = useState<WorkspaceExportTarget | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const labelWhat = useMemo(() => {
    switch (what) {
      case "proposal":
        return "Propuesta";
      case "summary":
        return "Resumen";
      case "requirements":
        return "Requisitos";
    }
  }, [what]);

  const fire = useCallback(
    (target: WorkspaceExportTarget) => {
      setMsg(null);
      setBusy(target);

      triggerWorkspaceExport(target, {
        clientId,
        workspaceId,
        content: what,
      });

      setTimeout(() => {
        setBusy(null);
        setMsg({
          ok: true,
          text: `${labelWhat} enviado a ${getWorkspaceExportTargetLabel(target)}.`,
        });
      }, 700);
    },
    [clientId, labelWhat, workspaceId, what]
  );

  return (
    <div className="space-y-4 text-white">
      <div>
        <h3 className="text-sm font-semibold text-white">Exportar / compartir</h3>
        <p className="text-xs text-white/60">
          Elegí qué contenido y a dónde enviarlo.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="what" className="text-xs text-white/60">
          Contenido
        </label>
        <select
          id="what"
          value={what}
          onChange={(e) => setWhat(e.target.value as What)}
          className="w-full rounded-2xl border border-white/15 bg-white/8 px-3 py-2 text-sm text-white/80 outline-none focus:border-sky-400/60 focus:ring-2 focus:ring-sky-400/40"
        >
          <option value="proposal">Propuesta</option>
          <option value="summary">Resumen del cliente</option>
          <option value="requirements">Requisitos</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <MiniButton
          icon={<FileDown className="h-4 w-4" />}
          label="PDF"
          busy={busy === "pdf"}
          onClick={() => fire("pdf")}
        />
        <MiniButton
          icon={<NotepadText className="h-4 w-4" />}
          label="Google Docs"
          busy={busy === "gdocs"}
          onClick={() => fire("gdocs")}
        />
        <MiniButton
          icon={<FileText className="h-4 w-4" />}
          label="Notion"
          busy={busy === "notion"}
          onClick={() => fire("notion")}
        />
        <MiniButton
          icon={<KanbanSquare className="h-4 w-4" />}
          label="Trello"
          busy={busy === "trello"}
          onClick={() => fire("trello")}
        />
        <MiniButton
          icon={<CheckSquare className="h-4 w-4" />}
          label="Asana"
          busy={busy === "asana"}
          onClick={() => fire("asana")}
        />
        <MiniButton
          icon={<Send className="h-4 w-4" />}
          label="Slack"
          busy={busy === "slack"}
          onClick={() => fire("slack")}
        />
      </div>

      {msg && (
        <p
          className={clsx(
            "text-xs",
            msg.ok ? "text-emerald-300" : "text-rose-300"
          )}
        >
          {msg.text}
        </p>
      )}
    </div>
  );
}

function MiniButton({
  icon,
  label,
  busy,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  busy?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-2 py-2 text-sm text-white/80 transition hover:border-white/40 hover:bg-white/15 disabled:opacity-60"
      title={label}
    >
      {busy ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/60 border-t-transparent" />
      ) : (
        icon
      )}
      <span className="truncate">{label}</span>
    </button>
  );
}


