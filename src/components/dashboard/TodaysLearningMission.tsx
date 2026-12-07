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
  fallbackSrsDue: number;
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
  fallbackSrsDue,
  onSelectLanguage,
  onRetry,
}: TodaysLearningMissionProps) {
  return (
    <section aria-labelledby="dashboard-mission-heading" className="space-y-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-0.5">
        <div>
          <h2
            id="dashboard-mission-heading"
            className="text-sm font-bold text-slate-900 tracking-tight"
          >
            Nhiệm vụ học hôm nay
          </h2>
          <p className="text-xs text-slate-500">
            Phiên học 5 bước có hướng dẫn — tách biệt với lộ trình tự học khóa học bên dưới.
          </p>
        </div>
      </div>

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
        fallbackSrsDue={fallbackSrsDue}
        onSelectLanguage={onSelectLanguage}
      />
    </section>
  );
}
