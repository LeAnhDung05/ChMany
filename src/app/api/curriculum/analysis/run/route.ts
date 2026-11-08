import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";

export async function GET() {
  try {
    const runs = repository.getAnalysisRuns();
    return NextResponse.json({
      success: true,
      runs,
      latest: runs[0] || null,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Lỗi máy chủ khi lấy lịch sử rà soát" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { triggeredBy = "manual", runType = "full_audit", targetLanguage = "all", targetFramework = "all" } = body;

    const runRecord = repository.runCurriculumAnalysis({
      triggeredBy,
      runType,
      targetLanguage,
      targetFramework,
    });

    return NextResponse.json({
      success: true,
      run: runRecord,
      message: `Đã hoàn tất phiên phân tích giáo trình (${runType})`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Không thể thực hiện phiên phân tích" },
      { status: 500 }
    );
  }
}

