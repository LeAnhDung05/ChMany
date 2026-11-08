import { NextRequest, NextResponse } from "next/server";
import { gameRewardService } from "@/services/gamezone/game-reward-service";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    const userId = user?.id || "user_student_demo";

    const achievements = gameRewardService.getUserAchievements(userId);

    return NextResponse.json({
      success: true,
      data: achievements,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Lỗi tải thành tựu" },
      { status: 500 }
    );
  }
}

