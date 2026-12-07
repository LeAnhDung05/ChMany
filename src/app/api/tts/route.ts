import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { getEffectiveAIConfig } from "@/lib/settings/platform-settings";
import {
  GEMINI_TTS_VOICES,
  synthesizeWithGeminiTts,
} from "@/services/tts/gemini-tts-service";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const TtsRequestSchema = z.object({
  text: z.string().trim().min(1).max(1200),
  language: z.enum(["de", "zh"]).default("de"),
  variant: z.enum(["standard", "taiwan"]).default("standard"),
  voiceName: z.enum(["Kore", "Aoede"]).optional(),
  gender: z.enum(["female", "male", "auto"]).optional(),
});

export async function GET() {
  const aiConfig = await getEffectiveAIConfig();
  const available = Boolean(aiConfig.geminiApiKey?.trim());
  return NextResponse.json(
    {
      available,
      provider: "gemini_tts",
      voices: GEMINI_TTS_VOICES,
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function POST(request: NextRequest) {
  const authUser = await getAuthenticatedUser(request);
  if (!authUser) {
    return NextResponse.json(
      {
        code: "UNAUTHORIZED",
        error: "Vui lòng đăng nhập để sử dụng giọng đọc AI.",
      },
      { status: 401 }
    );
  }

  const rateLimited = await enforceRateLimitAsync(
    request,
    {
      namespace: "tts:gemini",
      limit: 60,
      windowMs: 5 * 60 * 1000,
    },
    authUser.id
  );
  if (rateLimited) return rateLimited;

  const rawBody = await request.json().catch(() => null);
  const parsed = TtsRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dữ liệu yêu cầu đọc âm thanh không hợp lệ.", details: parsed.error.issues },
      { status: 400 }
    );
  }

  try {
    const result = await synthesizeWithGeminiTts(parsed.data);
    return NextResponse.json(result, {
      headers: {
        "Cache-Control": result.cached
          ? "public, max-age=86400"
          : "no-store, max-age=0",
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Không thể tổng hợp giọng đọc AI.";
    if (message === "GEMINI_TTS_UNCONFIGURED") {
      return NextResponse.json(
        {
          code: "GEMINI_TTS_UNCONFIGURED",
          error: "Chưa cấu hình Gemini API Key cho giọng đọc AI.",
        },
        { status: 503 }
      );
    }

    console.error("Gemini TTS API error:", message);
    return NextResponse.json(
      {
        code: "GEMINI_TTS_UNAVAILABLE",
        error: "Giọng đọc AI tạm thời bận, hệ thống sẽ chuyển sang giọng thiết bị.",
      },
      { status: 503 }
    );
  }
}
