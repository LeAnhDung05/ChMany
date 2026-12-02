import { NextRequest, NextResponse } from "next/server";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import {
  createRequestLearningAdapter,
  handlePersistenceRouteError,
} from "@/lib/db/server-learning-adapter";
import { getAuthenticatedUser, getUserEnrollments } from "@/lib/auth/server-auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { studentDataReadiness } from "@/config/student-data-readiness";

export async function GET(request: NextRequest) {
  if (!shouldUseInMemoryRepository() && !studentDataReadiness.durablePersistence) {
    return NextResponse.json(
      {
        error:
          "Xuất dữ liệu tài khoản chưa khả dụng vì tiến độ học hiện chưa được lưu vào cơ sở dữ liệu bền vững.",
        code: "DATABASE_UNAVAILABLE",
      },
      { status: 503 }
    );
  }

  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để xuất dữ liệu cá nhân.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    const enrollments = isSupabaseConfigured()
      ? await getUserEnrollments(createClient(), authUser.id).catch(() => [])
      : [];

    const source = shouldUseInMemoryRepository() ? repository : createRequestLearningAdapter();
    const [
      totalXp,
      streak,
      lessonProgressDetails,
      srsReviews,
      srsHistory,
      bookmarks,
      examAttempts,
      examResults,
      xpTransactions,
    ] = await Promise.all([
      source.getUserTotalXp(authUser.id),
      source.getUserStreak(authUser.id),
      source.getUserLessonProgressDetails(authUser.id),
      source.getAllSrsReviews(authUser.id),
      source.getSrsReviewHistory(authUser.id, 200),
      source.getVocabularyBookmarks(authUser.id),
      source.getExamAttemptsByUserId(authUser.id),
      source.getExamResultsByUserId(authUser.id),
      source.getXpTransactions(authUser.id, 100),
    ]);

    const exportBundle = {
      schemaVersion: "1.0",
      complianceStandard: "Nghị định 13/2023/NĐ-CP về Bảo vệ dữ liệu cá nhân (Điều 9)",
      exportedAt: new Date().toISOString(),
      profile: authUser,
      enrollments,
      learningSummary: {
        totalXp,
        streak,
        completedLessonsCount: lessonProgressDetails.filter((d) => d.isCompleted).length,
        totalSrsCards: srsReviews.length,
        totalSrsReviewsLogged: srsHistory.length,
        totalBookmarks: bookmarks.filter((b) => b.isBookmarked).length,
        totalExamsCompleted: examResults.length,
      },
      lessonProgress: lessonProgressDetails,
      vocabularyReviews: srsReviews,
      vocabularyReviewHistory: srsHistory,
      vocabularyBookmarks: bookmarks,
      examinationAttempts: examAttempts,
      examinationResults: examResults,
      xpLedger: xpTransactions,
    };

    return new NextResponse(JSON.stringify(exportBundle, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="chmany_data_export_${authUser.id}.json"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể xuất dữ liệu học tập cá nhân.");
  }
}
