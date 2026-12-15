import { NextRequest, NextResponse } from "next/server";
import { waitUntil } from "@vercel/functions";
import { z } from "zod";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { getEffectiveAIConfig } from "@/lib/settings/platform-settings";
import {
  isPublicTrialTtsDialogue,
  isPublicTrialTtsPhrase,
} from "@/lib/learning/scenes";
import {
  GEMINI_TTS_VOICES,
  synthesizeDialogueWithGeminiTts,
  synthesizeWithGeminiTts,
} from "@/services/tts/gemini-tts-service";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const DialogueLineSchema = z.object({
  voiceName: z.enum(["Kore", "Aoede"]),
  text: z.string().trim().min(1).max(400),
});

const TtsRequestSchema = z
  .object({
    text: z.string().trim().min(1).max(1200).optional(),
    dialogueLines: z.array(DialogueLineSchema).min(1).max(16).optional(),
    language: z.enum(["de", "zh"]).default("de"),
    variant: z.enum(["standard", "taiwan"]).default("standard"),
    voiceName: z.enum(["Kore", "Aoede"]).optional(),
    gender: z.enum(["female", "male", "auto"]).optional(),
    skipCacheCheck: z.boolean().optional(),
  })
  .refine((data) => Boolean(data.text) || Boolean(data.dialogueLines?.length), {
    message: "Cần cung cấp nội dung hoặc lời thoại cần đọc.",
  })
  .refine(
    (data) => {
      if (!data.dialogueLines) return true;
      const totalChars = data.dialogueLines.reduce((sum, l) => sum + l.text.length, 0);
      return totalChars <= 1800;
    },
    { message: "Tổng độ dài hội thoại vượt quá giới hạn 1800 ký tự." }
  );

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
  const [authUser, rawBody] = await Promise.all([
    getAuthenticatedUser(request),
    request.json().catch(() => null),
  ]);

  const parsed = TtsRequestSchema.safeParse(rawBody);
  const isGuestTrialAllowed =
    !authUser &&
    parsed.success &&
    (parsed.data.dialogueLines
      ? isPublicTrialTtsDialogue(parsed.data.language, parsed.data.dialogueLines)
      : Boolean(
          parsed.data.text && isPublicTrialTtsPhrase(parsed.data.language, parsed.data.text)
        ));

  if (!authUser && !isGuestTrialAllowed) {
    return NextResponse.json(
      {
        code: "UNAUTHORIZED",
        error: "Vui lòng đăng nhập để sử dụng giọng đọc AI.",
      },
      { status: 401 }
    );
  }

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dữ liệu yêu cầu đọc âm thanh không hợp lệ.", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const rateLimited = await enforceRateLimitAsync(
    request,
    authUser
      ? {
          namespace: "tts:gemini",
          limit: 120,
          windowMs: 5 * 60 * 1000,
        }
      : {
          namespace: "tts:gemini:guest-trial",
          limit: 30,
          windowMs: 5 * 60 * 1000,
        },
    authUser?.id
  );
  if (rateLimited) return rateLimited;

  try {
    const onBackgroundTask = (promise: Promise<unknown>) => {
      try {
        waitUntil(promise);
      } catch {
        void promise;
      }
    };

    const result = parsed.data.dialogueLines
      ? await synthesizeDialogueWithGeminiTts({
          lines: parsed.data.dialogueLines,
          language: parsed.data.language,
          variant: parsed.data.variant,
          skipCacheCheck: parsed.data.skipCacheCheck,
          onBackgroundTask,
        })
      : await synthesizeWithGeminiTts({
          text: parsed.data.text!,
          language: parsed.data.language,
          variant: parsed.data.variant,
          voiceName: parsed.data.voiceName,
          gender: parsed.data.gender,
          skipCacheCheck: parsed.data.skipCacheCheck,
          onBackgroundTask,
        });

    return NextResponse.json(result, {
      headers: {
        "Cache-Control": result.cached
          ? "public, max-age=86400"
          : "no-store, max-age=0",
        "X-TTS-Model": result.model,
        "X-TTS-Cache": result.cached ? "HIT" : "MISS",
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

    if (message.startsWith("GEMINI_TTS_RATE_LIMITED")) {
      console.error("Gemini TTS rate limit:", message);
      return NextResponse.json(
        {
          code: "GEMINI_TTS_RATE_LIMITED",
          error: "Giọng đọc AI Kore/Aoede đang đạt giới hạn lượt gọi/phút. Vui lòng thử lại sau vài giây.",
        },
        { status: 429, headers: { "Retry-After": "15" } }
      );
    }

    console.error("Gemini TTS API error:", message);
    return NextResponse.json(
      {
        code: "GEMINI_TTS_UNAVAILABLE",
        error: "Giọng đọc AI Kore/Aoede tạm thời bận, vui lòng thử lại sau vài giây.",
      },
      { status: 503 }
    );
  }
}
