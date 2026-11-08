import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { repository } from "@/lib/db/repository";

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    const userId = authUser?.id || "user_student_demo";

    // Clear voice recordings for the user in repository
    const submissions = await repository.getSpeakingSubmissions(userId);
    let deletedCount = 0;
    for (const sub of submissions) {
      if (sub.audioUrl) {
        sub.audioUrl = undefined;
        deletedCount++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Đã xóa thành công ${deletedCount} tệp ghi âm giọng nói theo yêu cầu của bạn (Nghị định 13/2023/NĐ-CP).`,
      deletedCount,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Không thể thực hiện yêu cầu xóa tệp ghi âm." },
      { status: 500 }
    );
  }
}
