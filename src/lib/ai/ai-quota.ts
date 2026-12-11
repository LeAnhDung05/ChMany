import { NextResponse } from "next/server";
import { LanguageCode, Profile } from "@/types";
import { isUserPro } from "@/lib/subscription";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { shouldUseInMemoryRepository } from "@/lib/db/repository";
import { logger } from "@/lib/observability/logger";

export type AiQuotaFeature = "tutor" | "writing_eval" | "speaking_eval" | "roleplay";
export type AiQuotaTier = "free" | "pro" | "staff";
export type AiUsageStatus = "success" | "provider_error" | "quota_blocked" | "unavailable";

export const AI_DAILY_QUOTA_LIMITS: Record<AiQuotaFeature, Record<AiQuotaTier, number>> = {
  tutor: { free: 20, pro: 150, staff: 500 },
  writing_eval: { free: 5, pro: 50, staff: 200 },
  speaking_eval: { free: 5, pro: 40, staff: 200 },
  roleplay: { free: 25, pro: 200, staff: 500 },
};

const AI_FEATURE_LABELS_VI: Record<AiQuotaFeature, string> = {
  tutor: "Trợ lý gia sư AI",
  writing_eval: "Chấm bài viết AI",
  speaking_eval: "Chấm bài nói AI",
  roleplay: "Hội thoại thực chiến AI",
};

const ALL_AI_FEATURES: AiQuotaFeature[] = [
  "tutor",
  "writing_eval",
  "speaking_eval",
  "roleplay",
];

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface AiQuotaDecision {
  allowed: boolean;
  feature: AiQuotaFeature;
  tier: AiQuotaTier;
  used: number;
  limit: number;
  remaining: number;
  usageDate: string;
  resetAt: string;
  backend: "supabase_postgres" | "memory";
}

export interface AiQuotaEnforcementResult {
  allowed: boolean;
  quota: AiQuotaDecision;
  headers: Record<string, string>;
  response: NextResponse | null;
}

export interface AiUsageEventInput {
  userId: string;
  feature: AiQuotaFeature;
  languageCode?: LanguageCode;
  tier: AiQuotaTier;
  provider: string;
  status: AiUsageStatus;
  estimatedInputChars?: number;
  estimatedOutputChars?: number;
  latencyMs?: number;
  usageDate?: string;
}

export interface RecordedAiUsageEvent extends AiUsageEventInput {
  recordedAt: string;
}

const inMemoryQuotaMap = new Map<string, number>();
const inMemoryUsageLogs: RecordedAiUsageEvent[] = [];
const MAX_IN_MEMORY_LOGS = 500;

export function resolveAiQuotaTier(user?: Profile | null): AiQuotaTier {
  if (!user) return "free";
  if (
    user.roles?.includes("super_admin") ||
    user.roles?.includes("admin") ||
    user.roles?.includes("teacher") ||
    user.roles?.includes("content_editor")
  ) {
    return "staff";
  }
  return isUserPro(user) ? "pro" : "free";
}

export function getVietnamUsageDate(now: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Ho_Chi_Minh",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

export function getNextVietnamMidnightIso(usageDate: string): string {
  const baseMs = Date.parse(`${usageDate}T00:00:00+07:00`);
  if (!Number.isFinite(baseMs)) {
    return new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  }
  const nextMidnightMs = baseMs + 24 * 60 * 60 * 1000;
  return new Date(nextMidnightMs).toISOString();
}

function canUseSupabaseAiPersistence(userId: string): boolean {
  if (process.env.NODE_ENV === "test") return false;
  if (shouldUseInMemoryRepository()) return false;
  if (!hasAdminSecretConfigured()) return false;
  return UUID_REGEX.test(userId);
}

function memoryKey(userId: string, usageDate: string, feature: AiQuotaFeature): string {
  return `${userId}:${usageDate}:${feature}`;
}

export function buildAiQuotaHeaders(quota: AiQuotaDecision): Record<string, string> {
  return {
    "X-AI-Quota-Limit": String(quota.limit),
    "X-AI-Quota-Remaining": String(quota.remaining),
    "X-AI-Quota-Tier": quota.tier,
    "X-AI-Quota-Reset": quota.resetAt,
  };
}

export async function consumeAiDailyQuota(
  user: Profile,
  feature: AiQuotaFeature,
  options?: { now?: Date; customLimit?: number }
): Promise<AiQuotaDecision> {
  const tier = resolveAiQuotaTier(user);
  const limit = Math.max(
    1,
    options?.customLimit ?? AI_DAILY_QUOTA_LIMITS[feature][tier]
  );
  const usageDate = getVietnamUsageDate(options?.now);
  const resetAt = getNextVietnamMidnightIso(usageDate);

  if (canUseSupabaseAiPersistence(user.id)) {
    try {
      const admin = createAdminClient();
      const { data, error } = await admin.rpc("consume_ai_daily_quota", {
        p_user_id: user.id,
        p_feature: feature,
        p_daily_limit: limit,
        p_usage_date: usageDate,
      });

      if (!error && data && typeof data === "object") {
        const row = data as {
          allowed?: boolean;
          used?: number;
          limit?: number;
          remaining?: number;
        };
        if (typeof row.allowed === "boolean") {
          const used = Number(row.used ?? 0);
          const resolvedLimit = Number(row.limit ?? limit);
          const remaining = Math.max(
            0,
            Number(row.remaining ?? resolvedLimit - used)
          );
          return {
            allowed: row.allowed,
            feature,
            tier,
            used,
            limit: resolvedLimit,
            remaining,
            usageDate,
            resetAt,
            backend: "supabase_postgres",
          };
        }
      }

      logger.warn("ai_quota.rpc_fallback", {
        feature,
        tier,
        errorMessage: error?.message ?? "invalid_rpc_response",
      });
    } catch (err) {
      logger.warn("ai_quota.rpc_exception_fallback", {
        feature,
        tier,
        errorMessage: err instanceof Error ? err.message : String(err),
      });
    }
  }

  // Deterministic in-memory counter (test mode / local fallback)
  const key = memoryKey(user.id, usageDate, feature);
  const currentUsed = inMemoryQuotaMap.get(key) ?? 0;

  if (currentUsed >= limit) {
    return {
      allowed: false,
      feature,
      tier,
      used: currentUsed,
      limit,
      remaining: 0,
      usageDate,
      resetAt,
      backend: "memory",
    };
  }

  const nextUsed = currentUsed + 1;
  inMemoryQuotaMap.set(key, nextUsed);
  return {
    allowed: true,
    feature,
    tier,
    used: nextUsed,
    limit,
    remaining: Math.max(0, limit - nextUsed),
    usageDate,
    resetAt,
    backend: "memory",
  };
}

export async function enforceAiDailyQuota(
  user: Profile,
  feature: AiQuotaFeature,
  options?: { languageCode?: LanguageCode; now?: Date; customLimit?: number }
): Promise<AiQuotaEnforcementResult> {
  const quota = await consumeAiDailyQuota(user, feature, options);
  const headers = buildAiQuotaHeaders(quota);

  if (quota.allowed) {
    return { allowed: true, quota, headers, response: null };
  }

  const featureLabel = AI_FEATURE_LABELS_VI[feature];
  const upgradeHint =
    quota.tier === "free"
      ? " Nâng cấp gói Pro để nhận hạn mức AI cao hơn mỗi ngày."
      : "";

  await recordAiUsageEvent({
    userId: user.id,
    feature,
    languageCode: options?.languageCode,
    tier: quota.tier,
    provider: "quota_gate",
    status: "quota_blocked",
    usageDate: quota.usageDate,
  });

  const response = NextResponse.json(
    {
      error: `Bạn đã dùng hết hạn mức ${featureLabel} hôm nay (${quota.used}/${quota.limit} lượt). Hạn mức sẽ tự động làm mới vào 00:00 ngày mai.${upgradeHint}`,
      code: "AI_DAILY_QUOTA_EXCEEDED",
      feature,
      tier: quota.tier,
      used: quota.used,
      limit: quota.limit,
      remaining: 0,
      usageDate: quota.usageDate,
      resetAt: quota.resetAt,
      upgradeRecommended: quota.tier === "free",
    },
    {
      status: 429,
      headers,
    }
  );

  return { allowed: false, quota, headers, response };
}

export async function recordAiUsageEvent(input: AiUsageEventInput): Promise<void> {
  const usageDate = input.usageDate ?? getVietnamUsageDate();
  const estimatedInputChars = Math.max(0, Math.round(input.estimatedInputChars ?? 0));
  const estimatedOutputChars = Math.max(0, Math.round(input.estimatedOutputChars ?? 0));
  const latencyMs = Math.max(0, Math.round(input.latencyMs ?? 0));

  if (process.env.NODE_ENV !== "test") {
    logger.metric("ai.usage", 1, {
      feature: input.feature,
      language: input.languageCode ?? "unknown",
      tier: input.tier,
      provider: input.provider,
      status: input.status,
      latencyMs,
    });
  }

  if (canUseSupabaseAiPersistence(input.userId)) {
    try {
      const admin = createAdminClient();
      const { error } = await admin.rpc("record_ai_usage_event", {
        p_user_id: input.userId,
        p_feature: input.feature,
        p_language_code: input.languageCode ?? null,
        p_tier: input.tier,
        p_provider: input.provider,
        p_status: input.status,
        p_estimated_input_chars: estimatedInputChars,
        p_estimated_output_chars: estimatedOutputChars,
        p_latency_ms: latencyMs,
        p_usage_date: usageDate,
      });
      if (error) {
        logger.warn("ai_usage.record_rpc_error", {
          feature: input.feature,
          status: input.status,
          errorMessage: error.message,
        });
      }
      return;
    } catch (err) {
      logger.warn("ai_usage.record_rpc_exception", {
        feature: input.feature,
        status: input.status,
        errorMessage: err instanceof Error ? err.message : String(err),
      });
      return;
    }
  }

  inMemoryUsageLogs.push({
    ...input,
    estimatedInputChars,
    estimatedOutputChars,
    latencyMs,
    usageDate,
    recordedAt: new Date().toISOString(),
  });
  if (inMemoryUsageLogs.length > MAX_IN_MEMORY_LOGS) {
    inMemoryUsageLogs.splice(0, inMemoryUsageLogs.length - MAX_IN_MEMORY_LOGS);
  }
}

export async function getUserAiQuotaSummary(
  user: Profile,
  now: Date = new Date()
): Promise<{
  tier: AiQuotaTier;
  usageDate: string;
  resetAt: string;
  features: Record<AiQuotaFeature, { used: number; limit: number; remaining: number }>;
}> {
  const tier = resolveAiQuotaTier(user);
  const usageDate = getVietnamUsageDate(now);
  const resetAt = getNextVietnamMidnightIso(usageDate);
  const usedByFeature = new Map<AiQuotaFeature, number>();

  if (canUseSupabaseAiPersistence(user.id)) {
    try {
      const admin = createAdminClient();
      const { data } = await admin
        .from("ai_daily_quota_usage")
        .select("feature, used_count")
        .eq("user_id", user.id)
        .eq("usage_date", usageDate);
      for (const row of data ?? []) {
        const feat = String(row.feature) as AiQuotaFeature;
        if (ALL_AI_FEATURES.includes(feat)) {
          usedByFeature.set(feat, Number(row.used_count ?? 0));
        }
      }
    } catch {
      // Fall back cleanly to zero / memory values below
    }
  } else {
    for (const feature of ALL_AI_FEATURES) {
      usedByFeature.set(
        feature,
        inMemoryQuotaMap.get(memoryKey(user.id, usageDate, feature)) ?? 0
      );
    }
  }

  const features = {} as Record<
    AiQuotaFeature,
    { used: number; limit: number; remaining: number }
  >;

  for (const feature of ALL_AI_FEATURES) {
    const limit = AI_DAILY_QUOTA_LIMITS[feature][tier];
    const used = usedByFeature.get(feature) ?? 0;
    features[feature] = {
      used,
      limit,
      remaining: Math.max(0, limit - used),
    };
  }

  return {
    tier,
    usageDate,
    resetAt,
    features,
  };
}

export function resetInMemoryAiQuota(): void {
  inMemoryQuotaMap.clear();
  inMemoryUsageLogs.length = 0;
}

export function getInMemoryAiUsageLogs(): ReadonlyArray<RecordedAiUsageEvent> {
  return inMemoryUsageLogs;
}
