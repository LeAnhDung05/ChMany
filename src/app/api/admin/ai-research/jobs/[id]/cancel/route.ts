import { NextRequest, NextResponse } from "next/server";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { researchJobRunner } from "@/services/research/orchestrator/research-job-runner";

const ADMIN_RESEARCH_ROLES = ["admin", "super_admin", "content_editor"] as const;

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await authorizeRoute(request, [...ADMIN_RESEARCH_ROLES]);
  if (auth.response) return auth.response;

  try {
    const { id } = await params;
    const cancelled = await researchJobRunner.cancelJob(id);
    if (!cancelled) {
      return NextResponse.json(
        {
          success: false,
          error: "Không thể hủy tác vụ (tác vụ không hoạt động hoặc không tồn tại)",
        },
        { status: 400 }
      );
    }
    return NextResponse.json({
      success: true,
      message: "Đã hủy tác vụ nghiên cứu thành công",
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Lỗi máy chủ" },
      { status: 500 }
    );
  }
}
