// hooks/useClients.ts
import { useClerkSupabaseClient } from "@/lib/supabase/supabaseClients";
import { useAppStore } from "@/stores/useAppStores";
import type { ClientStatus } from "@/types/clients";

export function useClients() {
  const supabase = useClerkSupabaseClient();
  const deleteClientStore = useAppStore((s) => s.deleteClient);
  const updateClientStatusStore = useAppStore((s) => s.updateClientStatus);

  const deleteClientById = async (id: number) => {
    const { error } = await supabase.from("clients").delete().eq("id", id);
    if (error) {
      console.error("Error al eliminar cliente:", error);
      return false;
    }

    deleteClientStore(id);
    console.log("Cliente eliminado:", id);
    return true;
  };

  const updateClientStatus = async (id: number, status: ClientStatus) => {
    const { error } = await supabase
      .from("clients")
      .update({ status })
      .eq("id", id);

    if (error) {
      console.error("Error al actualizar estado del cliente:", error);
      return false;
    }

    updateClientStatusStore(id, status);
    return true;
  };

  return { deleteClientById, updateClientStatus };
}
