/** @type {import('next').NextConfig} */
const supabaseHost = (() => {
  try {
    const raw = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    return raw ? new URL(raw).hostname : null;
  } catch {
    return null;
  }
})();

const remotePatterns = [
  {
    protocol: "https",
    hostname: "*.supabase.co",
  },
  {
    protocol: "https",
    hostname: "img.vietqr.io",
  },
];

if (supabaseHost && !supabaseHost.endsWith(".supabase.co")) {
  remotePatterns.push({
    protocol: "https",
    hostname: supabaseHost,
  });
}

const isDevelopment =
  process.env.NODE_ENV === "development" && !process.env.VERCEL;

const customSupabaseHttps =
  supabaseHost && !supabaseHost.endsWith(".supabase.co")
    ? ` https://${supabaseHost}`
    : "";
const customSupabaseWss =
  supabaseHost && !supabaseHost.endsWith(".supabase.co")
    ? ` wss://${supabaseHost}`
    : "";

const cspDirectives = [
  "default-src 'self'",
  isDevelopment
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    : "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  `img-src 'self' data: blob: https://*.supabase.co${customSupabaseHttps} https://img.vietqr.io`,
  `media-src 'self' blob: data: https://*.supabase.co${customSupabaseHttps}`,
  `connect-src 'self' https://*.supabase.co wss://*.supabase.co${customSupabaseHttps}${customSupabaseWss} https://generativelanguage.googleapis.com`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(isDevelopment ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Content-Security-Policy", value: cspDirectives },
];

const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

module.exports = nextConfig;
