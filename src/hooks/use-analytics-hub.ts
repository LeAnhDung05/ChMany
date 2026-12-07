"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useLearnerShellStore } from "@/stores/learner-shell-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import {
  browserLearningClient,
  type LearningSummaryResponse,
} from "@/lib/db/browser-learning-client";
import {
  classifyPersistenceError,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";
import { summarizeExamSkills } from "@/lib/analytics-summary";
import {
  buildExamScoreTimeline,
  computeExamOverviewStats,
  getWeakestGradedSkill,
} from "@/lib/analytics/analytics-view-selectors";
import type { SkillPracticeLogRecord } from "@/app/api/skills/practice-log/route";
import type { ExamResult } from "@/types";

export function useAnalyticsHub() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();

  const [summary, setSummary] = useState<LearningSummaryResponse | null>(null);
  const [skillLogs, setSkillLogs] = useState<SkillPracticeLogRecord[]>([]);
  const [dueSrsCount, setDueSrsCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [statusInfo, setStatusInfo] = useState<PersistenceStatusInfo>({ state: "idle" });
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    async function load() {
      if (!user) {
        setSummary(null);
        setSkillLogs([]);
        setDueSrsCount(0);
        setStatusInfo({ state: "idle" });
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setStatusInfo({ state: "syncing", message: "Đang tải dữ liệu phân tích học tập..." });

      try {
        const [summaryData, logsData, srsQueue] = await Promise.all([
          browserLearningClient.getLearningSummary(),
          fetch(`/api/skills/practice-log?lang=${activeLanguage}`, {
            credentials: "include",
            cache: "no-store",
          })
            .then((res) => (res.ok ? res.json() : { logs: [] }))
            .then((json: { logs?: SkillPracticeLogRecord[] }) =>
              Array.isArray(json.logs) ? json.logs : []
            )
            .catch(() => [] as SkillPracticeLogRecord[]),
          browserLearningClient.getSrsQueue(activeLanguage).catch(() => []),
        ]);

        if (!isCurrent) return;
        setSummary(summaryData);
        setSkillLogs(logsData);
        setDueSrsCount(srsQueue.length);
        if (summaryData && user?.id) {
          useLearnerShellStore.getState().hydrateStats({
            userId: user.id,
            totalXp: summaryData.totalXp ?? 0,
            currentStreak: summaryData.streak?.currentStreak ?? 0,
            completedLessonsCount: (summaryData.lessonProgressDetails ?? []).filter(
              (d) => d.isCompleted
            ).length,
            dueSrsCount: srsQueue.length,
            loaded: true,
          });
        }
        setStatusInfo({ state: "idle" });
      } catch (err) {
        if (!isCurrent) return;
        setSummary(null);
        setSkillLogs([]);
        setDueSrsCount(0);
        setStatusInfo(classifyPersistenceError(err));
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    void load();
    return () => {
      isCurrent = false;
    };
  }, [user, activeLanguage, reloadNonce]);

  const languageExamResults: ExamResult[] = useMemo(
    () => (summary?.examResults ?? []).filter((r) => r.languageCode === activeLanguage),
    [summary, activeLanguage]
  );

  const examOverview = useMemo(
    () => computeExamOverviewStats(languageExamResults, activeLanguage),
    [languageExamResults, activeLanguage]
  );

  const skillSummaries = useMemo(
    () => summarizeExamSkills(languageExamResults, activeLanguage),
    [languageExamResults, activeLanguage]
  );

  const weakestGradedSkill = useMemo(
    () => getWeakestGradedSkill(skillSummaries),
    [skillSummaries]
  );

  const timeline = useMemo(
    () => buildExamScoreTimeline(languageExamResults, activeLanguage),
    [languageExamResults, activeLanguage]
  );

  const retryLoad = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  return {
    user,
    activeLanguage,
    setActiveLanguage,
    summary,
    skillLogs,
    dueSrsCount,
    isLoading,
    statusInfo,
    retryLoad,
    languageExamResults,
    examOverview,
    skillSummaries,
    weakestGradedSkill,
    timeline,
  };
}
