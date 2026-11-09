import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import {
  getSupabaseUrl,
  getSupabaseAnonKey,
  getSupabaseSecretKey,
  isSupabaseConfigured,
} from "./config";

let cachedDbClient: ReturnType<typeof createSupabaseClient> | null = null;

/**
 * Provides a lightweight Supabase JS client for repository data persistence.
 * Does not import next/headers so it is safe to use across both server and client contexts.
 */
export function getDbClient(): ReturnType<typeof createSupabaseClient> | null {
  if (!isSupabaseConfigured()) return null;
  if (cachedDbClient) return cachedDbClient;

  const url = getSupabaseUrl();
  const key =
    typeof window === "undefined"
      ? getSupabaseSecretKey() || getSupabaseAnonKey()
      : getSupabaseAnonKey();

  if (!url || !key) return null;

  try {
    cachedDbClient = createSupabaseClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    return cachedDbClient;
  } catch {
    return null;
  }
}

/**
 * Safely persists records to Supabase in the background without throwing errors
 * or blocking the primary application workflow.
 */
export async function syncToSupabase(
  table: string,
  data: Record<string, unknown>,
  onConflict?: string
): Promise<void> {
  const db = getDbClient();
  if (!db) return;

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query = (db as any).from(table);
    if (onConflict) {
      await query.upsert(data, { onConflict });
    } else {
      await query.insert(data);
    }
  } catch {
    // Graceful background fallback
  }
}
