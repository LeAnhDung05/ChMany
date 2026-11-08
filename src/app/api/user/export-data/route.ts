import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { repository } from "@/lib/db/repository";
import { ExamAttempt } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    const userId = authUser?.id || "user_student_demo";

    const profile = await repository.getProfile(userId);
    const enrollments = await repository.getEnrollments(userId);
    const srsDueDe = await repository.getSrsQueue(userId, "de");
    const srsDueZh = await repository.getSrsQueue(userId, "zh");
    const streak = await repository.getUserStreak(userId);
    const attempts = await repository.getExamAttemptsByUserId(userId);

    const exportData = {
      exportDate: new Date().toISOString(),
      regulations: "Tuân thủ Nghị định 13/2023/NĐ-CP về quyền truy cập dữ liệu cá nhân",
      user: {
        id: profile?.id,
        email: profile?.email,
        fullName: profile?.fullName,
        roles: profile?.roles,
        preferredLocale: profile?.preferredLocale,
        isPremium: profile?.isPremium,
        subscriptionTier: profile?.subscriptionTier,
        subscriptionExpiresAt: profile?.subscriptionExpiresAt,
      },
      enrollments,
      streak,
      srsReviewsCount: srsDueDe.length + srsDueZh.length,
      examAttempts: attempts.map((a: ExamAttempt) => ({
        id: a.id,
        examinationId: a.examinationId,
        startedAt: a.startedAt,
        submittedAt: a.submittedAt,
        status: a.status,
      })),
    };

    return new NextResponse(JSON.stringify(exportData, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="chmany_data_export_${userId}.json"`,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Không thể xuất dữ liệu người dùng." },
      { status: 500 }
    );
  }
}
