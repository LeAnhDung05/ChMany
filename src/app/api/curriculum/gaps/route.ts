import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import {
  LanguageCode,
  CurriculumFramework,
  CurriculumSkill,
  GapWorkflowStatus,
  GapPriority,
  GapClassification,
} from "@/types";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const language = (searchParams.get("language") as LanguageCode) || undefined;
    const framework = (searchParams.get("framework") as CurriculumFramework) || undefined;
    const level = searchParams.get("level") || undefined;
    const skill = (searchParams.get("skill") as CurriculumSkill) || undefined;
    const status = (searchParams.get("status") as GapWorkflowStatus) || undefined;
    const priority = (searchParams.get("priority") as GapPriority) || undefined;
    const classification = (searchParams.get("classification") as GapClassification) || undefined;

    const gaps = repository.getCurriculumGaps({
      language,
      framework,
      level,
      skill,
      status,
      priority,
      classification,
    });

    return NextResponse.json({
      success: true,
      gaps,
      total: gaps.length,
      counts: {
        critical: gaps.filter((g) => g.priority === "critical").length,
        high: gaps.filter((g) => g.priority === "high").length,
        medium: gaps.filter((g) => g.priority === "medium").length,
        low: gaps.filter((g) => g.priority === "low").length,
        curriculumGaps: gaps.filter((g) => g.classification === "curriculum_gap").length,
        learnerGaps: gaps.filter((g) => g.classification === "learner_performance_gap").length,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Lỗi máy chủ khi lấy danh sách lỗ hổng" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) return NextResponse.json({ success: false, error: "Yêu cầu đăng nhập." }, { status: 401 });
    if (!user.roles.some((role) => ["admin", "super_admin", "teacher", "content_editor"].includes(role))) {
      return NextResponse.json({ success: false, error: "Yêu cầu quyền quản lý giáo trình." }, { status: 403 });
    }
    const body = await request.json();

    const actor = {
      id: user.id,
      name: user.fullName,
    };

    const newGap = repository.createCurriculumGap(body, actor);

    return NextResponse.json({
      success: true,
      gap: newGap,
      message: "Tạo mới lỗ hổng giáo trình thành công",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Không thể tạo mới lỗ hổng giáo trình" },
      { status: 400 }
    );
  }
}

