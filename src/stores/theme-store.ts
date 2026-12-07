"use client";

import { create } from "zustand";

export type ChManyThemeMode = "light" | "dark";

interface ThemeState {
  mode: ChManyThemeMode;
  hydrated: boolean;
  setMode: (mode: ChManyThemeMode) => void;
  toggleMode: () => void;
  hydrateFromStorage: () => void;
}

const STORAGE_KEY = "chmany_theme_mode";

function applyDocumentTheme(mode: ChManyThemeMode) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (mode === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: "light",
  hydrated: false,

  setMode: (mode) => {
    applyDocumentTheme(mode);
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // ignore storage restrictions
    }
    set({ mode, hydrated: true });
  },

  toggleMode: () => {
    const next: ChManyThemeMode = get().mode === "dark" ? "light" : "dark";
    get().setMode(next);
  },

  hydrateFromStorage: () => {
    if (get().hydrated || typeof window === "undefined") return;
    let stored: ChManyThemeMode = "light";
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === "dark" || raw === "light") {
        stored = raw;
      }
    } catch {
      // ignore
    }
    applyDocumentTheme(stored);
    set({ mode: stored, hydrated: true });
  },
}));
