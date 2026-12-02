import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { repository } from "@/lib/db/repository";

const CURRICULUM_ROLES = ["admin", "super_admin", "teacher", "content_editor"] as const;

const RunAnalysisSchema = z
  .object({
    triggeredBy: z
      .enum(["manual", "weekly_schedule", "monthly_audit", "content_update_trigger"])
      .optional()
      .default("manual"),
    runType: z.enum(["full_audit", "quick_scan", "single_level"]).optional().default("full_audit"),
    targetLanguage: z.enum(["all", "de", "zh"]).optional().default("all"),
    targetFramework: z
      .enum(["all", "cefr", "hsk_legacy", "hsk_3_0", "tocfl"])
      .optional()
      .default("all"),
  })
  .strict();

export async function GET(request: NextRequest) {
  const auth = await authorizeRoute(request, [...CURRICULUM_ROLES]);
  if (auth.response) return auth.response;

  try {
    const runs = repository.getAnalysisRuns();
    return NextResponse.json({
      success: true,
      runs,
      latest: runs[0] || null,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Lỗi máy chủ khi lấy lịch sử rà soát",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await authorizeRoute(request, [...CURRICULUM_ROLES]);
  if (auth.response) return auth.response;

  try {
    const rawBody = await request.json().catch(() => ({}));
    const parsed = RunAnalysisSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Tham số chạy phân tích không hợp lệ", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const { triggeredBy, runType, targetLanguage, targetFramework } = parsed.data;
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
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Không thể thực hiện phiên phân tích",
      },
      { status: 500 }
    );
  }
}
