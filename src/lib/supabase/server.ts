import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import {
  isSupabaseConfigured,
  getSupabaseUrl,
  getSupabaseAnonKey,
  getSupabaseSecretKey,
} from "@/lib/supabase/config";

/**
 * Creates a cookie-backed Supabase server client for Server Components,
 * Route Handlers, and Server Actions.
 */
export function createClient() {
  const cookieStore = cookies();
  const supabaseUrl = getSupabaseUrl();
  const supabaseKey = getSupabaseAnonKey();

  if (!isSupabaseConfigured() || !supabaseUrl || !supabaseKey) {
    throw new Error("Supabase authentication is not configured.");
  }

  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value;
      },
      set(name: string, value: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value, ...options });
        } catch {
          // Can be called from a Server Component.
          // Ignored if refreshed/handled by middleware.
        }
      },
      remove(name: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value: "", ...options });
        } catch {
          // Can be called from a Server Component.
        }
      },
    },
  });
}

/**
 * Creates an admin / service-role Supabase server client for trusted operations.
 * Uses SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY.
 * Falls back to anon key if secret key is not set.
 */
export function createAdminClient() {
  const supabaseUrl = getSupabaseUrl();
  const secretKey = getSupabaseSecretKey() || getSupabaseAnonKey();

  if (!isSupabaseConfigured() || !supabaseUrl || !secretKey) {
    throw new Error("Supabase is not configured.");
  }

  return createServerClient(supabaseUrl, secretKey, {
    cookies: {
      get() {
        return undefined;
      },
      set() {},
      remove() {},
    },
  });
}
