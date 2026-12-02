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

export function useTodayLearningPlan(preferredLanguage?: LanguageCode) {
  const { user } = useAuthStore();
  const [plan, setPlan] = useState<TodayLearningPlanResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [persistenceStatus, setPersistenceStatus] = useState<PersistenceStatusInfo>({
    state: "idle",
  });

  const reload = useCallback(
    async (overrideLanguage?: LanguageCode) => {
      if (!user || !studentDataReadiness.durablePersistence) {
        setPlan(null);
        setLoading(false);
        return null;
      }

      setLoading(true);
      try {
        const lang = overrideLanguage ?? preferredLanguage;
        const data = await browserLearningClient.getTodayLearningPlan(lang);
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
    [user, preferredLanguage]
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  return {
    plan,
    loading,
    persistenceStatus,
    reload,
  };
}
