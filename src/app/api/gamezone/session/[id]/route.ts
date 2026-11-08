import { NextRequest, NextResponse } from "next/server";
import { gameSessionService } from "@/services/gamezone/game-session-service";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const sessionId = params.id;
    const session = gameSessionService.getSession(sessionId, true);

    if (!session) {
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

