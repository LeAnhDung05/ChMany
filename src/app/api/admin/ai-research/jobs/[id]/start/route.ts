import { NextRequest, NextResponse } from "next/server";
import { researchJobRunner } from "@/services/research/orchestrator/research-job-runner";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    // Launch runner
    const updatedJob = await researchJobRunner.runJob(id);
    if (!updatedJob) {
      return NextResponse.json({ success: false, error: "Không tìm thấy tác vụ hoặc tác vụ thất bại" }, { status: 400 });
    }
    return NextResponse.json({
      success: true,
      job: updatedJob,
      message: "Tác vụ nghiên cứu đã hoàn tất hoặc đang xử lý",
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
