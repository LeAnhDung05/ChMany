import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      success: false,
      code: "DAILY_CHALLENGES_UNAVAILABLE",
      error: "Thử thách hàng ngày sẽ được mở khi tiến độ và phần thưởng được lưu bền vững.",
    },
    { status: 503 }
  );
}

