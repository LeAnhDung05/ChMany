/**
 * Strictly validates that a redirect destination resolves to the same origin.
 * Blocks control characters (e.g. /\t/evil.com WHATWG stripping), backslashes,
 * protocol-relative URLs, and external origins.
 */
export function sanitizeRedirectDestination(
  rawNext: string | null,
  defaultDestination: string,
  baseOrigin: string
): string {
  if (!rawNext) return defaultDestination;

  // Reject any ASCII control characters (0x00-0x1F, 0x7F) or backslashes before trimming
  if (/[\x00-\x1f\x7f\\]/.test(rawNext)) return defaultDestination;

  const trimmed = rawNext.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return defaultDestination;

  try {
    const canonicalBase = new URL(baseOrigin);
    const resolved = new URL(trimmed, canonicalBase);
    if (resolved.origin !== canonicalBase.origin) {
      return defaultDestination;
    }
    if (!resolved.pathname.startsWith("/") || resolved.pathname.startsWith("//")) {
      return defaultDestination;
    }
    return `${resolved.pathname}${resolved.search}${resolved.hash}`;
  } catch {
    return defaultDestination;
  }
}
