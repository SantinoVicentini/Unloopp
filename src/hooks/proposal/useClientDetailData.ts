"use client";

import { useEffect, useState } from "react";
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";

interface ClientDetailData {
  clientName: string;
  email: string;
  createdAt: string;
}

export function useClientDetailData(clientId: number) {
  const supabase = useClerkSupabaseClient();
  const [data, setData] = useState<ClientDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: client, error } = await supabase
          .from("clients")
          .select("id, name, email, created_at")
          .eq("id", clientId)
          .maybeSingle();

        if (error || !client) throw new Error("No se pudo obtener el cliente.");

        setData({
          clientName: client.name,
          email: client.email,
          createdAt: client.created_at,
        });
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [clientId, supabase]);

  return { data, loading, error };
}
