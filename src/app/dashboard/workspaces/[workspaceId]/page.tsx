import { WorkspacePage as WorkspacePageView } from "@/features/workspaces/page/WorkspacePage";

interface Props {
  params: Promise<{ workspaceId: string }> | { workspaceId: string };
}

export default async function WorkspaceRoutePage({ params }: Props) {
  const { workspaceId } = (await params) as { workspaceId: string };
  return <WorkspacePageView workspaceId={workspaceId} />;
}
