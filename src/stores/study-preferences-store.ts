import { create } from "zustand";

const STORAGE_KEY = "chmany_study_prefs_v1";

interface StudyPreferencesState {
  hidePinyin: boolean;
  blindAudioMode: boolean;
  hydrated: boolean;
  setHidePinyin: (hide: boolean) => void;
  toggleHidePinyin: () => void;
  setBlindAudioMode: (blind: boolean) => void;
  toggleBlindAudioMode: () => void;
  hydrateFromStorage: () => void;
}

function persistPrefs(hidePinyin: boolean, blindAudioMode: boolean) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ hidePinyin, blindAudioMode })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export const useStudyPreferencesStore = create<StudyPreferencesState>((set, get) => ({
  hidePinyin: false,
  blindAudioMode: false,
  hydrated: false,

  setHidePinyin: (hide) => {
    persistPrefs(hide, get().blindAudioMode);
    set({ hidePinyin: hide, hydrated: true });
  },

  toggleHidePinyin: () => {
    const next = !get().hidePinyin;
    persistPrefs(next, get().blindAudioMode);
    set({ hidePinyin: next, hydrated: true });
  },

  setBlindAudioMode: (blind) => {
    persistPrefs(get().hidePinyin, blind);
    set({ blindAudioMode: blind, hydrated: true });
  },

  toggleBlindAudioMode: () => {
    const next = !get().blindAudioMode;
    persistPrefs(get().hidePinyin, next);
    set({ blindAudioMode: next, hydrated: true });
  },

  hydrateFromStorage: () => {
    if (get().hydrated || typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          hidePinyin: boolean;
          blindAudioMode: boolean;
        }>;
        set({
          hidePinyin: Boolean(parsed.hidePinyin),
          blindAudioMode: Boolean(parsed.blindAudioMode),
          hydrated: true,
        });
        return;
      }
    } catch {
      // Ignore malformed storage
    }
    set({ hydrated: true });
  },
}));
