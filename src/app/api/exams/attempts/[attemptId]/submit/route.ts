import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getAuthenticatedUser, canAccessAttempt } from "@/lib/auth/server-auth";

export async function POST(
  request: NextRequest,
  { params }: { params: { attemptId: string } }
) {
  try {
    const attemptId = params.attemptId;
    const body = await request.json().catch(() => ({}));
    const finalAnswers = body.answers;

    const existingAttempt = await repository.getExamAttemptById(attemptId);
    if (!existingAttempt) {
      return NextResponse.json({ error: "Không tìm thấy phiên làm bài thi (Attempt not found)" }, { status: 404 });
    }

    // IDOR Prevention: Enforce ownership check
    const authUser = await getAuthenticatedUser(request);
    if (authUser && !canAccessAttempt(authUser, existingAttempt)) {
      return NextResponse.json(
        { error: "Từ chối truy cập: Bạn không có quyền nộp bài thay người khác (IDOR Blocked)" },
        { status: 403 }
      );
    }

    const { result, attempt } = await repository.submitExamAttempt(attemptId, finalAnswers);

    return NextResponse.json({
      success: true,
      result,
      submittedAt: attempt.submittedAt,
    });
  } catch (error: any) {
    const isDuplicate = error.message?.includes("Duplicate submission");
    const isExpired = error.message?.includes("expired");
    return NextResponse.json(
      { error: error.message || "Failed to submit and grade exam attempt" },
      { status: isDuplicate ? 409 : isExpired ? 410 : 400 }
    );
  }
}

