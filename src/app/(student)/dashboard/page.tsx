"use client";

import { Award } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { useTodayLearningPlan } from "@/hooks/use-today-learning-plan";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { PersistenceStatusBanner } from "@/components/shared/PersistenceStatusBanner";
import { LearnerAnalyticsPanel } from "@/components/analytics/LearnerAnalyticsPanel";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { TodaysLearningMission } from "@/components/dashboard/TodaysLearningMission";
import { ContinueLearningCard } from "@/components/dashboard/ContinueLearningCard";
import { LearningOverview } from "@/components/dashboard/LearningOverview";
import { QuickLearningModeBar } from "@/components/dashboard/QuickLearningModeBar";
import { SkillTrainingGrid } from "@/components/dashboard/SkillTrainingGrid";
import { WeeklyActivityChart } from "@/components/dashboard/WeeklyActivityChart";
import { DailyVocabularyCard } from "@/components/dashboard/DailyVocabularyCard";
import { ReviewCenterCard } from "@/components/dashboard/ReviewCenterCard";
import { DailyChallenges } from "@/components/dashboard/DailyChallenges";
import { StudyGoalCard } from "@/components/dashboard/StudyGoalCard";
import { QuickNavigation } from "@/components/dashboard/QuickNavigation";

export default function StudentDashboardPage() {
  const { user } = useAuthStore();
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

  const {
    courses,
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
    reloadAll,
    retryChallenges,
    handleToggleBookmark,
    handleChangeDailyGoal,
    handleClaimChallenge,
  } = useDashboardData({ user, activeLanguage });

  const fallbackMissionTitle =
    continueTarget && continueTarget.kind !== "empty"
      ? continueTarget.title
      : (continueTarget?.recommendedStarter?.title ?? null);

  const fallbackMissionFreeHref =
    continueTarget && continueTarget.kind !== "empty"
      ? continueTarget.href
      : (continueTarget?.recommendedStarter?.href ?? `/courses?lang=${activeLanguage}`);

  const isGerman = activeLanguage === "de";

  return (
    <div className="space-y-5 pb-6">
      {persistenceStatus.state !== "idle" && persistenceStatus.state !== "syncing" && (
        <PersistenceStatusBanner status={persistenceStatus} onRetry={() => void reloadAll()} />
      )}

      {/* MAIN EDITORIAL WARM BENTO CANVAS */}
      <div className="rounded-[28px] border border-border bg-card p-5 sm:p-6 lg:p-7 shadow-[0_1px_3px_rgba(31,29,26,0.04)] space-y-6">
        {/* A. EDITORIAL WELCOME HERO */}
        <DashboardHeader
          user={user}
          activeLanguage={activeLanguage}
          studyPlan={studyPlan}
          streakDays={stats.streakDays}
          dueWords={stats.dueWords}
          isLoadingLearning={isLoadingLearning}
        />

        {/* D. 4 LARGE-NUMERAL BENTO KPI STRIP (Immediate Momentum Scan) */}
        <LearningOverview
          activeLanguage={activeLanguage}
          stats={stats}
          isLoading={isLoadingLearning}
        />

        {/* QUICK PRACTICAL LEARNING MODES (3-5m AI Roleplay / 5m Quick Fix / 15m Active Loop) */}
        <QuickLearningModeBar
          activeLanguage={activeLanguage}
          dueSrsWords={stats.dueWords}
        />

        {/* MAIN RESPONSIVE 2-COLUMN BENTO WORKSPACE */}
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_344px] 2xl:grid-cols-[minmax(0,1fr)_372px] gap-6 items-start">
          {/* MAIN CONTENT COLUMN */}
          <div className="space-y-6 min-w-0">
            {/* C. CONTINUE LEARNING (Hero Self-Paced Course Card matching reference rhythm) */}
            <ContinueLearningCard
              activeLanguage={activeLanguage}
              target={continueTarget}
              coursesCount={courses.length}
              completedLessons={stats.completedLessons}
              isLoading={isLoadingCatalog || isLoadingLearning}
              errorMessage={catalogError}
              metricsAvailable={metricsAvailable}
              onRetry={() => void reloadAll()}
            />

            {/* B. TODAY'S LEARNING MISSION (GUIDED 5-STEP LEARNING LOOP) */}
            <TodaysLearningMission
              plan={todayPlan}
              explicitLanguage={explicitTodayLanguage}
              loading={loadingTodayPlan}
              persistenceStatus={todayPlanStatus}
              fallbackLanguage={activeLanguage}
              fallbackTitle={fallbackMissionTitle}
              fallbackFreeHref={fallbackMissionFreeHref}
              fallbackMinutes={studyPlan.dailyMinutes}
              fallbackSrsDue={stats.dueWords}
              onSelectLanguage={(lang) => {
                void selectTodayLanguage(lang);
                setActiveLanguage(lang);
              }}
              onRetry={() => void reloadTodayPlan()}
            />

            {/* F. SKILL TRAINING (4 CORE SKILLS WITH REAL READINESS) */}
            <SkillTrainingGrid
              activeLanguage={activeLanguage}
              currentLevel={studyPlan.currentLevel}
              skillMetrics={analyticsReport.skillMetrics}
              weakestSkill={analyticsReport.weakestSkill}
              isLoading={isLoadingLearning || isLoadingSkills}
            />

            {/* G. WEEKLY ACTIVITY (7-DAY PERSISTED LEARNING LOG) */}
            <WeeklyActivityChart
              activeLanguage={activeLanguage}
              weeklyActivity={weeklyActivity}
              isLoading={isLoadingLearning}
            />

            {/* DAILY VOCABULARY SPOTLIGHT (TTS + BOOKMARKS PRESERVED) */}
            <DailyVocabularyCard
              activeLanguage={activeLanguage}
              items={dailyVocab}
              bookmarkedIds={bookmarkedIds}
              isLoading={isLoadingCatalog}
              onToggleBookmark={(vocabId) => void handleToggleBookmark(vocabId)}
            />

            {/* COLLAPSIBLE 4-SKILL ANALYTICS & RECOMMENDATIONS */}
            <details className="rounded-3xl border border-border bg-card shadow-[0_1px_2px_rgba(31,29,26,0.03)] group">
              <summary className="cursor-pointer list-none px-5 py-4 flex items-center justify-between gap-3 text-xs font-bold text-foreground hover:bg-muted/60 rounded-3xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40">
                <div className="flex items-center gap-2 min-w-0">
                  <Award className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    Phân tích năng lực 4 kỹ năng &amp; gợi ý luyện tập (
                    {isGerman ? "Tiếng Đức" : "Tiếng Trung"})
                  </span>
                </div>
                <span className="text-xs font-semibold text-primary shrink-0 group-open:hidden">
                  Mở rộng ↓
                </span>
                <span className="text-xs font-semibold text-muted-foreground shrink-0 hidden group-open:inline">
                  Thu gọn ↑
                </span>
              </summary>
              <div className="px-5 pb-5 pt-2 border-t border-border/70">
                <LearnerAnalyticsPanel
                  language={activeLanguage}
                  summary={summary}
                  dueSrsCount={srsQueue.length}
                  preloadedSkillLogs={skillLogs}
                  compact
                />
              </div>
            </details>
          </div>

          {/* RIGHT COMPANION RAIL (SRS Pulse, Daily Challenges, Goal & Quick Nav) */}
          <aside
            aria-label="Ôn tập, thử thách và truy cập nhanh"
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-5 min-w-0"
          >
            {/* E. REVIEW CENTER / SRS */}
            <ReviewCenterCard
              activeLanguage={activeLanguage}
              stats={stats}
              isLoading={isLoadingLearning}
            />

            {/* H. DAILY CHALLENGES */}
            <DailyChallenges
              activeLanguage={activeLanguage}
              challenges={challenges}
              claimingId={claimingId}
              canClaim={Boolean(user)}
              isLoading={isLoadingChallenges}
              errorMessage={challengesError}
              onClaim={(ch) => void handleClaimChallenge(ch)}
              onRetry={() => void retryChallenges()}
            />

            {/* STUDY GOAL */}
            <StudyGoalCard
              studyPlan={studyPlan}
              savingGoal={savingGoal}
              onChangeDailyGoal={(mins) => void handleChangeDailyGoal(mins)}
            />

            {/* I. QUICK NAVIGATION */}
            <QuickNavigation activeLanguage={activeLanguage} />
          </aside>
        </div>
      </div>
    </div>
  );
}
