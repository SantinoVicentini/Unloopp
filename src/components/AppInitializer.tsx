"use client";

import { useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";
import type { ClientStatus } from "@/types/clients";
import { useAppStore } from "@/stores/useAppStores";
import { useRouter } from "next/navigation";

export function AppInitializer({ children }: { children: React.ReactNode }) {
  const { user, isLoaded } = useUser();
  const supabase = useClerkSupabaseClient();
  const router = useRouter();

  const { setAgency, setClients, setProposals, setLoaded, loaded, reset } =
    useAppStore();

  useEffect(() => {
    if (!user || !isLoaded || loaded) return;

    const init = async () => {
      console.log("[AppInit] Iniciando AppInitializer...");

      // Reset por si es otro user
      reset();
      console.log("[AppInit] Estado reseteado");

      // Cargar agencia
      const { data: agency, error: errA } = await supabase
        .from("agency")
        .select("id, name")
        .eq("user_id", user.id)
        .maybeSingle();

      if (errA) {
        console.error("[AppInit] Error al obtener la agencia:", errA);
        router.push("/onboarding");
        return;
      }

      if (!agency) {
        console.log("[AppInit] Usuario sin agencia, redirigiendo a onboarding");
        router.push("/onboarding");
        return;
      }

      console.log("[AppInit] Agencia cargada:", agency);
      setAgency(agency);

      // Cargar clientes
      const { data: clients, error: errC } = await supabase
        .from("clients")
        .select("id, name, email, status")
        .eq("agency_id", agency.id);

      if (errC) {
        console.error("[AppInit] Error al obtener clientes:", errC);
        return;
      }

      console.log("[AppInit] Clientes cargados:", clients);
      const sanitizedClients = (clients || []).map((client) => ({
        ...client,
        status: (client as { status?: ClientStatus }).status ?? "client",
      }));
      setClients(sanitizedClients);

      // Cargar propuestas (por cada cliente)
      for (const client of clients || []) {
        const { data: proposals, error: errP } = await supabase
          .from("proposals")
          .select("id, client_id, workspace_id, output, created_at")
          .eq("client_id", client.id)
          .order("created_at", { ascending: false });

        if (errP) {
          console.error(
            `[AppInit] Error cargando propuestas del cliente ${client.id}:`,
            errP
          );
          continue;
        }

        console.log(
          `[AppInit] Propuestas para cliente ${client.id}:`,
          proposals
        );
        setProposals(client.id, (proposals as any[]) ?? []);
      }

      setLoaded(true);
      console.log("[AppInit] Completo");
    };

    init();
  }, [
    user,
    isLoaded,
    loaded,
    reset,
    setAgency,
    setClients,
    setProposals,
    setLoaded,
    supabase,
    router,
  ]);

  const showLoader = !loaded || !isLoaded;

  if (showLoader) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-950 text-white animate-fadeIn">
        <div className="mb-6 animate-pulse">
          <div className="text-3xl font-semibold text-white/80">Unloopp</div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="w-4 h-4 rounded-full bg-sky-500 animate-bounce [animation-delay:-0.3s]" />
          <div className="w-4 h-4 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.15s]" />
          <div className="w-4 h-4 rounded-full bg-emerald-500 animate-bounce" />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

