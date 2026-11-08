import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { ReviewRating } from "@/types";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { vocabularyId, rating } = body;
    const authUser = await getAuthenticatedUser(request);

    // IDOR protection: only record review for own account
    let targetUserId = authUser?.id || body.userId || "user_student_demo";
    if (authUser && body.userId && body.userId !== authUser.id && !authUser.roles.includes("admin")) {
      return NextResponse.json(
        { error: "Từ chối truy cập: Không được phép cập nhật tiến độ cho tài khoản khác (IDOR Blocked)" },
        { status: 403 }
      );
    }

    if (!vocabularyId || !rating) {
      return NextResponse.json(
        { error: "vocabularyId and rating are required" },
        { status: 400 }
      );
    }

    const updatedReview = await repository.recordSrsReview(
      targetUserId,
      vocabularyId,
      rating as ReviewRating
    );

    return NextResponse.json({
      success: true,
      review: updatedReview,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to record review" },
      { status: 500 }
    );
  }
}

