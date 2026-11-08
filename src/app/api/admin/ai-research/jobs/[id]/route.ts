import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const job = await repository.getResearchJobById(id);
    if (!job) {
      return NextResponse.json({ success: false, error: "Tác vụ không tồn tại" }, { status: 404 });
    }
    const logs = await repository.getResearchJobLogs(id);
    const discoveries = await repository.getDiscoveredResources({ researchJobId: id });
    const generatedContent = await repository.getGeneratedLearningContent({ researchJobId: id });

    return NextResponse.json({
      success: true,
      job,
      logs,
      discoveries,
      generatedContent,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const updates = await request.json();
    const updated = await repository.updateResearchJob(id, updates);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Tác vụ không tồn tại" }, { status: 404 });
    }
    return NextResponse.json({ success: true, job: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
