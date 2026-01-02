export interface AgencyFormData {
  name: string;
  description: string;
  industry: string;
  website: string;
}

export interface Agency {
  id: number;
  user_id: string;
  name: string;
  description: string;
  industry: string;
  website: string;
  created_at: string;
}
