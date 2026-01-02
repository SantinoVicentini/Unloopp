import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { clerkClient } from "@clerk/nextjs/server";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ADMIN_SECRET = process.env.ADMIN_API_SECRET;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  throw new Error(
    "Missing SUPABASE env vars. Define NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
  );
}

const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

async function deleteWorkspaceGraph(workspaceIds: string[]) {
  if (workspaceIds.length === 0) return;

  await supabaseAdmin
    .from("workspace_members")
    .delete()
    .in("workspace_id", workspaceIds);

  await supabaseAdmin
    .from("workspace_ai_documents")
    .delete()
    .in("workspace_id", workspaceIds);

  await supabaseAdmin
    .from("proposals")
    .delete()
    .in("workspace_id", workspaceIds);

  await supabaseAdmin.from("workspaces").delete().in("id", workspaceIds);
}

async function deleteClientsGraph(clientIds: number[]) {
  if (clientIds.length === 0) return;

  await supabaseAdmin
    .from("client_files")
    .delete()
    .in("client_id", clientIds);

  await supabaseAdmin.from("proposals").delete().in("client_id", clientIds);

  await supabaseAdmin.from("clients").delete().in("id", clientIds);
}

function isClerkResourceNotFoundError(error: unknown): boolean {
  if (
    typeof error !== "object" ||
    error === null ||
    !Array.isArray((error as { errors?: unknown }).errors)
  ) {
    return false;
  }

  return (
    (error as { errors: Array<{ code?: string | null }> }).errors.some(
      (entry) => entry?.code === "resource_not_found"
    )
  );
}

export async function DELETE(
  request: Request,
  { params }: { params: { userId: string } }
) {
  if (!ADMIN_SECRET) {
    return NextResponse.json(
      { error: "ADMIN_API_SECRET not configured" },
      { status: 500 }
    );
  }

  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${ADMIN_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId } = params;
  if (!userId) {
    return NextResponse.json({ error: "Missing userId" }, { status: 400 });
  }

  try {
    const { data: agency, error: agencyError } = await supabaseAdmin
      .from("agency")
      .select("id")
      .eq("user_id", userId)
      .maybeSingle();

    if (agencyError) throw agencyError;

    if (agency) {
      const { data: clients, error: clientsError } = await supabaseAdmin
        .from("clients")
        .select("id")
        .eq("agency_id", agency.id);
      if (clientsError) throw clientsError;

      const clientIds = (clients ?? []).map((c) => c.id);

      const { data: workspaces, error: workspacesError } = await supabaseAdmin
        .from("workspaces")
        .select("id")
        .eq("agency_id", agency.id);
      if (workspacesError) throw workspacesError;

      const workspaceIds = (workspaces ?? []).map((w) => w.id as string);

      await deleteWorkspaceGraph(workspaceIds);
      await deleteClientsGraph(clientIds);

      await supabaseAdmin.from("agency").delete().eq("id", agency.id);
    }

    await supabaseAdmin.from("users").delete().eq("id", userId);

    try {
      await clerkClient.users.deleteUser(userId);
    } catch (error: unknown) {
      if (!isClerkResourceNotFoundError(error)) {
        throw error;
      }
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("[api/admin/users] delete error", error);
    return NextResponse.json(
      { error: "Failed to delete user. Check server logs." },
      { status: 500 }
    );
  }
}
