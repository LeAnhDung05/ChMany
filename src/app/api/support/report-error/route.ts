import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Gửi báo cáo chưa khả dụng vì báo cáo hiện chưa được lưu vào kho dữ liệu bền vững." },
    { status: 503 }
  );
}
