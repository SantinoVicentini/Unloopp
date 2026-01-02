// components/dashboard/hooks/useDashboardData.ts
import { useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";
import { useAppStore } from "@/stores/useAppStores";
import { useRouter } from "next/navigation";
import type { ClientStatus } from "@/types/clients";

export const useDashboardData = () => {
  const { user } = useUser();
  const supabase = useClerkSupabaseClient();
  const router = useRouter();

  const { setAgency, setClients, setLoaded, loaded } = useAppStore();

  useEffect(() => {
    if (!user?.id || loaded) return;

    const fetchData = async () => {
      const { data: agencyData, error: agencyError } = await supabase
        .from("agency")
        .select("id, name")
        .eq("user_id", user.id)
        .single();

      if (agencyError || !agencyData) {
        console.error("Error al obtener la agencia:", agencyError);
        router.push("/onboarding");
        return;
      }

      setAgency(agencyData);

      const { data: clientsData, error: clientsError } = await supabase
        .from("clients")
        .select("id, name, email, status")
        .eq("agency_id", agencyData.id);

      if (clientsError) {
        console.error("Error al obtener clientes:", clientsError);
        return;
      }

      const sanitizedClients = (clientsData || []).map((client) => ({
        ...client,
        status: (client as { status?: ClientStatus }).status ?? "client",
      }));

      setClients(sanitizedClients);
      setLoaded(true);
    };

    fetchData();
  }, [user?.id, loaded, setAgency, setClients, setLoaded, supabase, router]);
};
