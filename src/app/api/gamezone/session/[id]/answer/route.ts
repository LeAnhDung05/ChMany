import "@/lib/db/server-learning-adapter";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { gameSessionService } from "@/services/gamezone/game-session-service";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { gameZoneReadiness } from "@/config/gamezone-readiness";

const AnswerSchema = z.object({
  questionId: z.string(),
  studentAnswer: z.union([z.string(), z.array(z.string())]),
  responseTimeMs: z.number().int().min(0).max(600_000).default(0),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (gameZoneReadiness.status !== "available") {
    return NextResponse.json(
      { success: false, error: gameZoneReadiness.message, code: "GAME_SESSIONS_NOT_PERSISTED" },
      { status: 503 }
    );
  }

  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: "Đăng nhập để nộp câu trả lời." }, { status: 401 });
    }
    const sessionId = params.id;
    const session = await gameSessionService.getSessionAsync(sessionId);
    if (!session || session.userId !== user.id) {
      return NextResponse.json({ success: false, error: "Phiên chơi không tồn tại." }, { status: 404 });
    }
    const json = await req.json();
    const parsed = AnswerSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Dữ liệu trả lời không hợp lệ", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { questionId, studentAnswer, responseTimeMs } = parsed.data;

    const result = await gameSessionService.submitAnswer({
      sessionId,
      questionId,
      studentAnswer,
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

