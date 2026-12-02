import "@/lib/db/server-learning-adapter";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { gameZoneReadiness } from "@/config/gamezone-readiness";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { gameSessionService } from "@/services/gamezone/game-session-service";

const HintRequestSchema = z.object({ questionId: z.string().min(1) });

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  if (gameZoneReadiness.status !== "available") {
    return NextResponse.json(
      { success: false, error: gameZoneReadiness.message, code: "GAME_SESSIONS_NOT_PERSISTED" },
      { status: 503 }
    );
  }

  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: "Đăng nhập để sử dụng gợi ý." }, { status: 401 });
    }
    const session = await gameSessionService.getSessionAsync(params.id);
    if (!session || session.userId !== user.id) {
      return NextResponse.json({ success: false, error: "Phiên chơi không tồn tại." }, { status: 404 });
    }

    const parsed = HintRequestSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: "Yêu cầu gợi ý không hợp lệ." }, { status: 400 });
    }

    const hint = await gameSessionService.requestHintAsync(params.id, parsed.data.questionId);
    return NextResponse.json({ success: true, data: hint });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Không thể tải gợi ý.";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
