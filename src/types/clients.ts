export type ClientStatus = "client" | "prospect";

export interface ClientSummary {
  id: number;
  name: string;
  email: string | null;
  status: ClientStatus;
  agency_id?: number;
  created_at?: string | null;
}

export interface ClientFormData {
  name: string;
  email: string;
  status: ClientStatus;
}
