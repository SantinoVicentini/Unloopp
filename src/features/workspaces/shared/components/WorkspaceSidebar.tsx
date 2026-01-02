"use client";

import Sidebar from "@/components/layout/Sidebar";
import SidebarSection from "@/components/layout/SidebarSection";
import WorkspaceMembersList from "./WorkspaceMembersList";
import WorkspaceProposalsPanel from "@/features/workspaces/proposals/components/WorkspaceProposalsPanel";
import { Settings } from "lucide-react";

export default function WorkspaceSidebar({
  workspaceId,
  clientId,
}: {
  workspaceId: string;
  clientId: number | string;
}) {
  return (
    <Sidebar
      position="left"
      headerHeight={56}
      railBottom={
        <button
          type="button"
          title="Configuracion"
          className="text-white/60 transition hover:text-white"
          onClick={() => {
            /* placeholder de config */
          }}
        >
          <Settings className="h-5 w-5" />
        </button>
      }
    >
      <SidebarSection>
        <WorkspaceMembersList workspaceId={workspaceId} />
      </SidebarSection>

      <SidebarSection>
        <WorkspaceProposalsPanel workspaceId={workspaceId} />
      </SidebarSection>
    </Sidebar>
  );
}
