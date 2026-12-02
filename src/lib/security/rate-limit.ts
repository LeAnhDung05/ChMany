import { NextRequest, NextResponse } from "next/server";

interface BucketEntry {
  timestamps: number[];
  resetAt: number;
}

export interface RateLimitConfig {
  /** Logical bucket namespace, e.g. "auth:login" or "ai:tutor" */
  namespace: string;
  /** Maximum allowed requests inside windowMs */
  limit: number;
  /** Sliding window duration in milliseconds */
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
  backend?: "memory" | "upstash_redis";
}

const MAX_STORE_KEYS = 10_000;
const buckets = new Map<string, BucketEntry>();

export function isDistributedRateLimitConfigured(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() && process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  );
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
 * Distributed rate limit check backed by Upstash Redis REST pipeline when configured,
 * transparently falling back to local sliding-window memory buckets.
 */
export async function checkRateLimitAsync(
  identifier: string,
  config: RateLimitConfig,
  now: number = Date.now()
): Promise<RateLimitResult> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (!redisUrl || !redisToken) {
    return checkRateLimit(identifier, config, now);
  }

  const key = `chmany:rl:${config.namespace}:${identifier}`;
  try {
    const res = await fetch(`${redisUrl.replace(/\/+$/, "")}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${redisToken}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(3000),
      body: JSON.stringify([
        ["INCR", key],
        ["PEXPIRE", key, String(config.windowMs), "NX"],
        ["PTTL", key],
      ]),
    });

    if (!res.ok) {
      return checkRateLimit(identifier, config, now);
    }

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
  } catch {
    return checkRateLimit(identifier, config, now);
  }
}

function buildRateLimitedResponse(result: RateLimitResult): NextResponse {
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
