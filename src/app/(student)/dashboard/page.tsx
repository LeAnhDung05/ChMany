"use client";

import { useEffect, useRef } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { useTodayLearningPlan } from "@/hooks/use-today-learning-plan";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { PersistenceStatusBanner } from "@/components/shared/PersistenceStatusBanner";
import { SpeakingReview } from "@/components/lessons/SpeakingReview";
import { DashboardHeroBanner } from "@/components/dashboard/DashboardHeroBanner";
import { QuickActionTiles } from "@/components/dashboard/QuickActionTiles";
import { TodayLessonSpotlightCard } from "@/components/dashboard/TodayLessonSpotlightCard";
import { FeaturedModesGrid } from "@/components/dashboard/FeaturedModesGrid";
import { LearningRoadmapTrack } from "@/components/dashboard/LearningRoadmapTrack";
import { TargetLevelRingCard } from "@/components/dashboard/TargetLevelRingCard";
import { StudyStatsWidget } from "@/components/dashboard/StudyStatsWidget";
import { SmartReviewCard } from "@/components/dashboard/SmartReviewCard";
import { ActiveVocabListCard } from "@/components/dashboard/ActiveVocabListCard";

export default function StudentDashboardPage() {
  const { user, enrollments } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();

  // P1-01: Do NOT pass Zustand `activeLanguage` on initial load; let server rotation decide.
  const {
    plan: todayPlan,
    explicitLanguage: explicitTodayLanguage,
    loading: loadingTodayPlan,
    persistenceStatus: todayPlanStatus,
    reload: reloadTodayPlan,
    selectLanguage: selectTodayLanguage,
  } = useTodayLearningPlan();

  // Synchronize topbar language switches with today's learning plan (strictly after initial mount)
  const prevLanguageRef = useRef(activeLanguage);
  useEffect(() => {
    if (prevLanguageRef.current === activeLanguage) return;
    prevLanguageRef.current = activeLanguage;
    if (!todayPlan?.languageLockedForToday && todayPlan?.selectedLanguage !== activeLanguage) {
      void selectTodayLanguage(activeLanguage);
    }
  }, [activeLanguage, selectTodayLanguage, todayPlan?.languageLockedForToday, todayPlan?.selectedLanguage]);

  const {
    courses,
    secondaryLanguage,
    summary,
    srsQueue,
    dailyVocab,
    studyPlan,
    savingGoal,
    continueTarget,
    secondaryContinueTarget,
    bilingualBreakdown,
    stats,
    weeklyActivity,
    isLoadingCatalog,
    isLoadingLearning,
    catalogError,
    persistenceStatus,
    reloadAll,
    handleChangeDailyGoal,
  } = useDashboardData({ user, activeLanguage });

  const fallbackMissionTitle =
    continueTarget && continueTarget.kind !== "empty"
      ? continueTarget.title
      : (continueTarget?.recommendedStarter?.title ?? null);

  const fallbackMissionFreeHref =
    continueTarget && continueTarget.kind !== "empty"
      ? continueTarget.href
      : (continueTarget?.recommendedStarter?.href ?? `/courses?lang=${activeLanguage}`);

  const enrolledCodes = new Set([
    ...(todayPlan?.enrolledLanguages ?? []),
    ...enrollments.filter((e) => e.isActive !== false).map((e) => e.languageCode),
  ]);

  const showSecondaryContinueTrack = Boolean(
    enrolledCodes.has(secondaryLanguage) &&
      secondaryContinueTarget &&
      secondaryContinueTarget.kind !== "empty"
  );

  const hasProgress = bilingualBreakdown[activeLanguage].hasAnyActivity;
  const due =
    todayPlan?.selectedLanguage === activeLanguage
      ? todayPlan.srsDueCount
      : stats.dueWords;

  const languageLocked = Boolean(todayPlan?.languageLockedForToday);
  const guidedSessionHref =
    !languageLocked && explicitTodayLanguage
      ? `/learning-loop?lang=${explicitTodayLanguage}`
      : "/learning-loop";

  const coursePercent =
    continueTarget && continueTarget.kind !== "empty"
      ? continueTarget.coursePercent
      : 0;

  return (
    <div className="space-y-5 pb-8" data-testid="dashboard-2-0-root">
      {persistenceStatus.state !== "idle" && persistenceStatus.state !== "syncing" && (
        <PersistenceStatusBanner status={persistenceStatus} onRetry={() => void reloadAll()} />
      )}

      {/* 2-COLUMN DESKTOP BENTO WORKSPACE (Main Learning Feed + Right Insights Rail) */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_316px] gap-5 items-start">
        {/* MAIN LEARNING COLUMN */}
        <div className="min-w-0 space-y-5">
          <div data-testid="dashboard-zone-mission" className="min-w-0">
            <DashboardHeroBanner
              userName={user?.fullName || "bạn"}
              activeLanguage={activeLanguage}
              plan={todayPlan}
              explicitLanguage={explicitTodayLanguage}
              loading={loadingTodayPlan}
              persistenceStatus={todayPlanStatus}
              studyPlan={studyPlan}
              continueTarget={continueTarget}
              fallbackTitle={fallbackMissionTitle}
              fallbackFreeHref={fallbackMissionFreeHref}
              onSelectLanguage={(lang) => {
                void selectTodayLanguage(lang);
                setActiveLanguage(lang);
              }}
              onRetry={() => void reloadTodayPlan()}
            />
          </div>

          {/* 6 Pastel Quick Action Tiles */}
          <QuickActionTiles
            activeLanguage={activeLanguage}
            guidedSessionHref={guidedSessionHref}
          />

          {/* Speaking Review / Mistake Notebook Reminder (only appears when due) */}
          <SpeakingReview language={todayPlan?.selectedLanguage ?? activeLanguage} />

          {/* Bài học hôm nay (Illustrated Today Lesson Card) */}
          <TodayLessonSpotlightCard
            activeLanguage={activeLanguage}
            target={continueTarget}
            secondaryTarget={secondaryContinueTarget}
            secondaryLanguage={secondaryLanguage}
            showSecondary={showSecondaryContinueTrack}
            coursesCount={courses.length}
            isLoading={isLoadingCatalog || isLoadingLearning}
            errorMessage={catalogError}
            onRetry={() => void reloadAll()}
          />

          {/* Các chế độ học nổi bật (4 Pastel Bento Feature Cards) */}
          <FeaturedModesGrid activeLanguage={activeLanguage} />

          {/* Lộ trình học đề xuất cho bạn (Horizontal Stepper Track) */}
          <LearningRoadmapTrack
            activeLanguage={activeLanguage}
            currentLevel={studyPlan.currentLevel}
            currentPercent={coursePercent}
          />
        </div>

        {/* RIGHT INSIGHTS & SMART REVIEW SIDEBAR */}
        <aside
          aria-label="Mục tiêu, thống kê và ôn tập thông minh"
          className="space-y-4 xl:sticky xl:top-20"
        >
          <TargetLevelRingCard
            activeLanguage={activeLanguage}
            studyPlan={studyPlan}
            coursePercent={coursePercent}
            savingGoal={savingGoal}
            onChangeDailyGoal={handleChangeDailyGoal}
          />

          {hasProgress && (
            <StudyStatsWidget
              activeLanguage={activeLanguage}
              stats={stats}
              weeklyActivity={weeklyActivity}
              summary={summary}
            />
          )}

          <SmartReviewCard
            activeLanguage={activeLanguage}
            dueWords={due}
            isLoading={isLoadingLearning}
          />

          <ActiveVocabListCard
            activeLanguage={activeLanguage}
            srsQueue={srsQueue}
            dailyVocab={dailyVocab}
            isLoading={isLoadingCatalog || isLoadingLearning}
          />
        </aside>
      </div>
    </div>
  );
}
