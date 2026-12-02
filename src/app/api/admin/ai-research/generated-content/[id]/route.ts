import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { repository } from "@/lib/db/repository";
import { authorizeRoute } from "@/lib/auth/server-auth";

const ADMIN_RESEARCH_ROLES = ["admin", "super_admin", "content_editor"] as const;

// Strictly whitelist editable draft fields — block mass assignment of generationStatus, qualityScores, reviewerId, approvedAt
const EditableDraftPatchSchema = z
  .object({
    titleVi: z.string().trim().min(2).max(240).optional(),
    titleTarget: z.string().trim().max(240).optional(),
    summaryVi: z.string().trim().max(4000).optional(),
    level: z.string().trim().min(1).max(40).optional(),
    structuredContent: z.record(z.string(), z.unknown()).optional(),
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
    const content = await repository.getGeneratedLearningContentById(id);
    if (!content) {
      return NextResponse.json(
        { success: false, error: "Nội dung không tồn tại" },
        { status: 404 }
      );
    }
    const provenance = await repository.getContentProvenance(id);
    const reviews = await repository.getContentReviews(id);

    return NextResponse.json({
      success: true,
      content,
      provenance,
      reviews,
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
    const parsed = EditableDraftPatchSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Trường cập nhật không hợp lệ hoặc không được phép chỉnh sửa trực tiếp trạng thái duyệt.",
          details: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const updated = await repository.updateGeneratedLearningContent(
      id,
      parsed.data as Partial<import("@/types/research").GeneratedLearningContent>
    );
    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Nội dung không tồn tại" },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, content: updated });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Lỗi máy chủ" },
      { status: 500 }
    );
  }
}
