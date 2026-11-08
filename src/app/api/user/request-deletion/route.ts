import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Yêu cầu xóa tài khoản chưa khả dụng. Không có yêu cầu xóa nào được ghi nhận." },
    { status: 503 }
  );
}
