import { NextRequest, NextResponse } from "next/server";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import {
  createRequestLearningAdapter,
  handlePersistenceRouteError,
} from "@/lib/db/server-learning-adapter";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để tải tổng quan học tập.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    if (shouldUseInMemoryRepository()) {
      const [
        totalXp,
        streak,
        lessonProgress,
        lessonProgressDetails,
        srsReviews,
        srsHistory,
        bookmarks,
        examResults,
        examAttempts,
        recentXpTransactions,
      ] = await Promise.all([
        repository.getUserTotalXp(authUser.id),
        repository.getUserStreak(authUser.id),
        repository.getUserLessonProgress(authUser.id),
        repository.getUserLessonProgressDetails(authUser.id),
        repository.getAllSrsReviews(authUser.id),
        repository.getSrsReviewHistory(authUser.id, 30),
        repository.getVocabularyBookmarks(authUser.id),
        repository.getExamResultsByUserId(authUser.id),
        repository.getExamAttemptsByUserId(authUser.id),
        repository.getXpTransactions(authUser.id, 20),
      ]);

      return NextResponse.json({
        userId: authUser.id,
        totalXp,
        streak,
        lessonProgress,
        lessonProgressDetails,
        srsReviews,
        srsHistory,
        bookmarks,
        examResults,
        examAttempts,
        recentXpTransactions,
        persistenceMode: "test_memory",
      });
    }

    const adapter = createRequestLearningAdapter();
    const [
      totalXp,
      streak,
      lessonProgressDetails,
      srsReviews,
      srsHistory,
      bookmarks,
      examResults,
      examAttempts,
      recentXpTransactions,
    ] = await Promise.all([
      adapter.getUserTotalXp(authUser.id),
      adapter.getUserStreak(authUser.id),
      adapter.getUserLessonProgressDetails(authUser.id),
      adapter.getAllSrsReviews(authUser.id),
      adapter.getSrsReviewHistory(authUser.id, 30),
      adapter.getVocabularyBookmarks(authUser.id),
      adapter.getExamResultsByUserId(authUser.id),
      adapter.getExamAttemptsByUserId(authUser.id),
      adapter.getXpTransactions(authUser.id, 20),
    ]);

    const lessonProgress: Record<string, boolean> = {};
    for (const item of lessonProgressDetails) {
      lessonProgress[item.lessonId] = item.isCompleted;
      if (item.lessonSlug) {
        lessonProgress[item.lessonSlug] = item.isCompleted;
      }
    }

    return NextResponse.json({
      userId: authUser.id,
      totalXp,
      streak,
      lessonProgress,
      lessonProgressDetails,
      srsReviews,
      srsHistory,
      bookmarks,
      examResults,
      examAttempts,
      recentXpTransactions,
      persistenceMode: "supabase",
    });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể tải tổng quan dữ liệu học tập.");
  }
}

