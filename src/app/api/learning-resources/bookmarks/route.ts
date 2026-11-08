import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    const userId = user?.id || "user_student_demo";

    const bookmarked = await repository.getBookmarkedResources(userId);
    return NextResponse.json({
      success: true,
      resources: bookmarked,
      total: bookmarked.length,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    const userId = user?.id || "user_student_demo";

    const body = await request.json();
    const { resourceId } = body;

    if (!resourceId) {
      return NextResponse.json({ success: false, error: "Thiếu resourceId" }, { status: 400 });
    }

    const isBookmarked = await repository.toggleBookmarkResource(userId, resourceId);

    return NextResponse.json({
      success: true,
      isBookmarked,
      message: isBookmarked ? "Đã lưu tài nguyên vào bộ sưu tập" : "Đã bỏ lưu tài nguyên",
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
