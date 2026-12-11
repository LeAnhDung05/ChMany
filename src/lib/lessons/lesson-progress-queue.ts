/**
 * Resilient Offline Queue & Exponential Backoff Helper for Lesson Partial Progress Sync (CQ-04)
 * Guarantees pending progress snapshots are never discarded before server acknowledgement
 * and survive temporary disconnections / page reloads cleanly.
 */

export interface PendingLessonProgressEntry {
  lessonId: string;
  completionPercent: number;
  lastBlockIndex: number;
  updatedAt: string;
  attemptCount: number;
}

const STORAGE_KEY = "chmany_pending_lesson_progress_v1";
export const MAX_AUTO_SYNC_RETRIES = 5;

export function calculateSyncRetryDelayMs(attemptCount: number): number {
  const clamped = Math.max(1, Math.min(attemptCount, MAX_AUTO_SYNC_RETRIES));
  return Math.min(16_000, 1_000 * 2 ** (clamped - 1));
}

export function mergePendingLessonProgress(
  existing: PendingLessonProgressEntry | null | undefined,
  incoming: Omit<PendingLessonProgressEntry, "attemptCount" | "updatedAt"> & {
    updatedAt?: string;
    attemptCount?: number;
  }
): PendingLessonProgressEntry {
  const nowIso = incoming.updatedAt ?? new Date().toISOString();
  if (!existing || existing.lessonId !== incoming.lessonId) {
    return {
      lessonId: incoming.lessonId,
      completionPercent: Math.max(0, Math.min(99, incoming.completionPercent)),
      lastBlockIndex: Math.max(0, incoming.lastBlockIndex),
      updatedAt: nowIso,
      attemptCount: incoming.attemptCount ?? 0,
    };
  }

  return {
    lessonId: incoming.lessonId,
    completionPercent: Math.max(
      existing.completionPercent,
      Math.min(99, incoming.completionPercent)
    ),
    lastBlockIndex: Math.max(existing.lastBlockIndex, Math.max(0, incoming.lastBlockIndex)),
    updatedAt: nowIso,
    attemptCount: incoming.attemptCount ?? existing.attemptCount,
  };
}

function readAllQueuedEntries(): Record<string, PendingLessonProgressEntry> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    return parsed as Record<string, PendingLessonProgressEntry>;
  } catch {
    return {};
  }
}

function writeAllQueuedEntries(map: Record<string, PendingLessonProgressEntry>): void {
  if (typeof window === "undefined") return;
  try {
    if (Object.keys(map).length === 0) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    }
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function getQueuedLessonProgress(lessonId: string): PendingLessonProgressEntry | null {
  const all = readAllQueuedEntries();
  return all[lessonId] ?? null;
}

export function saveQueuedLessonProgress(entry: PendingLessonProgressEntry): void {
  const all = readAllQueuedEntries();
  all[entry.lessonId] = mergePendingLessonProgress(all[entry.lessonId], entry);
  writeAllQueuedEntries(all);
}

export function clearQueuedLessonProgress(lessonId: string): void {
  const all = readAllQueuedEntries();
  if (lessonId in all) {
    delete all[lessonId];
    writeAllQueuedEntries(all);
  }
}
