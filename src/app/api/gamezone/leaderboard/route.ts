import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      success: false,
      code: "LEADERBOARD_UNAVAILABLE",
      error: "Bảng xếp hạng chưa khả dụng vì XP và phiên chơi chưa được lưu bền vững.",
    },
    { status: 503 }
  );
}
