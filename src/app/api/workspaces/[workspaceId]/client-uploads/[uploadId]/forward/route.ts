import { NextResponse } from "next/server";
import { getAuth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "crypto";
import { FILES_BUCKET } from "@/lib/services/files";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  throw new Error(
    "Missing Supabase configuration. Define NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
  );
}

const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

type RouteContext = {
  params: { workspaceId: string; uploadId: string };
};

function sanitizeFileName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

export async function POST(request: Request, { params }: RouteContext) {
  const { workspaceId, uploadId } = params;
  if (!workspaceId || !uploadId) {
    return NextResponse.json({ error: "Parametros requeridos" }, { status: 400 });
  }

  const { userId } = getAuth(request);
  if (!userId) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { data: workspace, error: workspaceError } = await supabaseAdmin
    .from("workspaces")
    .select("*, agency( id, user_id )")
    .eq("id", workspaceId)
    .maybeSingle();

  if (workspaceError || !workspace) {
    return NextResponse.json({ error: "Workspace no encontrado" }, { status: 404 });
  }

  if (workspace.agency?.user_id !== userId) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  if (!workspace.client_id) {
    return NextResponse.json({ error: "Workspace sin cliente asociado" }, { status: 400 });
  }

  const { data: uploadRow, error: uploadError } = await supabaseAdmin
    .from("workspace_client_uploads")
    .select("*")
    .eq("id", uploadId)
    .eq("collab_workspace_id", workspaceId)
    .maybeSingle();

  if (uploadError || !uploadRow) {
    return NextResponse.json({ error: "Archivo no encontrado" }, { status: 404 });
  }

  if (!uploadRow.storage_path) {
    return NextResponse.json({ error: "Archivo sin ruta de almacenamiento" }, { status: 400 });
  }

  if (uploadRow.status === "accepted" && uploadRow.forwarded_file_id) {
    return NextResponse.json({ ok: true, forwardedFileId: uploadRow.forwarded_file_id });
  }

  const cleanName = sanitizeFileName(uploadRow.file_name || "archivo.bin");
  const targetPath = `${workspace.client_id}/${randomUUID()}-${cleanName}`;

  const { error: moveError } = await supabaseAdmin.storage
    .from(FILES_BUCKET)
    .move(uploadRow.storage_path, targetPath);

  if (moveError) {
    console.error("forward move error", moveError);
    return NextResponse.json({ error: "No se pudo mover el archivo" }, { status: 500 });
  }

  const now = new Date().toISOString();

  const { data: clientFile, error: clientFileError } = await supabaseAdmin
    .from("client_files")
    .insert({
      client_id: workspace.client_id,
      name: uploadRow.file_name || cleanName,
      path: targetPath,
      size: uploadRow.size ?? null,
      mime: uploadRow.mime ?? null,
    })
    .select("id")
    .single();

  if (clientFileError || !clientFile) {
    console.error("forward metadata insert error", clientFileError);
    return NextResponse.json({ error: "No se pudo registrar el archivo del cliente" }, { status: 500 });
  }

  const { error: updateError } = await supabaseAdmin
    .from("workspace_client_uploads")
    .update({
      status: "accepted",
      storage_path: targetPath,
      forwarded_file_id: clientFile.id,
      accepted_by: userId,
      accepted_at: now,
    })
    .eq("id", uploadId);

  if (updateError) {
    console.error("forward upload update error", updateError);
    return NextResponse.json({ error: "No se pudo actualizar el estado del archivo" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, forwardedFileId: clientFile.id });
}
