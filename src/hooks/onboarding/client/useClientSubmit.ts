"use client";

import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";
import { useAppStore } from "@/stores/useAppStores";
import type { ClientFormData } from "@/types/clients";

export function useClientSubmit() {
  const { user } = useUser();
  const router = useRouter();
  const supabase = useClerkSupabaseClient();

  const clients = useAppStore((state) => state.clients);
  const setClients = useAppStore((state) => state.setClients);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (formData: ClientFormData) => {
    if (!user?.id) {
      setError("Usuario no autenticado");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data: agency, error: agencyError } = await supabase
        .from("agency")
        .select("id, name")
        .eq("user_id", user.id)
        .single();

      if (agencyError || !agency) {
        throw new Error("No se pudo encontrar la agencia asociada");
      }

      const { data: insertedClient, error: insertError } = await supabase
        .from("clients")
        .insert([
          {
            name: formData.name,
            email: formData.email,
            status: formData.status,
            agency_id: agency.id,
          },
        ])
        .select()
        .single();

      if (insertError || !insertedClient) {
        throw new Error(insertError?.message || "Error al crear el cliente");
      }

      setClients([
        {
          ...insertedClient,
          status: insertedClient.status ?? formData.status,
        },
        ...clients,
      ]);

      const destination =
        formData.status === "prospect"
          ? "/dashboard/prospects"
          : "/dashboard/clients";
      router.push(destination);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  return {
    submit,
    loading,
    error,
  };
}
