import type { SupabaseClient } from "@supabase/supabase-js";

// Nombre del bucket en Supabase Storage (asegúrate de crearlo con este nombre)
export const FILES_BUCKET = "client-fiiles";

function buildPath(clientId: string | number, file: File) {
  const uuid = crypto.randomUUID();
  const clean = file.name.replace(/\s+/g, "_");
  return `${clientId}/${uuid}-${clean}`;
}

/**
 * Sube archivos al Storage y guarda metadatos en `client_files`.
 * Devuelve las filas insertadas.
 */
export async function uploadClientFiles(
  supabase: SupabaseClient,
  clientId: string | number,
  files: File[]
) {
  const inserted: Array<{
    id: string;
    name: string;
    path: string;
    size: number | null;
    mime: string | null;
    created_at: string;
  }> = [];

  for (const file of files) {
    const path = buildPath(clientId, file);

    // 1) subir a storage
    const { error: sErr } = await supabase
      .storage
      .from(FILES_BUCKET)
      .upload(path, file, {
        upsert: false,
        contentType: file.type || undefined,
      });

    if (sErr) throw sErr;

    // 2) guardar metadatos
    const { data, error: dErr } = await supabase
      .from("client_files")
      .insert({
        client_id: Number(clientId),
        name: file.name,
        path,
        size: file.size ?? null,
        mime: file.type || null,
      })
      .select("id,name,path,size,mime,created_at")
      .single();

    if (dErr) throw dErr;
    inserted.push(data);
  }

  return inserted;
}

/** Lista archivos de un cliente con URL firmada para lectura temporal */
// listClientFiles removido en rollback
export async function listClientFilesWithUrls(
  supabase: SupabaseClient,
  clientId: number | string,
  expiresInSeconds: number = 3600,
  fileIds?: string[]
) {
  // Si se especifican IDs, traemos solo esos archivos; si no, listamos todos del cliente
  let query = supabase
    .from("client_files")
    .select("id,name,path,size,mime,created_at")
    .eq("client_id", Number(clientId));

  if (Array.isArray(fileIds)) {
    if (fileIds.length === 0) return [] as Array<{
      id: string; name: string; path: string; size: number | null; mime: string | null; created_at: string; url?: string;
    }>;
    query = query.in("id", fileIds);
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const { data: rows, error } = await query;
  if (error) throw error;

  const paths = (rows ?? []).map((r) => r.path);
  if (paths.length === 0) return [] as Array<{
    id: string; name: string; path: string; size: number | null; mime: string | null; created_at: string; url?: string;
  }>;

  const { data: signed, error: sErr } = await supabase.storage
    .from(FILES_BUCKET)
    .createSignedUrls(paths, expiresInSeconds);
  if (sErr) throw sErr;

  const urlByPath = new Map(signed?.map((s) => [s.path, s.signedUrl]) ?? []);
  return (rows ?? []).map((r) => ({ ...r, url: urlByPath.get(r.path) }));
}

