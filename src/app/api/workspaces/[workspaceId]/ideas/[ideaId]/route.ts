import { NextResponse } from "next/server";
import { getAuth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  throw new Error(
    "Missing Supabase configuration. Define NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
  );
}

const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

async function ensureAccess(userId: string, workspaceId: string) {
  const { data: ws, error: wsErr } = await supabaseAdmin
    .from("workspaces")
    .select("id, agency(user_id)")
    .eq("id", workspaceId)
    .maybeSingle();
  if (wsErr || !ws) return false;
  if ((ws as any)?.agency?.user_id === userId) return true;
  const { data: m } = await supabaseAdmin
    .from("workspace_members")
    .select("workspace_id, user_id")
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)
    .limit(1);
  return Array.isArray(m) && m.length > 0;
}

export async function DELETE(req: Request, ctx: { params: Promise<{ workspaceId: string; ideaId: string }> }) {
  const { workspaceId, ideaId } = await ctx.params;
  const { userId } = getAuth(req);
  if (!userId) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const ok = await ensureAccess(userId, workspaceId);
  if (!ok) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });

  // Ensure idea belongs to the workspace
  const { data: idea } = await supabaseAdmin
    .from("workspace_ideas")
    .select("id, workspace_id")
    .eq("id", ideaId)
    .maybeSingle();
  if (!idea || (idea as any).workspace_id !== workspaceId) {
    return NextResponse.json({ error: "Idea no encontrada" }, { status: 404 });
  }

  const { error } = await supabaseAdmin
    .from("workspace_ideas")
    .delete()
    .eq("id", ideaId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

