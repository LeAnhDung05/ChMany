import { useAuthStore } from "./auth-store";
import { create } from "zustand";
import type { LanguageCode } from "@/types";

const STORAGE_KEY = "chmany_mistake_notebook_v1";
function storageKey() {
  const userId = useAuthStore.getState().user?.id;
  return userId ? STORAGE_KEY + ":" + userId : STORAGE_KEY + ":guest";
}
const MAX_ITEMS_PER_LANGUAGE = 60;

export type MistakeSource =
  | "lesson_drill"
  | "learning_loop"
  | "practice"
  | "srs"
  | "roleplay"
  | "story";

export interface MistakeEntry {
  id: string;
  languageCode: LanguageCode;
  prompt: string;
  correctAnswer: string;
  userWrongAnswer?: string;
  explanationVi?: string;
  source: MistakeSource;
  missCount: number;
  correctStreak: number;
  createdAt: string;
  lastMissedAt: string;
}

export interface SavedPhraseEntry {
  id: string;
  languageCode: LanguageCode;
  word: string;
  meaningVi: string;
  pronunciation?: string;
  article?: string;
  vocabularyId?: string;
  savedAt: string;
}

interface MistakeNotebookPayload {
  mistakes: MistakeEntry[];
  savedPhrases: SavedPhraseEntry[];
}

interface MistakeNotebookState {
  mistakes: MistakeEntry[];
  savedPhrases: SavedPhraseEntry[];
  hydrated: boolean;
  hydrateFromStorage: () => void;
  recordMistake: (input: {
    languageCode: LanguageCode;
    prompt: string;
    correctAnswer: string;
    userWrongAnswer?: string;
    explanationVi?: string;
    source: MistakeSource;
  }) => void;
  recordCorrectRecall: (mistakeId: string) => { graduated: boolean };
  removeMistake: (mistakeId: string) => void;
  clearLanguageMistakes: (languageCode: LanguageCode) => void;
  savePhraseToNotebook: (input: {
    languageCode: LanguageCode;
    word: string;
    meaningVi: string;
    pronunciation?: string;
    article?: string;
    vocabularyId?: string;
  }) => SavedPhraseEntry;
  removeSavedPhrase: (id: string) => void;
}

function makeStableKey(languageCode: LanguageCode, text: string): string {
  return `${languageCode}:${text.trim().toLowerCase().replace(/\s+/g, " ")}`;
}

function persistPayload(payload: MistakeNotebookPayload) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey(), JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export const useMistakeNotebookStore = create<MistakeNotebookState>((set, get) => ({
  mistakes: [],
  savedPhrases: [],
  hydrated: false,

  hydrateFromStorage: () => {
    if (get().hydrated || typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(storageKey());
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<MistakeNotebookPayload>;
        set({
          mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
          savedPhrases: Array.isArray(parsed.savedPhrases) ? parsed.savedPhrases : [],
          hydrated: true,
        });
        return;
      }
    } catch {
      // Ignore malformed storage
    }
    set({ hydrated: true });
  },

  recordMistake: (input) => {
    get().hydrateFromStorage();
    const cleanPrompt = input.prompt.trim();
    const cleanAnswer = input.correctAnswer.trim();
    if (!cleanPrompt || !cleanAnswer) return;

    const now = new Date().toISOString();
    const key = makeStableKey(input.languageCode, cleanPrompt);
    const existing = get().mistakes;
    const matchIndex = existing.findIndex(
      (item) => makeStableKey(item.languageCode, item.prompt) === key
    );

    let nextMistakes: MistakeEntry[];
    if (matchIndex >= 0) {
      const target = existing[matchIndex];
      const updated: MistakeEntry = {
        ...target,
        correctAnswer: cleanAnswer,
        userWrongAnswer: input.userWrongAnswer ?? target.userWrongAnswer,
        explanationVi: input.explanationVi ?? target.explanationVi,
        missCount: target.missCount + 1,
        correctStreak: 0,
        lastMissedAt: now,
      };
      nextMistakes = [updated, ...existing.filter((_, i) => i !== matchIndex)];
    } else {
      const created: MistakeEntry = {
        id: `err_${input.languageCode}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        languageCode: input.languageCode,
        prompt: cleanPrompt,
        correctAnswer: cleanAnswer,
        userWrongAnswer: input.userWrongAnswer,
        explanationVi: input.explanationVi,
        source: input.source,
        missCount: 1,
        correctStreak: 0,
        createdAt: now,
        lastMissedAt: now,
      };
      const sameLang = existing.filter((m) => m.languageCode === input.languageCode);
      const otherLang = existing.filter((m) => m.languageCode !== input.languageCode);
      nextMistakes = [created, ...sameLang.slice(0, MAX_ITEMS_PER_LANGUAGE - 1), ...otherLang];
    }

    persistPayload({ mistakes: nextMistakes, savedPhrases: get().savedPhrases });
    set({ mistakes: nextMistakes, hydrated: true });
  },

  recordCorrectRecall: (mistakeId) => {
    const current = get().mistakes;
    const target = current.find((item) => item.id === mistakeId);
    if (!target) return { graduated: false };

    const nextStreak = target.correctStreak + 1;
    const graduated = nextStreak >= 2;
    const nextMistakes = graduated
      ? current.filter((item) => item.id !== mistakeId)
      : current.map((item) =>
          item.id === mistakeId ? { ...item, correctStreak: nextStreak } : item
        );

    persistPayload({ mistakes: nextMistakes, savedPhrases: get().savedPhrases });
    set({ mistakes: nextMistakes });
    return { graduated };
  },

  removeMistake: (mistakeId) => {
    const nextMistakes = get().mistakes.filter((item) => item.id !== mistakeId);
    persistPayload({ mistakes: nextMistakes, savedPhrases: get().savedPhrases });
    set({ mistakes: nextMistakes });
  },

  clearLanguageMistakes: (languageCode) => {
    const nextMistakes = get().mistakes.filter((item) => item.languageCode !== languageCode);
    persistPayload({ mistakes: nextMistakes, savedPhrases: get().savedPhrases });
    set({ mistakes: nextMistakes });
  },

  savePhraseToNotebook: (input) => {
    get().hydrateFromStorage();
    const cleanWord = input.word.trim();
    const key = makeStableKey(input.languageCode, cleanWord);
    const existing = get().savedPhrases;
    const found = existing.find(
      (item) => makeStableKey(item.languageCode, item.word) === key
    );
    if (found) return found;

    const entry: SavedPhraseEntry = {
      id: `phr_${input.languageCode}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      languageCode: input.languageCode,
      word: cleanWord,
      meaningVi: input.meaningVi.trim(),
      pronunciation: input.pronunciation,
      article: input.article,
      vocabularyId: input.vocabularyId,
      savedAt: new Date().toISOString(),
    };

    const nextPhrases = [entry, ...existing].slice(0, 200);
    persistPayload({ mistakes: get().mistakes, savedPhrases: nextPhrases });
    set({ savedPhrases: nextPhrases, hydrated: true });
    return entry;
  },

  removeSavedPhrase: (id) => {
    const nextPhrases = get().savedPhrases.filter((item) => item.id !== id);
    persistPayload({ mistakes: get().mistakes, savedPhrases: nextPhrases });
    set({ savedPhrases: nextPhrases });
  },
}));

// Never assign the old, unscoped notebook to a different learner on a shared device.
if (typeof window !== "undefined") {
  useAuthStore.subscribe((current, previous) => {
    if (current.user?.id === previous.user?.id) return;
    useMistakeNotebookStore.setState({ mistakes: [], savedPhrases: [], hydrated: false });
    useMistakeNotebookStore.getState().hydrateFromStorage();
  });
}
