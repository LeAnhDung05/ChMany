import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      error: "Đánh giá bài nói chưa khả dụng. Bản ghi chỉ được xem cục bộ trên thiết bị và chưa được gửi hoặc lưu.",
      code: "SPEECH_EVALUATION_UNAVAILABLE",
    },
    { status: 503 }
  );
}
