import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type LeadStatus = "new" | "contacted" | "qualified" | "closed";

export interface MetaLead {
  id: string;
  leadgen_id: string;
  page_id: string | null;
  form_id: string | null;
  campaign_id: string | null;
  campaign_name: string | null;
  adset_name: string | null;
  ad_name: string | null;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  city: string | null;
  status: LeadStatus;
  notes: string | null;
  raw_data: Record<string, unknown> | null;
  lead_created_at: string | null;
  created_at: string;
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;
