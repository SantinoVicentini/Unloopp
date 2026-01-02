import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import type { WorkspaceAccessLink } from "@/types/access";
import { FILES_BUCKET } from "@/lib/services/files";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/supabaseClients";

const supabaseAdmin = getSupabaseServiceRoleClient();

type RouteContext = {
  params: Promise<{ token: string }>;
};

function sanitizeFileName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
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

export async function GET(_request: Request, { params }: RouteContext) {
  const { token } = await params;
  if (!token) {
    return NextResponse.json({ error: "Token requerido" }, { status: 400 });
  }

  const link = await fetchLink(token);
  if (!link) {
    return NextResponse.json({ error: "Enlace invalido o revocado" }, { status: 403 });
  }

  const { data, error } = await supabaseAdmin
    .from("workspace_client_uploads")
    .select("id, file_name, storage_path, mime, size, status, created_at")
    .eq("access_link_id", link.id)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("share uploads list error", error);
    return NextResponse.json(
      { error: "No se pudieron obtener los archivos" },
      { status: 500 }
    );
  }

  const uploads = (data ?? []).map((row) => ({
    id: row.id,
    fileName: row.file_name,
    storagePath: row.storage_path,
    mime: row.mime,
    size: row.size,
    status: row.status,
    createdAt: row.created_at,
  }));

  return NextResponse.json({ uploads });
}

export async function POST(request: Request, { params }: RouteContext) {
  const { token } = await params;
  if (!token) {
    return NextResponse.json({ error: "Token requerido" }, { status: 400 });
  }

  const link = await fetchLink(token);
  if (!link) {
    return NextResponse.json({ error: "Enlace invalido o revocado" }, { status: 403 });
  }

  const formData = await request.formData();
  const files = formData.getAll("files");
  if (files.length === 0) {
    return NextResponse.json({ error: "No se adjuntaron archivos" }, { status: 400 });
  }

  const uploads: Array<{
    id: string;
    fileName: string;
    storagePath: string;
    mime: string | null;
    size: number | null;
    status: string;
    createdAt: string;
  }> = [];

  for (const entry of files) {
    if (!(entry instanceof File)) {
      return NextResponse.json({ error: "Formato de archivo invalido" }, { status: 400 });
    }

    const maxBytes = 25 * 1024 * 1024;
    if (entry.size > maxBytes) {
      return NextResponse.json({ error: "Archivo demasiado grande (max 25 MB)" }, { status: 400 });
    }

    const cleanName = sanitizeFileName(entry.name || "archivo.bin");
    const objectPath = `client_inbox/${link.workspace_id}/${randomUUID()}-${cleanName}`;

    const { error: uploadError } = await supabaseAdmin.storage
      .from(FILES_BUCKET)
      .upload(objectPath, entry, {
        upsert: false,
        contentType: entry.type || "application/octet-stream",
      });

    if (uploadError) {
      console.error("share upload storage error", uploadError);
      return NextResponse.json(
        { error: "No se pudo subir el archivo" },
        { status: 500 }
      );
    }

    const { data, error: insertError } = await supabaseAdmin
      .from("workspace_client_uploads")
      .insert({
        collab_workspace_id: link.workspace_id,
        access_link_id: link.id,
        file_name: entry.name,
        storage_path: objectPath,
        mime: entry.type || null,
        size: entry.size ?? null,
        status: "pending",
      })
      .select("id, file_name, storage_path, mime, size, status, created_at")
      .single();

    if (insertError || !data) {
      console.error("share upload insert error", insertError);
      return NextResponse.json(
        { error: "No se pudo registrar el archivo" },
        { status: 500 }
      );
    }

    uploads.push({
      id: data.id,
      fileName: data.file_name,
      storagePath: data.storage_path,
      mime: data.mime,
      size: data.size,
      status: data.status,
      createdAt: data.created_at,
    });
  }

  return NextResponse.json({ uploads }, { status: 201 });
}
