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

const AutosaveBodySchema = z
  .object({
    answers: z
      .record(
        z.string().min(1).max(160),
        z
          .object({
            studentAnswer: SafeAnswerValueSchema.optional(),
            isFlagged: z.boolean().optional().default(false),
          })
          .strict()
      )
      .refine((rec) => Object.keys(rec).length <= 200, "Quá số câu hỏi cho phép trong một lần lưu.")
      .default({}),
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
    const rawBody = await request.json().catch(() => null);
    const parsed = AutosaveBodySchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu lưu bài làm không hợp lệ.", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    const adapter = shouldUseInMemoryRepository() ? null : createRequestLearningAdapter();
    const attempt = adapter
      ? await adapter.getExamAttemptById(authUser.id, attemptId)
      : await repository.getExamAttemptById(attemptId);

    if (!attempt) {
      return NextResponse.json(
        { error: "Không tìm thấy phiên làm bài thi (Attempt not found)", code: "NOT_FOUND" },
        { status: 404 }
      );
    }

    if (!canMutateAttempt(authUser, attempt)) {
      return NextResponse.json(
        {
          error:
            "Từ chối truy cập: Chỉ chủ sở hữu phiên thi mới được chỉnh sửa bài làm (IDOR Blocked)",
          code: "FORBIDDEN",
        },
        { status: 403 }
      );
    }

    const normalizedAnswers: Record<string, { studentAnswer: unknown; isFlagged: boolean }> =
      Object.fromEntries(
        Object.entries(parsed.data.answers).map(([k, v]) => [
          k,
          { studentAnswer: v.studentAnswer ?? null, isFlagged: Boolean(v.isFlagged) },
        ])
      );

    const updatedAttempt = adapter
      ? await adapter.saveExamAnswers(authUser.id, attemptId, normalizedAnswers)
      : await repository.saveExamAnswers(attemptId, normalizedAnswers);

    const remainingSeconds = Math.max(
      0,
      Math.floor((new Date(updatedAttempt.expiresAt).getTime() - Date.now()) / 1000)
    );

    return NextResponse.json({
      success: true,
      attempt: updatedAttempt,
      savedAt: new Date().toISOString(),
      expiresAt: updatedAttempt.expiresAt,
      remainingSeconds,
    });
  } catch (error: unknown) {
    if (error instanceof ConflictError && /hết|expired|quá thời hạn/i.test(error.message)) {
      return NextResponse.json({ error: error.message, code: "ATTEMPT_EXPIRED" }, { status: 410 });
    }
    if (error instanceof Error && /expired/i.test(error.message)) {
      return NextResponse.json({ error: error.message, code: "ATTEMPT_EXPIRED" }, { status: 410 });
    }
    return handlePersistenceRouteError(error, "Không thể lưu tự động bài làm.");
  }
}
