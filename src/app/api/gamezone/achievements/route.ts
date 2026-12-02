import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import {
  createRequestLearningAdapter,
  handlePersistenceRouteError,
} from "@/lib/db/server-learning-adapter";

export interface RealAchievementItem {
  id: string;
  titleVi: string;
  descriptionVi: string;
  category: "lessons" | "vocabulary" | "streak" | "exams" | "xp";
  currentCount: number;
  requiredCount: number;
  unlocked: boolean;
  rewardXp: number;
}

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);

    let completedLessons = 0;
    let totalVocabReviews = 0;
    let masteredVocab = 0;
    let longestStreak = 0;
    let examsPassed = 0;
    let totalXp = 0;

    if (authUser) {
      const [xp, streak, lessons, reviews, history, results] = shouldUseInMemoryRepository()
        ? await Promise.all([
            repository.getUserTotalXp(authUser.id),
            repository.getUserStreak(authUser.id),
            repository.getUserLessonProgressDetails(authUser.id),
            repository.getAllSrsReviews(authUser.id),
            repository.getSrsReviewHistory(authUser.id, 200),
            repository.getExamResultsByUserId(authUser.id),
          ])
        : await (async () => {
            const adapter = createRequestLearningAdapter();
            return Promise.all([
              adapter.getUserTotalXp(authUser.id),
              adapter.getUserStreak(authUser.id),
              adapter.getUserLessonProgressDetails(authUser.id),
              adapter.getAllSrsReviews(authUser.id),
              adapter.getSrsReviewHistory(authUser.id, 200),
              adapter.getExamResultsByUserId(authUser.id),
            ]);
          })();

      totalXp = xp;
      longestStreak = streak.longestStreak;
      completedLessons = lessons.filter((l) => l.isCompleted).length;
      totalVocabReviews = history.length;
      masteredVocab = reviews.filter((r) => r.status === "mastered").length;
      examsPassed = results.filter(
        (r) => r.gradingStatus !== "pending_review" && r.isPassed === true
      ).length;
    }

    const achievements: RealAchievementItem[] = [
      {
        id: "first_lesson",
        titleVi: "Bước Chân Đầu Tiên",
        descriptionVi: "Hoàn thành bài học đầu tiên trên hệ thống ChMany.",
        category: "lessons",
        currentCount: Math.min(1, completedLessons),
        requiredCount: 1,
        unlocked: completedLessons >= 1,
        rewardXp: 30,
      },
      {
        id: "lesson_scholar_10",
        titleVi: "Học Giả Chăm Chỉ",
        descriptionVi: "Hoàn thành 10 bài học tương tác.",
        category: "lessons",
        currentCount: Math.min(10, completedLessons),
        requiredCount: 10,
        unlocked: completedLessons >= 10,
        rewardXp: 100,
      },
      {
        id: "srs_starter_20",
        titleVi: "Trí Nhớ Siêu Phàm",
        descriptionVi: "Thực hiện 20 lượt ôn tập từ vựng theo thuật toán SM-2.",
        category: "vocabulary",
        currentCount: Math.min(20, totalVocabReviews),
        requiredCount: 20,
        unlocked: totalVocabReviews >= 20,
        rewardXp: 50,
      },
      {
        id: "vocab_master_25",
        titleVi: "Làm Chủ Vốn Từ",
        descriptionVi: "Đạt trạng thái Thành thạo (Mastered) với 25 từ vựng.",
        category: "vocabulary",
        currentCount: Math.min(25, masteredVocab),
        requiredCount: 25,
        unlocked: masteredVocab >= 25,
        rewardXp: 150,
      },
      {
        id: "streak_7_days",
        titleVi: "Bền Bỉ 7 Ngày Liên Tiếp",
        descriptionVi: "Duy trì thói quen học tập 7 ngày liên tục không ngắt quãng.",
        category: "streak",
        currentCount: Math.min(7, longestStreak),
        requiredCount: 7,
        unlocked: longestStreak >= 7,
        rewardXp: 120,
      },
      {
        id: "exam_pass_1",
        titleVi: "Vượt Vũ Môn Khảo Thí",
        descriptionVi: "Đạt điểm Đạt (Pass) trong ít nhất 1 đề thi thử chuẩn quốc tế.",
        category: "exams",
        currentCount: Math.min(1, examsPassed),
        requiredCount: 1,
        unlocked: examsPassed >= 1,
        rewardXp: 150,
      },
      {
        id: "xp_milestone_500",
        titleVi: "Cột Mốc 500 XP",
        descriptionVi: "Tích lũy tổng cộng 500 điểm kinh nghiệm học tập thực tế.",
        category: "xp",
        currentCount: Math.min(500, totalXp),
        requiredCount: 500,
        unlocked: totalXp >= 500,
        rewardXp: 100,
      },
    ];

    return NextResponse.json({
      success: true,
      authenticated: Boolean(authUser),
      achievements,
      unlockedCount: achievements.filter((a) => a.unlocked).length,
      totalCount: achievements.length,
    });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể tải danh sách thành tựu.");
  }
}
