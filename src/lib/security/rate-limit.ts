import { NextRequest, NextResponse } from "next/server";
import { getSupabaseSecretKey, getSupabaseUrl } from "@/lib/supabase/config";
import { logger } from "@/lib/observability/logger";

interface BucketEntry {
  timestamps: number[];
  resetAt: number;
}

export type RateLimitBackend =
  | "upstash_redis"
  | "supabase_postgres"
  | "memory"
  | "unavailable";

export interface RateLimitConfig {
  /** Logical bucket namespace, e.g. "auth:login" or "ai:tutor" */
  namespace: string;
  /** Maximum allowed requests inside windowMs */
  limit: number;
  /** Sliding window duration in milliseconds */
  windowMs: number;
  /**
   * When true, sensitive production endpoints (auth, payment, privacy erasure)
   * fail closed (HTTP 503 RATE_LIMIT_UNAVAILABLE) instead of silently falling
   * back to per-instance in-memory counters when distributed backends fail or
   * are missing in Vercel Production.
   */
  failClosed?: boolean;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
  backend?: RateLimitBackend;
  degraded?: boolean;
}

const MAX_STORE_KEYS = 10_000;
const FAIL_CLOSED_RETRY_SECONDS = 30;
const buckets = new Map<string, BucketEntry>();

function getUpstashConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() ||
    process.env.KV_REST_API_URL?.trim();
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    process.env.KV_REST_API_TOKEN?.trim();
  if (!url || !token) return null;
  return { url, token };
}

function getSupabaseAdminRestConfig(): { url: string; serviceKey: string } | null {
  const url = getSupabaseUrl();
  const serviceKey = getSupabaseSecretKey();
  if (!url || !serviceKey) return null;
  if (url.includes("placeholder") || serviceKey.includes("placeholder")) return null;
  return { url, serviceKey };
}

function isProductionFailClosedEnvironment(distributedConfigured: boolean): boolean {
  if (process.env.NODE_ENV !== "production") return false;
  if (distributedConfigured) return true;
  if (process.env.VERCEL_ENV === "production") return true;
  if (process.env.CHMANY_RATE_LIMIT_STRICT === "true") return true;
  return false;
}

export function getDistributedRateLimitBackend(): RateLimitBackend {
  if (getUpstashConfig()) return "upstash_redis";
  if (getSupabaseAdminRestConfig()) return "supabase_postgres";
  return "memory";
}

export function isDistributedRateLimitConfigured(): boolean {
  return getDistributedRateLimitBackend() !== "memory";
}

function pruneExpired(now: number): void {
  if (buckets.size < MAX_STORE_KEYS) return;
  for (const [key, entry] of buckets.entries()) {
    if (entry.resetAt <= now) {
      buckets.delete(key);
    }
  }
  if (buckets.size >= MAX_STORE_KEYS) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey) buckets.delete(oldestKey);
  }
}

export function extractClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig,
  now: number = Date.now()
): RateLimitResult {
  pruneExpired(now);
  const key = `${config.namespace}:${identifier}`;
  const cutoff = now - config.windowMs;

  const existing = buckets.get(key);
  const recent = existing ? existing.timestamps.filter((ts) => ts > cutoff) : [];

  if (recent.length >= config.limit) {
    const oldest = recent[0] ?? now;
    const resetAt = oldest + config.windowMs;
    const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000));
    buckets.set(key, { timestamps: recent, resetAt });
    return {
      allowed: false,
      limit: config.limit,
      remaining: 0,
      resetAt,
      retryAfterSeconds,
      backend: "memory",
    };
  }

  recent.push(now);
  const resetAt = (recent[0] ?? now) + config.windowMs;
  buckets.set(key, { timestamps: recent, resetAt });

  return {
    allowed: true,
    limit: config.limit,
    remaining: Math.max(0, config.limit - recent.length),
    resetAt,
    retryAfterSeconds: 0,
    backend: "memory",
  };
}

/**
 * Distributed rate limit check:
 *   Tier 1: Upstash Redis REST pipeline (UPSTASH_REDIS_REST_* or KV_REST_API_*)
 *   Tier 2: Supabase PostgreSQL atomic RPC (public.consume_rate_limit)
 *   Tier 3: Fail-closed (HTTP 503) for `failClosed: true` routes in Production when
 *           distributed backends fail or are missing on Vercel Production; otherwise
 *           local sliding-window memory fallback with structured warning logs.
 */
export async function checkRateLimitAsync(
  identifier: string,
  config: RateLimitConfig,
  now: number = Date.now()
): Promise<RateLimitResult> {
  const key = `chmany:rl:${config.namespace}:${identifier}`;
  const upstash = getUpstashConfig();
  const supabaseRest = getSupabaseAdminRestConfig();
  const distributedConfigured = Boolean(upstash || supabaseRest);
  const failureReasons: string[] = [];

  // Tier 1: Upstash Redis REST
  if (upstash) {
    try {
      const res = await fetch(`${upstash.url.replace(/\/+$/, "")}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${upstash.token}`,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(3000),
        body: JSON.stringify([
          ["INCR", key],
          ["PEXPIRE", key, String(config.windowMs), "NX"],
          ["PTTL", key],
        ]),
      });

      if (res.ok) {
        const pipeline = (await res.json()) as Array<{ result?: number }>;
        const count = Number(pipeline?.[0]?.result ?? 1);
        const ttlMs = Math.max(1000, Number(pipeline?.[2]?.result ?? config.windowMs));
        const resetAt = now + ttlMs;

        if (count > config.limit) {
          return {
            allowed: false,
            limit: config.limit,
            remaining: 0,
            resetAt,
            retryAfterSeconds: Math.max(1, Math.ceil(ttlMs / 1000)),
            backend: "upstash_redis",
          };
        }

        return {
          allowed: true,
          limit: config.limit,
          remaining: Math.max(0, config.limit - count),
          resetAt,
          retryAfterSeconds: 0,
          backend: "upstash_redis",
        };
      }
      failureReasons.push(`upstash_http_${res.status}`);
    } catch (err) {
      failureReasons.push(
        `upstash_error:${err instanceof Error ? err.name : "unknown"}`
      );
    }
  }

  // Tier 2: Supabase PostgreSQL atomic RPC (shared across all Vercel Serverless instances)
  if (supabaseRest) {
    try {
      const res = await fetch(
        `${supabaseRest.url.replace(/\/+$/, "")}/rest/v1/rpc/consume_rate_limit`,
        {
          method: "POST",
          headers: {
            apikey: supabaseRest.serviceKey,
            Authorization: `Bearer ${supabaseRest.serviceKey}`,
            "Content-Type": "application/json",
          },
          signal: AbortSignal.timeout(3000),
          body: JSON.stringify({
            p_bucket_key: key,
            p_limit: config.limit,
            p_window_ms: config.windowMs,
          }),
        }
      );

      if (res.ok) {
        const rows = (await res.json()) as Array<{
          allowed?: boolean;
          current_count?: number;
          reset_at?: string;
        }>;
        const row = Array.isArray(rows) ? rows[0] : undefined;
        if (row && typeof row.allowed === "boolean") {
          const count = Number(row.current_count ?? 1);
          const resetAt = row.reset_at ? Date.parse(row.reset_at) : now + config.windowMs;
          const retryAfterSeconds = row.allowed
            ? 0
            : Math.max(1, Math.ceil((resetAt - now) / 1000));
          return {
            allowed: row.allowed,
            limit: config.limit,
            remaining: Math.max(0, config.limit - count),
            resetAt,
            retryAfterSeconds,
            backend: "supabase_postgres",
          };
        }
        failureReasons.push("supabase_invalid_rpc_payload");
      } else {
        failureReasons.push(`supabase_http_${res.status}`);
      }
    } catch (err) {
      failureReasons.push(
        `supabase_error:${err instanceof Error ? err.name : "unknown"}`
      );
    }
  }

  // Fail-closed guard for sensitive production endpoints (CM-03)
  if (config.failClosed && isProductionFailClosedEnvironment(distributedConfigured)) {
    logger.error("rate_limit.fail_closed", undefined, {
      namespace: config.namespace,
      distributedConfigured,
      reasons: failureReasons.length > 0 ? failureReasons : ["distributed_backend_unconfigured"],
      vercelEnv: process.env.VERCEL_ENV ?? null,
    });
    return {
      allowed: false,
      limit: config.limit,
      remaining: 0,
      resetAt: now + FAIL_CLOSED_RETRY_SECONDS * 1000,
      retryAfterSeconds: FAIL_CLOSED_RETRY_SECONDS,
      backend: "unavailable",
      degraded: true,
    };
  }

  // Emit structured warning when production degrades from a configured distributed backend
  const wasDegraded = distributedConfigured && failureReasons.length > 0;
  if (wasDegraded && process.env.NODE_ENV !== "test") {
    logger.warn("rate_limit.memory_fallback", {
      namespace: config.namespace,
      reasons: failureReasons,
      failClosed: Boolean(config.failClosed),
    });
  }

  // Tier 3: In-memory sliding-window fallback
  const fallback = checkRateLimit(identifier, config, now);
  return wasDegraded ? { ...fallback, degraded: true } : fallback;
}

function buildRateLimitedResponse(result: RateLimitResult): NextResponse {
  if (result.backend === "unavailable" && result.degraded) {
    return NextResponse.json(
      {
        error:
          "Hệ thống bảo vệ lưu lượng tạm thời gián đoạn. Vui lòng thử lại sau ít giây.",
        code: "RATE_LIMIT_UNAVAILABLE",
        retryAfterSeconds: result.retryAfterSeconds,
      },
      {
        status: 503,
        headers: {
          "Retry-After": String(result.retryAfterSeconds),
        },
      }
    );
  }

  return NextResponse.json(
    {
      error: "Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút.",
      code: "RATE_LIMITED",
      retryAfterSeconds: result.retryAfterSeconds,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(result.retryAfterSeconds),
        "X-RateLimit-Limit": String(result.limit),
        "X-RateLimit-Remaining": "0",
        "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
      },
    }
  );
}

export function enforceRateLimit(
  request: NextRequest,
  config: RateLimitConfig,
  extraKey?: string
): NextResponse | null {
  if (process.env.NODE_ENV === "test" && process.env.CHMANY_TEST_RATE_LIMIT !== "true") {
    return null;
  }

  const ip = extractClientIp(request);
  const identifier = extraKey ? `${ip}:${extraKey.toLowerCase()}` : ip;
  const result = checkRateLimit(identifier, config);
  return result.allowed ? null : buildRateLimitedResponse(result);
}

export async function enforceRateLimitAsync(
  request: NextRequest,
  config: RateLimitConfig,
  extraKey?: string
): Promise<NextResponse | null> {
  if (process.env.NODE_ENV === "test" && process.env.CHMANY_TEST_RATE_LIMIT !== "true") {
    return null;
  }

  const ip = extractClientIp(request);
  const identifier = extraKey ? `${ip}:${extraKey.toLowerCase()}` : ip;
  const result = await checkRateLimitAsync(identifier, config);
  return result.allowed ? null : buildRateLimitedResponse(result);
}

export function resetRateLimitBuckets(): void {
  buckets.clear();
}
