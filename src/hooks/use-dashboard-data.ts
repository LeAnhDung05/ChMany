"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  computeCurrentWeekActiveDays,
  useLearnerShellStore,
} from "@/stores/learner-shell-store";
import type { Course, LanguageCode, Profile, VocabularyItem, VocabularyReview } from "@/types";
import type { SkillPracticeLogRecord } from "@/app/api/skills/practice-log/route";
import { browserCatalogClient, type CourseDetail } from "@/lib/db/browser-catalog-client";
import {
  browserLearningClient,
  type LearningSummaryResponse,
} from "@/lib/db/browser-learning-client";
import { buildLearnerAnalyticsReport } from "@/lib/analytics/learner-analytics-engine";
import { DEFAULT_DAILY_GOAL_MINUTES } from "@/lib/learning-loop/profile-enrollments";
import { studentDataReadiness } from "@/config/student-data-readiness";
import {
  classifyPersistenceError,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";
import {
  computeBilingualProgressBreakdown,
  computeDashboardStats,
  computeWeeklyActivity,
  findMostRecentLanguageProgress,
  selectContinueLearningTarget,
  selectDailyVocabulary,
  type DailyChallengeItem,
  type DirectLessonLookup,
  type StudyPlanState,
} from "@/lib/dashboard/dashboard-selectors";

interface UseDashboardDataParams {
  user: Profile | null;
  activeLanguage: LanguageCode;
}

export function useDashboardData({ user, activeLanguage }: UseDashboardDataParams) {
  const secondaryLanguage: LanguageCode = activeLanguage === "de" ? "zh" : "de";
  const [courses, setCourses] = useState<Course[]>([]);
  const [secondaryCourses, setSecondaryCourses] = useState<Course[]>([]);
  const [activeCourseDetail, setActiveCourseDetail] = useState<CourseDetail | null>(null);
  const [secondaryCourseDetail, setSecondaryCourseDetail] = useState<CourseDetail | null>(null);
  const [directLesson, setDirectLesson] = useState<DirectLessonLookup | null>(null);
  const [secondaryDirectLesson, setSecondaryDirectLesson] = useState<DirectLessonLookup | null>(null);
  const [summary, setSummary] = useState<LearningSummaryResponse | null>(null);
  const [srsQueue, setSrsQueue] = useState<VocabularyReview[]>([]);
  const [dailyVocab, setDailyVocab] = useState<VocabularyItem[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [challenges, setChallenges] = useState<DailyChallengeItem[]>([]);
  const [skillLogs, setSkillLogs] = useState<SkillPracticeLogRecord[]>([]);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [savingGoal, setSavingGoal] = useState(false);

  const [studyPlan, setStudyPlan] = useState<StudyPlanState>({
    currentLevel: activeLanguage === "de" ? "A1" : "HSK 1",
    targetLevel: activeLanguage === "de" ? "A2" : "HSK 2",
    dailyMinutes: DEFAULT_DAILY_GOAL_MINUTES,
    learningPurpose: "communication",
  });

  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true);
  const [isLoadingLearning, setIsLoadingLearning] = useState(true);
  const [isLoadingChallenges, setIsLoadingChallenges] = useState(true);
  const [isLoadingSkills, setIsLoadingSkills] = useState(true);

  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [challengesError, setChallengesError] = useState<string | null>(null);
  const [persistenceStatus, setPersistenceStatus] = useState<PersistenceStatusInfo>({
    state: "idle",
  });

  const requestCounterRef = useRef(0);

  const loadChallenges = useCallback(async (requestId?: number) => {
    setIsLoadingChallenges(true);
    setChallengesError(null);
    try {
      const res = await fetch("/api/gamezone/daily-challenge", {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error("Không thể tải thử thách hôm nay.");
      }
      const json = (await res.json()) as { challenges?: DailyChallengeItem[] } | null;
      if (requestId !== undefined && requestId !== requestCounterRef.current) return;
      setChallenges(Array.isArray(json?.challenges) ? json.challenges : []);
    } catch {
      if (requestId !== undefined && requestId !== requestCounterRef.current) return;
      setChallenges([]);
      setChallengesError("Chưa tải được danh sách nhiệm vụ hôm nay. Bạn có thể thử lại sau.");
    } finally {
      if (requestId === undefined || requestId === requestCounterRef.current) {
        setIsLoadingChallenges(false);
      }
    }
  }, []);

  const loadSkillLogs = useCallback(
    async (requestId?: number) => {
      if (!user || !studentDataReadiness.durablePersistence) {
        setSkillLogs([]);
        setIsLoadingSkills(false);
        return;
      }
      setIsLoadingSkills(true);
      try {
        const res = await fetch(`/api/skills/practice-log?lang=${activeLanguage}`, {
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok) {
          if (requestId === undefined || requestId === requestCounterRef.current) {
            setSkillLogs([]);
          }
          return;
        }
        const json = (await res.json()) as { logs?: SkillPracticeLogRecord[] } | null;
        if (requestId !== undefined && requestId !== requestCounterRef.current) return;
        setSkillLogs(Array.isArray(json?.logs) ? json.logs : []);
      } catch {
        if (requestId !== undefined && requestId !== requestCounterRef.current) return;
        setSkillLogs([]);
      } finally {
        if (requestId === undefined || requestId === requestCounterRef.current) {
          setIsLoadingSkills(false);
        }
      }
    },
    [user, activeLanguage]
  );

  const loadAll = useCallback(async () => {
    const requestId = ++requestCounterRef.current;

    setIsLoadingCatalog(true);
    setIsLoadingLearning(true);
    setCatalogError(null);

    // Reset language-scoped level defaults immediately while real study-plan loads
    setStudyPlan((prev) => ({
      ...prev,
      currentLevel: activeLanguage === "de" ? "A1" : "HSK 1",
      targetLevel: activeLanguage === "de" ? "A2" : "HSK 2",
    }));

    // Fire independent lightweight slices in parallel
    void loadChallenges(requestId);
    void loadSkillLogs(requestId);

    const canPersist = Boolean(user && studentDataReadiness.durablePersistence);

    const catalogPromise = Promise.all([
      browserCatalogClient.getCourses(activeLanguage),
      browserCatalogClient.getCourses(secondaryLanguage).catch(() => [] as Course[]),
      browserCatalogClient.getVocabulary({
        language: activeLanguage,
        frameworkId: activeLanguage === "de" ? "cefr" : "hsk_legacy",
      }),
    ])
      .then(([loadedCourses, loadedSecondaryCourses, vocabPool]) => ({
        ok: true as const,
        loadedCourses,
        loadedSecondaryCourses,
        vocabPool,
      }))
      .catch(() => ({
        ok: false as const,
        loadedCourses: [] as Course[],
        loadedSecondaryCourses: [] as Course[],
        vocabPool: [] as VocabularyItem[],
      }));

    const learningPromise = canPersist
      ? (async () => {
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
            return { ok: true as const, queue, summaryData, planRes, error: null };
          } catch (err) {
            return {
              ok: false as const,
              queue: [] as VocabularyReview[],
              summaryData: null as LearningSummaryResponse | null,
              planRes: null,
              error: err,
            };
          }
        })()
      : Promise.resolve({
          ok: true as const,
          queue: [] as VocabularyReview[],
          summaryData: null as LearningSummaryResponse | null,
          planRes: null,
          error: null,
        });

    const [catalogResult, learningResult] = await Promise.all([catalogPromise, learningPromise]);
    if (requestId !== requestCounterRef.current) return;

    if (!catalogResult.ok) {
      setCatalogError("Chưa thể tải danh mục khóa học và từ vựng. Vui lòng thử lại.");
    }
    setCourses(catalogResult.loadedCourses);
    setSecondaryCourses(catalogResult.loadedSecondaryCourses);
    setDailyVocab(selectDailyVocabulary(catalogResult.vocabPool));

    let resolvedSummary: LearningSummaryResponse | null = null;
    if (learningResult.ok) {
      resolvedSummary = learningResult.summaryData;
      setSrsQueue(learningResult.queue);
      setSummary(learningResult.summaryData);
      if (learningResult.summaryData && user?.id) {
        const totalCompletedAll = (
          learningResult.summaryData.lessonProgressDetails ?? []
        ).filter((d) => d.isCompleted).length;
        const weeklyActiveDays = computeCurrentWeekActiveDays({
          recentXpTransactions: learningResult.summaryData.recentXpTransactions,
          srsHistory: learningResult.summaryData.srsHistory,
          currentStreak: learningResult.summaryData.streak?.currentStreak ?? 0,
          lastActiveDate: learningResult.summaryData.streak?.lastActiveDate ?? null,
        });
        useLearnerShellStore.getState().hydrateStats({
          userId: user.id,
          totalXp: learningResult.summaryData.totalXp ?? 0,
          currentStreak: learningResult.summaryData.streak?.currentStreak ?? 0,
          completedLessonsCount: totalCompletedAll,
          dueSrsCount: learningResult.queue.length,
          weeklyActiveDays,
          loaded: true,
        });
      }
      setBookmarkedIds(
        new Set(
          (learningResult.summaryData?.bookmarks ?? [])
            .filter((b) => b.isBookmarked)
            .map((b) => b.vocabularyId)
        )
      );
      if (learningResult.planRes?.plan) {
        const plan = learningResult.planRes.plan;
        setStudyPlan({
          currentLevel: plan.currentLevel || (activeLanguage === "de" ? "A1" : "HSK 1"),
          targetLevel: plan.targetLevel || (activeLanguage === "de" ? "A2" : "HSK 2"),
          dailyMinutes:
            learningResult.planRes.settings?.dailyGoalMinutes ??
            plan.dailyMinutes ??
            DEFAULT_DAILY_GOAL_MINUTES,
          learningPurpose: plan.learningPurpose || "communication",
        });
      }
      setPersistenceStatus({ state: "idle" });
    } else {
      setSummary(null);
      setSrsQueue([]);
      setPersistenceStatus(classifyPersistenceError(learningResult.error));
    }

    // Hydrate the exact active course (or in-progress lesson) without guessing fake IDs
    const loadedCourses = catalogResult.loadedCourses;
    const languageCourseIds = new Set(loadedCourses.map((c) => c.id));
    const { inProgress, latestCompleted } = findMostRecentLanguageProgress(
      resolvedSummary?.lessonProgressDetails ?? [],
      activeLanguage,
      languageCourseIds
    );

    const preferredCourseId =
      (inProgress?.courseId && languageCourseIds.has(inProgress.courseId)
        ? inProgress.courseId
        : null) ??
      (latestCompleted?.courseId && languageCourseIds.has(latestCompleted.courseId)
        ? latestCompleted.courseId
        : null) ??
      loadedCourses[0]?.id ??
      null;

    const [courseDetailRes, directLessonRes] = await Promise.all([
      preferredCourseId ? browserCatalogClient.getCourseById(preferredCourseId) : Promise.resolve(null),
      inProgress && (!inProgress.courseId || !languageCourseIds.has(inProgress.courseId))
        ? browserCatalogClient.getLessonById(inProgress.lessonId)
        : Promise.resolve(null),
    ]);

    // Hydrate secondary language continue track honestly (for bilingual Continue Learning Zone 3)
    const loadedSecCourses = catalogResult.loadedSecondaryCourses;
    const secCourseIds = new Set(loadedSecCourses.map((c) => c.id));
    const secProgress = findMostRecentLanguageProgress(
      resolvedSummary?.lessonProgressDetails ?? [],
      secondaryLanguage,
      secCourseIds
    );
    const secPreferredCourseId =
      (secProgress.inProgress?.courseId && secCourseIds.has(secProgress.inProgress.courseId)
        ? secProgress.inProgress.courseId
        : null) ??
      (secProgress.latestCompleted?.courseId && secCourseIds.has(secProgress.latestCompleted.courseId)
        ? secProgress.latestCompleted.courseId
        : null) ??
      null;

    const [secCourseDetailRes, secDirectLessonRes] = await Promise.all([
      secPreferredCourseId
        ? browserCatalogClient.getCourseById(secPreferredCourseId).catch(() => null)
        : Promise.resolve(null),
      secProgress.inProgress &&
      (!secProgress.inProgress.courseId || !secCourseIds.has(secProgress.inProgress.courseId))
        ? browserCatalogClient.getLessonById(secProgress.inProgress.lessonId).catch(() => null)
        : Promise.resolve(null),
    ]);

    if (requestId !== requestCounterRef.current) return;

    setActiveCourseDetail(courseDetailRes);
    setDirectLesson(directLessonRes);
    setSecondaryCourseDetail(secCourseDetailRes);
    setSecondaryDirectLesson(secDirectLessonRes);
    setIsLoadingCatalog(false);
    setIsLoadingLearning(false);
  }, [user, activeLanguage, secondaryLanguage, loadChallenges, loadSkillLogs]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleToggleBookmark = useCallback(
    async (vocabId: string) => {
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
        setBookmarkedIds((prev) => {
          const next = new Set(prev);
          if (nextVal) next.delete(vocabId);
          else next.add(vocabId);
          return next;
        });
      }
    },
    [bookmarkedIds, user]
  );

  const handleChangeDailyGoal = useCallback(
    async (minutes: number) => {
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
    },
    [user, activeLanguage, studyPlan]
  );

  const handleClaimChallenge = useCallback(
    async (challenge: DailyChallengeItem) => {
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
        void loadAll();
      } finally {
        setClaimingId(null);
      }
    },
    [user, loadAll]
  );

  const continueTarget = useMemo(() => {
    if (isLoadingCatalog || isLoadingLearning) return null;
    return selectContinueLearningTarget({
      activeLanguage,
      courses,
      activeCourseDetail,
      lessonProgressDetails: summary?.lessonProgressDetails ?? [],
      lessonProgressMap: summary?.lessonProgress ?? {},
      directLesson,
    });
  }, [
    isLoadingCatalog,
    isLoadingLearning,
    activeLanguage,
    courses,
    activeCourseDetail,
    summary,
    directLesson,
  ]);

  const secondaryContinueTarget = useMemo(() => {
    if (isLoadingCatalog || isLoadingLearning) return null;
    return selectContinueLearningTarget({
      activeLanguage: secondaryLanguage,
      courses: secondaryCourses,
      activeCourseDetail: secondaryCourseDetail,
      lessonProgressDetails: summary?.lessonProgressDetails ?? [],
      lessonProgressMap: summary?.lessonProgress ?? {},
      directLesson: secondaryDirectLesson,
    });
  }, [
    isLoadingCatalog,
    isLoadingLearning,
    secondaryLanguage,
    secondaryCourses,
    secondaryCourseDetail,
    summary,
    secondaryDirectLesson,
  ]);

  const bilingualBreakdown = useMemo(() => {
    const deCourseIds = new Set(
      (activeLanguage === "de" ? courses : secondaryCourses).map((c) => c.id)
    );
    const zhCourseIds = new Set(
      (activeLanguage === "zh" ? courses : secondaryCourses).map((c) => c.id)
    );
    return computeBilingualProgressBreakdown(summary, {
      de: deCourseIds,
      zh: zhCourseIds,
    });
  }, [summary, activeLanguage, courses, secondaryCourses]);

  const stats = useMemo(
    () =>
      computeDashboardStats({
        activeLanguage,
        summary,
        srsQueue,
        courses,
        continueTarget,
      }),
    [activeLanguage, summary, srsQueue, courses, continueTarget]
  );

  const weeklyActivity = useMemo(() => computeWeeklyActivity(summary), [summary]);

  const analyticsReport = useMemo(
    () =>
      buildLearnerAnalyticsReport({
        language: activeLanguage,
        summary,
        skillLogs,
        dueSrsCount: srsQueue.length,
      }),
    [activeLanguage, summary, skillLogs, srsQueue.length]
  );

  const metricsAvailable = Boolean(user) && studentDataReadiness.durablePersistence;

  return {
    courses,
    secondaryCourses,
    secondaryLanguage,
    summary,
    srsQueue,
    dailyVocab,
    bookmarkedIds,
    challenges,
    skillLogs,
    studyPlan,
    savingGoal,
    claimingId,
    continueTarget,
    secondaryContinueTarget,
    bilingualBreakdown,
    stats,
    weeklyActivity,
    analyticsReport,
    metricsAvailable,
    isLoadingCatalog,
    isLoadingLearning,
    isLoadingChallenges,
    isLoadingSkills,
    catalogError,
    challengesError,
    persistenceStatus,
    reloadAll: loadAll,
    retryChallenges: () => loadChallenges(),
    handleToggleBookmark,
    handleChangeDailyGoal,
    handleClaimChallenge,
  };
}
