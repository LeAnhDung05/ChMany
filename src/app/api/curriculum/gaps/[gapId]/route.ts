import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { repository } from "@/lib/db/repository";
import { authorizeRoute } from "@/lib/auth/server-auth";

const CURRICULUM_ROLES = ["admin", "super_admin", "teacher", "content_editor"] as const;

const GapPatchSchema = z
  .object({
    priority: z.enum(["critical", "high", "medium", "low"]).optional(),
    titleVi: z.string().trim().min(3).max(240).optional(),
    descriptionVi: z.string().trim().min(3).max(2000).optional(),
    recommendedActionVi: z.string().trim().max(2000).optional(),
    assignedTo: z.string().trim().max(120).optional(),
    notes: z.string().trim().max(2000).optional(),
  })
  .strict();

export async function GET(
  request: NextRequest,
  { params }: { params: { gapId: string } }
) {
  const auth = await authorizeRoute(request, [...CURRICULUM_ROLES]);
  if (auth.response) return auth.response;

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
    const objective = gap.objectiveId
      ? repository.getCurriculumObjectiveById(gap.objectiveId)
      : undefined;
    const coverage = gap.objectiveId
      ? repository
          .getCurriculumCoverage({ level: gap.level })
          .find((c) => c.objectiveId === gap.objectiveId)
      : undefined;

    return NextResponse.json({
      success: true,
      gap,
      objective,
      coverage,
      history,
      contentPlans,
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
  { params }: { params: { gapId: string } }
) {
  const auth = await authorizeRoute(request, [...CURRICULUM_ROLES]);
  if (auth.response) return auth.response;

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = GapPatchSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Dữ liệu cập nhật lỗ hổng không hợp lệ", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const actor = {
      id: auth.user.id,
      name: auth.user.fullName,
    };

    const updatedGap = repository.updateCurriculumGap(
      params.gapId,
      parsed.data as Partial<import("@/types").CurriculumGap>,
      actor
    );

    return NextResponse.json({
      success: true,
      gap: updatedGap,
      message: "Cập nhật thông tin lỗ hổng thành công",
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Không thể cập nhật lỗ hổng",
      },
      { status: 400 }
    );
  }
}
