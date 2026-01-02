// components/clients/ClientPage/LeftSidebar.tsx
"use client";

import Sidebar from "@/components/layout/Sidebar";
import SidebarSection from "@/components/layout/SidebarSection";
import InviteClientToWorkspace from "@/features/workspaces/access/InviteClientToWorkspace";

export default function LeftSidebar({ clientId }: { clientId: string }) {
  return (
    <Sidebar position="left" openWidthClass="lg:w-[240px] xl:w-[260px]">
      <SidebarSection>
        <InviteClientToWorkspace clientId={clientId} />
      </SidebarSection>
    </Sidebar>
  );
}

