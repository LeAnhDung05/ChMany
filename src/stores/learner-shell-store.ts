"use client";

import { create } from "zustand";

export interface LearnerShellStats {
  userId: string | null;
  totalXp: number;
  currentStreak: number;
  completedLessonsCount: number;
  dueSrsCount: number;
  loaded: boolean;
}

interface LearnerShellStore extends LearnerShellStats {
  hydrateStats: (patch: Partial<LearnerShellStats>) => void;
  reset: () => void;
}

const INITIAL: LearnerShellStats = {
  userId: null,
  totalXp: 0,
  currentStreak: 0,
  completedLessonsCount: 0,
  dueSrsCount: 0,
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

export const useLearnerShellStore = create<LearnerShellStore>((set) => ({
  ...INITIAL,
  hydrateStats: (patch) =>
    set((state) => ({
      ...state,
      ...patch,
    })),
  reset: () => set({ ...INITIAL }),
}));
