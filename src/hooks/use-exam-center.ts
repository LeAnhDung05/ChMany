"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { browserCatalogClient } from "@/lib/db/browser-catalog-client";
import { isUserPro } from "@/lib/subscription";
import {
  filterExaminations,
  getExamLevelFilterOptions,
  getExamTrackFilterOptions,
  indexLearnerExamStatus,
} from "@/lib/exams/exam-center-selectors";
import type { ExamAttempt, Examination, ExamResult } from "@/types";

export interface ExamUpgradePromptState {
  open: boolean;
  reason?: string;
  level?: string;
}

export function useExamCenter() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const searchParams = useSearchParams();

  const paramLevel = searchParams.get("level") ?? "";
  const paramTrack = searchParams.get("track") ?? "";

  const [selectedLevel, setSelectedLevel] = useState<string>(paramLevel || "all");
  const [selectedTrack, setSelectedTrack] = useState<string>(paramTrack || "all");
  const [exams, setExams] = useState<Examination[]>([]);
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [results, setResults] = useState<ExamResult[]>([]);
  const [isLoadingExams, setIsLoadingExams] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [showExamGuide, setShowExamGuide] = useState(false);
  const [upgradePrompt, setUpgradePrompt] = useState<ExamUpgradePromptState>({ open: false });

  const hasPro = isUserPro(user);

  // Sync URL filter params cleanly when language or query changes
  useEffect(() => {
    setSelectedLevel(paramLevel || "all");
    setSelectedTrack(paramTrack || "all");
  }, [activeLanguage, paramLevel, paramTrack]);

  // Load published exams for active language
  useEffect(() => {
    let isCurrent = true;

    async function loadExams() {
      setIsLoadingExams(true);
      setLoadError(null);
      try {
        const data = await browserCatalogClient.getPublishedExaminations(activeLanguage);
        if (!isCurrent) return;
        setExams(data);
      } catch (err) {
        if (!isCurrent) return;
        setExams([]);
        setLoadError(
          err instanceof Error
            ? err.message
            : "Không thể tải danh sách đề thi thử lúc này. Vui lòng thử lại."
        );
      } finally {
        if (isCurrent) setIsLoadingExams(false);
      }
    }

    void loadExams();
    return () => {
      isCurrent = false;
    };
  }, [activeLanguage, reloadNonce]);

  // Enrich with learner's own attempts & results (single request to /api/exams/attempts)
  useEffect(() => {
    let isCurrent = true;

    async function loadPersonalStatus() {
      if (!user) {
        setAttempts([]);
        setResults([]);
        return;
      }
      try {
        const res = await fetch("/api/exams/attempts", {
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok) return;
        const json = (await res.json()) as {
          attempts?: ExamAttempt[];
          results?: ExamResult[];
        };
        if (!isCurrent) return;
        setAttempts(Array.isArray(json.attempts) ? json.attempts : []);
        setResults(Array.isArray(json.results) ? json.results : []);
      } catch {
        // Non-blocking enrichment: catalog still works cleanly
      }
    }

    void loadPersonalStatus();
    return () => {
      isCurrent = false;
    };
  }, [user, reloadNonce]);

  const trackFilterOptions = useMemo(
    () => getExamTrackFilterOptions(activeLanguage),
    [activeLanguage]
  );

  const levelFilterOptions = useMemo(
    () => getExamLevelFilterOptions(activeLanguage, selectedTrack),
    [activeLanguage, selectedTrack]
  );

  const filteredExams = useMemo(
    () => filterExaminations(exams, { track: selectedTrack, level: selectedLevel }),
    [exams, selectedTrack, selectedLevel]
  );

  const statusIndex = useMemo(
    () =>
      indexLearnerExamStatus({
        exams,
        attempts,
        results,
        language: activeLanguage,
      }),
    [exams, attempts, results, activeLanguage]
  );

  const handleSelectTrack = useCallback((track: string) => {
    setSelectedTrack(track);
    setSelectedLevel("all");
  }, []);

  const handleResetFilters = useCallback(() => {
    setSelectedTrack("all");
    setSelectedLevel("all");
  }, []);

  const retryLoad = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  return {
    user,
    hasPro,
    activeLanguage,
    setActiveLanguage,
    // Filters
    selectedTrack,
    handleSelectTrack,
    selectedLevel,
    setSelectedLevel,
    handleResetFilters,
    trackFilterOptions,
    levelFilterOptions,
    // Data
    exams,
    filteredExams,
    statusIndex,
    isLoadingExams,
    loadError,
    retryLoad,
    // UI state
    showExamGuide,
    setShowExamGuide,
    upgradePrompt,
    setUpgradePrompt,
  };
}
