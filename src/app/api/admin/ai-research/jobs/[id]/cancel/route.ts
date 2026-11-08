import { NextRequest, NextResponse } from "next/server";
import { researchJobRunner } from "@/services/research/orchestrator/research-job-runner";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cancelled = await researchJobRunner.cancelJob(id);
    if (!cancelled) {
      return NextResponse.json(
        { success: false, error: "Không thể hủy tác vụ (tác vụ không hoạt động hoặc không tồn tại)" },
        { status: 400 }
      );
    }
    return NextResponse.json({
      success: true,
      message: "Đã hủy tác vụ nghiên cứu thành công",
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
