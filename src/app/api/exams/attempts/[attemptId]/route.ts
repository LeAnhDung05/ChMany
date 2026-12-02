import { NextRequest, NextResponse } from "next/server";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import {
  createRequestLearningAdapter,
  handlePersistenceRouteError,
} from "@/lib/db/server-learning-adapter";
import { canAccessAttempt, getAuthenticatedUser } from "@/lib/auth/server-auth";

export async function GET(
  request: NextRequest,
  { params }: { params: { attemptId: string } }
) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để xem chi tiết phiên thi.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    const attemptId = params.attemptId;
    const adapter = shouldUseInMemoryRepository() ? null : createRequestLearningAdapter();
    const attempt = adapter
      ? await adapter.getExamAttemptById(authUser.id, attemptId)
      : await repository.getExamAttemptById(attemptId);

    if (!attempt) {
      return NextResponse.json(
        { error: "Không tìm thấy phiên làm bài thi.", code: "NOT_FOUND" },
        { status: 404 }
      );
    }

    if (!canAccessAttempt(authUser, attempt)) {
      return NextResponse.json(
        { error: "Từ chối truy cập: Phiên thi thuộc tài khoản khác.", code: "FORBIDDEN" },
        { status: 403 }
      );
    }

    const isEligibleForReview = attempt.status === "graded" || attempt.status === "submitted";
    const result = isEligibleForReview
      ? adapter
        ? await adapter.getExamResultByAttemptId(authUser.id, attemptId)
        : await repository.getExamResultByAttemptId(attemptId)
      : null;

    // Only expose solutions & explanations AFTER submission/grading is confirmed server-side
    const exam = isEligibleForReview
      ? await repository.getExaminationById(attempt.examinationId, false)
      : await repository.getExaminationById(attempt.examinationId, true);

    return NextResponse.json({ attempt, result, exam });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể tải chi tiết phiên thi.");
  }
}
