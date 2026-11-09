import { createBrowserClient } from "@supabase/ssr";
import { isSupabaseConfigured, getSupabaseUrl, getSupabaseAnonKey } from "@/lib/supabase/config";

export function createClient() {
  const supabaseUrl = getSupabaseUrl();
  const supabaseKey = getSupabaseAnonKey();

  if (!isSupabaseConfigured() || !supabaseUrl || !supabaseKey) {
    throw new Error("Supabase authentication is not configured.");
  }

  return createBrowserClient(supabaseUrl, supabaseKey);
}
