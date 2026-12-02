import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import {
  createRequestLearningAdapter,
  handlePersistenceRouteError,
} from "@/lib/db/server-learning-adapter";

export interface DailyChallengeItem {
  id: string;
  titleVi: string;
  descriptionVi: string;
  targetCount: number;
  currentCount: number;
  isCompleted: boolean;
  isClaimed: boolean;
  rewardXp: number;
  href: string;
}

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    const todayKey = new Date().toISOString().slice(0, 10);

    if (!authUser) {
      return NextResponse.json({
        success: true,
        date: todayKey,
        authenticated: false,
        challenges: [
          {
            id: "daily_lesson",
            titleVi: "Hoàn thành 1 bài học mới",
            descriptionVi: "Học trọn vẹn 1 bài học hoặc 1 bước trong lộ trình nền tảng.",
            targetCount: 1,
            currentCount: 0,
            isCompleted: false,
            isClaimed: false,
            rewardXp: 25,
            href: "/courses",
          },
          {
            id: "daily_vocab_10",
            titleVi: "Ôn tập 10 thẻ từ vựng SRS",
            descriptionVi: "Ôn lại từ vựng đến hạn theo thuật toán SM-2 để nhớ lâu.",
            targetCount: 10,
            currentCount: 0,
            isCompleted: false,
            isClaimed: false,
            rewardXp: 20,
            href: "/vocabulary",
          },
          {
            id: "daily_practice",
            titleVi: "Hoàn thành 1 bài luyện tập",
            descriptionVi: "Làm 1 phiên bài tập tổng hợp, phản xạ 60s hoặc đọc truyện song ngữ.",
            targetCount: 1,
            currentCount: 0,
            isCompleted: false,
            isClaimed: false,
            rewardXp: 20,
            href: "/practice",
          },
          {
            id: "daily_audio",
            titleVi: "Luyện Nghe hoặc Shadowing",
            descriptionVi: "Thực hành nghe hiểu hoặc nhại âm phát âm bản xứ hôm nay.",
            targetCount: 1,
            currentCount: 0,
            isCompleted: false,
            isClaimed: false,
            rewardXp: 15,
            href: "/shadowing",
          },
        ] as DailyChallengeItem[],
      });
    }

    const [lessonDetails, srsHistory, xpTxs] = shouldUseInMemoryRepository()
      ? await Promise.all([
          repository.getUserLessonProgressDetails(authUser.id),
          repository.getSrsReviewHistory(authUser.id, 100),
          repository.getXpTransactions(authUser.id, 100),
        ])
      : await (async () => {
          const adapter = createRequestLearningAdapter();
          return Promise.all([
            adapter.getUserLessonProgressDetails(authUser.id),
            adapter.getSrsReviewHistory(authUser.id, 100),
            adapter.getXpTransactions(authUser.id, 100),
          ]);
        })();

    const isToday = (iso?: string | null) => Boolean(iso && iso.slice(0, 10) === todayKey);

    const lessonsToday =
      lessonDetails.filter((l) => l.isCompleted && isToday(l.completedAt || l.updatedAt)).length +
      xpTxs.filter((tx) => tx.source === "beginner_step" && isToday(tx.createdAt)).length;

    const vocabToday = srsHistory.filter((h) => isToday(h.reviewedAt)).length;

    const practiceToday = xpTxs.filter(
      (tx) =>
        ["practice_activity", "speed_quiz", "story_reading", "reading_practice", "writing_practice"].includes(
          tx.source
        ) && isToday(tx.createdAt)
    ).length;

    const audioToday = xpTxs.filter(
      (tx) =>
        ["shadowing", "listening_practice", "speaking_practice"].includes(tx.source) &&
        isToday(tx.createdAt)
    ).length;

    const claimedKeys = new Set(
      xpTxs
        .filter((tx) => tx.source === "daily_challenge" && isToday(tx.createdAt))
        .map((tx) => tx.descriptionVi)
    );

    const challenges: DailyChallengeItem[] = [
      {
        id: "daily_lesson",
        titleVi: "Hoàn thành 1 bài học mới",
        descriptionVi: "Học trọn vẹn 1 bài học hoặc 1 bước trong lộ trình nền tảng.",
        targetCount: 1,
        currentCount: Math.min(1, lessonsToday),
        isCompleted: lessonsToday >= 1,
        isClaimed: Array.from(claimedKeys).some((d) => d.includes("daily_lesson")),
        rewardXp: 25,
        href: "/courses",
      },
      {
        id: "daily_vocab_10",
        titleVi: "Ôn tập 10 thẻ từ vựng SRS",
        descriptionVi: "Ôn lại từ vựng đến hạn theo thuật toán SM-2 để nhớ lâu.",
        targetCount: 10,
        currentCount: Math.min(10, vocabToday),
        isCompleted: vocabToday >= 10,
        isClaimed: Array.from(claimedKeys).some((d) => d.includes("daily_vocab_10")),
        rewardXp: 20,
        href: "/vocabulary",
      },
      {
        id: "daily_practice",
        titleVi: "Hoàn thành 1 bài luyện tập",
        descriptionVi: "Làm 1 phiên bài tập tổng hợp, phản xạ 60s hoặc đọc truyện song ngữ.",
        targetCount: 1,
        currentCount: Math.min(1, practiceToday),
        isCompleted: practiceToday >= 1,
        isClaimed: Array.from(claimedKeys).some((d) => d.includes("daily_practice")),
        rewardXp: 20,
        href: "/practice",
      },
      {
        id: "daily_audio",
        titleVi: "Luyện Nghe hoặc Shadowing",
        descriptionVi: "Thực hành nghe hiểu hoặc nhại âm phát âm bản xứ hôm nay.",
        targetCount: 1,
        currentCount: Math.min(1, audioToday),
        isCompleted: audioToday >= 1,
        isClaimed: Array.from(claimedKeys).some((d) => d.includes("daily_audio")),
        rewardXp: 15,
        href: "/shadowing",
      },
    ];

    return NextResponse.json({
      success: true,
      date: todayKey,
      authenticated: true,
      challenges,
    });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể tải thử thách hàng ngày.");
  }
}
