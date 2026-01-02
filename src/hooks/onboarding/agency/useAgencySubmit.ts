"use client";

import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";
import { useInlineToast } from "@/hooks/useInlineToast";
import type { AgencyFormData } from "@/types/agency";

export function useAgencySubmit() {
  const { user } = useUser();
  const router = useRouter();
  const supabase = useClerkSupabaseClient();
  const { toast, showError, showSuccess } = useInlineToast();

  const submit = async (
    formData: AgencyFormData,
    setLoading: (v: boolean) => void
  ) => {
    if (!user?.id) {
      showError("Usuario no autenticado.");
      return;
    }

    setLoading(true);
    try {
      // 1) Garantizar el usuario en tabla `users`
      const { error: userErr } = await supabase.from("users").upsert(
        {
          id: user.id, // Clerk user id (string tipo "user_...")
          email: user.primaryEmailAddress?.emailAddress ?? null,
          nombre: user.firstName ?? null,
          apellido: user.lastName ?? null,
          created_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );
      if (userErr) {
        console.error("Error upsert users:", userErr);
        showError("No se pudo registrar el usuario.");
        return;
      }

      // 2) Upsert en `agency`
      const { error: agencyErr } = await supabase.from("agency").upsert(
        {
          user_id: user.id, // FK -> users.id
          name: formData.name,
          description: formData.description,
          industry: formData.industry,
          website: formData.website,
          created_at: new Date().toISOString(),
        },
        { onConflict: "user_id" } // requiere índice único en agency.user_id
      );

      if (agencyErr) {
        console.error("Error al guardar agencia:", agencyErr);
        showError("Ocurrió un error al guardar los datos.");
        return;
      }

      router.push("/dashboard/clients");
      router.refresh();
      showSuccess("Datos guardados correctamente.");
    } catch (err) {
      console.error("Error inesperado:", err);
      showError("Ocurrió un error inesperado.");
    } finally {
      setLoading(false);
    }
  };

  return { submit, toast };
}

