import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";

export async function GET(
  request: NextRequest,
  { params }: { params: { planId: string } }
) {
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
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Lỗi máy chủ" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { planId: string } }
) {
  try {
    const user = await getAuthenticatedUser(request);
    const body = await request.json();
    const { status } = body;

    const actor = {
      id: user?.id || "admin_user",
      name: user?.fullName || "Ban Quản Trị ChMany",
    };

    const updatedPlan = repository.updateContentPlanStatus(params.planId, status, actor);

    return NextResponse.json({
      success: true,
      plan: updatedPlan,
      message: `Cập nhật trạng thái kế hoạch sang: ${status}`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Không thể cập nhật kế hoạch" },
      { status: 400 }
    );
  }
}

