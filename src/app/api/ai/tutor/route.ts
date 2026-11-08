import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { aiPersonalTutorService } from "@/services/ai/ai-personal-tutor";

const TutorRequestSchema = z.object({
  mode: z.enum(["chat", "sentence_correction"]).default("chat"),
  language: z.enum(["de", "zh"]),
  currentLevel: z.string().default("A1"),
  lessonId: z.string().optional(),
  userQuery: z.string().optional(),
  sentence: z.string().optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant", "system"]),
        content: z.string(),
      })
    )
    .optional(),
});

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = TutorRequestSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu yêu cầu không hợp lệ", details: parsed.error.format() },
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

    // Default: chat mode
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
  } catch (error: any) {
    console.error("AI Tutor API Error:", error);
    return NextResponse.json(
      { error: "Đã xảy ra sự cố khi trao đổi với Trợ lý AI ChMany.", details: error.message },
      { status: 500 }
    );
  }
}

