import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import {
  getSupabaseSecretKey,
  getSupabaseUrl,
  isSupabaseConfigured,
} from "@/lib/supabase/config";

/**
 * Returns true only when an elevated Supabase Secret / Service Role key
 * is configured on the server. Never relies on the public anon key.
 */
export function hasAdminSecretConfigured(): boolean {
  if (typeof window !== "undefined") {
    return false;
  }
  return Boolean(isSupabaseConfigured() && getSupabaseUrl() && getSupabaseSecretKey());
}

/**
 * Creates a strictly isolated elevated Supabase admin client for privileged
 * maintenance jobs or admin-only cross-account tasks.
 *
 * SECURITY:
 * - Refuses execution in browser contexts.
 * - Throws explicitly if SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY is missing.
 * - Never falls back to the public anon key.
 * - Never used for regular student/learner learning operations (those use RLS + JWT).
 */
export function createAdminClient() {
  if (typeof window !== "undefined") {
    throw new Error("Admin Supabase client cannot be instantiated in browser contexts.");
  }

  const supabaseUrl = getSupabaseUrl();
  const secretKey = getSupabaseSecretKey();

  if (!isSupabaseConfigured() || !supabaseUrl) {
    throw new Error("Supabase URL is not configured for server admin operations.");
  }

  if (!secretKey) {
    throw new Error(
      "SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) is required for createAdminClient() and must not fall back to the anon key."
    );
  }

  return createSupabaseClient(supabaseUrl, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: (url, options) => fetch(url, { ...options, cache: "no-store" }),
    },
  });
}

