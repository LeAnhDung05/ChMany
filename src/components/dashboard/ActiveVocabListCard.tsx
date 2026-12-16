"use client";

import Link from "next/link";
import { ArrowRight, BookMarked } from "lucide-react";
import type { LanguageCode, VocabularyItem, VocabularyReview } from "@/types";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { Skeleton } from "@/components/ui/skeleton";

interface ActiveVocabListCardProps {
  activeLanguage: LanguageCode;
  srsQueue: VocabularyReview[];
  dailyVocab: VocabularyItem[];
  isLoading: boolean;
}

export function ActiveVocabListCard({
  activeLanguage,
  srsQueue,
  dailyVocab,
  isLoading,
}: ActiveVocabListCardProps) {
  const isGerman = activeLanguage === "de";

  // Prefer due SRS cards with attached vocabulary details, then fall back to language-scoped dailyVocab
  const dueItems = srsQueue
    .map((entry) => entry.vocabulary)
    .filter((v): v is VocabularyItem => Boolean(v && v.word))
    .slice(0, 4);

  const items = dueItems.length > 0 ? dueItems : dailyVocab.slice(0, 4);

  return (
    <section
      aria-labelledby="dashboard-active-vocab-heading"
      className="rounded-[22px] border border-border/90 bg-card p-5 chmany-soft-shadow space-y-3.5"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="dashboard-active-vocab-heading"
          className="flex items-center gap-2 text-sm font-extrabold text-foreground"
        >
          <BookMarked className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
          <span>Từ vựng đang ôn</span>
        </h2>

        <Link
          href={`/vocabulary?lang=${activeLanguage}`}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline"
        >
          <span>Xem tất cả</span>
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3].map((idx) => (
            <div key={idx} className="flex items-center justify-between gap-3">
              <div className="space-y-1.5 flex-1">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl bg-muted/55 p-3.5 text-center space-y-1.5">
          <p className="text-xs font-semibold text-foreground">
            Chưa có từ vựng nào đang ôn
          </p>
          <p className="text-[11px] text-muted-foreground">
            Học bài đầu tiên hoặc mở kho từ để thêm thẻ SRS.
          </p>
        </div>
      ) : (
        <ul role="list" className="divide-y divide-border/70">
          {items.map((item) => {
            const displayWord =
              isGerman && item.deArticle && !item.word.toLowerCase().startsWith(item.deArticle)
                ? `${item.deArticle} ${item.word}`
                : item.word;

            return (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2.5 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0 flex-1 grid grid-cols-[minmax(0,0.95fr)_minmax(0,1fr)] items-center gap-2">
                  <div className="min-w-0">
                    <p
                      lang={activeLanguage}
                      className={`truncate font-extrabold text-foreground ${
                        isGerman ? "text-[13px]" : "text-[15px] font-chinese"
                      }`}
                    >
                      {displayWord}
                    </p>
                    {(item.zhPinyin || item.pronunciation) && (
                      <p className="truncate text-[11px] text-muted-foreground">
                        {item.zhPinyin || item.pronunciation}
                      </p>
                    )}
                  </div>
                  <p className="truncate text-xs font-medium text-muted-foreground">
                    {item.translationVi}
                  </p>
                </div>

                <AudioPronounceButton
                  text={displayWord}
                  language={activeLanguage}
                  size="sm"
                  showVoiceSettings={false}
                  className="shrink-0"
                />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
