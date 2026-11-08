import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    { success: false, error: "Kho tài nguyên đang tạm dừng cho đến khi nguồn, giấy phép và dữ liệu được xác minh. Không có tài liệu nào được gắn nhãn chính thức lúc này." },
    { status: 503 }
  );
}
