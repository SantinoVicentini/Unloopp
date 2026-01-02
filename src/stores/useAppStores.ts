// stores/useAppStore.ts
import { create } from "zustand";
import type { ClientStatus, ClientSummary } from "@/types/clients";

interface Agency {
  id: number;
  name: string;
}

type Client = ClientSummary;

interface Proposal {
  id: number;
  client_id: number | null;
  workspace_id: string | null;
  output: any;
  created_at?: string;
}

interface AppStore {
  agency: Agency | null;
  clients: Client[];
  proposals: Record<number, Proposal[]>; // por cliente
  loaded: boolean;
  setAgency: (agency: Agency) => void;
  setClients: (clients: Client[]) => void;
  setProposals: (clientId: number, proposals: Proposal[]) => void;
  setLoaded: (value: boolean) => void;
  deleteClient: (clientId: number) => void;
  updateClientStatus: (clientId: number, status: ClientStatus) => void;
  reset: () => void;
}

export const useAppStore = create<AppStore>((set) => ({
  agency: null,
  clients: [],
  proposals: {},
  loaded: false,
  setAgency: (agency) => set({ agency }),
  setClients: (clients) => set({ clients }),
  setProposals: (clientId, proposals) =>
    set((state) => ({
      proposals: { ...state.proposals, [clientId]: proposals },
    })),
  setLoaded: (value) => set({ loaded: value }),
  deleteClient: (clientId) =>
    set((state) => {
      const { [clientId]: _, ...restProposals } = state.proposals;
      return {
        clients: state.clients.filter((c) => c.id !== clientId),
        proposals: restProposals,
      };
    }),
  updateClientStatus: (clientId, status) =>
    set((state) => ({
      clients: state.clients.map((client) =>
        client.id === clientId ? { ...client, status } : client
      ),
    })),
  reset: () =>
    set({
      agency: null,
      clients: [],
      proposals: {},
      loaded: false,
    }),
}));
