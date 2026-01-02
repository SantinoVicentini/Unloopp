import { notFound } from "next/navigation";

import { ShareAccessPage } from "@/features/share/page/ShareAccessPage";
import { fetchShareContext, touchShareLinkUsage } from "@/lib/services/share";

type ShareAccessRouteProps = {
  token: string;
};

export default async function ShareAccessRoute({ token }: ShareAccessRouteProps) {
  const context = await fetchShareContext(token);

  if (context.status === "revoked" && !context.link) {
    notFound();
  }

  if (context.link) {
    await touchShareLinkUsage(context.link);
  }

  return <ShareAccessPage token={token} context={context} />;
}

