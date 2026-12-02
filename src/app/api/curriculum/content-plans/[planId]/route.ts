import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { repository } from "@/lib/db/repository";
import { authorizeRoute } from "@/lib/auth/server-auth";

const CURRICULUM_ROLES = ["admin", "super_admin", "teacher", "content_editor"] as const;

const UpdatePlanSchema = z
  .object({
    status: z.enum(["draft", "submitted", "approved", "in_development", "completed", "rejected"]),
  })
  .strict();

export async function GET(
  request: NextRequest,
  { params }: { params: { planId: string } }
) {
  const auth = await authorizeRoute(request, [...CURRICULUM_ROLES]);
  if (auth.response) return auth.response;

  try {
    const plan = repository.getContentPlanById(params.planId);
    if (!plan) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy kế hoạch biên soạn nội dung" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      plan,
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
  { params }: { params: { planId: string } }
) {
  const auth = await authorizeRoute(request, [...CURRICULUM_ROLES]);
  if (auth.response) return auth.response;

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = UpdatePlanSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Trạng thái kế hoạch không hợp lệ", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const actor = {
      id: auth.user.id,
      name: auth.user.fullName,
    };

    const updatedPlan = repository.updateContentPlanStatus(params.planId, parsed.data.status, actor);

    return NextResponse.json({
      success: true,
      plan: updatedPlan,
      message: `Cập nhật trạng thái kế hoạch sang: ${parsed.data.status}`,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Không thể cập nhật kế hoạch",
      },
      { status: 400 }
    );
  }
}
