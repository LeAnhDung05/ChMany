"use client";

import type { LanguageCode, TodayLearningPlanResponse } from "@/types";
import { TodayLearningPanel } from "@/components/learning-loop/TodayLearningPanel";
import {
  PersistenceStatusBanner,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";

interface TodaysLearningMissionProps {
  plan: TodayLearningPlanResponse | null;
  explicitLanguage: LanguageCode | null;
  loading: boolean;
  persistenceStatus: PersistenceStatusInfo;
  fallbackLanguage: LanguageCode;
  fallbackTitle?: string | null;
  fallbackFreeHref?: string | null;
  fallbackMinutes: number;
  onSelectLanguage: (lang: LanguageCode) => void;
  onRetry: () => void;
}

export function TodaysLearningMission({
  plan,
  explicitLanguage,
  loading,
  persistenceStatus,
  fallbackLanguage,
  fallbackTitle,
  fallbackFreeHref,
  fallbackMinutes,
  onSelectLanguage,
  onRetry,
}: TodaysLearningMissionProps) {
  return (
    <section aria-labelledby="dashboard-mission-heading" className="space-y-2.5">
      <h1 id="dashboard-mission-heading" className="sr-only">Nhiệm vụ học hôm nay</h1>
      {persistenceStatus.state !== "idle" && persistenceStatus.state !== "syncing" && (
        <PersistenceStatusBanner status={persistenceStatus} onRetry={onRetry} compact />
      )}

      {plan?.schemaWarningVi && (
        <div
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-900"
        >
          {plan.schemaWarningVi}
        </div>
      )}

      <TodayLearningPanel
        plan={plan}
        explicitLanguage={explicitLanguage}
        loading={loading}
        fallbackLanguage={fallbackLanguage}
        fallbackTitle={fallbackTitle}
        fallbackFreeHref={fallbackFreeHref}
        fallbackMinutes={fallbackMinutes}
        onSelectLanguage={onSelectLanguage}
      />
    </section>
  );
}
