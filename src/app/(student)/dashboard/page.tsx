"use client";

import Link from "next/link";
import { ArrowRight, Compass, Target } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { useTodayLearningPlan } from "@/hooks/use-today-learning-plan";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { PersistenceStatusBanner } from "@/components/shared/PersistenceStatusBanner";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { TodaysLearningMission } from "@/components/dashboard/TodaysLearningMission";
import { ContinueLearningCard } from "@/components/dashboard/ContinueLearningCard";
import { ReviewCenterCard } from "@/components/dashboard/ReviewCenterCard";
import { LearningOverview } from "@/components/dashboard/LearningOverview";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

/**
 * ChMany Dashboard 2.0 (PRD §9 & Decision 2):
 * Strictly 5 focused zones so learners immediately know their One Next Step:
 *   1. Welcome (DashboardHeader)
 *   2. Today's Learning Mission (Largest Hero, 1 Primary CTA)
 *   3. Continue Learning (Up to 2 real bilingual tracks — DE & ZH)
 *   4. Review Today (SM-2 SRS)
 *   5. Progress Overview (Real stats, DE/ZH isolated breakdown & weakest skill)
 *
 * Secondary widgets have been relocated to /practice, /analytics, /gamezone, and /vocabulary.
 */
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
    analyticsReport,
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
    enrolledCodes.has(secondaryLanguage) ||
    (secondaryContinueTarget !== null && secondaryContinueTarget.kind !== "empty") ||
    bilingualBreakdown[secondaryLanguage].hasAnyActivity;

  const deProgress = bilingualBreakdown.de;
  const zhProgress = bilingualBreakdown.zh;
  const weakestSkill = analyticsReport.weakestSkill;

  return (
    <div className="space-y-5 pb-8" data-testid="dashboard-2-0-root">
      {persistenceStatus.state !== "idle" && persistenceStatus.state !== "syncing" && (
        <PersistenceStatusBanner status={persistenceStatus} onRetry={() => void reloadAll()} />
      )}

      {/* MAIN EDITORIAL WARM BENTO CANVAS — 5 FOCUSED ZONES */}
      <div className="rounded-[28px] border border-border bg-card p-5 sm:p-6 lg:p-7 shadow-[0_1px_3px_rgba(31,29,26,0.04)] space-y-6">
        {/* ZONE 1: WELCOME */}
        <DashboardHeader
          user={user}
          activeLanguage={activeLanguage}
          studyPlan={studyPlan}
          streakDays={stats.streakDays}
          dueWords={stats.dueWords}
          isLoadingLearning={isLoadingLearning}
        />

        {/* ZONE 2: TODAY'S LEARNING MISSION (LARGEST HERO · SINGLE PRIMARY CTA) */}
        <div data-testid="dashboard-zone-mission">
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
        </div>

        {/* ZONE 3: CONTINUE LEARNING (UP TO 2 REAL BILINGUAL TRACKS, NO FAKE DEFAULTS) */}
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
              <p className="text-xs text-muted-foreground">
                {showSecondaryContinueTrack
                  ? "Hiển thị tối đa 2 lộ trình thực tế (Tiếng Đức & Tiếng Trung tách biệt)."
                  : "Tiếp tục đúng bài học dang dở từ tiến độ đã lưu của bạn."}
              </p>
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
            <ContinueLearningCard
              activeLanguage={activeLanguage}
              target={continueTarget}
              coursesCount={courses.length}
              completedLessons={bilingualBreakdown[activeLanguage].completedLessons}
              isLoading={isLoadingCatalog || isLoadingLearning}
              errorMessage={catalogError}
              metricsAvailable={metricsAvailable}
              onRetry={() => void reloadAll()}
            />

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
        </section>

        {/* ZONE 4 & ZONE 5: REVIEW TODAY + PROGRESS OVERVIEW */}
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
          {/* ZONE 5: PROGRESS OVERVIEW (REAL STATS + DE/ZH BREAKDOWN + WEAKEST SKILL) */}
          <section
            aria-labelledby="dashboard-progress-section-heading"
            data-testid="dashboard-zone-progress"
            className="space-y-4 min-w-0"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
              <div>
                <h2
                  id="dashboard-progress-section-heading"
                  className="text-sm font-bold text-foreground tracking-tight"
                >
                  Tổng quan tiến độ thực tế
                </h2>
                <p className="text-xs text-muted-foreground">
                  Dữ liệu học Tiếng Đức và Tiếng Trung được tách biệt hoàn toàn — không hiển thị số liệu giả.
                </p>
              </div>
              <Link
                href={`/analytics?lang=${activeLanguage}`}
                className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
              >
                <span>Phân tích chi tiết</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <LearningOverview
              activeLanguage={activeLanguage}
              stats={stats}
              isLoading={isLoadingLearning}
            />

            {/* Bilingual Language Separation Breakdown + Weakest Skill */}
            {!isLoadingLearning && (
              <Card className="border-border bg-muted/30">
                <CardContent className="p-4 sm:p-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-border bg-card p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="german" className="text-[11px] font-bold">
                          🇩🇪 Tiếng Đức
                        </Badge>
                        <span className="text-xs font-bold text-foreground tabular-nums">
                          {deProgress.completedLessons} bài · {deProgress.studiedWords} từ
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        {deProgress.hasAnyActivity
                          ? `Đã thuộc vững ${deProgress.masteredWords} từ · ${deProgress.inProgressLessons} bài đang học dở.`
                          : "Chưa có dữ liệu học Tiếng Đức."}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-border bg-card p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="chinese" className="text-[11px] font-bold">
                          🇨🇳 Tiếng Trung
                        </Badge>
                        <span className="text-xs font-bold text-foreground tabular-nums">
                          {zhProgress.completedLessons} bài · {zhProgress.studiedWords} từ
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        {zhProgress.hasAnyActivity
                          ? `Đã thuộc vững ${zhProgress.masteredWords} từ · ${zhProgress.inProgressLessons} bài đang học dở.`
                          : "Chưa có dữ liệu học Tiếng Trung."}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/70 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      {weakestSkill && weakestSkill.averagePercentage !== null ? (
                        <>
                          <Target className="h-4 w-4 text-[#B85D38] shrink-0" aria-hidden="true" />
                          <span className="text-muted-foreground">
                            Kỹ năng cần ưu tiên cải thiện:{" "}
                            <strong className="text-foreground">{weakestSkill.labelVi}</strong>{" "}
                            ({weakestSkill.averagePercentage}%)
                          </span>
                        </>
                      ) : (
                        <>
                          <Compass className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                          <span className="text-muted-foreground">
                            Chưa có dữ liệu đánh giá 4 kỹ năng — hoàn thành bài học hoặc luyện tập để hệ thống phân tích.
                          </span>
                        </>
                      )}
                    </div>
                    <Link
                      href={`/practice?lang=${activeLanguage}`}
                      className="text-xs font-bold text-primary hover:underline shrink-0"
                    >
                      Luyện kỹ năng →
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )}
          </section>

          {/* ZONE 4: REVIEW TODAY (SM-2 SRS) */}
          <div data-testid="dashboard-zone-review">
            <ReviewCenterCard
              activeLanguage={activeLanguage}
              stats={stats}
              isLoading={isLoadingLearning}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
