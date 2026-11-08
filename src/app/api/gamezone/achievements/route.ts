import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      success: false,
      code: "ACHIEVEMENTS_UNAVAILABLE",
      error: "Thành tựu chưa khả dụng vì trạng thái người học chưa được lưu bền vững.",
    },
    { status: 503 }
  );
}
