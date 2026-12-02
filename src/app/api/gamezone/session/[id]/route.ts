import { NextRequest, NextResponse } from "next/server";
import { gameSessionService } from "@/services/gamezone/game-session-service";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { gameZoneReadiness } from "@/config/gamezone-readiness";

export async function GET(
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
      return NextResponse.json({ success: false, error: "Đăng nhập để xem phiên chơi." }, { status: 401 });
    }
    const sessionId = params.id;
    const session = await gameSessionService.getSessionAsync(sessionId, true);

    if (!session || session.userId !== user.id) {
      return NextResponse.json(
        { success: false, error: "Phiên chơi không tồn tại" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: session,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Lỗi tải phiên chơi" },
      { status: 500 }
    );
  }
}

