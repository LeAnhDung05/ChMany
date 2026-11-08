import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { LanguageCode } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const language = (searchParams.get("language") as LanguageCode) || undefined;
    const level = searchParams.get("level") || undefined;

    const metrics = repository.getStudentPerformanceMetrics(language, level);

    return NextResponse.json({
      success: true,
      metrics,
      total: metrics.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Lỗi máy chủ khi lấy dữ liệu hiệu suất học viên" },
      { status: 500 }
    );
  }
}

