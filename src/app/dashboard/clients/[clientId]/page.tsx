import { ClientWorkspacePage } from "@/features/clients/page/ClientWorkspacePage";

interface Props {
  params: Promise<{ clientId: string }> | { clientId: string };
}

export default async function ClientDetailPage({ params }: Props) {
  const { clientId } = (await params) as { clientId: string };
  return <ClientWorkspacePage clientId={clientId} />;
}
