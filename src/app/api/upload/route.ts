import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Tải tệp lên chưa khả dụng vì Supabase Storage chưa được cấu hình. Không có tệp nào được lưu." },
    { status: 503 }
  );
}
