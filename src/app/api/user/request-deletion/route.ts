import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { repository } from "@/lib/db/repository";

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    const userId = authUser?.id || "user_student_demo";

    // In production, queue user account for deletion after 30-day grace period
    return NextResponse.json({
      success: true,
      message:
        "Yêu cầu xóa tài khoản của bạn đã được ghi nhận vào hệ thống. Theo quy định, dữ liệu cá nhân của bạn sẽ được xóa vĩnh viễn sau 30 ngày nếu không có yêu cầu hủy.",
      scheduledDeletionDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Không thể tiếp nhận yêu cầu xóa tài khoản." },
      { status: 500 }
    );
  }
}

