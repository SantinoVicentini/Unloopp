import { useMemo } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { useSession } from "@clerk/nextjs";

type ServiceRoleClient = SupabaseClient;

let cachedServiceRoleClient: ServiceRoleClient | null = null;

function ensureSupabaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL environment variable.");
  }
  return url;
}

function ensureSupabaseAnonKey(): string {
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!anonKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable.");
  }
  return anonKey;
}

function ensureSupabaseServiceRoleKey(): string {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY environment variable.");
  }
  return serviceRoleKey;
}

export function useClerkSupabaseClient() {
  const { session } = useSession();

  return useMemo(() => {
    const url = ensureSupabaseUrl();
    const anon = ensureSupabaseAnonKey();

    return createClient(url, anon, {
      // Inyectamos el JWT de Clerk en *todas* las requests a Supabase
      global: {
        fetch: async (input, init) => {
          const token = await session?.getToken({ template: "supabase" });
          const headers = new Headers(init?.headers);
          if (token) headers.set("Authorization", `Bearer ${token}`);
          return fetch(input, { ...init, headers });
        },
      },
    });
  }, [session]);
}

export function getSupabaseServiceRoleClient(): ServiceRoleClient {
  if (!cachedServiceRoleClient) {
    const url = ensureSupabaseUrl();
    const serviceRoleKey = ensureSupabaseServiceRoleKey();
    cachedServiceRoleClient = createClient(url, serviceRoleKey, {
      auth: { persistSession: false },
    });
  }
  return cachedServiceRoleClient;
}
