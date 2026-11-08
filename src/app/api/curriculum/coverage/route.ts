import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { LanguageCode, CurriculumFramework, CurriculumSkill } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) return NextResponse.json({ success: false, error: "Yêu cầu đăng nhập." }, { status: 401 });
    if (!user.roles.some((role) => ["admin", "super_admin", "teacher", "content_editor"].includes(role))) {
      return NextResponse.json({ success: false, error: "Yêu cầu quyền quản lý giáo trình." }, { status: 403 });
    }
    // Allow demo admin / teachers / content editors / staff
    const searchParams = request.nextUrl.searchParams;
    const language = (searchParams.get("language") as LanguageCode) || undefined;
    const framework = (searchParams.get("framework") as CurriculumFramework) || undefined;
    const level = searchParams.get("level") || undefined;
    const skill = (searchParams.get("skill") as CurriculumSkill) || undefined;

    const coverages = repository.getCurriculumCoverage({ language, framework, level, skill });
    const summary = repository.getCurriculumCoverageSummary(language);
    const requirements = repository.getCurriculumRequirements({ language, framework, level });

    return NextResponse.json({
      success: true,
      summary,
      requirements,
      coverages,
      total: coverages.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Lỗi máy chủ khi lấy dữ liệu độ bao phủ" },
      { status: 500 }
    );
  }
}

