import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { studentDataReadiness } from "@/config/student-data-readiness";

export async function POST(
  request: NextRequest,
  { params }: { params: { examId: string } }
) {
  if (!studentDataReadiness.durablePersistence) {
    return NextResponse.json({ error: studentDataReadiness.message }, { status: 503 });
  }
  try {
    const examId = params.examId;
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) return NextResponse.json({ error: "Yêu cầu đăng nhập." }, { status: 401 });

    const sanitizedExam = await repository.getPublishedExaminationById(examId, true);
    if (!sanitizedExam) return NextResponse.json({ error: "Đề thi không khả dụng." }, { status: 404 });

    const { attempt, isResumed, remainingSeconds } =
      await repository.getOrResumeExamAttempt(authUser.id, examId);

    return NextResponse.json({
      attemptId: attempt.id,
      startedAt: attempt.startedAt,
      expiresAt: attempt.expiresAt,
      remainingSeconds,
      isResumed,
      savedAnswers: attempt.answers || {},
      sections: sanitizedExam?.sections || [],
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to start exam attempt" },
      { status: 400 }
    );
  }
}

