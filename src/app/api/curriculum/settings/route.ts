import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";

export async function GET() {
  try {
    const settings = repository.getCurriculumSettings();
    return NextResponse.json({
      success: true,
      settings,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Lỗi máy chủ" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const updated = repository.updateCurriculumSettings(body);
    return NextResponse.json({
      success: true,
      settings: updated,
      message: "Cập nhật cấu hình hệ thống phân tích giáo trình thành công",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Không thể cập nhật cấu hình" },
      { status: 400 }
    );
  }
}

