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
        { error: "Yêu cầu đăng nhập để xem danh sách bài thi.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    if (shouldUseInMemoryRepository()) {
      const [attempts, results] = await Promise.all([
        repository.getExamAttemptsByUserId(authUser.id),
        repository.getExamResultsByUserId(authUser.id),
      ]);
      return NextResponse.json({ attempts, results });
    }

    const adapter = createRequestLearningAdapter();
    const [attempts, results] = await Promise.all([
      adapter.getExamAttemptsByUserId(authUser.id),
      adapter.getExamResultsByUserId(authUser.id),
    ]);

    return NextResponse.json({ attempts, results });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể tải lịch sử làm bài thi.");
  }
}

