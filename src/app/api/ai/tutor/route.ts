import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { aiPersonalTutorService } from "@/services/ai/ai-personal-tutor";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";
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
  try {
    const authUser = await getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json(
        { error: `Vui lòng đăng nhập để sử dụng Trợ lý AI ${siteConfig.name}.` },
        { status: 401 }
      );
    }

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

    if (mode === "sentence_correction") {
      if (!sentence) {
        return NextResponse.json({ error: "Thiếu câu văn cần phân tích sửa lỗi." }, { status: 400 });
      }
      const correction = await aiPersonalTutorService.correctSentence({
        language,
        level: currentLevel,
        sentence,
      });
      return NextResponse.json({ success: true, data: correction });
    }

    if (!userQuery) {
      return NextResponse.json({ error: "Thiếu nội dung câu hỏi cho Trợ lý AI." }, { status: 400 });
    }

    const response = await aiPersonalTutorService.chatWithTutor({
      language,
      currentLevel,
      lessonId,
      userQuery,
      history,
    });

    return NextResponse.json({ success: true, data: response });
  } catch (error: unknown) {
    console.error("AI Tutor API Error:", error);
    return NextResponse.json(
      { error: `Đã xảy ra sự cố khi trao đổi với Trợ lý AI ${siteConfig.name}.` },
      { status: 500 }
    );
  }
}
