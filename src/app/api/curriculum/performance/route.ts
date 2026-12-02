import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { LanguageCode } from "@/types";

const CURRICULUM_ROLES = ["admin", "super_admin", "teacher", "content_editor"] as const;

export async function GET(request: NextRequest) {
  const auth = await authorizeRoute(request, [...CURRICULUM_ROLES]);
  if (auth.response) return auth.response;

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
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Lỗi máy chủ khi lấy dữ liệu hiệu suất học viên",
      },
      { status: 500 }
    );
  }
}
