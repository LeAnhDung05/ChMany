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

const EvaluateSpeakingSchema = z
  .object({
    language: z.enum(["de", "zh"]).default("de"),
    targetLevel: z.string().trim().min(1).max(80).default("A1"),
    prompt: z.string().max(3000).default(""),
    audioDurationSeconds: z.number().min(0).max(600).default(0),
    transcript: z.string().trim().max(4000).optional(),
    audioBase64: z.string().max(8_000_000).optional(),
    audioMimeType: z
      .enum(["audio/webm", "audio/mp3", "audio/mpeg", "audio/wav", "audio/ogg", "audio/mp4"])
      .optional(),
  })
  .strict();

export async function GET() {
  const status = await aiService.getProviderStatusAsync();
  return NextResponse.json({
    available: status.speakingAvailable,
    provider: status.speakingAvailable ? "Google Gemini" : "Chưa cấu hình GEMINI_API_KEY",
  });
}

export async function POST(request: NextRequest) {
  const startedAt = performance.now();

  const status = await aiService.getProviderStatusAsync();
  if (!status.speakingAvailable) {
    return NextResponse.json(
      {
        error:
          "Đánh giá bài nói AI chưa khả dụng vì chưa cấu hình GEMINI_API_KEY trên máy chủ. Bản ghi của bạn vẫn có thể nghe lại cục bộ trên trình duyệt.",
        code: "SPEECH_EVALUATION_UNAVAILABLE",
      },
      { status: 503 }
    );
  }

  const authUser = await getAuthenticatedUser(request);
  if (!authUser) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập để sử dụng tính năng chấm bài nói AI." },
      { status: 401 }
    );
  }

  const rateLimited = await enforceRateLimitAsync(
    request,
    { namespace: "ai:evaluate-speaking", limit: 10, windowMs: 15 * 60_000 },
    authUser.id
  );
  if (rateLimited) return rateLimited;

  const parsed = EvaluateSpeakingSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dữ liệu bài nói không hợp lệ hoặc vượt quá giới hạn kích thước." },
      { status: 400 }
    );
  }

  if (!parsed.data.audioBase64 && !parsed.data.transcript) {
    return NextResponse.json(
      { error: "Cần cung cấp dữ liệu ghi âm hoặc bản chép lời để AI đánh giá bài nói." },
      { status: 400 }
    );
  }

  const tier = resolveAiQuotaTier(authUser);
  const inputChars =
    parsed.data.prompt.length +
    (parsed.data.transcript?.length ?? 0) +
    Math.min(50_000, Math.round((parsed.data.audioBase64?.length ?? 0) / 16));

  const quotaCheck = await enforceAiDailyQuota(authUser, "speaking_eval", {
    languageCode: parsed.data.language,
  });
  if (quotaCheck.response) return quotaCheck.response;

  try {
    const result = await aiService.evaluateSpeaking(parsed.data);

    await recordAiUsageEvent({
      userId: authUser.id,
      feature: "speaking_eval",
      languageCode: parsed.data.language,
      tier: quotaCheck.quota.tier,
      provider: result.provider || "gemini",
      status: "success",
      estimatedInputChars: inputChars,
      estimatedOutputChars: JSON.stringify(result).length,
      latencyMs: performance.now() - startedAt,
    });

    return NextResponse.json(result, { headers: quotaCheck.headers });
  } catch (error: unknown) {
    await recordAiUsageEvent({
      userId: authUser.id,
      feature: "speaking_eval",
      languageCode: parsed.data.language,
      tier,
      provider: "gemini",
      status: "provider_error",
      estimatedInputChars: inputChars,
      latencyMs: performance.now() - startedAt,
    });

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Nhà cung cấp AI chưa thể đánh giá bài nói.",
      },
      { status: 502 }
    );
  }
}
