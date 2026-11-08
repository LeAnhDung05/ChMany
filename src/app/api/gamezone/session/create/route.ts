import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { gameSessionService } from "@/services/gamezone/game-session-service";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { gameZoneReadiness } from "@/config/gamezone-readiness";

const CreateSessionSchema = z.object({
  gameId: z.string(),
  language: z.enum(["de", "zh"]).default("de"),
  level: z.string().default("A1"),
  difficulty: z.enum(["beginner", "intermediate", "advanced", "adaptive"]).default("adaptive"),
  questionCount: z.number().min(3).max(20).default(10),
  modeId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { success: false, error: gameZoneReadiness.message, code: "GAME_SESSIONS_NOT_PERSISTED" },
      { status: 503 }
    );
  }

  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: "Đăng nhập để bắt đầu trò chơi." }, { status: 401 });
    }

    const json = await req.json();
    const parsed = CreateSessionSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Dữ liệu tạo phiên chơi không hợp lệ", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { gameId, language, level, difficulty, questionCount, modeId } = parsed.data;

    const session = await gameSessionService.createSession({
      userId: user.id,
      gameId,
      language,
      level,
      difficulty,
      questionCount,
      modeId,
    });

    // Return sanitized session for client
    const sanitized = gameSessionService.getSession(session.id, true);

    return NextResponse.json({
      success: true,
      data: sanitized,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Lỗi tạo phiên chơi" },
      { status: 500 }
    );
  }
}

