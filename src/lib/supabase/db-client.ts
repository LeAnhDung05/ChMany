import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import {
  getSupabaseUrl,
  getSupabaseAnonKey,
  isSupabaseConfigured,
} from "./config";

let cachedCatalogClient: ReturnType<typeof createSupabaseClient> | null = null;

/**
 * Provides a read-only public catalog Supabase client using ONLY the anon/publishable key.
 * NEVER uses secret/service-role keys and NEVER performs fire-and-forget writes for user data.
 * All user learning persistence must flow through authenticated SSR cookie clients with RLS.
 */
export function getDbClient(): ReturnType<typeof createSupabaseClient> | null {
  if (!isSupabaseConfigured()) return null;
  if (cachedCatalogClient) return cachedCatalogClient;

  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey();

  if (!url || !key) return null;

  try {
    cachedCatalogClient = createSupabaseClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    return cachedCatalogClient;
  } catch {
    return null;
  }
}
