/**
 * Supabase Configuration & Environment Helper
 * Supports standard and modern Supabase naming conventions,
 * handles SSR cookies, and provides safe, sanitized configuration diagnostics.
 */

export function getSupabaseUrl(): string | undefined {
  return (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)?.trim();
}

/**
 * Resolves Supabase Publishable / Anon Key.
 * Checks runtime server overrides first (so local/CI E2E can inject an isolated mock auth server
 * without rebuilding), then public legacy/modern keys.
 */
export function getSupabaseAnonKey(): string | undefined {
  return (
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  )?.trim();
}

/**
 * Resolves Supabase Secret / Service Role Key for elevated backend operations.
 * Never exposed to browser / client side.
 */
export function getSupabaseSecretKey(): string | undefined {
  return (
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )?.trim();
}

/**
 * Resolves public Site URL for email confirmations, OAuth callbacks, and password resets.
 */
export function getSiteUrl(): string {
  const raw = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "https://chmany.vercel.app")
  )?.trim();
  return raw.replace(/\/+$/, "");
}

/**
 * Validates whether Supabase configuration is present and structurally sound.
 * Rejects undefined, blank, and dummy placeholder strings.
 */
export function isSupabaseConfigured(): boolean {
  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey();

  if (!url || !key) return false;
  if (url.includes("placeholder") || key.includes("placeholder")) return false;
  if (url.includes("your-project") || key.includes("your-anon-key")) return false;

  try {
    const parsed = new URL(url);
    const isHttps = parsed.protocol === "https:";
    const isLocalhost = parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
    return (isHttps || isLocalhost) && parsed.hostname.length > 0 && key.length > 20;
  } catch {
    return false;
  }
}

/**
 * Safe diagnostics metadata without leaking keys or tokens.
 */
export function getSupabaseConfigDiagnostics() {
  const url = getSupabaseUrl();
  const hasAnon = Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY);
  const hasPublishable = Boolean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY);
  const hasSecret = Boolean(process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY);
  const hasSiteUrl = Boolean(process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL);

  let projectRef = "unknown";
  if (url) {
    try {
      const hostname = new URL(url).hostname;
      if (hostname.endsWith(".supabase.co")) {
        projectRef = hostname.replace(".supabase.co", "");
      } else {
        projectRef = hostname;
      }
    } catch {}
  }

  return {
    isConfigured: isSupabaseConfigured(),
    projectRef,
    variables: {
      NEXT_PUBLIC_SUPABASE_URL: Boolean(url),
      NEXT_PUBLIC_SUPABASE_ANON_KEY: hasAnon,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: hasPublishable,
      SUPABASE_SECRET_KEY: hasSecret,
      NEXT_PUBLIC_SITE_URL: hasSiteUrl,
    },
    siteUrl: getSiteUrl(),
  };
}

export const authUnavailableMessage =
  "Đăng nhập và đăng ký hiện chưa khả dụng vì dịch vụ xác thực Supabase chưa được cấu hình.";
