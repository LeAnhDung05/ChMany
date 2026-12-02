import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import {
  isSupabaseConfigured,
  getSupabaseUrl,
  getSupabaseAnonKey,
} from "@/lib/supabase/config";
import { createAdminClient as createStrictAdminClient } from "@/lib/supabase/admin";

/**
 * Creates a cookie-backed Supabase server client for Server Components,
 * Route Handlers, and Server Actions using the modern @supabase/ssr getAll/setAll API.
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
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component where setting cookies is disallowed.
          // Middleware refreshes expiring session cookies automatically.
        }
      },
    },
  });
}

/**
 * Elevated server-only admin client wrapper.
 * Strictly requires SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY and never falls back to anon.
 */
export function createAdminClient() {
  return createStrictAdminClient();
}
