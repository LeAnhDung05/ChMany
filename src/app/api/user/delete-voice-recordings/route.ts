import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Xóa bản ghi âm chưa khả dụng vì bản ghi âm chưa được lưu trong kho dữ liệu bền vững." },
    { status: 503 }
  );
}
