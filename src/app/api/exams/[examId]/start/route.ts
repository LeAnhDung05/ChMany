import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getAuthenticatedUser, isAdmin } from "@/lib/auth/server-auth";

export async function POST(
  request: NextRequest,
  { params }: { params: { examId: string } }
) {
  try {
    const examId = params.examId;
    const body = await request.json().catch(() => ({}));
    const authUser = await getAuthenticatedUser(request);

    // Prevent IDOR: target userId defaults to authenticated user
    let targetUserId = authUser?.id || body.userId || "user_student_demo";

    // If a specific userId was passed in body that differs from authenticated user, require admin role
    if (authUser && body.userId && body.userId !== authUser.id && !isAdmin(authUser)) {
      return NextResponse.json(
        { error: "Từ chối truy cập: Không được phép khởi tạo bài thi cho người dùng khác (IDOR blocked)" },
        { status: 403 }
      );
    }

    const { attempt, isResumed, remainingSeconds } =
      await repository.getOrResumeExamAttempt(targetUserId, examId);
    const sanitizedExam = await repository.getExaminationById(examId, true);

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

