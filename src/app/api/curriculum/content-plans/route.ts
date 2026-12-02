import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { repository } from "@/lib/db/repository";
import { authorizeRoute } from "@/lib/auth/server-auth";

const CURRICULUM_ROLES = ["admin", "super_admin", "teacher", "content_editor"] as const;

const CreatePlanSchema = z.object({
  gapId: z.string().trim().min(1).max(160),
});

export async function GET(request: NextRequest) {
  const auth = await authorizeRoute(request, [...CURRICULUM_ROLES]);
  if (auth.response) return auth.response;

  try {
    const searchParams = request.nextUrl.searchParams;
    const gapId = searchParams.get("gapId") || undefined;

    const plans = repository.getContentPlans(gapId);
    return NextResponse.json({
      success: true,
      plans,
      total: plans.length,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Lỗi máy chủ khi lấy danh sách kế hoạch nội dung",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await authorizeRoute(request, [...CURRICULUM_ROLES]);
  if (auth.response) return auth.response;

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = CreatePlanSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Vui lòng cung cấp gapId hợp lệ để tạo kế hoạch nội dung" },
        { status: 400 }
      );
    }

    const actor = {
      id: auth.user.id,
      name: auth.user.fullName,
    };

    const plan = repository.generateContentPlanForGap(parsed.data.gapId, actor);

    return NextResponse.json({
      success: true,
      plan,
      message: "Tạo kế hoạch biên soạn học liệu thành công",
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Không thể tạo kế hoạch nội dung",
      },
      { status: 500 }
    );
  }
}
