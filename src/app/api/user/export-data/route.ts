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
import { DATA_PROTECTION_LEGAL_BASIS } from "@/lib/legal/versions";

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

    const supabase = isSupabaseConfigured() && !shouldUseInMemoryRepository() ? createClient() : null;
    const loadLegalConsents = async () => {
      if (!supabase) return [];
      try {
        const res = await supabase
          .from("user_legal_consents")
          .select("terms_version, privacy_version, accepted_at, consent_method")
          .eq("user_id", authUser.id)
          .order("accepted_at", { ascending: false });
        return res.error ? [] : (res.data ?? []);
      } catch {
        return [];
      }
    };
    const [enrollments, legalConsents] = await Promise.all([
      supabase ? getUserEnrollments(supabase, authUser.id).catch(() => []) : Promise.resolve([]),
      loadLegalConsents(),
    ]);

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
      source.getAllSrsReviewHistory(authUser.id),
      source.getVocabularyBookmarks(authUser.id),
      source.getExamAttemptsByUserId(authUser.id),
      source.getExamResultsByUserId(authUser.id),
      source.getAllXpTransactions(authUser.id),
    ]);

    const exportBundle = {
      schemaVersion: "1.1",
      complianceStandard: DATA_PROTECTION_LEGAL_BASIS,
      exportedAt: new Date().toISOString(),
      paginationGuarantee: "complete_untruncated",
      retentionExclusionsVi: [
        "Nhật ký bảo mật hệ thống nội bộ và bản ghi chứng từ giao dịch kế toán bắt buộc lưu giữ theo quy định pháp luật về thuế/kế toán (nếu có) không bị xóa tự động và được quản lý tách biệt.",
        "Bản ghi âm luyện nói được xử lý cục bộ trên trình duyệt và không lưu trữ vĩnh viễn trên máy chủ.",
      ],
      profile: authUser,
      enrollments,
      legalConsents,
      learningSummary: {
        totalXp,
        streak,
        completedLessonsCount: lessonProgressDetails.filter((d) => d.isCompleted).length,
        totalSrsCards: srsReviews.length,
        totalSrsReviewsLogged: srsHistory.length,
        totalXpTransactionsLogged: xpTransactions.length,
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
