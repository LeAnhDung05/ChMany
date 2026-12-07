"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { useTodayLearningPlan } from "@/hooks/use-today-learning-plan";
import { LearnerAnalyticsPanel } from "@/components/analytics/LearnerAnalyticsPanel";
import { siteConfig } from "@/config/site";
import { browserCatalogClient } from "@/lib/db/browser-catalog-client";
import {
  browserLearningClient,
  type LearningSummaryResponse,
} from "@/lib/db/browser-learning-client";
import { summarizeExamSkills } from "@/lib/analytics-summary";
import { DEFAULT_DAILY_GOAL_MINUTES } from "@/lib/learning-loop/profile-enrollments";
import type { Course, VocabularyItem, VocabularyReview } from "@/types";
import {
  classifyPersistenceError,
  PersistenceStatusBanner,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";
import { TodayLearningPanel } from "@/components/learning-loop/TodayLearningPanel";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Flame,
  Sparkles,
  BookOpen,
  Award,
  ArrowRight,
  Headphones,
  Calendar,
  BrainCircuit,
  Layers,
  Mic,
  PenTool,
  BookMarked,
  CheckCircle2,
  PlayCircle,
  Bookmark,
  Compass,
  Target,
  Trophy,
  Clock,
  Wrench,
} from "lucide-react";
import { studentDataReadiness } from "@/config/student-data-readiness";

interface DailyChallengeItem {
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

interface StudyPlanState {
  currentLevel: string;
  targetLevel: string;
  dailyMinutes: number;
  learningPurpose: string;
}

const GOAL_MINUTES_OPTIONS = [10, 15, 20, 30] as const;

const PURPOSE_LABELS: Record<string, string> = {
  communication: "Giao tiếp thực tế",
  study_abroad: "Du học & Hội nhập",
  exam_prep: "Luyện thi chứng chỉ",
  work: "Công việc & Sự nghiệp",
  travel: "Du lịch & Khám phá",
};

export default function StudentDashboardPage() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  // P1-01: Do NOT pass Zustand `activeLanguage` on initial load; let server rotation decide.
  const {
    plan: todayPlan,
    explicitLanguage: explicitTodayLanguage,
    loading: loadingTodayPlan,
    selectLanguage: selectTodayLanguage,
  } = useTodayLearningPlan();

  const [courses, setCourses] = useState<Course[]>([]);
  const [summary, setSummary] = useState<LearningSummaryResponse | null>(null);
  const [srsQueue, setSrsQueue] = useState<VocabularyReview[]>([]);
  const [dailyVocab, setDailyVocab] = useState<VocabularyItem[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [challenges, setChallenges] = useState<DailyChallengeItem[]>([]);
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const [studyPlan, setStudyPlan] = useState<StudyPlanState>({
    currentLevel: activeLanguage === "de" ? "A1" : "HSK 1",
    targetLevel: activeLanguage === "de" ? "A2" : "HSK 2",
    dailyMinutes: DEFAULT_DAILY_GOAL_MINUTES,
    learningPurpose: "communication",
  });
  const [savingGoal, setSavingGoal] = useState(false);

  const [nextLessonInfo, setNextLessonInfo] = useState<{
    href: string;
    title: string;
    estimatedMinutes: number;
    vocabCount: number;
    grammarCount: number;
    completedCount: number;
    totalCount: number;
    courseTitle: string;
    levelLabel: string;
    isResumed: boolean;
  }>({
    href: "/lessons/lesson_de_hello",
    title: "Chào hỏi & Giới thiệu bản thân",
    estimatedMinutes: 10,
    vocabCount: 8,
    grammarCount: 2,
    completedCount: 0,
    totalCount: 4,
    courseTitle: "Tiếng Đức A1.1",
    levelLabel: "A1",
    isResumed: false,
  });

  const [persistenceStatus, setPersistenceStatus] = useState<PersistenceStatusInfo>({
    state: "idle",
  });

  const metricsAvailable = Boolean(user) && studentDataReadiness.durablePersistence;
  const isGerman = activeLanguage === "de";

  const loadData = useCallback(async () => {
    const [loadedCourses, vocabPool] = await Promise.all([
      browserCatalogClient.getCourses(activeLanguage).catch(() => []),
      browserCatalogClient
        .getVocabulary({
          language: activeLanguage,
          frameworkId: activeLanguage === "de" ? "cefr" : "hsk_legacy",
        })
        .catch(() => []),
    ]);
    setCourses(loadedCourses);

    // Pick 4 deterministic daily vocabulary items based on today's date
    const daySeed = Math.floor(Date.now() / 86_400_000);
    const offset = vocabPool.length > 4 ? (daySeed * 3) % Math.max(1, vocabPool.length - 4) : 0;
    setDailyVocab(vocabPool.slice(offset, offset + 4));

    const primaryCourse = loadedCourses[0];
    const courseDetail = primaryCourse
      ? await browserCatalogClient.getCourseById(primaryCourse.id)
      : null;
    const courseLessons = courseDetail?.units.flatMap((u) => u.lessons ?? []) ?? [];
    const defaultLesson = courseLessons[0];

    // Load daily challenges
    fetch("/api/gamezone/daily-challenge", { credentials: "include", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { challenges?: DailyChallengeItem[] } | null) => {
        if (json?.challenges) setChallenges(json.challenges);
      })
      .catch(() => {});

    if (user && studentDataReadiness.durablePersistence) {
      setPersistenceStatus({ state: "syncing", message: "Đang đồng bộ dữ liệu học tập..." });
      try {
        const [queue, summaryData, planRes] = await Promise.all([
          browserLearningClient.getSrsQueue(activeLanguage),
          browserLearningClient.getLearningSummary(),
          fetch(`/api/study-plan?language=${activeLanguage}`, {
            credentials: "include",
            cache: "no-store",
          })
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null),
        ]);

        setSrsQueue(queue);
        setSummary(summaryData);
        setBookmarkedIds(
          new Set(summaryData.bookmarks.filter((b) => b.isBookmarked).map((b) => b.vocabularyId))
        );

        if (planRes?.plan) {
          setStudyPlan({
            currentLevel: planRes.plan.currentLevel || (activeLanguage === "de" ? "A1" : "HSK 1"),
            targetLevel: planRes.plan.targetLevel || (activeLanguage === "de" ? "A2" : "HSK 2"),
            dailyMinutes:
              planRes.settings?.dailyGoalMinutes ??
              planRes.plan.dailyMinutes ??
              DEFAULT_DAILY_GOAL_MINUTES,
            learningPurpose: planRes.plan.learningPurpose || "communication",
          });
        }

        // Determine exact Continue Learning lesson (resume in-progress or next uncompleted)
        const progressMap = summaryData.lessonProgress || {};
        const inProgressDetail = summaryData.lessonProgressDetails.find(
          (d) =>
            !d.isCompleted &&
            d.completionPercent > 0 &&
            (d.lessonSlug ?? d.lessonId).includes(activeLanguage === "de" ? "_de_" : "_zh_")
        );

        const completedInCourse = courseLessons.filter((l) => Boolean(progressMap[l.id])).length;
        const targetLesson =
          (inProgressDetail
            ? courseLessons.find(
                (l) => l.id === inProgressDetail.lessonId || l.id === inProgressDetail.lessonSlug
              )
            : null) ??
          courseLessons.find((l) => !progressMap[l.id]) ??
          defaultLesson;

        const vocabBlocks =
          targetLesson?.blocks?.filter((b) => b.blockType === "vocabulary_spotlight") ?? [];
        const vocabCount = vocabBlocks.reduce((acc, b) => {
          const words = (b.content?.words as unknown[] | undefined) ?? [];
          return acc + words.length;
        }, 0);
        const grammarCount =
          targetLesson?.blocks?.filter((b) => b.blockType === "grammar_breakdown").length ?? 0;

        setNextLessonInfo({
          href: `/lessons/${targetLesson?.id ?? (activeLanguage === "de" ? "lesson_de_hello" : "lesson_zh_pinyin")}`,
          title: targetLesson?.titleVi ?? "Bài học tiếp theo",
          estimatedMinutes: targetLesson?.estimatedMinutes ?? 10,
          vocabCount,
          grammarCount,
          completedCount: completedInCourse,
          totalCount: courseLessons.length || primaryCourse?.totalLessons || 4,
          courseTitle: primaryCourse?.titleVi ?? (activeLanguage === "de" ? "Tiếng Đức A1.1" : "Tiếng Trung HSK 1"),
          levelLabel: primaryCourse?.levelCode ?? (activeLanguage === "de" ? "A1" : "HSK 1"),
          isResumed: Boolean(inProgressDetail),
        });

        setPersistenceStatus({ state: "idle" });
      } catch (err) {
        setPersistenceStatus(classifyPersistenceError(err));
      }
    } else {
      setSummary(null);
      setSrsQueue([]);
      const defaultVocabBlocks =
        defaultLesson?.blocks?.filter((b) => b.blockType === "vocabulary_spotlight") ?? [];
      const defaultVocabCount = defaultVocabBlocks.reduce((acc, b) => {
        const words = (b.content?.words as unknown[] | undefined) ?? [];
        return acc + words.length;
      }, 0);
      const defaultGrammarCount =
        defaultLesson?.blocks?.filter((b) => b.blockType === "grammar_breakdown").length ?? 0;

      setNextLessonInfo({
        href: `/lessons/${defaultLesson?.id ?? (activeLanguage === "de" ? "lesson_de_hello" : "lesson_zh_pinyin")}`,
        title: defaultLesson?.titleVi ?? "Bài học mở đầu",
        estimatedMinutes: defaultLesson?.estimatedMinutes ?? 10,
        vocabCount: defaultVocabCount,
        grammarCount: defaultGrammarCount,
        completedCount: 0,
        totalCount: courseLessons.length || primaryCourse?.totalLessons || 4,
        courseTitle: primaryCourse?.titleVi ?? (activeLanguage === "de" ? "Tiếng Đức A1.1" : "Tiếng Trung HSK 1"),
        levelLabel: primaryCourse?.levelCode ?? (activeLanguage === "de" ? "A1" : "HSK 1"),
        isResumed: false,
      });
      setPersistenceStatus({ state: "idle" });
    }
  }, [user, activeLanguage]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Compute real 7-day weekly learning calendar from XP transactions & SRS history
  const weeklyCalendar = useMemo(() => {
    const days: { dateKey: string; dayLabel: string; xp: number; activities: number; isToday: boolean }[] = [];
    const today = new Date();
    const txs = summary?.recentXpTransactions ?? [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 86_400_000);
      const dateKey = d.toISOString().slice(0, 10);
      const dayLabel = new Intl.DateTimeFormat("vi-VN", { weekday: "short" }).format(d);
      const dayTxs = txs.filter((tx) => tx.createdAt.slice(0, 10) === dateKey);
      const xp = dayTxs.reduce((sum, tx) => sum + tx.amount, 0);
      days.push({
        dateKey,
        dayLabel,
        xp,
        activities: dayTxs.length,
        isToday: i === 0,
      });
    }
    return days;
  }, [summary]);

  // Real statistics filtered by active language
  const stats = useMemo(() => {
    const langPrefix = activeLanguage === "de" ? "_de_" : "_zh_";
    const completedLessons = (summary?.lessonProgressDetails ?? []).filter(
      (d) => d.isCompleted && (d.lessonSlug ?? d.lessonId).includes(langPrefix)
    ).length;
    const langSrs = (summary?.srsReviews ?? []).filter(
      (r) => r.vocabulary?.languageCode === activeLanguage || r.vocabularyId.includes(langPrefix)
    );
    const masteredWords = langSrs.filter((r) => r.status === "mastered").length;
    const langExams = (summary?.examResults ?? []).filter((r) => r.languageCode === activeLanguage);
    const avgExamScore =
      langExams.length > 0
        ? Math.round(langExams.reduce((sum, r) => sum + r.percentage, 0) / langExams.length)
        : null;
    const skillSummaries = summarizeExamSkills(langExams, activeLanguage);
    const weakestSkill = skillSummaries.reduce<(typeof skillSummaries)[number] | null>(
      (w, c) => (!w || c.percentage < w.percentage ? c : w),
      null
    );

    return {
      completedLessons,
      studiedWords: langSrs.length,
      masteredWords,
      dueWords: srsQueue.length,
      totalXp: summary?.totalXp ?? 0,
      streakDays: summary?.streak.currentStreak ?? 0,
      avgExamScore,
      weakestSkill,
    };
  }, [summary, srsQueue, activeLanguage]);

  const handleToggleBookmark = async (vocabId: string) => {
    const nextVal = !bookmarkedIds.has(vocabId);
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (nextVal) next.add(vocabId);
      else next.delete(vocabId);
      return next;
    });
    if (!user) return;
    try {
      await browserLearningClient.toggleVocabularyBookmark(vocabId, { isBookmarked: nextVal });
    } catch {
      // Revert on error
      setBookmarkedIds((prev) => {
        const next = new Set(prev);
        if (nextVal) next.delete(vocabId);
        else next.add(vocabId);
        return next;
      });
    }
  };

  const handleChangeDailyGoal = async (minutes: number) => {
    const previousMinutes = studyPlan.dailyMinutes;
    setStudyPlan((prev) => ({ ...prev, dailyMinutes: minutes }));
    if (!user) return;
    setSavingGoal(true);
    try {
      const res = await fetch("/api/study-plan", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          languageCode: activeLanguage,
          targetFramework: activeLanguage === "de" ? "cefr" : "hsk_legacy",
          currentLevel: studyPlan.currentLevel,
          targetLevel: studyPlan.targetLevel,
          dailyMinutes: minutes,
          learningPurpose: studyPlan.learningPurpose,
        }),
      });
      if (!res.ok) {
        setStudyPlan((prev) => ({ ...prev, dailyMinutes: previousMinutes }));
      }
    } catch {
      setStudyPlan((prev) => ({ ...prev, dailyMinutes: previousMinutes }));
    } finally {
      setSavingGoal(false);
    }
  };

  const handleClaimChallenge = async (challenge: DailyChallengeItem) => {
    if (!user || !challenge.isCompleted || challenge.isClaimed) return;
    setClaimingId(challenge.id);
    try {
      const todayKey = new Date().toISOString().slice(0, 10);
      await browserLearningClient.awardPracticeXp({
        amount: challenge.rewardXp,
        source: "daily_challenge",
        descriptionVi: `Thưởng nhiệm vụ ngày (${challenge.id}): ${challenge.titleVi}`,
        idempotencyKey: `daily_challenge:${user.id}:${todayKey}:${challenge.id}`,
      });
      setChallenges((prev) =>
        prev.map((c) => (c.id === challenge.id ? { ...c, isClaimed: true } : c))
      );
      void loadData();
    } finally {
      setClaimingId(null);
    }
  };

  const coursePercent = Math.min(
    100,
    Math.round((nextLessonInfo.completedCount / Math.max(1, nextLessonInfo.totalCount)) * 100)
  );

  const formattedDate = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const recommendedSkills = [
    {
      key: "vocabulary",
      title: "Từ vựng SRS",
      subtitle: stats.dueWords > 0 ? `${stats.dueWords} từ đến hạn` : "Củng cố vốn từ",
      href: `/vocabulary?lang=${activeLanguage}`,
      icon: BrainCircuit,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      key: "grammar",
      title: "Ngữ pháp",
      subtitle: `Trọng điểm ${studyPlan.currentLevel}`,
      href: `/grammar?lang=${activeLanguage}`,
      icon: Layers,
      color: "text-indigo-600 bg-indigo-50",
    },
    {
      key: "listening",
      title: "Luyện Nghe",
      subtitle: "Nghe hội thoại chuẩn",
      href: `/listening?lang=${activeLanguage}`,
      icon: Headphones,
      color: "text-blue-600 bg-blue-50",
    },
    {
      key: "speaking",
      title: "Luyện Nói",
      subtitle: "Thu âm & luyện phát âm",
      href: `/speaking?lang=${activeLanguage}`,
      icon: Mic,
      color: "text-purple-600 bg-purple-50",
    },
    {
      key: "reading",
      title: "Truyện Song Ngữ",
      subtitle: `Đọc hiểu ${studyPlan.currentLevel}`,
      href: `/stories?lang=${activeLanguage}`,
      icon: BookMarked,
      color: "text-amber-600 bg-amber-50",
    },
    {
      key: "writing",
      title: "Luyện Viết",
      subtitle: "Viết câu & chấm Rubric",
      href: `/writing?lang=${activeLanguage}`,
      icon: PenTool,
      color: "text-rose-600 bg-rose-50",
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      {persistenceStatus.state !== "idle" && (
        <PersistenceStatusBanner status={persistenceStatus} onRetry={() => void loadData()} />
      )}

      {/* TODAY GUIDED LEARNING PANEL (5-Step Learning Loop · 20p · Hybrid) */}
      <TodayLearningPanel
        plan={todayPlan}
        explicitLanguage={explicitTodayLanguage}
        loading={loadingTodayPlan}
        fallbackLanguage={activeLanguage}
        fallbackTitle={nextLessonInfo.title}
        fallbackFreeHref={nextLessonInfo.href}
        fallbackMinutes={studyPlan.dailyMinutes}
        fallbackSrsDue={stats.dueWords}
        onSelectLanguage={(lang) => {
          void selectTodayLanguage(lang);
          setActiveLanguage(lang);
        }}
      />

      {/* A. WELCOME SECTION + LANGUAGE SWITCHER + STATS STRIP */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 capitalize">
                <Calendar className="h-3.5 w-3.5" />
                {formattedDate}
              </span>
              <span className="hidden sm:inline" aria-hidden="true">•</span>
              <Badge variant={isGerman ? "german" : "chinese"} className="text-[10px]">
                {isGerman ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"} · {studyPlan.currentLevel} → {studyPlan.targetLevel}
              </Badge>
              <Badge variant="outline" className="text-[10px] text-slate-600">
                Mục tiêu: {PURPOSE_LABELS[studyPlan.learningPurpose] ?? "Giao tiếp"} ({studyPlan.dailyMinutes} phút/ngày)
              </Badge>
            </div>
            <div className="flex items-center gap-3">
              <UserAvatar
                fullName={user?.fullName}
                email={user?.email}
                avatarUrl={user?.avatarUrl}
                className="h-11 w-11 shrink-0"
                fallbackClassName="text-sm"
              />
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Xin chào, {user?.fullName || `Học viên ${siteConfig.name}`}
              </h1>
            </div>
            <p className="text-xs text-slate-600">
              {stats.dueWords > 0
                ? `Hôm nay bạn có ${stats.dueWords} từ vựng đến hạn ôn tập và bài học "${nextLessonInfo.title}" đang chờ.`
                : `Bước tiếp theo của bạn: học bài "${nextLessonInfo.title}" hoặc luyện tập củng cố kỹ năng.`}
            </p>
          </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
              <div className="flex lg:hidden items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
                <button
                  type="button"
                  onClick={() => setActiveLanguage("de")}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
                    isGerman ? "bg-amber-600 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <span>🇩🇪</span>
                  <span>Tiếng Đức</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveLanguage("zh")}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
                    !isGerman ? "bg-red-600 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <span>🇨🇳</span>
                  <span>Tiếng Trung</span>
                </button>
              </div>
            </div>
        </div>

        {/* F. REAL STATISTICS STRIP */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-4 border-t border-slate-100">
          <div className="rounded-xl bg-slate-50/80 border border-slate-200/60 p-3">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Chuỗi ngày</span>
              <Flame className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
            </div>
            <div className="text-lg font-extrabold text-slate-900 mt-1">{stats.streakDays} ngày</div>
          </div>

          <div className="rounded-xl bg-slate-50/80 border border-slate-200/60 p-3">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Tổng XP</span>
              <Sparkles className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="text-lg font-extrabold text-slate-900 mt-1">{stats.totalXp} XP</div>
          </div>

          <div className="rounded-xl bg-slate-50/80 border border-slate-200/60 p-3">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Bài đã học</span>
              <BookOpen className="h-3.5 w-3.5 text-indigo-600" />
            </div>
            <div className="text-lg font-extrabold text-slate-900 mt-1">{stats.completedLessons} bài</div>
          </div>

          <div className="rounded-xl bg-slate-50/80 border border-slate-200/60 p-3">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Từ đã học</span>
              <BrainCircuit className="h-3.5 w-3.5 text-emerald-600" />
            </div>
            <div className="text-lg font-extrabold text-slate-900 mt-1">
              {stats.studiedWords}{" "}
              <span className="text-[10px] font-medium text-emerald-700">
                ({stats.masteredWords} vững)
              </span>
            </div>
          </div>

          <Link
            href={`/vocabulary?lang=${activeLanguage}`}
            className="rounded-xl bg-slate-50/80 border border-slate-200/60 p-3 hover:border-emerald-300 transition-colors"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Cần ôn SRS</span>
              <Clock className="h-3.5 w-3.5 text-amber-600" />
            </div>
            <div className="text-lg font-extrabold text-emerald-700 mt-1">{stats.dueWords} từ →</div>
          </Link>

          <Link
            href="/analytics"
            className="rounded-xl bg-slate-50/80 border border-slate-200/60 p-3 hover:border-primary/40 transition-colors"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Điểm thi TB</span>
              <Award className="h-3.5 w-3.5 text-purple-600" />
            </div>
            <div className="text-lg font-extrabold text-slate-900 mt-1">
              {stats.avgExamScore !== null ? `${stats.avgExamScore}%` : "Chưa thi"}
            </div>
          </Link>
        </div>
      </div>

      {/* START FROM ZERO CALLOUT FOR BEGINNERS */}
      {stats.completedLessons < 3 && (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Mới bắt đầu học {isGerman ? "Tiếng Đức" : "Tiếng Trung"} từ con số 0?
              </h2>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                {isGerman
                  ? "Khởi động với Lộ trình 12 bước Nền tảng: Bảng chữ cái, Umlaut, Quán từ der/die/das và Quy tắc V2."
                  : "Khởi động với Lộ trình 12 bước Nền tảng: Pinyin, 4 Thanh điệu, Quy tắc bút thuận và 10 Bộ thủ phổ biến."}
              </p>
            </div>
          </div>
          <Link
            href={`/beginner?lang=${activeLanguage}`}
            className={buttonVariants({ size: "sm", className: "shrink-0 gap-1.5 text-xs font-bold" })}
          >
            <span>Mở Lộ Trình Từ Số 0</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* MAIN 2-COLUMN WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT 8 COLS */}
        <div className="lg:col-span-8 space-y-6">
          {/* B. CONTINUE LEARNING CARD */}
          <Card className="border-slate-200 shadow-xs bg-white overflow-hidden">
            <CardHeader className="bg-slate-50/80 border-b border-slate-100 py-3.5 px-6 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  {nextLessonInfo.isResumed ? "Tiếp tục bài đang học dở" : "Bài học tiếp theo của bạn"}
                </span>
              </div>
              <Badge variant={isGerman ? "german" : "chinese"}>
                Cấp độ {nextLessonInfo.levelLabel}
              </Badge>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-primary">{nextLessonInfo.courseTitle}</div>
                  <h2 className="text-xl font-extrabold text-slate-900">{nextLessonInfo.title}</h2>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                      {nextLessonInfo.vocabCount} từ vựng mới
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5 text-indigo-500" />
                      {nextLessonInfo.grammarCount} điểm ngữ pháp
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      ~{nextLessonInfo.estimatedMinutes} phút
                    </span>
                  </div>
                </div>
                <Link
                  href={nextLessonInfo.href}
                  className={buttonVariants({ className: "shrink-0 gap-2 text-xs font-bold px-5" })}
                >
                  <PlayCircle className="h-4 w-4" />
                  <span>Vào bài học ngay</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {metricsAvailable && (
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Tiến độ khóa học hiện tại</span>
                    <span className="font-bold text-slate-800">
                      {coursePercent}% ({nextLessonInfo.completedCount}/{nextLessonInfo.totalCount} bài)
                    </span>
                  </div>
                  <Progress value={coursePercent} className="h-2" />
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                <Link href={`/courses?lang=${activeLanguage}`} className="text-slate-600 hover:text-primary font-semibold">
                  {courses.length > 0
                    ? `Xem toàn bộ ${courses.length} khóa học ${isGerman ? "Tiếng Đức" : "Tiếng Trung"} →`
                    : `Xem danh mục khóa học ${isGerman ? "Tiếng Đức" : "Tiếng Trung"} →`}
                </Link>
                <Link href={`/practice?lang=${activeLanguage}`} className="text-primary hover:underline font-bold">
                  Mở Trung tâm Luyện tập (10 dạng bài) →
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* C. DAILY VOCABULARY SPOTLIGHT */}
          <Card className="border-slate-200 shadow-2xs bg-white">
            <CardHeader className="p-5 pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold text-slate-900">
                  Từ vựng hôm nay ({isGerman ? "Tiếng Đức" : "Tiếng Trung"})
                </CardTitle>
                <CardDescription className="text-[11px]">
                  Nghe phát âm, lưu vào sổ từ cá nhân hoặc luyện ngay bằng thẻ SRS SM-2.
                </CardDescription>
              </div>
              <Link
                href={`/vocabulary?lang=${activeLanguage}`}
                className={buttonVariants({ variant: "outline", size: "sm", className: "text-xs h-8 font-semibold" })}
              >
                Luyện tập SRS →
              </Link>
            </CardHeader>
            <CardContent className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {dailyVocab.map((item) => {
                const isSaved = bookmarkedIds.has(item.id);
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {item.deArticle && (
                            <span
                              className={`text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded ${
                                item.deArticle === "der"
                                  ? "bg-blue-100 text-blue-800"
                                  : item.deArticle === "die"
                                    ? "bg-rose-100 text-rose-800"
                                    : "bg-emerald-100 text-emerald-800"
                              }`}
                            >
                              {item.deArticle}
                            </span>
                          )}
                          <span className={`font-bold text-slate-900 ${!isGerman ? "text-lg font-chinese" : "text-sm"}`}>
                            {item.word}
                          </span>
                        </div>
                        {(item.zhPinyin || item.pronunciation) && (
                          <div className="text-[11px] font-mono text-primary mt-0.5">
                            {item.zhPinyin || item.pronunciation}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <AudioPronounceButton
                          text={item.word}
                          language={activeLanguage}
                          size="sm"
                        />
                        <button
                          type="button"
                          onClick={() => void handleToggleBookmark(item.id)}
                          title={isSaved ? "Đã lưu vào sổ từ" : "Lưu từ vào sổ cá nhân"}
                          className={`p-1.5 rounded-lg border transition-colors ${
                            isSaved
                              ? "border-amber-300 bg-amber-50 text-amber-700"
                              : "border-slate-200 bg-white text-slate-400 hover:text-slate-700"
                          }`}
                        >
                          <Bookmark className={`h-3.5 w-3.5 ${isSaved ? "fill-amber-500" : ""}`} />
                        </button>
                      </div>
                    </div>

                    <div className="text-xs font-semibold text-slate-800">{item.translationVi}</div>
                    {item.exampleSentence && (
                      <div className="text-[11px] text-slate-500 border-t border-slate-200/70 pt-1.5 line-clamp-2">
                        {item.exampleSentence}
                      </div>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* D. RECOMMENDED LEARNING BY 6 SKILLS */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Đề xuất rèn luyện 6 kỹ năng (Phù hợp trình độ {studyPlan.currentLevel})
              </h3>
              {stats.weakestSkill && (
                <Badge variant="warning" className="text-[10px]">
                  Nên ưu tiên: {stats.weakestSkill.skill} ({stats.weakestSkill.percentage}%)
                </Badge>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {recommendedSkills.map((sk) => {
                const Icon = sk.icon;
                const isWeak = stats.weakestSkill?.skill.toLowerCase() === sk.key;
                return (
                  <Link
                    key={sk.key}
                    href={sk.href}
                    className={`rounded-xl border bg-white p-4 hover:shadow-xs transition-all flex items-center gap-3 ${
                      isWeak ? "border-amber-400 ring-1 ring-amber-200" : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${sk.color}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-slate-900 truncate">{sk.title}</div>
                      <div className="text-[11px] text-slate-500 truncate">{sk.subtitle}</div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* G. 7-DAY WEEKLY LEARNING CALENDAR */}
          <Card className="border-slate-200 shadow-2xs bg-white">
            <CardHeader className="p-5 pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold text-slate-900">
                  Lịch học 7 ngày gần nhất
                </CardTitle>
                <CardDescription className="text-[11px]">
                  Ghi nhận trực tiếp từ các phiên học, ôn tập SRS và bài luyện tập thực tế.
                </CardDescription>
              </div>
              <Link href="/progress" className="text-xs font-semibold text-primary hover:underline">
                Xem chi tiết →
              </Link>
            </CardHeader>
            <CardContent className="p-5">
              <div className="grid grid-cols-7 gap-2">
                {weeklyCalendar.map((day) => {
                  const hasActivity = day.xp > 0;
                  return (
                    <div
                      key={day.dateKey}
                      className={`rounded-xl border p-2.5 text-center transition-all ${
                        day.isToday
                          ? "border-primary bg-indigo-50/70"
                          : hasActivity
                            ? "border-emerald-200 bg-emerald-50/60"
                            : "border-slate-200/80 bg-slate-50/50"
                      }`}
                    >
                      <div className="text-[10px] font-bold uppercase text-slate-500">
                        {day.isToday ? "Hôm nay" : day.dayLabel}
                      </div>
                      <div className="my-2 flex justify-center">
                        {hasActivity ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                        ) : (
                          <div className="h-5 w-5 rounded-full border-2 border-dashed border-slate-300" />
                        )}
                      </div>
                      <div className={`text-[11px] font-extrabold ${hasActivity ? "text-emerald-700" : "text-slate-400"}`}>
                        {day.xp > 0 ? `+${day.xp} XP` : "0 XP"}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT 4 COLS: E. DAILY GOALS + H. DAILY CHALLENGES + TOOLS/LEADERBOARD */}
        <div className="lg:col-span-4 space-y-6">
          {/* E. DAILY LEARNING GOALS */}
          <Card className="border-slate-200 shadow-2xs bg-white">
            <CardHeader className="p-5 pb-3 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Target className="h-4 w-4 text-primary" />
                  <span>Mục tiêu học mỗi ngày</span>
                </CardTitle>
                <Link href="/study-plan" className="text-[11px] font-semibold text-primary hover:underline">
                  Kế hoạch học →
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              <div>
                <span className="text-[11px] font-semibold text-slate-500 block mb-2">
                  Chọn thời lượng mỗi ngày {savingGoal ? "(Đang lưu...)" : ""}:
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {GOAL_MINUTES_OPTIONS.map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => void handleChangeDailyGoal(mins)}
                      className={`rounded-lg py-1.5 text-xs font-bold border transition-all ${
                        studyPlan.dailyMinutes === mins
                          ? "bg-primary text-white border-primary shadow-2xs"
                          : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {mins}p
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 text-xs pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between text-slate-700">
                  <span>Bài học đề xuất</span>
                  <span className="font-bold text-slate-900">
                    {studyPlan.dailyMinutes >= 20 ? "2 bài / ngày" : "1 bài / ngày"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-700">
                  <span>Từ vựng SRS cần ôn</span>
                  <span className="font-bold text-slate-900">
                    {studyPlan.dailyMinutes >= 20 ? "20 từ / ngày" : "10 từ / ngày"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-700">
                  <span>Luyện Nghe / Thực hành</span>
                  <span className="font-bold text-slate-900">1 phiên / ngày</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* H. DAILY CHALLENGES */}
          <Card className="border-slate-200 shadow-2xs bg-white">
            <CardHeader className="p-5 pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Trophy className="h-4 w-4 text-amber-500" />
                <span>Nhiệm vụ hôm nay</span>
              </CardTitle>
              <Link href="/gamezone/daily-challenges" className="text-[11px] font-semibold text-primary hover:underline">
                Tất cả →
              </Link>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {challenges.map((ch) => {
                const pct = Math.min(100, Math.round((ch.currentCount / Math.max(1, ch.targetCount)) * 100));
                return (
                  <div
                    key={ch.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-slate-900">{ch.titleVi}</div>
                        <div className="text-[11px] text-slate-500">
                          {ch.currentCount}/{ch.targetCount} · Thưởng +{ch.rewardXp} XP
                        </div>
                      </div>
                      {ch.isClaimed ? (
                        <Badge variant="success" className="text-[10px]">Đã nhận</Badge>
                      ) : ch.isCompleted && user ? (
                        <Button
                          size="sm"
                          onClick={() => void handleClaimChallenge(ch)}
                          disabled={claimingId === ch.id}
                          className="h-6 text-[10px] px-2 font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          {claimingId === ch.id ? "..." : `Nhận +${ch.rewardXp} XP`}
                        </Button>
                      ) : (
                        <Link href={ch.href} className="text-[11px] font-bold text-primary hover:underline shrink-0">
                          Làm →
                        </Link>
                      )}
                    </div>
                    <Progress value={pct} className="h-1.5" />
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* QUICK ECOSYSTEM LINKS: TOOLS & LEADERBOARD */}
          <div className="grid grid-cols-2 gap-3">
            <Link
              href={`/tools?lang=${activeLanguage}`}
              className="rounded-xl border border-slate-200 bg-white p-4 hover:border-primary/50 transition-all space-y-1.5"
            >
              <Wrench className="h-4 w-4 text-primary" />
              <div className="text-xs font-bold text-slate-900">Công cụ học</div>
              <div className="text-[11px] text-slate-500">
                {isGerman ? "der/die/das & Chia động từ" : "Từ điển, Pinyin & Thanh điệu"}
              </div>
            </Link>

            <Link
              href="/leaderboard"
              className="rounded-xl border border-slate-200 bg-white p-4 hover:border-amber-400 transition-all space-y-1.5"
            >
              <Trophy className="h-4 w-4 text-amber-500" />
              <div className="text-xs font-bold text-slate-900">Bảng xếp hạng</div>
              <div className="text-[11px] text-slate-500">
                Xếp hạng XP tuần & tổng
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Phase 3 Real 4-Skill Readiness & Recommendations (Collapsible to reduce Dashboard vertical clutter) */}
      <details className="rounded-2xl border border-slate-200 bg-white shadow-2xs group">
        <summary className="cursor-pointer list-none px-5 py-4 flex items-center justify-between gap-3 text-xs font-bold text-slate-800 hover:bg-slate-50/70 rounded-2xl transition-colors">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-primary shrink-0" />
            <span>Phân tích năng lực 4 kỹ năng &amp; gợi ý luyện tập ({isGerman ? "Tiếng Đức" : "Tiếng Trung"})</span>
          </div>
          <span className="text-[11px] font-semibold text-primary group-open:hidden">
            Mở rộng phân tích ↓
          </span>
          <span className="text-[11px] font-semibold text-slate-500 hidden group-open:inline">
            Thu gọn ↑
          </span>
        </summary>
        <div className="px-5 pb-5 pt-1 border-t border-slate-100">
          <LearnerAnalyticsPanel
            language={activeLanguage}
            summary={summary}
            dueSrsCount={srsQueue.length}
            compact
          />
        </div>
      </details>
    </div>
  );
}
