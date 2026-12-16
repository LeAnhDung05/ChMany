"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BookOpenCheck, MessageSquareWarning } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { dueScene, useSceneReviewStore } from "@/stores/scene-review-store";
import { useMistakeNotebookStore } from "@/stores/mistake-notebook-store";
import { sceneFor } from "@/lib/learning/scenes";
import type { LanguageCode } from "@/types";
import { SpeakingLesson } from "./SpeakingLesson";

export function SpeakingReview({ language }: { language: LanguageCode }) {
  const id = useAuthStore((s) => s.user?.id);
  const due = useSceneReviewStore((s) => id && dueScene(s, id, language));
  const [current, setCurrent] = useState<string>();
  const count = useMistakeNotebookStore(
    (s) => s.mistakes.filter((m) => m.languageCode === language).length
  );

  useEffect(() => {
    setCurrent(undefined);
    if (id) useSceneReviewStore.getState().load(id, language);
    useMistakeNotebookStore.getState().hydrateFromStorage();
  }, [id, language]);

  if (!id || !(due || current || count)) return null;

  return (
    <section className="space-y-3 rounded-[22px] border border-primary/20 bg-card p-4 sm:p-5 chmany-soft-shadow">
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-accent text-primary">
          <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
        </span>
        <h2 className="text-sm font-extrabold text-foreground">
          Ôn lại {language === "de" ? "tiếng Đức" : "tiếng Trung"}
        </h2>
      </div>

      {current ? (
        <SpeakingLesson
          language={language}
          contentRef={current}
          review
          onContinue={() => setCurrent(undefined)}
        />
      ) : (
        due && (
          <button
            type="button"
            className="flex w-full items-center justify-between rounded-2xl border border-primary/20 bg-accent/60 px-4 py-3 text-left text-xs sm:text-sm font-bold text-primary transition-colors hover:bg-accent"
            onClick={() => setCurrent(due)}
          >
            <span>Thử nói lại · {sceneFor(language, due)?.title}</span>
            <span aria-hidden="true">→</span>
          </button>
        )
      )}

      {count > 0 && (
        <Link
          href={"/practice?view=mistakes&lang=" + language}
          className="inline-flex items-center gap-2 rounded-xl bg-rose-50 dark:bg-rose-950/35 border border-rose-200/80 dark:border-rose-800/50 px-3.5 py-2 text-xs font-bold text-rose-700 dark:text-rose-300 transition-colors hover:bg-rose-100/80"
        >
          <MessageSquareWarning className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Luyện lại {count} câu từng sai trong Sổ tay lỗi sai</span>
        </Link>
      )}
    </section>
  );
}
