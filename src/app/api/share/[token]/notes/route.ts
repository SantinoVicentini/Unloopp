import { NextResponse } from "next/server";
import type { WorkspaceAccessLink } from "@/types/access";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/supabaseClients";

export const dynamic = "force-dynamic";

const supabaseAdmin = getSupabaseServiceRoleClient();

type Params = {
  params: { token: string };
};

type NotePayload = {
  authorName?: string;
  authorEmail?: string;
  body: string;
};

function sanitizeInput(payload: NotePayload) {
  const body = (payload.body ?? "").trim();
  if (!body || body.length < 3) {
    throw new Error("Ingresa un comentario.");
  }

  const name = (payload.authorName ?? "").trim() || null;
  const email = (payload.authorEmail ?? "").trim() || null;

  return { body, name, email };
}

async function fetchLink(token: string) {
  const { data, error } = await supabaseAdmin
    .from("workspace_access_links")
    .select("*")
    .eq("token", token)
    .maybeSingle();

  if (error || !data) return null;

  const link = data as WorkspaceAccessLink;
  if (link.status !== "active") return null;
  if (link.expires_at && new Date(link.expires_at) < new Date()) return null;
  return link;
}

export async function POST(request: Request, { params }: Params) {
  const token = params.token;
  if (!token) {
    return NextResponse.json({ error: "Token requerido" }, { status: 400 });
  }

  let body: NotePayload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  let sanitized;
  try {
    sanitized = sanitizeInput(body);
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Datos inválidos" }, { status: 400 });
  }

  const link = await fetchLink(token);
  if (!link) {
    return NextResponse.json({ error: "Enlace inválido o revocado" }, { status: 403 });
  }

  const { data, error } = await supabaseAdmin
    .from("workspace_client_notes")
    .insert({
      collab_workspace_id: link.workspace_id,
      access_link_id: link.id,
      author_name: sanitized.name,
      author_email: sanitized.email,
      body: sanitized.body,
      status: "pending",
    })
    .select("id, created_at")
    .single();

  if (error) {
    console.error("share notes insert error", error);
    return NextResponse.json({ error: "No se pudo guardar el comentario" }, { status: 500 });
  }

  return NextResponse.json(
    {
      ok: true,
      noteId: data?.id,
      createdAt: data?.created_at,
    },
    { status: 201 }
  );
}

export async function GET(_request: Request, { params }: Params) {
  const token = params.token;
  if (!token) {
    return NextResponse.json({ error: "Token requerido" }, { status: 400 });
  }

  const link = await fetchLink(token);
  if (!link) {
    return NextResponse.json({ error: "Enlace invalido o revocado" }, { status: 403 });
  }

  const { data, error } = await supabaseAdmin
    .from("workspace_client_notes")
    .select("id, author_name, author_email, body, status, created_at")
    .eq("access_link_id", link.id)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("share notes list error", error);
    return NextResponse.json(
      { error: "No se pudieron obtener los comentarios" },
      { status: 500 }
    );
  }

  const notes = (data ?? []).map((row) => ({
    id: row.id,
    authorName: row.author_name,
    authorEmail: row.author_email,
    body: row.body,
    status: row.status,
    createdAt: row.created_at,
  }));

  return NextResponse.json({ notes });
}
