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
    const updatedJob = await researchJobRunner.runJob(id);
    if (!updatedJob) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy tác vụ hoặc tác vụ thất bại" },
        { status: 400 }
      );
    }
    return NextResponse.json({
      success: true,
      job: updatedJob,
      message: "Tác vụ nghiên cứu đã hoàn tất hoặc đang xử lý",
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Lỗi máy chủ" },
      { status: 500 }
    );
  }
}
