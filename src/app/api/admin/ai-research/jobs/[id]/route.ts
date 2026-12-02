import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { repository } from "@/lib/db/repository";
import { authorizeRoute } from "@/lib/auth/server-auth";

const ADMIN_RESEARCH_ROLES = ["admin", "super_admin", "content_editor"] as const;

const JobPatchSchema = z
  .object({
    jobName: z.string().trim().min(2).max(200).optional(),
    topic: z.string().trim().max(200).optional(),
    keywords: z.array(z.string().trim().max(100)).max(20).optional(),
  })
  .strict();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await authorizeRoute(request, [...ADMIN_RESEARCH_ROLES]);
  if (auth.response) return auth.response;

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
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Lỗi máy chủ" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await authorizeRoute(request, [...ADMIN_RESEARCH_ROLES]);
  if (auth.response) return auth.response;

  try {
    const { id } = await params;
    const rawBody = await request.json().catch(() => null);
    const parsed = JobPatchSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Dữ liệu cập nhật tác vụ không hợp lệ", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const updated = await repository.updateResearchJob(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Tác vụ không tồn tại" }, { status: 404 });
    }
    return NextResponse.json({ success: true, job: updated });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Lỗi máy chủ" },
      { status: 500 }
    );
  }
}
