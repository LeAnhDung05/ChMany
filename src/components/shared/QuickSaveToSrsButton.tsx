"use client";

import { useEffect, useState } from "react";
import { Bookmark, Check, Loader2 } from "lucide-react";
import type { LanguageCode } from "@/types";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { useAuthStore } from "@/stores/auth-store";
import { useMistakeNotebookStore } from "@/stores/mistake-notebook-store";
import { cn } from "@/lib/utils";

interface QuickSaveToSrsButtonProps {
  languageCode: LanguageCode;
  word: string;
  meaningVi: string;
  pronunciation?: string;
  article?: string;
  vocabularyId?: string;
  compact?: boolean;
  className?: string;
}

export function QuickSaveToSrsButton({
  languageCode,
  word,
  meaningVi,
  pronunciation,
  article,
  vocabularyId,
  compact = false,
  className,
}: QuickSaveToSrsButtonProps) {
  const { user } = useAuthStore();
  const { savedPhrases, hydrateFromStorage, savePhraseToNotebook } =
    useMistakeNotebookStore();
  const [saving, setSaving] = useState(false);
  const [savedLocal, setSavedLocal] = useState(false);

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  const normalized = word.trim().toLowerCase();
  const isAlreadySaved =
    savedLocal ||
    savedPhrases.some(
      (item) =>
        item.languageCode === languageCode && item.word.trim().toLowerCase() === normalized
    );

  const handleSave = async () => {
    if (saving || isAlreadySaved) return;
    setSaving(true);
    try {
      savePhraseToNotebook({
        languageCode,
        word,
        meaningVi,
        pronunciation,
        article,
        vocabularyId,
      });

      if (user && vocabularyId) {
        try {
          await browserLearningClient.toggleVocabularyBookmark(vocabularyId, {
            isBookmarked: true,
          });
        } catch {
          // Local notebook already recorded the phrase safely
        }
      }
      setSavedLocal(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleSave()}
      disabled={saving}
      aria-label={isAlreadySaved ? `Đã lưu ${word} vào SRS` : `Lưu ${word} vào sổ ôn SRS`}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border font-semibold transition-colors",
        compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]",
        isAlreadySaved
          ? "border-primary/30 bg-accent text-primary"
          : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-primary",
        className
      )}
    >
      {saving ? (
        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
      ) : isAlreadySaved ? (
        <Check className="h-3 w-3" aria-hidden="true" />
      ) : (
        <Bookmark className="h-3 w-3" aria-hidden="true" />
      )}
      <span>{isAlreadySaved ? "Đã lưu SRS" : "+ Lưu SRS"}</span>
    </button>
  );
}
