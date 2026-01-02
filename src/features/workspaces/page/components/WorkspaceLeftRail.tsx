"use client";

import { useEffect, useRef } from "react";
import Sidebar from "@/components/layout/Sidebar";
import SidebarSection from "@/components/layout/SidebarSection";
import { Loader2, Save, Share2, Sparkles } from "lucide-react";
import WorkspaceFilesPanel from "@/features/workspaces/shared/components/WorkspaceFilesPanel";
import WorkspaceProposalsPanel from "@/features/workspaces/proposals/components/WorkspaceProposalsPanel";
import WorkspaceMembersList from "@/features/workspaces/shared/components/WorkspaceMembersList";

type WorkspaceLeftRailProps = {
  workspaceId: string;
  clientId: number | string;
  onNewProposal: () => void;
  onSaveProposal: () => Promise<void> | void;
  onPublishProposal: () => Promise<void> | void;
  creatingNew?: boolean;
  hasDocument?: boolean;
  saving?: boolean;
  publishing?: boolean;
  canPublish?: boolean;
};

export function WorkspaceLeftRail({
  workspaceId,
  clientId,
  onNewProposal,
  onSaveProposal,
  onPublishProposal,
  creatingNew = false,
  hasDocument = false,
  saving = false,
  publishing = false,
  canPublish = false,
}: WorkspaceLeftRailProps) {
  const filesSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleFocus = () => {
      if (!filesSectionRef.current) return;
      filesSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    if (typeof window !== "undefined") {
      window.addEventListener("workspace:focus-files", handleFocus);
    }

    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("workspace:focus-files", handleFocus);
      }
    };
  }, []);

  return (
    <Sidebar position="left" openWidthClass="lg:w-[280px] xl:w-[300px]">
      <SidebarSection>
        <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/5 p-4 shadow-[0_18px_45px_rgba(15,23,42,0.45)]">
          <SidebarAction
            icon={<Sparkles className="h-4 w-4" />}
            label="Nueva propuesta"
            description="Genera un borrador con IA usando el contexto reciente."
            onClick={onNewProposal}
            disabled={creatingNew}
            loading={creatingNew}
            tooltip="Lanza una nueva iteración con IA"
          />
          <SidebarAction
            icon={<Save className="h-4 w-4" />}
            label="Guardar propuesta"
            description="Marca esta versión como lista para compartir con tu cliente."
            onClick={onSaveProposal}
            disabled={!hasDocument || saving}
            loading={saving}
            tooltip={
              hasDocument
                ? "Almacena esta versión en el historial."
                : "Genera o selecciona una propuesta antes de guardar."
            }
          />
          <SidebarAction
            icon={<Share2 className="h-4 w-4" />}
            label="Publicar"
            description="Publicá el canvas en el workspace colaborativo del cliente."
            onClick={onPublishProposal}
            disabled={!hasDocument || !canPublish || publishing}
            loading={publishing}
            tooltip={
              canPublish
                ? "Comparte esta propuesta con tu cliente."
                : "Crea un workspace colaborativo para habilitar la publicación."
            }
          />
        </div>
      </SidebarSection>

      <div ref={filesSectionRef}>
        <SidebarSection title="Archivos en uso">
          <WorkspaceFilesPanel workspaceId={workspaceId} clientId={clientId} />
        </SidebarSection>
      </div>

      <SidebarSection title="Equipo">
        <WorkspaceMembersList workspaceId={workspaceId} />
      </SidebarSection>

      <SidebarSection title="Versiones guardadas">
        <WorkspaceProposalsPanel workspaceId={workspaceId} />
      </SidebarSection>
    </Sidebar>
  );
}

function SidebarAction({
  icon,
  label,
  description,
  onClick,
  disabled = false,
  loading = false,
  tooltip,
}: {
  icon: React.ReactNode;
  label: string;
  description: string;
  onClick: () => void | Promise<void>;
  disabled?: boolean;
  loading?: boolean;
  tooltip?: string;
}) {
  return (
    <button
      type="button"
      className="group flex w-full flex-col gap-1 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-left text-sm text-white transition hover:border-white/35 hover:bg-black/30 disabled:cursor-not-allowed disabled:border-white/5 disabled:bg-black/10 disabled:opacity-60"
      onClick={disabled ? undefined : onClick}
      disabled={disabled || loading}
      title={tooltip}
    >
      <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
        <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-white/10 text-white/80">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
        </span>
        {label}
      </span>
      <span className="text-xs text-white/50">{description}</span>
    </button>
  );
}
