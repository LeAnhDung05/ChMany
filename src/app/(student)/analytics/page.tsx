"use client";

import { Suspense, useMemo } from "react";
import { useAnalyticsHub } from "@/hooks/use-analytics-hub";
import { computeWeeklyActivity } from "@/lib/dashboard/dashboard-selectors";
import { PersistenceStatusBanner } from "@/components/shared/PersistenceStatusBanner";
import { WorkspaceHubTabs } from "@/components/layout/WorkspaceHubTabs";
import { AnalyticsHeaderBanner } from "@/components/analytics/AnalyticsHeaderBanner";
import { WeeklyActivityChart } from "@/components/dashboard/WeeklyActivityChart";
import { LearnerAnalyticsPanel } from "@/components/analytics/LearnerAnalyticsPanel";
import { GradedExamSkillsCard } from "@/components/analytics/GradedExamSkillsCard";
import { ExamScoreTrendCard } from "@/components/analytics/ExamScoreTrendCard";

function AnalyticsHubContent() {
  const vm = useAnalyticsHub();
  const weeklyActivity = useMemo(() => computeWeeklyActivity(vm.summary), [vm.summary]);

  return (
    <div className="space-y-6 pb-10">
      <WorkspaceHubTabs
        ariaLabel="Điều hướng Tiến độ, Kế hoạch và Xếp hạng"
        activeLanguage={vm.activeLanguage}
        items={[
          { label: "Phân tích năng lực", href: "/analytics" },
          { label: "Kế hoạch học tập", href: "/study-plan", preserveLang: false },
          { label: "Thành tích & Streak", href: "/progress" },
          { label: "Bảng xếp hạng", href: "/leaderboard", preserveLang: false },
        ]}
      />

      {vm.statusInfo.state !== "idle" && vm.statusInfo.state !== "syncing" && (
        <PersistenceStatusBanner status={vm.statusInfo} onRetry={vm.retryLoad} />
      )}

      <AnalyticsHeaderBanner
        activeLanguage={vm.activeLanguage}
        onSelectLanguage={vm.setActiveLanguage}
        isAuthenticated={Boolean(vm.user)}
        isLoading={vm.isLoading}
        examOverview={vm.examOverview}
        currentStreak={vm.summary?.streak?.currentStreak ?? 0}
        totalXp={vm.summary?.totalXp ?? 0}
      />

      {/* 7-Day Persisted Learning Activity (Relocated from Dashboard 2.0) */}
      <WeeklyActivityChart
        activeLanguage={vm.activeLanguage}
        weeklyActivity={weeklyActivity}
        isLoading={vm.isLoading}
      />

      {/* Unified 4-Skill Readiness & Personalized Next-Step Recommendations */}
      {vm.user && !vm.isLoading && (
        <LearnerAnalyticsPanel
          language={vm.activeLanguage}
          summary={vm.summary}
          dueSrsCount={vm.dueSrsCount}
          preloadedSkillLogs={vm.skillLogs}
        />
      )}

      {/* Exam-only Graded Skill Breakdown + Weakest Skill Action Card */}
      <GradedExamSkillsCard
        activeLanguage={vm.activeLanguage}
        isAuthenticated={Boolean(vm.user)}
        isLoading={vm.isLoading}
        skillSummaries={vm.skillSummaries}
        weakestSkill={vm.weakestGradedSkill}
      />

      {/* Visual Score Progression Chart + Clickable Graded Attempt Rows */}
      <ExamScoreTrendCard
        activeLanguage={vm.activeLanguage}
        isAuthenticated={Boolean(vm.user)}
        isLoading={vm.isLoading}
        timeline={vm.timeline}
        latestDelta={vm.examOverview.latestDelta}
      />
    </div>
  );
}

function AnalyticsPageFallback() {
  return (
    <div className="space-y-6 pb-10" role="status" aria-label="Đang tải Phân tích năng lực">
      <div className="h-36 rounded-2xl border border-slate-200 bg-white animate-pulse" />
      <div className="h-64 rounded-2xl border border-slate-200 bg-white animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="h-48 rounded-2xl border border-slate-200 bg-white animate-pulse" />
        <div className="h-48 rounded-2xl border border-slate-200 bg-white animate-pulse" />
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <Suspense fallback={<AnalyticsPageFallback />}>
      <AnalyticsHubContent />
    </Suspense>
  );
}
