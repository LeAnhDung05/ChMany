"use client";

import { create } from "zustand";
import { toLocalDateKey } from "@/lib/dashboard/dashboard-selectors";

export interface LearnerShellStats {
  userId: string | null;
  totalXp: number;
  currentStreak: number;
  completedLessonsCount: number;
  dueSrsCount: number;
  /** 7 booleans ordered Monday (T2) -> Sunday (CN) for the current local week */
  weeklyActiveDays: boolean[];
  loaded: boolean;
}

interface LearnerShellStore extends LearnerShellStats {
  hydrateStats: (patch: Partial<LearnerShellStats>) => void;
  reset: () => void;
}

const EMPTY_WEEK: boolean[] = [false, false, false, false, false, false, false];

const INITIAL: LearnerShellStats = {
  userId: null,
  totalXp: 0,
  currentStreak: 0,
  completedLessonsCount: 0,
  dueSrsCount: 0,
  weeklyActiveDays: [...EMPTY_WEEK],
  loaded: false,
};

export function computeLearnerXpLevel(totalXp: number): {
  level: number;
  xpIntoLevel: number;
  xpPerLevel: number;
  progressPercent: number;
} {
  const safeXp = Math.max(0, Math.floor(totalXp));
  const xpPerLevel = 500;
  const level = Math.floor(safeXp / xpPerLevel) + 1;
  const xpIntoLevel = safeXp % xpPerLevel;
  const progressPercent = Math.round((xpIntoLevel / xpPerLevel) * 100);
  return { level, xpIntoLevel, xpPerLevel, progressPercent };
}

/**
 * Computes Monday (index 0, T2) through Sunday (index 6, CN) activity flags
 * for the current local week from real persisted XP transactions & SRS history.
 */
export function computeCurrentWeekActiveDays(
  params: {
    recentXpTransactions?: Array<{ createdAt: string }>;
    srsHistory?: Array<{ reviewedAt: string }>;
    currentStreak?: number;
    lastActiveDate?: string | null;
  },
  now: Date = new Date()
): boolean[] {
  const activeKeys = new Set<string>();

  for (const tx of params.recentXpTransactions ?? []) {
    const parsed = new Date(tx.createdAt);
    if (!Number.isNaN(parsed.getTime())) {
      activeKeys.add(toLocalDateKey(parsed));
    }
  }
  for (const entry of params.srsHistory ?? []) {
    const parsed = new Date(entry.reviewedAt);
    if (!Number.isNaN(parsed.getTime())) {
      activeKeys.add(toLocalDateKey(parsed));
    }
  }
  if (params.lastActiveDate) {
    activeKeys.add(params.lastActiveDate.slice(0, 10));
  }

  // Determine Monday of the current local week (Monday = 0 .. Sunday = 6)
  const todayDow = (now.getDay() + 6) % 7;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - todayDow);

  const flags = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + idx);
    return activeKeys.has(toLocalDateKey(d));
  });

  // If a verified streak exists and covers days earlier this week without raw tx records,
  // backfill strictly up to min(currentStreak, todayDow + 1) anchored on lastActiveDate/today.
  const streak = Math.max(0, params.currentStreak ?? 0);
  if (streak > 0 && activeKeys.size > 0) {
    const todayKey = toLocalDateKey(now);
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const yesterdayKey = toLocalDateKey(yesterday);
    const anchorOffset = activeKeys.has(todayKey)
      ? todayDow
      : activeKeys.has(yesterdayKey)
        ? todayDow - 1
        : -1;
    if (anchorOffset >= 0) {
      for (let step = 0; step < streak && anchorOffset - step >= 0; step++) {
        flags[anchorOffset - step] = true;
      }
    }
  }

  return flags;
}

export const useLearnerShellStore = create<LearnerShellStore>((set) => ({
  ...INITIAL,
  hydrateStats: (patch) =>
    set((state) => ({
      ...state,
      ...patch,
    })),
  reset: () => set({ ...INITIAL, weeklyActiveDays: [...EMPTY_WEEK] }),
}));
