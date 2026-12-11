import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { aiService } from "@/services/ai/ai-service";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";
import {
  enforceAiDailyQuota,
  recordAiUsageEvent,
  resolveAiQuotaTier,
} from "@/lib/ai/ai-quota";

export const maxDuration = 60;

const EvaluateWritingSchema = z
  .object({
    language: z.enum(["de", "zh"]).default("de"),
    targetLevel: z.string().trim().min(1).max(80).default("A1"),
    prompt: z.string().max(5000).default(""),
    content: z.string().trim().min(10).max(12000),
  })
  .strict();

export async function GET() {
  const status = await aiService.getProviderStatusAsync();
  return NextResponse.json({
    available: status.isConfigured,
    provider: status.provider,
  });
}

export async function POST(request: NextRequest) {
  const startedAt = performance.now();
  let trackingUserId: string | null = null;
  let trackingLanguage: "de" | "zh" | undefined;
  let trackingTier: "free" | "pro" | "staff" = "free";
  let trackingProvider = "unknown";
  let trackingInputChars = 0;

  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập để sử dụng tính năng chấm bài viết AI." },
        { status: 401 }
      );
    }

    trackingUserId = authUser.id;
    trackingTier = resolveAiQuotaTier(authUser);

    const rateLimited = await enforceRateLimitAsync(
      request,
      {
        namespace: "ai:evaluate-writing",
        limit: 15,
        windowMs: 15 * 60_000,
      },
      authUser.id
    );
    if (rateLimited) return rateLimited;

    const parsed = EvaluateWritingSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Bài viết chưa hợp lệ hoặc vượt quá giới hạn." },
        { status: 400 }
      );
    }

    trackingLanguage = parsed.data.language;
    trackingInputChars = parsed.data.prompt.length + parsed.data.content.length;

    const providerStatus = await aiService.getProviderStatusAsync();
    trackingProvider = providerStatus.provider || "unknown";
    if (!providerStatus.isConfigured) {
      await recordAiUsageEvent({
        userId: authUser.id,
        feature: "writing_eval",
        languageCode: parsed.data.language,
        tier: trackingTier,
        provider: trackingProvider,
        status: "unavailable",
        estimatedInputChars: trackingInputChars,
        latencyMs: performance.now() - startedAt,
      });
      return NextResponse.json(
        { error: "Đánh giá bài viết hiện chưa khả dụng vì chưa cấu hình nhà cung cấp AI." },
        { status: 503 }
      );
    }

    const quotaCheck = await enforceAiDailyQuota(authUser, "writing_eval", {
      languageCode: parsed.data.language,
    });
    if (quotaCheck.response) return quotaCheck.response;

    const evaluation = await aiService.evaluateWriting({
      language: parsed.data.language,
      targetLevel: parsed.data.targetLevel,
      prompt: parsed.data.prompt,
      studentContent: parsed.data.content,
    });

    await recordAiUsageEvent({
      userId: authUser.id,
      feature: "writing_eval",
      languageCode: parsed.data.language,
      tier: quotaCheck.quota.tier,
      provider: evaluation.provider || trackingProvider,
      status: "success",
      estimatedInputChars: trackingInputChars,
      estimatedOutputChars: JSON.stringify(evaluation).length,
      latencyMs: performance.now() - startedAt,
    });

    return NextResponse.json(evaluation, { headers: quotaCheck.headers });
  } catch (error: unknown) {
    if (trackingUserId) {
      await recordAiUsageEvent({
        userId: trackingUserId,
        feature: "writing_eval",
        languageCode: trackingLanguage,
        tier: trackingTier,
        provider: trackingProvider,
        status: "provider_error",
        estimatedInputChars: trackingInputChars,
        latencyMs: performance.now() - startedAt,
      });
    }
    const message =
      error instanceof Error ? error.message : "Nhà cung cấp AI chưa thể đánh giá bài viết.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
