import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getAuthenticatedUser, canAccessAttempt } from "@/lib/auth/server-auth";
import { studentDataReadiness } from "@/config/student-data-readiness";

export async function POST(
  request: NextRequest,
  { params }: { params: { attemptId: string } }
) {
  if (!studentDataReadiness.durablePersistence) {
    return NextResponse.json({ error: studentDataReadiness.message }, { status: 503 });
  }
  try {
    const attemptId = params.attemptId;
    const body = await request.json();
    const answers = body.answers || {};

    const authUser = await getAuthenticatedUser(request);
    if (!authUser) return NextResponse.json({ error: "Yêu cầu đăng nhập." }, { status: 401 });

    const attempt = await repository.getExamAttemptById(attemptId);
    if (!attempt) {
      return NextResponse.json({ error: "Không tìm thấy phiên làm bài thi (Attempt not found)" }, { status: 404 });
    }

    // IDOR Prevention: Enforce ownership check
    if (!canAccessAttempt(authUser, attempt)) {
      return NextResponse.json(
        { error: "Từ chối truy cập: Bạn không có quyền chỉnh sửa bài làm của người khác (IDOR Blocked)" },
        { status: 403 }
      );
    }

    const updatedAttempt = await repository.saveExamAnswers(attemptId, answers);
    const remainingSeconds = Math.max(
      0,
      Math.floor((new Date(updatedAttempt.expiresAt).getTime() - Date.now()) / 1000)
    );

    return NextResponse.json({
      success: true,
      savedAt: new Date().toISOString(),
      expiresAt: updatedAttempt.expiresAt,
      remainingSeconds,
    });
  } catch (error: any) {
    const isExpired = error.message?.includes("expired");
    return NextResponse.json(
      { error: error.message || "Failed to autosave answers" },
      { status: isExpired ? 410 : 400 }
    );
  }
}

