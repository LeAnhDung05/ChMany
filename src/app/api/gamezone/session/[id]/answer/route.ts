import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { gameSessionService } from "@/services/gamezone/game-session-service";

const AnswerSchema = z.object({
  questionId: z.string(),
  studentAnswer: z.union([z.string(), z.array(z.string())]),
  hintsUsed: z.number().default(0),
  responseTimeMs: z.number().default(0),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const sessionId = params.id;
    const json = await req.json();
    const parsed = AnswerSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Dữ liệu trả lời không hợp lệ", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { questionId, studentAnswer, hintsUsed, responseTimeMs } = parsed.data;

    const result = await gameSessionService.submitAnswer({
      sessionId,
      questionId,
      studentAnswer,
      hintsUsed,
      responseTimeMs,
    });

    return NextResponse.json({
      success: true,
      data: {
        evaluation: result.evaluation,
        currentQuestionIndex: result.updatedSession.currentQuestionIndex,
        totalQuestions: result.updatedSession.totalQuestions,
        score: result.updatedSession.score,
        streakCount: result.updatedSession.streakCount,
        maxStreak: result.updatedSession.maxStreak,
        isCompleted: result.updatedSession.status === "completed",
        summary: result.summary,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Lỗi nộp câu trả lời" },
      { status: 500 }
    );
  }
}

