"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type {
  GuidedLearningSession,
  GuidedStepKey,
  LanguageCode,
  ReviewRating,
  TodayLearningPlanResponse,
  VocabularyReview,
} from "@/types";
import { GUIDED_STEP_ORDER, type GuidedPracticeAnswers } from "@/lib/learning-loop/types";
import {
  buildPayloadFromBeginnerStep,
  buildPayloadFromLesson,
  findBeginnerStepById,
  type GuidedStepPayload,
} from "@/lib/learning-loop/step-content-builder";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { browserCatalogClient } from "@/lib/db/browser-catalog-client";
import {
  classifyPersistenceError,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";

export interface GuidedCompletionSummary {
  completedCount: number;
  skippedCount: number;
  isFullCompletion: boolean;
  xpAwarded: number;
  elapsedSeconds: number;
  practiceCorrect: number | null;
  practiceTotal: number;
  srsReviewedCount: number | null;
}

function getFirstUnresolvedStep(session: GuidedLearningSession | null): GuidedStepKey {
  if (!session) return "learn";
  for (const key of GUIDED_STEP_ORDER) {
    const st = session.steps[key]?.status;
    if (st === "pending" || st === "in_progress") return key;
  }
  return "recall";
}

export function useGuidedLearningSession(initialLanguage?: LanguageCode) {
  const [todayPlan, setTodayPlan] = useState<TodayLearningPlanResponse | null>(null);
  const [session, setSession] = useState<GuidedLearningSession | null>(null);
  const [payload, setPayload] = useState<GuidedStepPayload | null>(null);
  const [srsQueue, setSrsQueue] = useState<VocabularyReview[]>([]);
  const [activeStep, setActiveStep] = useState<GuidedStepKey>("learn");
  const [isPaused, setIsPaused] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [loading, setLoading] = useState(true);
  const [savingStep, setSavingStep] = useState(false);
  const [persistenceStatus, setPersistenceStatus] = useState<PersistenceStatusInfo>({
    state: "idle",
  });
  const [completionSummary, setCompletionSummary] = useState<GuidedCompletionSummary | null>(null);
  const [practiceAnswers, setPracticeAnswers] = useState<GuidedPracticeAnswers>();
  const [srsReviewedCount, setSrsReviewedCount] = useState(0);

  const stepEnteredAtRef = useRef<number>(Date.now());

  const loadContentForSession = useCallback(
    async (
      languageCode: LanguageCode,
      contentType: "beginner_step" | "lesson",
      contentRef: string
    ): Promise<GuidedStepPayload> => {
      if (contentType === "beginner_step") {
        const step =
          findBeginnerStepById(languageCode, contentRef);
        if (!step) throw new Error("Không tìm thấy bước học đã lưu.");
        return buildPayloadFromBeginnerStep(step);
      }

      const detail = await browserCatalogClient.getLessonById(contentRef);
      const lesson = detail?.lesson ?? null;
      if (lesson && (!lesson.languageCode || lesson.languageCode === languageCode)) {
        return buildPayloadFromLesson(lesson, languageCode);
      }

      throw new Error("Chưa thể tải đúng bài học đã lưu. Vui lòng thử lại.");
    },
    []
  );

  const initializeSession = useCallback(
    async (languageOverride?: LanguageCode) => {
      setLoading(true);
      setCompletionSummary(null);
      setPersistenceStatus({ state: "syncing", message: "Đang tải phiên học 5 bước..." });

      try {
        const plan = await browserLearningClient.getTodayLearningPlan(
          languageOverride ?? initialLanguage
        );
        setTodayPlan(plan);

        // P1-02: If a session already exists today, resume it directly (language locked for today).
        let activeSession: GuidedLearningSession;
        if (plan.session) {
          activeSession = plan.session;
        } else {
          const lang = languageOverride ?? plan.selectedLanguage;
          const sessionRes = await browserLearningClient.createOrResumeGuidedSession({
            languageCode: lang,
            contentType: plan.content.contentType,
            contentRef: plan.content.contentRef,
            targetMinutes: plan.targetMinutes,
          });
          activeSession = sessionRes.session;
          // Refresh plan lock state immediately after starting today's session
          setTodayPlan({
            ...plan,
            selectedLanguage: activeSession.languageCode,
            languageLockedForToday: true,
            lockedLanguageReasonVi: `Bạn đang học ${activeSession.languageCode === "de" ? "tiếng Đức" : "tiếng Trung"} hôm nay.`,
            session: activeSession,
          });
        }
        setSession(activeSession);
        setPracticeAnswers(undefined);
        const reviewedIds = new Set(plan.sessionReviewedIds);
        setSrsReviewedCount(reviewedIds.size);
        setElapsedSeconds(activeSession.elapsedSeconds);
        setActiveStep(getFirstUnresolvedStep(activeSession));
        stepEnteredAtRef.current = Date.now();

        const [builtPayload, queue] = await Promise.all([
          loadContentForSession(
            activeSession.languageCode,
            activeSession.contentType,
            activeSession.contentRef
          ),
          browserLearningClient
            .getSrsQueue(activeSession.languageCode)
            .catch(() => [] as VocabularyReview[]),
        ]);

        setPayload(builtPayload);
        const budget = Math.min(8, Math.max(2, Math.ceil(activeSession.targetMinutes / 4)));
        setSrsQueue(queue.filter(card => !reviewedIds.has(card.vocabularyId))
          .slice(0, Math.max(0, budget - reviewedIds.size)));

        if (activeSession.status === "completed") {
          const completedCount = GUIDED_STEP_ORDER.filter(
            (k) => activeSession.steps[k].status === "completed"
          ).length;
          const skippedCount = GUIDED_STEP_ORDER.filter(
            (k) => activeSession.steps[k].status === "skipped"
          ).length;
          setCompletionSummary({
            completedCount,
            skippedCount,
            isFullCompletion: completedCount === GUIDED_STEP_ORDER.length,
            xpAwarded: activeSession.xpAwarded,
            elapsedSeconds: activeSession.elapsedSeconds,
            practiceCorrect: activeSession.steps.practice.result?.correct ?? null,
            practiceTotal: activeSession.steps.practice.result?.total ?? 0,
            srsReviewedCount: plan.sessionReviewedIds ? reviewedIds.size : null,
          });
        }

        setPersistenceStatus({ state: "idle" });
      } catch (err) {
        setPersistenceStatus(classifyPersistenceError(err));
      } finally {
        setLoading(false);
      }
    },
    [initialLanguage, loadContentForSession]
  );

  useEffect(() => {
    void initializeSession();
  }, [initializeSession]);

  // Soft elapsed-time tracker (paused when user clicks "Tạm dừng" or session completed)
  useEffect(() => {
    if (loading || isPaused || !session || session.status === "completed") return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [loading, isPaused, session]);

  const goToStep = useCallback((step: GuidedStepKey) => {
    setActiveStep(step);
    stepEnteredAtRef.current = Date.now();
  }, []);

  const persistStepTransition = useCallback(
    async (
      stepKey: GuidedStepKey,
      stepStatus: "completed" | "skipped",
      options?: { autoAdvance?: boolean }
    ): Promise<GuidedLearningSession | null> => {
      if (!session) return null;
      setSavingStep(true);
      setPersistenceStatus({ state: "syncing", message: "Đang lưu tiến độ bước học..." });

      const stepSeconds = Math.max(
        1,
        Math.round((Date.now() - stepEnteredAtRef.current) / 1000)
      );

      try {
        const res = await browserLearningClient.updateGuidedSessionStep(session.id, {
          stepKey,
          stepStatus,
          ...(stepKey === "practice" && stepStatus === "completed" ? practiceAnswers : undefined),
          stepDurationSeconds: stepSeconds,
          elapsedSeconds,
        });
        setSession(res.session);
        setPersistenceStatus({ state: "saved", message: "Đã lưu tiến độ lên hệ thống." });

        if (options?.autoAdvance !== false) {
          const idx = GUIDED_STEP_ORDER.indexOf(stepKey);
          if (idx >= 0 && idx < GUIDED_STEP_ORDER.length - 1) {
            setActiveStep(GUIDED_STEP_ORDER[idx + 1]);
            stepEnteredAtRef.current = Date.now();
          }
        }
        return res.session;
      } catch (err) {
        setPersistenceStatus(classifyPersistenceError(err));
        return null;
      } finally {
        setSavingStep(false);
      }
    },
    [session, elapsedSeconds, practiceAnswers]
  );

  const recordSrsCard = useCallback(
    async (vocabularyId: string, rating: ReviewRating): Promise<boolean> => {
      if (!session) return false;
      try {
        await browserLearningClient.recordSrsReview(
          vocabularyId,
          rating,
          `guided:${session.id}:srs:${vocabularyId}`
        );
        setSrsReviewedCount((prev) => prev + 1);
        return true;
      } catch (err) {
        setPersistenceStatus(classifyPersistenceError(err));
        return false;
      }
    },
    [session]
  );

  const finishSession = useCallback(
    async (finalStepStatus: "completed" | "skipped" = "completed") => {
      if (!session) return;
      setSavingStep(true);
      setPersistenceStatus({ state: "syncing", message: "Đang hoàn tất và lưu phiên học..." });

      try {
        // Ensure final step ("recall") is persisted before completing
        const recallStatus = session.steps.recall.status;
        if (recallStatus === "pending" || recallStatus === "in_progress") {
          const stepSeconds = Math.max(
            1,
            Math.round((Date.now() - stepEnteredAtRef.current) / 1000)
          );
          const patched = await browserLearningClient.updateGuidedSessionStep(session.id, {
            stepKey: "recall",
            stepStatus: finalStepStatus,
            stepDurationSeconds: stepSeconds,
            elapsedSeconds,
          });
          setSession(patched.session);
        }

        const res = await browserLearningClient.completeGuidedSession(session.id, {
          elapsedSeconds,
        });
        setSession(res.session);
        setCompletionSummary({
          completedCount: res.completion.completedCount,
          skippedCount: res.completion.skippedCount,
          isFullCompletion: res.completion.isFullCompletion,
          xpAwarded: res.xpAwarded,
          elapsedSeconds: res.session.elapsedSeconds,
          practiceCorrect: res.session.steps.practice.result?.correct ?? null,
          practiceTotal: res.session.steps.practice.result?.total ?? 0,
          srsReviewedCount,
        });
        setPersistenceStatus({ state: "saved", message: "Đã hoàn thành và lưu phiên học!" });
      } catch (err) {
        setPersistenceStatus(classifyPersistenceError(err));
      } finally {
        setSavingStep(false);
      }
    },
    [session, elapsedSeconds, srsReviewedCount]
  );

  return {
    todayPlan,
    session,
    payload,
    srsQueue,
    activeStep,
    isPaused,
    setIsPaused,
    elapsedSeconds,
    loading,
    savingStep,
    persistenceStatus,
    completionSummary,
    setPracticeAnswers,
    srsReviewedCount,
    initializeSession,
    goToStep,
    persistStepTransition,
    recordSrsCard,
    finishSession,
  };
}
