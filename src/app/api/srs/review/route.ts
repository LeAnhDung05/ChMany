import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { ReviewRating } from "@/types";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { vocabularyId, rating } = body;
    const authUser = await getAuthenticatedUser(request);

    if (!authUser) return NextResponse.json({ error: "Yêu cầu đăng nhập." }, { status: 401 });

    if (!vocabularyId || !rating) {
      return NextResponse.json(
        { error: "vocabularyId and rating are required" },
        { status: 400 }
      );
    }

    const updatedReview = await repository.recordSrsReview(
      authUser.id,
      vocabularyId,
      rating as ReviewRating
    );

    return NextResponse.json({
      success: true,
      review: updatedReview,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to record review" },
      { status: 500 }
    );
  }
}

