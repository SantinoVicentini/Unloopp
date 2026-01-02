import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@clerk/nextjs/server";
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
  // Owner of agency that owns the workspace OR member of the workspace
  const { data: ws, error: wsErr } = await supabaseAdmin
    .from("workspaces")
    .select("id, agency(user_id)")
    .eq("id", workspaceId)
    .maybeSingle();
  if (wsErr || !ws) return false;
  if ((ws as any)?.agency?.user_id === userId) return true;

  const { data: m, error: mErr } = await supabaseAdmin
    .from("workspace_members")
    .select("workspace_id, user_id")
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)
    .limit(1);
  if (mErr) return false;
  return Array.isArray(m) && m.length > 0;
}

type RouteContext = {
  params: { workspaceId: string } | Promise<{ workspaceId: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  const { workspaceId } = await context.params;
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const ok = await ensureAccess(userId, workspaceId);
  if (!ok) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });

  const { data, error } = await supabaseAdmin
    .from("workspace_ideas")
    .select("id, title, text, created_at")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ideas: data ?? [] });
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { workspaceId } = await context.params;
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const ok = await ensureAccess(userId, workspaceId);
  if (!ok) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });

  const body = (await request.json().catch(() => null)) as
    | { title?: string; text?: string }
    | null;
  const title = body?.title?.trim();
  const text = body?.text?.trim();
  if (!title || !text) return NextResponse.json({ error: "Faltan campos" }, { status: 400 });

  const { data, error } = await supabaseAdmin
    .from("workspace_ideas")
    .insert({ workspace_id: workspaceId, title, text })
    .select("id, title, text, created_at")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ idea: data }, { status: 201 });
}

