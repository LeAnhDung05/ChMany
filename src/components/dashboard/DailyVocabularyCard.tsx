"use client";

import Link from "next/link";
import { Bookmark, BookOpen } from "lucide-react";
import type { LanguageCode, VocabularyItem } from "@/types";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DailyVocabSkeleton } from "./DashboardSkeleton";
import { DashboardEmptyState } from "./DashboardEmptyState";

interface DailyVocabularyCardProps {
  activeLanguage: LanguageCode;
  items: VocabularyItem[];
  bookmarkedIds: ReadonlySet<string>;
  isLoading: boolean;
  onToggleBookmark: (vocabId: string) => void;
}

export function DailyVocabularyCard({
  activeLanguage,
  items,
  bookmarkedIds,
  isLoading,
  onToggleBookmark,
}: DailyVocabularyCardProps) {
  const isGerman = activeLanguage === "de";

  return (
    <section aria-labelledby="dashboard-daily-vocab-heading">
      <Card className="border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <CardHeader className="p-5 pb-3.5 border-b border-slate-100 flex flex-row items-center justify-between gap-3">
          <div className="min-w-0">
            <CardTitle
              id="dashboard-daily-vocab-heading"
              className="text-sm font-bold text-slate-900"
            >
              Từ vựng gợi ý hôm nay ({isGerman ? "Tiếng Đức" : "Tiếng Trung"})
            </CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Nghe phát âm chuẩn, lưu vào sổ từ cá nhân hoặc ôn sâu bằng thẻ SRS.
            </CardDescription>
          </div>
          <Link
            href={`/vocabulary?lang=${activeLanguage}`}
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "text-xs h-8 font-semibold shrink-0",
            })}
          >
            Mở kho từ →
          </Link>
        </CardHeader>

        <CardContent className="p-5">
          {isLoading ? (
            <DailyVocabSkeleton />
          ) : items.length === 0 ? (
            <DashboardEmptyState
              icon={BookOpen}
              compact
              title="Chưa có từ vựng gợi ý lúc này"
              description="Bạn có thể truy cập trực tiếp Kho từ vựng để tra cứu và ôn tập theo cấp độ."
              ctaLabel="Mở Kho từ vựng"
              ctaHref={`/vocabulary?lang=${activeLanguage}`}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {items.map((item) => {
                const isSaved = bookmarkedIds.has(item.id);
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-3.5 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {item.deArticle && (
                            <span
                              className={`text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded ${
                                item.deArticle === "der"
                                  ? "bg-blue-100 text-blue-800"
                                  : item.deArticle === "die"
                                    ? "bg-rose-100 text-rose-800"
                                    : "bg-emerald-100 text-emerald-800"
                              }`}
                            >
                              {item.deArticle}
                            </span>
                          )}
                          <span
                            lang={isGerman ? "de" : "zh"}
                            className={`font-bold text-slate-900 ${
                              !isGerman ? "text-lg font-chinese" : "text-sm"
                            }`}
                          >
                            {item.word}
                          </span>
                        </div>
                        {(item.zhPinyin || item.pronunciation) && (
                          <div className="text-[11px] font-mono text-primary mt-0.5">
                            {item.zhPinyin || item.pronunciation}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <AudioPronounceButton
                          text={item.word}
                          language={activeLanguage}
                          size="sm"
                        />
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(item.id)}
                          aria-pressed={isSaved}
                          aria-label={
                            isSaved
                              ? `Bỏ lưu từ ${item.word}`
                              : `Lưu từ ${item.word} vào sổ cá nhân`
                          }
                          title={isSaved ? "Đã lưu vào sổ từ" : "Lưu từ vào sổ cá nhân"}
                          className={`p-1.5 rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                            isSaved
                              ? "border-amber-300 bg-amber-50 text-amber-700"
                              : "border-slate-200 bg-white text-slate-400 hover:text-slate-700"
                          }`}
                        >
                          <Bookmark
                            className={`h-3.5 w-3.5 ${isSaved ? "fill-amber-500" : ""}`}
                          />
                        </button>
                      </div>
                    </div>

                    <div className="text-xs font-semibold text-slate-800">
                      {item.translationVi}
                    </div>
                    {item.exampleSentence && (
                      <div className="text-[11px] text-slate-500 border-t border-slate-200/70 pt-1.5 line-clamp-2">
                        {item.exampleSentence}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
