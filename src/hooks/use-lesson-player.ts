"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import type { Course, LanguageCode, Lesson, Profile } from "@/types";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { studentDataReadiness } from "@/config/student-data-readiness";
import {
  classifyPersistenceError,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";
import {
  hydrateCompletedBlocksFromProgress,
  type LessonLoadOutcome,
  type SiblingLessonRef,
} from "@/lib/lessons/lesson-player-selectors";
import {
  calculateSyncRetryDelayMs,
  clearQueuedLessonProgress,
  getQueuedLessonProgress,
  MAX_AUTO_SYNC_RETRIES,
  mergePendingLessonProgress,
  saveQueuedLessonProgress,
  type PendingLessonProgressEntry,
} from "@/lib/lessons/lesson-progress-queue";

interface UseLessonPlayerParams {
  lessonId: string;
  user: Profile | null;
  onSyncLanguage: (lang: LanguageCode) => void;
}

async function fetchLessonWithOutcome(lessonId: string): Promise<LessonLoadOutcome> {
  try {
    const res = await fetch(`/api/catalog/lessons/${encodeURIComponent(lessonId)}`, {
      credentials: "include",
      cache: "no-store",
    });
    const body = (await res.json().catch(() => ({}))) as {
      lesson?: Lesson;
      course?: Course | null;
      siblingLessons?: SiblingLessonRef[];
      error?: string;
      code?: string;
    };

    if (res.ok && body.lesson) {
      return {
        status: "ready",
        lesson: body.lesson,
        course: body.course ?? null,
        siblingLessons: Array.isArray(body.siblingLessons) ? body.siblingLessons : [],
      };
    }

    if (res.status === 403 && body.code === "PRO_REQUIRED") {
      return {
        status: "pro_required",
        message:
          body.error ||
          "Bài học này thuộc gói Pro Vĩnh Viễn. Vui lòng nâng cấp để mở khóa toàn bộ nội dung.",
      };
    }

    if (res.status === 401) {
      return {
        status: "unauthorized",
        message: body.error || "Vui lòng đăng nhập để truy cập bài học này và lưu tiến độ.",
      };
    }

    if (res.status === 404) {
      return {
        status: "not_found",
        message: body.error || "Không tìm thấy bài học hoặc bài học chưa được xuất bản.",
      };
    }

    return {
      status: "error",
      message: body.error || "Không thể tải nội dung bài học lúc này. Vui lòng thử lại.",
    };
  } catch {
    return {
      status: "error",
      message: "Mất kết nối mạng hoặc không thể tiếp cận máy chủ ChMany. Vui lòng thử lại.",
    };
  }
}

export function useLessonPlayer({
  lessonId,
  user,
  onSyncLanguage,
}: UseLessonPlayerParams) {
  const [outcome, setOutcome] = useState<LessonLoadOutcome | null>(null);
  const [loading, setLoading] = useState(true);

  const [isCompleted, setIsCompleted] = useState(false);
  const [completedBlockIds, setCompletedBlockIds] = useState<Record<string, boolean>>({});
  const [initialFocusIndex, setInitialFocusIndex] = useState(0);

  const [notes, setNotes] = useState("");
  const [notesSavedLabel, setNotesSavedLabel] = useState<string | null>(null);
  const [isSavingNotes, setIsSavingNotes] = useState(false);

  const [isMarkingComplete, setIsMarkingComplete] = useState(false);
  const [masteryXpAwarded, setMasteryXpAwarded] = useState(false);
  const [isClaimingMasteryXp, setIsClaimingMasteryXp] = useState(false);
  const [persistenceStatus, setPersistenceStatus] = useState<PersistenceStatusInfo>({
    state: "idle",
  });

  const requestCounterRef = useRef(0);
  const partialSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const syncInFlightRef = useRef(false);
  const pendingPartialSyncRef = useRef<PendingLessonProgressEntry | null>(null);

  const flushPendingPartialSync = useCallback(() => {
    const pending = pendingPartialSyncRef.current;
    if (!pending || syncInFlightRef.current) return;

    if (partialSaveTimerRef.current) {
      clearTimeout(partialSaveTimerRef.current);
      partialSaveTimerRef.current = null;
    }
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }

    syncInFlightRef.current = true;
    const snapshotToSend: PendingLessonProgressEntry = { ...pending };

    void browserLearningClient
      .saveLessonProgress(snapshotToSend.lessonId, {
        isCompleted: false,
        completionPercent: snapshotToSend.completionPercent,
        lastBlockIndex: snapshotToSend.lastBlockIndex,
      })
      .then(() => {
        syncInFlightRef.current = false;
        const currentPending = pendingPartialSyncRef.current;
        // Clear pending snapshot only if no newer progress arrived while request was in flight
        if (
          currentPending &&
          currentPending.lessonId === snapshotToSend.lessonId &&
          currentPending.completionPercent <= snapshotToSend.completionPercent &&
          currentPending.lastBlockIndex <= snapshotToSend.lastBlockIndex
        ) {
          pendingPartialSyncRef.current = null;
          clearQueuedLessonProgress(snapshotToSend.lessonId);
          setPersistenceStatus({
            state: "saved",
            message: "Đã đồng bộ tiến độ học dở lên máy chủ.",
            updatedAt: new Date().toISOString(),
          });
        } else if (currentPending) {
          // Newer snapshot arrived during in-flight save — flush it next
          flushPendingPartialSync();
        }
      })
      .catch((err) => {
        syncInFlightRef.current = false;
        const nextAttempt = snapshotToSend.attemptCount + 1;
        const retained = mergePendingLessonProgress(pendingPartialSyncRef.current, {
          lessonId: snapshotToSend.lessonId,
          completionPercent: snapshotToSend.completionPercent,
          lastBlockIndex: snapshotToSend.lastBlockIndex,
          attemptCount: nextAttempt,
        });
        pendingPartialSyncRef.current = retained;
        saveQueuedLessonProgress(retained);

        const classified = classifyPersistenceError(err);
        if (nextAttempt <= MAX_AUTO_SYNC_RETRIES) {
          const delayMs = calculateSyncRetryDelayMs(nextAttempt);
          setPersistenceStatus({
            ...classified,
            message: `${classified.message || "Chưa thể đồng bộ tiến độ bài học."} Đã lưu tạm cục bộ và sẽ tự thử lại (${nextAttempt}/${MAX_AUTO_SYNC_RETRIES})...`,
          });
          retryTimerRef.current = setTimeout(() => {
            flushPendingPartialSync();
          }, delayMs);
        } else {
          setPersistenceStatus({
            ...classified,
            message:
              "Tiến độ học dở đã được giữ an toàn trong bộ nhớ cục bộ và sẽ tự đồng bộ lại khi kết nối ổn định.",
          });
        }
      });
  }, []);

  const load = useCallback(async () => {
    const reqId = ++requestCounterRef.current;
    setLoading(true);
    setMasteryXpAwarded(false);
    setNotesSavedLabel(null);
    setPersistenceStatus({ state: "idle" });

    const fetched = await fetchLessonWithOutcome(lessonId);
    if (reqId !== requestCounterRef.current) return;

    setOutcome(fetched);

    if (fetched.status !== "ready") {
      setIsCompleted(false);
      setCompletedBlockIds({});
      setInitialFocusIndex(0);
      setLoading(false);
      return;
    }

    const lang = fetched.lesson.languageCode ?? fetched.course?.languageCode;
    if (lang === "de" || lang === "zh") {
      onSyncLanguage(lang);
    }

    // Render lesson immediately once catalog resolves
    setLoading(false);

    const lessonBlocks = fetched.lesson.blocks ?? [];

    if (user && studentDataReadiness.durablePersistence) {
      setPersistenceStatus({
        state: "syncing",
        message: "Đang đồng bộ tiến độ bài học từ máy chủ...",
      });
      try {
        const detail = await browserLearningClient.getLessonProgressDetail(lessonId);
        if (reqId !== requestCounterRef.current) return;

        setIsCompleted(Boolean(detail?.isCompleted));
        const queuedOffline = getQueuedLessonProgress(lessonId);
        const mergedDetail =
          queuedOffline && !detail?.isCompleted
            ? {
                ...(detail ?? {
                  lessonId,
                  isCompleted: false,
                  completionPercent: 0,
                  lastBlockIndex: 0,
                }),
                completionPercent: Math.max(
                  detail?.completionPercent ?? 0,
                  queuedOffline.completionPercent
                ),
                lastBlockIndex: Math.max(
                  detail?.lastBlockIndex ?? 0,
                  queuedOffline.lastBlockIndex
                ),
              }
            : detail;
        const restored = hydrateCompletedBlocksFromProgress(lessonBlocks, mergedDetail);
        setCompletedBlockIds(restored.completedMap);
        setInitialFocusIndex(restored.initialFocusIndex);

        if (queuedOffline && !detail?.isCompleted) {
          pendingPartialSyncRef.current = { ...queuedOffline, attemptCount: 0 };
          flushPendingPartialSync();
        } else if (detail?.isCompleted) {
          clearQueuedLessonProgress(lessonId);
        }

        if (detail?.notesText) {
          setNotes(detail.notesText);
        } else {
          setNotes("");
          try {
            const legacyNote = localStorage.getItem(`lesson_notes_${lessonId}`);
            if (legacyNote) {
              setNotes(legacyNote);
              await browserLearningClient.migrateLocalLearningState({
                lessonNotes: { [lessonId]: legacyNote },
              });
              localStorage.removeItem(`lesson_notes_${lessonId}`);
            }
          } catch {}
        }

        setPersistenceStatus({ state: "idle" });
      } catch (err) {
        if (reqId !== requestCounterRef.current) return;
        setPersistenceStatus(classifyPersistenceError(err));
      }
    } else {
      setIsCompleted(false);
      setCompletedBlockIds({});
      setInitialFocusIndex(0);
      try {
        const savedNotes = localStorage.getItem(`lesson_notes_${lessonId}`);
        setNotes(savedNotes ?? "");
      } catch {
        setNotes("");
      }
    }
  }, [lessonId, user, onSyncLanguage, flushPendingPartialSync]);

  useEffect(() => {
    void load();
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        flushPendingPartialSync();
      }
    };
    const handleOnline = () => {
      const queued = pendingPartialSyncRef.current ?? getQueuedLessonProgress(lessonId);
      if (queued) {
        pendingPartialSyncRef.current = { ...queued, attemptCount: 0 };
        flushPendingPartialSync();
      }
    };
    window.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("online", handleOnline);
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
      flushPendingPartialSync();
    };
  }, [load, flushPendingPartialSync, lessonId]);

  const schedulePartialProgressSync = useCallback(
    (nextMap: Record<string, boolean>, blocks: Lesson["blocks"], explicitBlockIndex?: number) => {
      if (!user || !studentDataReadiness.durablePersistence || isCompleted) return;
      const list = blocks ?? [];
      if (list.length === 0) return;

      let doneCount = 0;
      let highestIdx = explicitBlockIndex ?? 0;
      list.forEach((b, idx) => {
        if (nextMap[b.id]) {
          doneCount += 1;
          if (idx > highestIdx) highestIdx = idx;
        }
      });

      const pct = Math.min(
        99,
        Math.max(
          Math.round((doneCount / list.length) * 100),
          explicitBlockIndex !== undefined && explicitBlockIndex > 0
            ? Math.round(((explicitBlockIndex + 1) / list.length) * 100)
            : 0
        )
      );
      if (pct <= 0) return;

      const merged = mergePendingLessonProgress(pendingPartialSyncRef.current, {
        lessonId,
        completionPercent: pct,
        lastBlockIndex: highestIdx,
        attemptCount: 0,
      });
      pendingPartialSyncRef.current = merged;
      saveQueuedLessonProgress(merged);

      if (partialSaveTimerRef.current) {
        clearTimeout(partialSaveTimerRef.current);
      }

      partialSaveTimerRef.current = setTimeout(() => {
        flushPendingPartialSync();
      }, 400);
    },
    [user, isCompleted, lessonId, flushPendingPartialSync]
  );

  const syncFocusStep = useCallback(
    (blockIndex: number) => {
      if (outcome?.status !== "ready") return;
      schedulePartialProgressSync(completedBlockIds, outcome.lesson.blocks, blockIndex);
    },
    [outcome, completedBlockIds, schedulePartialProgressSync]
  );

  const markBlockCompleted = useCallback(
    (blockId: string, done: boolean) => {
      setCompletedBlockIds((prev) => {
        if (Boolean(prev[blockId]) === done) return prev;
        const next = { ...prev, [blockId]: done };
        if (outcome?.status === "ready") {
          schedulePartialProgressSync(next, outcome.lesson.blocks);
        }
        return next;
      });
    },
    [outcome, schedulePartialProgressSync]
  );

  const toggleBlockCompleted = useCallback(
    (blockId: string) => {
      setCompletedBlockIds((prev) => {
        const next = { ...prev, [blockId]: !prev[blockId] };
        if (outcome?.status === "ready") {
          schedulePartialProgressSync(next, outcome.lesson.blocks);
        }
        return next;
      });
    },
    [outcome, schedulePartialProgressSync]
  );

  const handleSaveNotes = useCallback(async () => {
    const activeLesson = outcome?.status === "ready" ? outcome.lesson : null;
    if (user && studentDataReadiness.durablePersistence && activeLesson) {
      setIsSavingNotes(true);
      setPersistenceStatus({
        state: "saving",
        message: "Đang lưu ghi chú bài học lên máy chủ...",
      });
      try {
        await browserLearningClient.saveLessonProgress(activeLesson.id, {
          isCompleted,
          notesText: notes,
        });
        setNotesSavedLabel("Đã lưu lên máy chủ");
        setPersistenceStatus({
          state: "saved",
          message: "Đã lưu ghi chú lên máy chủ.",
          updatedAt: new Date().toISOString(),
        });
        setTimeout(() => setNotesSavedLabel(null), 2500);
      } catch (err) {
        setNotesSavedLabel(null);
        setPersistenceStatus(classifyPersistenceError(err));
      } finally {
        setIsSavingNotes(false);
      }
      return;
    }

    try {
      localStorage.setItem(`lesson_notes_${lessonId}`, notes);
      setNotesSavedLabel("Đã lưu tạm trên trình duyệt (đăng nhập để đồng bộ)");
      setTimeout(() => setNotesSavedLabel(null), 2500);
    } catch {}
  }, [outcome, user, isCompleted, notes, lessonId]);

  const handleMarkCompleted = useCallback(async () => {
    const activeLesson = outcome?.status === "ready" ? outcome.lesson : null;
    if (!user || !activeLesson || !studentDataReadiness.durablePersistence || isMarkingComplete) {
      return;
    }

    if (partialSaveTimerRef.current) {
      clearTimeout(partialSaveTimerRef.current);
      partialSaveTimerRef.current = null;
    }
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
    pendingPartialSyncRef.current = null;

    setIsMarkingComplete(true);
    setPersistenceStatus({
      state: "saving",
      message: "Đang lưu tiến độ hoàn thành bài học lên máy chủ...",
    });

    try {
      await browserLearningClient.saveLessonProgress(activeLesson.id, {
        isCompleted: true,
        completionPercent: 100,
        lastBlockIndex: Math.max(0, (activeLesson.blocks?.length ?? 1) - 1),
        notesText: notes || undefined,
      });

      setIsCompleted(true);
      clearQueuedLessonProgress(activeLesson.id);
      const allDone: Record<string, boolean> = {};
      for (const b of activeLesson.blocks ?? []) allDone[b.id] = true;
      setCompletedBlockIds(allDone);

      setPersistenceStatus({
        state: "saved",
        message: "Đã lưu hoàn thành bài học và cộng XP lên máy chủ.",
        updatedAt: new Date().toISOString(),
      });

      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
      });
    } catch (err) {
      setPersistenceStatus(classifyPersistenceError(err));
    } finally {
      setIsMarkingComplete(false);
    }
  }, [outcome, user, isMarkingComplete, notes]);

  const handleClaimMasteryXp = useCallback(
    async (quizCount: number) => {
      const activeLesson = outcome?.status === "ready" ? outcome.lesson : null;
      if (
        !user ||
        !activeLesson ||
        !studentDataReadiness.durablePersistence ||
        masteryXpAwarded ||
        isClaimingMasteryXp
      ) {
        return;
      }

      setIsClaimingMasteryXp(true);
      try {
        const todayIso = new Date().toISOString().slice(0, 10);
        await browserLearningClient.awardPracticeXp({
          amount: 15,
          source: "practice_activity",
          descriptionVi: `Hoàn thành Tổng ôn Phản xạ bài học: ${activeLesson.titleVi}`,
          idempotencyKey: `lesson_mastery:${activeLesson.id}:${todayIso}`,
          metadata: {
            lessonId: activeLesson.id,
            quizCount,
          },
        });
        setMasteryXpAwarded(true);
        confetti({
          particleCount: 55,
          spread: 55,
          origin: { y: 0.75 },
        });
      } catch (err) {
        setPersistenceStatus(classifyPersistenceError(err));
      } finally {
        setIsClaimingMasteryXp(false);
      }
    },
    [outcome, user, masteryXpAwarded, isClaimingMasteryXp]
  );

  return {
    outcome,
    loading,
    isCompleted,
    completedBlockIds,
    initialFocusIndex,
    notes,
    setNotes,
    notesSavedLabel,
    isSavingNotes,
    isMarkingComplete,
    masteryXpAwarded,
    isClaimingMasteryXp,
    persistenceStatus,
    reload: load,
    markBlockCompleted,
    toggleBlockCompleted,
    syncFocusStep,
    handleSaveNotes,
    handleMarkCompleted,
    handleClaimMasteryXp,
  };
}
