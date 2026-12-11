import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { aiPersonalTutorService } from "@/services/ai/ai-personal-tutor";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";
import {
  enforceAiDailyQuota,
  recordAiUsageEvent,
  resolveAiQuotaTier,
} from "@/lib/ai/ai-quota";
import { siteConfig } from "@/config/site";

export const maxDuration = 60;

const TutorRequestSchema = z
  .object({
    mode: z.enum(["chat", "sentence_correction"]).default("chat"),
    language: z.enum(["de", "zh"]),
    currentLevel: z.string().trim().min(1).max(60).default("A1"),
    lessonId: z.string().trim().max(120).optional(),
    userQuery: z.string().trim().min(1).max(2000).optional(),
    sentence: z.string().trim().min(1).max(2000).optional(),
    history: z
      .array(
        z.object({
          role: z.enum(["user", "assistant"]),
          content: z.string().trim().min(1).max(2000),
        })
      )
      .max(20)
      .optional(),
  })
  .strict();

export async function POST(req: NextRequest) {
  const startedAt = performance.now();
  let trackingUserId: string | null = null;
  let trackingLanguage: "de" | "zh" | undefined;
  let trackingTier: "free" | "pro" | "staff" = "free";
  let trackingInputChars = 0;

  try {
    const authUser = await getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json(
        { error: `Vui lòng đăng nhập để sử dụng Trợ lý AI ${siteConfig.name}.` },
        { status: 401 }
      );
    }

    trackingUserId = authUser.id;
    trackingTier = resolveAiQuotaTier(authUser);

    const rateLimited = await enforceRateLimitAsync(
      req,
      {
        namespace: "ai:tutor",
        limit: 30,
        windowMs: 15 * 60_000,
      },
      authUser.id
    );
    if (rateLimited) return rateLimited;

    const json: unknown = await req.json();
    const parsed = TutorRequestSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu yêu cầu không hợp lệ." },
        { status: 400 }
      );
    }

    const { mode, language, currentLevel, lessonId, userQuery, sentence, history } = parsed.data;
    trackingLanguage = language;

    if (mode === "sentence_correction") {
      if (!sentence) {
        return NextResponse.json({ error: "Thiếu câu văn cần phân tích sửa lỗi." }, { status: 400 });
      }
      trackingInputChars = sentence.length;

      const quotaCheck = await enforceAiDailyQuota(authUser, "tutor", {
        languageCode: language,
      });
      if (quotaCheck.response) return quotaCheck.response;

      const correction = await aiPersonalTutorService.correctSentence({
        language,
        level: currentLevel,
        sentence,
      });

      await recordAiUsageEvent({
        userId: authUser.id,
        feature: "tutor",
        languageCode: language,
        tier: quotaCheck.quota.tier,
        provider: correction.verificationMode === "ai" ? "gemini" : "rule_based",
        status: "success",
        estimatedInputChars: trackingInputChars,
        estimatedOutputChars:
          correction.detailedAnalysisVi.length + correction.suggested.length,
        latencyMs: performance.now() - startedAt,
      });

      return NextResponse.json(
        { success: true, data: correction },
        { headers: quotaCheck.headers }
      );
    }

    if (!userQuery) {
      return NextResponse.json({ error: "Thiếu nội dung câu hỏi cho Trợ lý AI." }, { status: 400 });
    }

    const historyChars = (history ?? []).reduce((sum, item) => sum + item.content.length, 0);
    trackingInputChars = userQuery.length + historyChars;

    const quotaCheck = await enforceAiDailyQuota(authUser, "tutor", {
      languageCode: language,
    });
    if (quotaCheck.response) return quotaCheck.response;

    const response = await aiPersonalTutorService.chatWithTutor({
      language,
      currentLevel,
      lessonId,
      userQuery,
      history,
    });

    await recordAiUsageEvent({
      userId: authUser.id,
      feature: "tutor",
      languageCode: language,
      tier: quotaCheck.quota.tier,
      provider: response.provider,
      status: "success",
      estimatedInputChars: trackingInputChars,
      estimatedOutputChars: response.reply.length,
      latencyMs: performance.now() - startedAt,
    });

    return NextResponse.json(
      { success: true, data: response },
      { headers: quotaCheck.headers }
    );
  } catch (error: unknown) {
    if (trackingUserId) {
      await recordAiUsageEvent({
        userId: trackingUserId,
        feature: "tutor",
        languageCode: trackingLanguage,
        tier: trackingTier,
        provider: "tutor_service",
        status: "provider_error",
        estimatedInputChars: trackingInputChars,
        latencyMs: performance.now() - startedAt,
      });
    }
    console.error("AI Tutor API Error:", error);
    return NextResponse.json(
      { error: `Đã xảy ra sự cố khi trao đổi với Trợ lý AI ${siteConfig.name}.` },
      { status: 500 }
    );
  }
}
