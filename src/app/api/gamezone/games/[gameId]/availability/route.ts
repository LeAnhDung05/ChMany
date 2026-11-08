import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { gameRegistry } from "@/services/gamezone/game-registry";
import { gameQuestionService } from "@/services/gamezone/game-question-service";

const AvailabilityQuerySchema = z.object({
  language: z.enum(["de", "zh"]),
  level: z.string().min(1).max(30),
});

export async function GET(request: NextRequest, { params }: { params: { gameId: string } }) {
  const parsed = AvailabilityQuerySchema.safeParse({
    language: request.nextUrl.searchParams.get("language"),
    level: request.nextUrl.searchParams.get("level"),
  });
  if (!parsed.success) {
    return NextResponse.json({ success: false, error: "Ngôn ngữ hoặc cấp độ không hợp lệ." }, { status: 400 });
  }

  const game = gameRegistry.getGameById(params.gameId);
  if (!game || !game.isActive || !game.supportedLanguages.includes(parsed.data.language)) {
    return NextResponse.json({ success: false, error: "Trò chơi không khả dụng cho lựa chọn này." }, { status: 404 });
  }

  try {
    const questions = await gameQuestionService.generateQuestionsForGame({
      gameId: game.id,
      language: parsed.data.language,
      level: parsed.data.level,
      count: 100,
    });
    return NextResponse.json({ success: true, data: { availableQuestions: questions.length } });
  } catch {
    return NextResponse.json({ success: false, error: "Không thể kiểm tra số câu hỏi hiện có." }, { status: 500 });
  }
}
