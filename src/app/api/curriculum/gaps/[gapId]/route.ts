import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";

export async function GET(
  request: NextRequest,
  { params }: { params: { gapId: string } }
) {
  try {
    const gap = repository.getCurriculumGapById(params.gapId);
    if (!gap) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy lỗ hổng với mã yêu cầu" },
        { status: 404 }
      );
    }

    const history = repository.getGapHistory(params.gapId);
    const contentPlans = repository.getContentPlans(params.gapId);
    const objective = gap.objectiveId ? repository.getCurriculumObjectiveById(gap.objectiveId) : undefined;
    const coverage = gap.objectiveId ? repository.getCurriculumCoverage({ level: gap.level }).find((c) => c.objectiveId === gap.objectiveId) : undefined;

    return NextResponse.json({
      success: true,
      gap,
      objective,
      coverage,
      history,
      contentPlans,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Lỗi máy chủ" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { gapId: string } }
) {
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

    const updatedGap = repository.updateCurriculumGap(params.gapId, body, actor);

    return NextResponse.json({
      success: true,
      gap: updatedGap,
      message: "Cập nhật thông tin lỗ hổng thành công",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Không thể cập nhật lỗ hổng" },
      { status: 400 }
    );
  }
}

