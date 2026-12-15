"use client";

import Link from "next/link";
import { SpeakingReview } from "@/components/lessons/SpeakingReview";
import { ArrowRight } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { useTodayLearningPlan } from "@/hooks/use-today-learning-plan";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { PersistenceStatusBanner } from "@/components/shared/PersistenceStatusBanner";
import { TodaysLearningMission } from "@/components/dashboard/TodaysLearningMission";
import { ContinueLearningCard } from "@/components/dashboard/ContinueLearningCard";
import { ReviewCenterCard } from "@/components/dashboard/ReviewCenterCard";
import { LearningOverview } from "@/components/dashboard/LearningOverview";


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

  const {
    courses,
    secondaryCourses,
    secondaryLanguage,
    studyPlan,
    continueTarget,
    secondaryContinueTarget,
    bilingualBreakdown,
    stats,

    metricsAvailable,
    isLoadingCatalog,
    isLoadingLearning,
    catalogError,
    persistenceStatus,
    reloadAll,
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

  const showSecondaryContinueTrack =
    enrolledCodes.has(secondaryLanguage) && secondaryContinueTarget && secondaryContinueTarget.kind !== "empty";

  const hasProgress = bilingualBreakdown[activeLanguage].hasAnyActivity;
  const hasContinue = continueTarget && continueTarget.kind !== "empty";
  const due = todayPlan?.selectedLanguage === activeLanguage ? todayPlan.srsDueCount : stats.dueWords;
  return (
    <div className="space-y-5 pb-8" data-testid="dashboard-2-0-root">
      {persistenceStatus.state !== "idle" && persistenceStatus.state !== "syncing" && (
        <PersistenceStatusBanner status={persistenceStatus} onRetry={() => void reloadAll()} />
      )}

      <div className="mx-auto max-w-4xl space-y-5">
          <div data-testid="dashboard-zone-mission" className="min-w-0">
            <TodaysLearningMission
              plan={todayPlan}
              explicitLanguage={explicitTodayLanguage}
              loading={loadingTodayPlan}
              persistenceStatus={todayPlanStatus}
              fallbackLanguage={activeLanguage}
              fallbackTitle={fallbackMissionTitle}
              fallbackFreeHref={fallbackMissionFreeHref}
              fallbackMinutes={studyPlan.dailyMinutes}
              onSelectLanguage={(lang) => {
                void selectTodayLanguage(lang);
                setActiveLanguage(lang);
              }}
              onRetry={() => void reloadTodayPlan()}
            />
          </div>

        <SpeakingReview language={todayPlan?.selectedLanguage ?? activeLanguage} />
        {due > 0 && (
          <div data-testid="dashboard-zone-review">
            <ReviewCenterCard activeLanguage={activeLanguage} stats={{...stats, dueWords: due}} isLoading={isLoadingLearning} />
          </div>
        )}
        {(hasContinue || showSecondaryContinueTrack || catalogError) && (
        <section
          aria-labelledby="dashboard-continue-section-heading"
          data-testid="dashboard-zone-continue"
          className="space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
            <div>
              <h2
                id="dashboard-continue-section-heading"
                className="text-sm font-bold text-foreground tracking-tight"
              >
                Tiếp tục lộ trình đang học
              </h2>
            </div>
            <Link
              href={`/courses?lang=${activeLanguage}`}
              className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              <span>Khám phá khóa học</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div
            className={
              showSecondaryContinueTrack
                ? "grid grid-cols-1 xl:grid-cols-2 gap-4 items-stretch"
                : "grid grid-cols-1 gap-4"
            }
          >
            {(hasContinue || catalogError) && <ContinueLearningCard
              activeLanguage={activeLanguage}
              target={continueTarget}
              coursesCount={courses.length}
              completedLessons={bilingualBreakdown[activeLanguage].completedLessons}
              isLoading={isLoadingCatalog || isLoadingLearning}
              errorMessage={catalogError}
              metricsAvailable={metricsAvailable}
              onRetry={() => void reloadAll()}
            />}

            {showSecondaryContinueTrack && (
              <ContinueLearningCard
                activeLanguage={secondaryLanguage}
                target={secondaryContinueTarget}
                coursesCount={secondaryCourses.length}
                completedLessons={bilingualBreakdown[secondaryLanguage].completedLessons}
                isLoading={isLoadingCatalog || isLoadingLearning}
                errorMessage={catalogError}
                metricsAvailable={metricsAvailable}
                onRetry={() => void reloadAll()}
              />
            )}
          </div>
        </section>)}
        {hasProgress && <section data-testid="dashboard-zone-progress" className="space-y-3">
          <Link className="inline-flex items-center gap-2 font-bold text-primary" href={"/analytics?lang=" + activeLanguage}>
            Tiến độ {activeLanguage === "de" ? "tiếng Đức" : "tiếng Trung"} <ArrowRight size={16}/>
          </Link>
          <LearningOverview activeLanguage={activeLanguage} stats={stats} isLoading={isLoadingLearning} />
        </section>}
      </div>
    </div>
  );
}
