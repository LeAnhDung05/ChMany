"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { dueScene, useSceneReviewStore } from "@/stores/scene-review-store";
import { useMistakeNotebookStore } from "@/stores/mistake-notebook-store";
import { sceneFor } from "@/lib/learning/scenes";
import type { LanguageCode } from "@/types";
import { SpeakingLesson } from "./SpeakingLesson";

export function SpeakingReview({ language }: { language: LanguageCode }) {
  const id = useAuthStore(s => s.user?.id);
  const due = useSceneReviewStore(s => id && dueScene(s, id, language));
  const [current, setCurrent] = useState<string>();
  const count = useMistakeNotebookStore(s => s.mistakes.filter(m => m.languageCode === language).length);
  useEffect(() => {
    setCurrent(undefined);
    if (id) useSceneReviewStore.getState().load(id, language);
    useMistakeNotebookStore.getState().hydrateFromStorage();
  }, [id, language]);
  if (!id || !(due || current || count)) return null;
  return (
    <section className="space-y-3 rounded-2xl border bg-card p-4">
      <h2 className="font-bold">Ôn lại {language === "de" ? "tiếng Đức" : "tiếng Trung"}</h2>
      {current ? <SpeakingLesson language={language} contentRef={current} review onContinue={() => setCurrent(undefined)} />
        : due && <button type="button" className="block text-left text-sm font-semibold text-primary underline" onClick={() => setCurrent(due)}>Thử nói lại · {sceneFor(language, due)?.title}</button>}
      {count > 0 && <Link href={"/practice?view=mistakes&lang=" + language} className="block text-sm text-primary underline">Luyện lại {count} câu từng sai</Link>}
    </section>
  );
}
