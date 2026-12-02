import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import { ConflictError } from "@/lib/db/persistence-errors";
import {
  createRequestLearningAdapter,
  handlePersistenceRouteError,
} from "@/lib/db/server-learning-adapter";
import { getAuthenticatedUser, canMutateAttempt } from "@/lib/auth/server-auth";
import { studentDataReadiness } from "@/config/student-data-readiness";

const SafeAnswerValueSchema = z.union([
  z.string().max(10000),
  z.number(),
  z.boolean(),
  z.null(),
  z.array(z.string().max(1000)).max(50),
  z.record(z.string().max(120), z.string().max(1000)),
]);

const AnswersRecordSchema = z
  .record(
    z.string().min(1).max(160),
    z
      .object({
        studentAnswer: SafeAnswerValueSchema.optional(),
        isFlagged: z.boolean().optional().default(false),
      })
      .strict()
  )
  .refine((rec) => Object.keys(rec).length <= 200, "Quá số câu hỏi cho phép trong bài nộp.");

const SubmitBodySchema = z
  .object({
    answers: AnswersRecordSchema.optional(),
    finalAnswers: AnswersRecordSchema.optional(),
  })
  .strict();

export async function POST(
  request: NextRequest,
  { params }: { params: { attemptId: string } }
) {
  if (!shouldUseInMemoryRepository() && !studentDataReadiness.durablePersistence) {
    return NextResponse.json(
      { error: studentDataReadiness.message, code: "DATABASE_UNAVAILABLE" },
      { status: 503 }
    );
  }

  try {
    const attemptId = params.attemptId;
    const rawBody = await request.json().catch(() => ({}));
    const parsed = SubmitBodySchema.safeParse(rawBody ?? {});
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Định dạng bài nộp không hợp lệ.", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const rawFinalAnswers = parsed.data.finalAnswers ?? parsed.data.answers;
    const finalAnswers: Record<string, { studentAnswer: unknown; isFlagged: boolean }> | undefined =
      rawFinalAnswers
        ? Object.fromEntries(
            Object.entries(rawFinalAnswers).map(([k, v]) => [
              k,
              { studentAnswer: v.studentAnswer ?? null, isFlagged: Boolean(v.isFlagged) },
            ])
          )
        : undefined;

    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    const adapter = shouldUseInMemoryRepository() ? null : createRequestLearningAdapter();
    const existingAttempt = adapter
      ? await adapter.getExamAttemptById(authUser.id, attemptId)
      : await repository.getExamAttemptById(attemptId);

    if (!existingAttempt) {
      return NextResponse.json(
        { error: "Không tìm thấy phiên làm bài thi (Attempt not found)", code: "NOT_FOUND" },
        { status: 404 }
      );
    }

    if (!canMutateAttempt(authUser, existingAttempt)) {
      return NextResponse.json(
        {
          error:
            "Từ chối truy cập: Chỉ chủ sở hữu phiên thi mới có quyền nộp bài (IDOR Blocked)",
          code: "FORBIDDEN",
        },
        { status: 403 }
      );
    }

    const { result, attempt } = adapter
      ? await adapter.submitExamAttempt(authUser.id, attemptId, finalAnswers)
      : await repository.submitExamAttempt(attemptId, finalAnswers);

    return NextResponse.json({
      success: true,
      result,
      attempt,
      submittedAt: attempt.submittedAt,
    });
  } catch (error: unknown) {
    if (error instanceof ConflictError && /hết|expired|quá thời hạn/i.test(error.message)) {
      return NextResponse.json({ error: error.message, code: "ATTEMPT_EXPIRED" }, { status: 410 });
    }
    if (error instanceof Error) {
      if (error.message.includes("Duplicate submission")) {
        return NextResponse.json(
          { error: error.message, code: "DUPLICATE_SUBMISSION" },
          { status: 409 }
        );
      }
      if (error.message.includes("INVALID_EXAM_DATA")) {
        return NextResponse.json(
          { error: error.message.replace(/^INVALID_EXAM_DATA:\s*/i, ""), code: "INVALID_EXAM_DATA" },
          { status: 422 }
        );
      }
      if (/expired/i.test(error.message)) {
        return NextResponse.json(
          { error: error.message, code: "ATTEMPT_EXPIRED" },
          { status: 410 }
        );
      }
    }
    return handlePersistenceRouteError(error, "Không thể nộp và chấm điểm bài thi.");
  }
}
