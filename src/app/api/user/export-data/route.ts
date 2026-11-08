import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    { error: "Xuất dữ liệu tài khoản chưa khả dụng vì tiến độ học hiện chưa được lưu vào cơ sở dữ liệu bền vững." },
    { status: 503 }
  );
}
