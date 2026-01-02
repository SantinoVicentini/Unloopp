import { ShareAccessRoute } from "@/features/share/page";

export const dynamic = "force-dynamic";

type ShareRouteParams = {
  params: Promise<{ token: string }> | { token: string };
};

export default async function ShareTokenPage({ params }: ShareRouteParams) {
  const { token } = (await params) as { token: string };
  return <ShareAccessRoute token={token} />;
}

