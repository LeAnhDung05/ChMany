import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const gapId = searchParams.get("gapId") || undefined;

    const plans = repository.getContentPlans(gapId);
    return NextResponse.json({
      success: true,
      plans,
      total: plans.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Lỗi máy chủ khi lấy danh sách kế hoạch nội dung" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) return NextResponse.json({ success: false, error: "Yêu cầu đăng nhập." }, { status: 401 });
    if (!user.roles.some((role) => ["admin", "super_admin", "teacher", "content_editor"].includes(role))) {
      return NextResponse.json({ success: false, error: "Yêu cầu quyền quản lý giáo trình." }, { status: 403 });
    }
    const body = await request.json();
    const { gapId } = body;

    if (!gapId) {
      return NextResponse.json(
        { success: false, error: "Vui lòng cung cấp gapId để tạo kế hoạch nội dung" },
        { status: 400 }
      );
    }

    const actor = {
      id: user.id,
      name: user.fullName,
    };

    const plan = repository.generateContentPlanForGap(gapId, actor);

    return NextResponse.json({
      success: true,
      plan,
      message: "Tạo kế hoạch biên soạn học liệu thành công",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Không thể tạo kế hoạch nội dung" },
      { status: 500 }
    );
  }
}

