import { NextRequest, NextResponse } from "next/server";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import {
  createRequestLearningAdapter,
  handlePersistenceRouteError,
} from "@/lib/db/server-learning-adapter";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { canAccessExam } from "@/lib/subscription";
import { studentDataReadiness } from "@/config/student-data-readiness";

export async function POST(
  request: NextRequest,
  { params }: { params: { examId: string } }
) {
  if (!shouldUseInMemoryRepository() && !studentDataReadiness.durablePersistence) {
    return NextResponse.json(
      { error: studentDataReadiness.message, code: "DATABASE_UNAVAILABLE" },
      { status: 503 }
    );
  }

  try {
    const examId = params.examId;
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để bắt đầu bài thi.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    const sanitizedExam = await repository.getPublishedExaminationById(examId, true);
    if (!sanitizedExam) {
      return NextResponse.json(
        { error: "Đề thi không khả dụng.", code: "NOT_FOUND" },
        { status: 404 }
      );
    }

    // Server-authoritative Pro paywall enforcement
    if (!canAccessExam(sanitizedExam, authUser)) {
      return NextResponse.json(
        {
          error: "Đề thi này yêu cầu gói Pro hoặc quyền giảng viên/quản trị.",
          code: "PRO_REQUIRED",
        },
        { status: 403 }
      );
    }

    const { attempt, isResumed, remainingSeconds } = shouldUseInMemoryRepository()
      ? await repository.getOrResumeExamAttempt(authUser.id, examId)
      : await createRequestLearningAdapter().getOrResumeExamAttempt(authUser.id, examId);

    return NextResponse.json({
      attempt,
      attemptId: attempt.id,
      exam: sanitizedExam,
      startedAt: attempt.startedAt,
      expiresAt: attempt.expiresAt,
      remainingSeconds,
      isResumed,
      savedAnswers: attempt.answers || {},
      sections: sanitizedExam.sections || [],
    });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể khởi tạo hoặc khôi phục phiên thi.");
  }
}
