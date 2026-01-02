// components/clients/ClientPage/LeftSidebar.tsx
"use client";

import type { ReactNode } from "react";
import Sidebar from "@/components/layout/Sidebar";
import SidebarNavButton from "@/components/layout/SidebarNavButton";
import type { Workspace } from "@/types/workspace";
import { LayoutDashboard, Link2, Bell, Bot, Send, FileText, Sparkles } from "lucide-react";

export type WorkspaceCenterView =
  | "summary"
  | "proposals"
  | "ideas"
  | "access"
  | "assistant"
  | "export"
  | "notifications";

interface Props {
  workspace?: Workspace | null;
  selectedView: WorkspaceCenterView;
  onSelectView: (view: WorkspaceCenterView) => void;
  notificationsCount?: number;
}

type ViewOption = {
  id: WorkspaceCenterView;
  label: string;
  icon: ReactNode;
  description?: string;
};

const VIEW_OPTIONS: ViewOption[] = [
  {
    id: "summary",
    label: "Resumen",
    icon: <LayoutDashboard className="h-4 w-4" />,
    description: "Estado general",
  },
  {
    id: "proposals",
    label: "Propuestas",
    icon: <FileText className="h-4 w-4" />,
    description: "Guardadas",
  },
  {
    id: "access",
    label: "Acceso cliente",
    icon: <Link2 className="h-4 w-4" />,
    description: "Compartir workspace",
  },
  {
    id: "ideas",
    label: "Ideas IA",
    icon: <Sparkles className="h-4 w-4" />,
    description: "Consultas y chat",
  },
  {
    id: "assistant",
    label: "Asistente IA",
    icon: <Bot className="h-4 w-4" />,
    description: "Invitar Unloopp",
  },
  {
    id: "export",
    label: "Exportar / compartir",
    icon: <Send className="h-4 w-4" />,
    description: "Enviar resultados",
  },
  {
    id: "notifications",
    label: "Notificaciones",
    icon: <Bell className="h-4 w-4" />,
    description: "Notas y archivos",
  },
];

export default function LeftSidebar({
  workspace,
  selectedView,
  onSelectView,
  notificationsCount = 0,
}: Props) {
  const hasWorkspace = Boolean(workspace);
  const notificationsBadge =
    notificationsCount > 0
      ? notificationsCount > 99
        ? "99+"
        : String(notificationsCount)
      : null;
  const handleSelect = (view: WorkspaceCenterView) => {
    if (!hasWorkspace) return;
    onSelectView(view);
  };

  const renderButtons = (collapsed = false) =>
    VIEW_OPTIONS.map((option) => {
      const badge =
        option.id === "notifications" && notificationsBadge
          ? notificationsBadge
          : undefined;

      return (
        <SidebarNavButton
          key={`${collapsed ? "rail" : "panel"}-${option.id}`}
          icon={option.icon}
          label={option.label}
          description={option.description}
          active={option.id === selectedView}
          disabled={!hasWorkspace}
          badge={badge}
          collapsed={collapsed}
          onClick={() => handleSelect(option.id)}
        />
      );
    });

  return (
    <Sidebar
      position="left"
      headerHeight={56}
      sticky={false}
      top={0}
      height="100%"
      className="h-full"
      railTop={<div className="flex flex-col items-center gap-1.5 pt-2">{renderButtons(true)}</div>}
    >
      <div className="space-y-4">
        <header className="space-y-1">
          <p className="text-[11px] uppercase tracking-[0.18em] text-white/50">
            Workspace
          </p>
          <h3 className="text-[18px] font-semibold text-white">
            Panel principal
          </h3>
        </header>

        <nav className="flex flex-col gap-1.5">{renderButtons()}</nav>
      </div>
    </Sidebar>
  );
}

