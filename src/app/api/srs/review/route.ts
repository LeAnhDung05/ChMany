import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import {
  createRequestLearningAdapter,
  handlePersistenceRouteError,
} from "@/lib/db/server-learning-adapter";
import { ReviewRating } from "@/types";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";

const ReviewBodySchema = z.object({
  vocabularyId: z.string().trim().min(1, "Thiếu mã từ vựng."),
  rating: z.enum(["again", "hard", "good", "easy"]),
  idempotencyKey: z.string().trim().min(1).max(200).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = ReviewBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Dữ liệu đánh giá từ vựng không hợp lệ.",
          details: parsed.error.flatten(),
          code: "VALIDATION_ERROR",
        },
        { status: 400 }
      );
    }

    const { vocabularyId, rating, idempotencyKey } = parsed.data;
    const updatedReview = shouldUseInMemoryRepository()
      ? await repository.recordSrsReview(authUser.id, vocabularyId, rating as ReviewRating, {
        idempotencyKey,
      })
      : await createRequestLearningAdapter().recordSrsReview(
        authUser.id,
        vocabularyId,
        rating as ReviewRating,
        { idempotencyKey }
      );

    return NextResponse.json({
      success: true,
      review: updatedReview,
    });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể ghi nhận kết quả ôn tập SRS.");
  }
}
