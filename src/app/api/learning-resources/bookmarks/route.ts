import { NextResponse } from "next/server";

const unavailable = () => NextResponse.json(
  { success: false, error: "Lưu tài nguyên chưa khả dụng khi kho tài nguyên và lưu trữ bền vững chưa được xác minh." },
  { status: 503 }
);

export async function GET() {
  return unavailable();
}

export async function POST() {
  return unavailable();
}
