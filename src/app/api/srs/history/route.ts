import { NextRequest, NextResponse } from "next/server";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import {
  createRequestLearningAdapter,
  handlePersistenceRouteError,
} from "@/lib/db/server-learning-adapter";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để xem lịch sử ôn tập SRS.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const limitParam = Number(searchParams.get("limit") || "50");
    const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 200) : 50;

    const history = shouldUseInMemoryRepository()
      ? await repository.getSrsReviewHistory(authUser.id, limit)
      : await createRequestLearningAdapter().getSrsReviewHistory(authUser.id, limit);

    return NextResponse.json({ history });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể tải lịch sử ôn tập SRS.");
  }
}

