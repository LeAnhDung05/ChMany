"use client";

import { useState, useEffect, useCallback } from "react";
import type { LanguageCode, TodayLearningPlanResponse } from "@/types";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import {
  classifyPersistenceError,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";
import { studentDataReadiness } from "@/config/student-data-readiness";
import { useAuthStore } from "@/stores/auth-store";

/**
 * P1-01 Guarantee:
 * - On initial mount, fetches `GET /api/learning-loop/today` WITHOUT `?language=`,
 *   allowing the server's timezone-aware `recommendDailyLanguage()` (or today's
 *   already-started locked session) to determine the opening language.
 * - Never lets persisted Zustand `activeLanguage` override initial daily rotation.
 * - Only passes `?language=` when the learner explicitly chooses a language via `selectLanguage()`.
 */
export function useTodayLearningPlan() {
  const { user } = useAuthStore();
  const [plan, setPlan] = useState<TodayLearningPlanResponse | null>(null);
  const [explicitLanguage, setExplicitLanguage] = useState<LanguageCode | null>(null);
  const [loading, setLoading] = useState(true);
  const [persistenceStatus, setPersistenceStatus] = useState<PersistenceStatusInfo>({
    state: "idle",
  });

  const reload = useCallback(
    async (overrideLanguage?: LanguageCode | null) => {
      if (!user || !studentDataReadiness.durablePersistence) {
        setPlan(null);
        setLoading(false);
        return null;
      }

      setLoading(true);
      try {
        const effectiveOverride =
          overrideLanguage !== undefined ? overrideLanguage : explicitLanguage;
        const data = await browserLearningClient.getTodayLearningPlan(
          effectiveOverride ?? undefined
        );
        setPlan(data);
        setPersistenceStatus({ state: "idle" });
        return data;
      } catch (err) {
        setPersistenceStatus(classifyPersistenceError(err));
        return null;
      } finally {
        setLoading(false);
      }
    },
    [user, explicitLanguage]
  );

  const selectLanguage = useCallback(
    async (lang: LanguageCode) => {
      if (plan?.languageLockedForToday) {
        return plan;
      }
      setExplicitLanguage(lang);
      return reload(lang);
    },
    [plan, reload]
  );

  useEffect(() => {
    void reload(null);
    // Run on user change only; manual overrides go through selectLanguage()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  return {
    plan,
    explicitLanguage,
    loading,
    persistenceStatus,
    reload,
    selectLanguage,
  };
}
