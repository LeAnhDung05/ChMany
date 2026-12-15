"use client";

import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { DIFFICULTY_LABEL_VI } from "@/services/srs/smart-flashcard-engine";
import {
  formatPartOfSpeechVi,
  getDisplayPronunciation,
} from "@/lib/vocabulary/vocabulary-ui-helpers";
import {
  getVocabularyDisplayWord,
  type DictionaryCollectionFilter,
} from "@/lib/vocabulary/srs-selectors";
import type { VocabularyInventoryStats } from "@/lib/vocabulary/vocab-quality-validator";
import type { LanguageCode, VocabularyDifficultyTier, VocabularyItem } from "@/types";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  Bookmark,
  BrainCircuit,
  CheckCircle2,
  RefreshCw,
  Search,
} from "lucide-react";

interface VocabularyDictionaryPanelProps {
  activeLanguage: LanguageCode;
  chineseScript: "simplified" | "traditional";
  isLoading: boolean;
  loadError: string | null;
  onRetryLoad: () => void;
  items: VocabularyItem[];
  filteredItems: VocabularyItem[];
  inventoryStats: VocabularyInventoryStats;
  topics: string[];
  posList: string[];
  searchTerm: string;
  onChangeSearchTerm: (value: string) => void;
  selectedTopic: string;
  onSelectTopic: (topic: string) => void;
  selectedDifficulty: VocabularyDifficultyTier | "all";
  onSelectDifficulty: (diff: VocabularyDifficultyTier | "all") => void;
  selectedPos: string;
  onSelectPos: (pos: string) => void;
  collectionFilter: DictionaryCollectionFilter;
  onSelectCollectionFilter: (filter: DictionaryCollectionFilter) => void;
  hideMeanings: boolean;
  onToggleHideMeanings: () => void;
  revealedIds: Set<string>;
  onToggleRevealMeaning: (id: string) => void;
  visibleLimit: number;
  onLoadMore: () => void;
  bookmarkedIds: Set<string>;
  masteredIds: Set<string>;
  onToggleBookmark: (id: string, e?: React.MouseEvent) => void;
  onOpenDetail: (item: VocabularyItem) => void;
}

const DE_UMLAUTS = ["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"];

export function VocabularyDictionaryPanel({
  activeLanguage,
  chineseScript,
  isLoading,
  loadError,
  onRetryLoad,
  items,
  filteredItems,
  inventoryStats,
  topics,
  posList,
  searchTerm,
  onChangeSearchTerm,
  selectedTopic,
  onSelectTopic,
  selectedDifficulty,
  onSelectDifficulty,
  selectedPos,
  onSelectPos,
  collectionFilter,
  onSelectCollectionFilter,
  hideMeanings,
  onToggleHideMeanings,
  revealedIds,
  onToggleRevealMeaning,
  visibleLimit,
  onLoadMore,
  bookmarkedIds,
  masteredIds,
  onToggleBookmark,
  onOpenDetail,
}: VocabularyDictionaryPanelProps) {
  const isGerman = activeLanguage === "de";

  const bookmarkedInScope = useMemo(
    () => items.filter((item) => bookmarkedIds.has(item.id)).length,
    [items, bookmarkedIds]
  );
  const masteredInScope = useMemo(
    () => items.filter((item) => masteredIds.has(item.id)).length,
    [items, masteredIds]
  );

  const collectionPills: Array<{ id: DictionaryCollectionFilter; label: string }> = [
    { id: "all", label: `Tất cả (${items.length})` },
    { id: "bookmarked", label: `Sổ tay (${bookmarkedInScope})` },
    { id: "mastered", label: `Đã thuộc (${masteredInScope})` },
    { id: "unmastered", label: `Chưa thuộc (${Math.max(0, items.length - masteredInScope)})` },
  ];

  const hasActiveFilters =
    Boolean(searchTerm.trim()) ||
    selectedTopic !== "all" ||
    selectedDifficulty !== "all" ||
    selectedPos !== "all" ||
    collectionFilter !== "all";

  return (
    <div className="space-y-4">
      {/* Search, Select Filters & Active Recall Toggle */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1 space-y-1.5">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                placeholder={
                  isGerman
                    ? "Tìm từ tiếng Đức (hỗ trợ ä, ö, ü, ß) hoặc nghĩa tiếng Việt..."
                    : "Tìm chữ Hán, phiên âm Pinyin hoặc nghĩa tiếng Việt..."
                }
                value={searchTerm}
                onChange={(e) => onChangeSearchTerm(e.target.value)}
                className="pl-9 h-9 text-xs"
              />
            </div>
            {isGerman && (
              <div className="flex items-center gap-1 flex-wrap" aria-label="Phím tắt ký tự tiếng Đức">
                <span className="text-[11px] text-slate-400 mr-1">Chèn nhanh:</span>
                {DE_UMLAUTS.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => onChangeSearchTerm(`${searchTerm}${ch}`)}
                    className="h-6 min-w-[24px] rounded border border-slate-200 bg-white px-1.5 text-xs font-bold text-slate-700 hover:border-primary hover:bg-indigo-50"
                  >
                    {ch}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-start gap-2">
            <select
              aria-label="Lọc theo chủ đề"
              value={selectedTopic}
              onChange={(e) => onSelectTopic(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700"
            >
              <option value="all">Tất cả chủ đề</option>
              {topics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>

            <select
              aria-label="Lọc theo độ khó"
              value={selectedDifficulty}
              onChange={(e) =>
                onSelectDifficulty(e.target.value as VocabularyDifficultyTier | "all")
              }
              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700"
            >
              <option value="all">Tất cả độ khó</option>
              <option value="easy">{DIFFICULTY_LABEL_VI.easy}</option>
              <option value="medium">{DIFFICULTY_LABEL_VI.medium}</option>
              <option value="hard">{DIFFICULTY_LABEL_VI.hard}</option>
              <option value="advanced">{DIFFICULTY_LABEL_VI.advanced}</option>
            </select>

            <select
              aria-label="Lọc theo từ loại"
              value={selectedPos}
              onChange={(e) => onSelectPos(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700"
            >
              <option value="all">Tất cả từ loại</option>
              {posList.map((pos) => (
                <option key={pos} value={pos}>
                  {formatPartOfSpeechVi(pos) || pos}
                </option>
              ))}
            </select>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onToggleHideMeanings}
              aria-pressed={hideMeanings}
              className={cn(
                "h-9 text-xs font-semibold gap-1.5 transition-all shrink-0",
                hideMeanings
                  ? "bg-amber-100 border-amber-400 text-amber-900 shadow-2xs"
                  : "text-slate-700 hover:bg-slate-50"
              )}
              title="Bật tính năng che nghĩa tiếng Việt để tự nhớ từ vựng"
            >
              <BrainCircuit className="h-3.5 w-3.5 text-amber-600" />
              <span>{hideMeanings ? "Đang che nghĩa (Bấm xem)" : "Che nghĩa tự kiểm tra"}</span>
            </Button>
          </div>
        </div>

        {/* Collection Status Filter Pills */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100"
          role="group"
          aria-label="Lọc theo trạng thái sổ tay"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {collectionPills.map((pill) => (
              <button
                key={pill.id}
                type="button"
                aria-pressed={collectionFilter === pill.id}
                data-testid={`vocab-collection-${pill.id}`}
                onClick={() => onSelectCollectionFilter(pill.id)}
                className={cn(
                  "rounded-full px-3 py-1 text-[11px] font-semibold border transition-all",
                  collectionFilter === pill.id
                    ? "bg-primary text-white border-primary shadow-2xs"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                )}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                onChangeSearchTerm("");
                onSelectTopic("all");
                onSelectDifficulty("all");
                onSelectPos("all");
                onSelectCollectionFilter("all");
              }}
              className="text-[11px] font-semibold text-primary hover:underline"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      </div>

      {/* Live Inventory Stats Bar (preserves exact E2E pattern) */}
      {!isLoading && items.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2 text-[11px] text-slate-600">
          <span className="font-bold text-slate-800">
            Thống kê bộ lọc ({filteredItems.length}/{inventoryStats.total} từ):
          </span>
          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">
            Dễ: {inventoryStats.byDifficultyTier.easy}
          </Badge>
          <Badge variant="outline" className="bg-sky-50 text-sky-700 border-sky-200 text-[10px]">
            Trung bình: {inventoryStats.byDifficultyTier.medium}
          </Badge>
          <Badge variant="outline" className="bg-amber-50 text-amber-800 border-amber-200 text-[10px]">
            Khó: {inventoryStats.byDifficultyTier.hard}
          </Badge>
          <Badge variant="outline" className="bg-purple-50 text-purple-800 border-purple-200 text-[10px]">
            Nâng cao: {inventoryStats.byDifficultyTier.advanced}
          </Badge>
          <span className="text-slate-400">·</span>
          <span>{Object.keys(inventoryStats.byTopic).length} chủ đề</span>
          {isGerman && inventoryStats.coverage.deVerbsWithForms > 0 && (
            <>
              <span className="text-slate-400">·</span>
              <span>{inventoryStats.coverage.deVerbsWithForms} động từ đủ Partizip II</span>
            </>
          )}
          {!isGerman && inventoryStats.coverage.zhWithClassifier > 0 && (
            <>
              <span className="text-slate-400">·</span>
              <span>{inventoryStats.coverage.zhWithClassifier} danh từ có lượng từ</span>
            </>
          )}
        </div>
      )}

      {/* Dictionary Content Grid */}
      {isLoading ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          role="status"
          aria-label="Đang tải kho từ vựng"
        >
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
            >
              <div className="flex justify-between">
                <div className="h-5 w-28 rounded bg-slate-200 animate-pulse" />
                <div className="h-5 w-12 rounded bg-slate-100 animate-pulse" />
              </div>
              <div className="h-4 w-36 rounded bg-slate-100 animate-pulse" />
              <div className="h-10 w-full rounded bg-slate-50 animate-pulse" />
            </div>
          ))}
          <span className="sr-only">Đang tải kho từ vựng...</span>
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50/70 p-6 text-center space-y-3"
        >
          <AlertTriangle className="h-5 w-5 text-rose-600 mx-auto" />
          <p className="text-sm font-semibold text-rose-900">{loadError}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRetryLoad}
            className="gap-1.5 border-rose-300 bg-white text-rose-800 hover:bg-rose-100 text-xs font-bold"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Thử tải lại</span>
          </Button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div
          className="rounded-2xl border border-dashed border-slate-200 bg-white py-12 px-4 text-center space-y-2.5"
          role="status"
        >
          <p className="text-sm font-semibold text-slate-700">
            {collectionFilter === "bookmarked"
              ? "Chưa có từ nào trong sổ tay ở cấp độ đang chọn."
              : collectionFilter === "mastered"
                ? "Chưa có từ nào được đánh dấu đã thuộc ở cấp độ này."
                : searchTerm
                  ? "Không tìm thấy từ phù hợp."
                  : "Chưa có từ vựng khớp bộ lọc hiện tại."}
          </p>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onChangeSearchTerm("");
                onSelectTopic("all");
                onSelectDifficulty("all");
                onSelectPos("all");
                onSelectCollectionFilter("all");
              }}
              className="text-xs"
            >
              Xem toàn bộ kho từ vựng
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.slice(0, visibleLimit).map((item) => {
              const wordText = getVocabularyDisplayWord(item, activeLanguage, chineseScript);
              const pron = getDisplayPronunciation(item);
              const isSaved = bookmarkedIds.has(item.id);
              const isDone = masteredIds.has(item.id);

              return (
                <Card
                  key={item.id}
                  onClick={() => onOpenDetail(item)}
                  className="border-slate-200 shadow-2xs hover:border-primary/50 hover:shadow-md transition-all cursor-pointer group bg-white"
                >
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                        {isGerman && item.deArticle && (
                          <Badge
                            className={cn(
                              "text-[10px] py-0 px-1.5 uppercase font-bold",
                              item.deArticle === "der"
                                ? "bg-blue-100 text-blue-800"
                                : item.deArticle === "die"
                                  ? "bg-rose-100 text-rose-800"
                                  : "bg-emerald-100 text-emerald-800"
                            )}
                          >
                            {item.deArticle}
                          </Badge>
                        )}
                        <h3
                          lang={activeLanguage}
                          className={cn(
                            "font-bold text-base text-slate-900 group-hover:text-primary transition-colors break-words",
                            !isGerman && "font-chinese"
                          )}
                        >
                          {wordText}
                        </h3>
                        {isDone && (
                          <CheckCircle2
                            className="h-3.5 w-3.5 text-emerald-600 shrink-0"
                            aria-label="Đã thuộc"
                          />
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          aria-label={isSaved ? "Bỏ lưu từ yêu thích" : "Lưu từ yêu thích"}
                          aria-pressed={isSaved}
                          onClick={(e) => onToggleBookmark(item.id, e)}
                          className={cn(
                            "p-1 rounded hover:bg-slate-100 transition-colors",
                            isSaved ? "text-amber-500" : "text-slate-400"
                          )}
                          title="Lưu từ yêu thích"
                        >
                          <Bookmark className={cn("h-3.5 w-3.5", isSaved && "fill-amber-500")} />
                        </button>
                        <AudioPronounceButton
                          text={wordText}
                          language={activeLanguage}
                          variant={chineseScript === "traditional" ? "taiwan" : "standard"}
                          size="xs"
                        />
                        <Badge variant="outline" className="text-[10px]">
                          {item.levelCode}
                        </Badge>
                      </div>
                    </div>

                    {hideMeanings && !revealedIds.has(item.id) ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleRevealMeaning(item.id);
                        }}
                        className="w-full text-left py-1.5 px-2.5 rounded-lg bg-amber-50/80 border border-amber-200 text-amber-900 font-semibold text-[11px] hover:bg-amber-100 transition-colors"
                        title="Bấm để kiểm tra đáp án nghĩa tiếng Việt"
                      >
                        🔒 Bấm để xem nghĩa tiếng Việt
                      </button>
                    ) : (
                      <p className="text-xs font-semibold text-primary">{item.translationVi}</p>
                    )}

                    {pron && <p className="text-[11px] text-slate-400 font-mono">{pron}</p>}

                    {item.topic && (
                      <p className="text-[10px] text-slate-400">
                        Chủ đề: <span className="font-medium text-slate-600">{item.topic}</span>
                      </p>
                    )}

                    {isGerman && item.dePlural && (
                      <p className="text-[11px] text-slate-500">
                        Số nhiều: <span className="font-semibold">{item.dePlural}</span>
                      </p>
                    )}

                    {item.exampleSentence && (
                      <div
                        className="border-t border-slate-100 pt-2 text-[11px] text-slate-600"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <p
                            lang={activeLanguage}
                            className={cn(
                              "font-medium text-slate-800 leading-snug",
                              !isGerman && "font-chinese"
                            )}
                          >
                            {item.exampleSentence}
                          </p>
                          <AudioPronounceButton
                            text={item.exampleSentence}
                            language={activeLanguage}
                            variant={chineseScript === "traditional" ? "taiwan" : "standard"}
                            size="xs"
                            className="shrink-0"
                          />
                        </div>
                        {item.exampleTranslationVi && (
                          <p className="text-slate-400 mt-0.5">{item.exampleTranslationVi}</p>
                        )}
                      </div>
                    )}

                    <div className="border-t border-slate-50 pt-1.5 flex items-center justify-between text-[10px] text-slate-400">
                      <span>{item.sourcePage ? `Nguồn: p.${item.sourcePage}` : "Chi tiết từ vựng"}</span>
                      <span className="text-primary font-semibold group-hover:underline">
                        Chi tiết →
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {filteredItems.length > visibleLimit && (
            <div className="text-center pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onLoadMore}
                className="text-xs font-semibold px-6 border-slate-300 hover:bg-slate-50"
              >
                Xem thêm 36 từ vựng nữa (Đang hiển thị {Math.min(visibleLimit, filteredItems.length)}{" "}
                / {filteredItems.length} từ)
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
