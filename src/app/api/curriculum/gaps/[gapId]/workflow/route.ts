import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { GapWorkflowStatus } from "@/types";

export async function POST(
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
    const { action, newStatus, notes, rejectionReason, qualityScore } = body;

    const actor = {
      id: user.id,
      name: user.fullName,
    };

    // 1. Resolve gap with strict acceptance criteria check (Section 10)
    if (action === "verify_and_resolve" || newStatus === "resolved") {
      const result = repository.verifyAndResolveGap(
        params.gapId,
        actor,
        typeof qualityScore === "number" ? qualityScore : 90,
        notes
      );

      if (!result.criteriaMet) {
        return NextResponse.json(
          {
            success: false,
            criteriaMet: false,
            message: "Không thể đánh dấu hoàn tất: Lỗ hổng chưa đáp ứng đủ tiêu chuẩn nghiệm thu",
            details: result.details,
            gap: result.gap,
          },
          { status: 422 }
        );
      }

      return NextResponse.json({
        success: true,
        criteriaMet: true,
        message: "Lỗ hổng đã được nghiệm thu và đánh dấu hoàn tất thành công",
        details: result.details,
        gap: result.gap,
      });
    }

    // 2. Start AI Research integration (Section 9)
    if (action === "start_ai_research") {
      const res = repository.startAiResearchForGap(params.gapId, actor);
      return NextResponse.json({
        success: true,
        jobId: res.jobId,
        gap: res.gap,
        message: "Đã khởi động quy trình AI Research & Tìm kiếm nguồn học liệu xác thực",
      });
    }

    // 3. Generate Content Plan proposal (Section 5)
    if (action === "generate_content_plan") {
      const plan = repository.generateContentPlanForGap(params.gapId, actor);
      return NextResponse.json({
        success: true,
        contentPlan: plan,
        message: "Đã tạo đề xuất kế hoạch biên soạn học liệu bằng AI",
      });
    }

    // 4. Standard Workflow State Transition (Section 8)
    if (newStatus) {
      const result = repository.updateGapWorkflowStatus(
        params.gapId,
        newStatus as GapWorkflowStatus,
        actor,
        notes,
        rejectionReason
      );

      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error || "Không thể chuyển trạng thái" },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        gap: result.gap,
        message: `Đã chuyển trạng thái lỗ hổng sang: ${newStatus}`,
      });
    }

    return NextResponse.json(
      { success: false, error: "Hành động hoặc trạng thái không hợp lệ" },
      { status: 400 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Lỗi máy chủ" },
      { status: 500 }
    );
  }
}

