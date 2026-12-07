"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { browserCatalogClient } from "@/lib/db/browser-catalog-client";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { useAuthStore } from "@/stores/auth-store";
import { inferVocabularyDifficultyTier } from "@/lib/vocabulary/vocab-quality-validator";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { GrammarTopic, LanguageCode, VocabularyItem } from "@/types";
import {
  Search,
  Bookmark,
  BookmarkCheck,
  Sparkles,
  History,
  BookOpen,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Layers,
} from "lucide-react";

interface LookupHistoryEntry {
  id: string;
  queryText: string;
  matchedVocabularyId?: string;
  matchedWord?: string;
  createdAt: string;
}

const HISTORY_STORAGE_PREFIX = "chmany_dict_history_v1_";

const DIFFICULTY_LABELS: Record<string, { label: string; className: string }> = {
  easy: { label: "Dễ", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  medium: { label: "Trung bình", className: "bg-sky-50 text-sky-700 border-sky-200" },
  hard: { label: "Khó", className: "bg-amber-50 text-amber-800 border-amber-200" },
  advanced: { label: "Nâng cao", className: "bg-purple-50 text-purple-800 border-purple-200" },
};

function normalizeLookup(text: string): string {
  return text.normalize("NFC").trim().toLowerCase();
}

export function SemanticDictionaryPanel({ language }: { language: LanguageCode }) {
  const { user } = useAuthStore();
  const isGerman = language === "de";

  const [catalog, setCatalog] = useState<VocabularyItem[]>([]);
  const [grammarTopics, setGrammarTopics] = useState<GrammarTopic[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [query, setQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("all");
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [selectedPos, setSelectedPos] = useState("all");
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const [selectedItem, setSelectedItem] = useState<VocabularyItem | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [srsAddedIds, setSrsAddedIds] = useState<Set<string>>(new Set());
  const [actionMessage, setActionMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [history, setHistory] = useState<LookupHistoryEntry[]>([]);

  // Load full verified catalog for active language (911 DE or 731 ZH)
  useEffect(() => {
    let active = true;
    setLoadingCatalog(true);
    setSelectedTopic("all");
    setSelectedLevel("all");
    setSelectedPos("all");
    setOnlyFavorites(false);
    setSelectedItem(null);
    setActionMessage(null);

    async function loadCatalog() {
      try {
        const [items, grammar] = await Promise.all([
          browserCatalogClient.getVocabulary({ language }),
          browserCatalogClient.getGrammarTopics(language).catch(() => []),
        ]);
        if (!active) return;
        setCatalog(items);
        setGrammarTopics(grammar);
        setSelectedItem(items[0] ?? null);
      } catch {
        if (!active) return;
        setCatalog([]);
        setGrammarTopics([]);
      } finally {
        if (active) setLoadingCatalog(false);
      }
    }
    void loadCatalog();
    return () => {
      active = false;
    };
  }, [language]);

  // Load bookmarks & lookup history (DB + localStorage fallback)
  useEffect(() => {
    let active = true;
    const localKey = `${HISTORY_STORAGE_PREFIX}${language}`;
    try {
      const raw = typeof window !== "undefined" ? window.localStorage.getItem(localKey) : null;
      if (raw) {
        const parsed = JSON.parse(raw) as LookupHistoryEntry[];
        if (Array.isArray(parsed)) setHistory(parsed.slice(0, 15));
      } else {
        setHistory([]);
      }
    } catch {
      setHistory([]);
    }

    async function syncUserData() {
      if (!user) {
        setBookmarkedIds(new Set());
        return;
      }
      try {
        const [bookmarks, histRes] = await Promise.all([
          browserLearningClient.getVocabularyBookmarks(language).catch(() => []),
          fetch(`/api/tools/history?lang=${language}`, { credentials: "include", cache: "no-store" })
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null),
        ]);
        if (!active) return;
        setBookmarkedIds(
          new Set(bookmarks.filter((b) => b.isBookmarked).map((b) => b.vocabularyId))
        );
        if (histRes && Array.isArray(histRes.history) && histRes.history.length > 0) {
          setHistory(histRes.history.slice(0, 15));
        }
      } catch {
        // ignore non-fatal sync error
      }
    }
    void syncUserData();
    return () => {
      active = false;
    };
  }, [user, language]);

  const availableTopics = useMemo(() => {
    const set = new Set<string>();
    catalog.forEach((v) => {
      if (v.topic?.trim()) set.add(v.topic.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, "vi"));
  }, [catalog]);

  const availableLevels = useMemo(() => {
    const set = new Set<string>();
    catalog.forEach((v) => {
      if (v.levelCode?.trim()) set.add(v.levelCode.trim());
    });
    return Array.from(set).sort();
  }, [catalog]);

  const availablePos = useMemo(() => {
    const set = new Set<string>();
    catalog.forEach((v) => {
      if (v.partOfSpeech?.trim()) set.add(v.partOfSpeech.trim());
    });
    return Array.from(set).sort();
  }, [catalog]);

  const filteredItems = useMemo(() => {
    const q = normalizeLookup(query);
    return catalog.filter((item) => {
      if (selectedTopic !== "all" && item.topic !== selectedTopic) return false;
      if (selectedLevel !== "all" && item.levelCode !== selectedLevel) return false;
      if (selectedPos !== "all" && item.partOfSpeech !== selectedPos) return false;
      if (onlyFavorites && !bookmarkedIds.has(item.id)) return false;
      if (!q) return true;

      const haystack = [
        item.word,
        item.lemma,
        item.translationVi,
        ...(item.acceptedMeaningsVi ?? []),
        ...(item.additionalMeanings ?? []),
        item.pronunciation,
        item.pronunciationIpa,
        item.zhPinyin,
        item.zhSimplified,
        item.zhTraditional,
        item.zhZhuyin,
        item.topic,
        item.deCollocation,
        ...(item.relatedWords?.synonyms ?? []),
        ...(item.relatedWords?.collocations ?? []),
      ]
        .filter(Boolean)
        .join(" ")
        .normalize("NFC")
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [catalog, query, selectedTopic, selectedLevel, selectedPos, onlyFavorites, bookmarkedIds]);

  const recordLookupHistory = (queryText: string, item?: VocabularyItem) => {
    const trimmed = queryText.trim();
    if (!trimmed) return;
    const entry: LookupHistoryEntry = {
      id: `hist_${Date.now()}`,
      queryText: trimmed,
      matchedVocabularyId: item?.id,
      matchedWord: item?.word,
      createdAt: new Date().toISOString(),
    };
    setHistory((prev) => {
      const deduped = [entry, ...prev.filter((h) => h.queryText.toLowerCase() !== trimmed.toLowerCase())].slice(0, 15);
      try {
        window.localStorage.setItem(`${HISTORY_STORAGE_PREFIX}${language}`, JSON.stringify(deduped));
      } catch {
        // ignore storage quota errors
      }
      return deduped;
    });
    if (user) {
      void fetch("/api/tools/history", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          languageCode: language,
          queryText: trimmed,
          matchedVocabularyId: item?.id,
          matchedWord: item?.word,
        }),
      }).catch(() => undefined);
    }
  };

  const handleSelectItem = (item: VocabularyItem) => {
    setSelectedItem(item);
    setActionMessage(null);
    recordLookupHistory(query.trim() || item.word, item);
  };

  const handleToggleFavorite = async (item: VocabularyItem) => {
    if (!user) {
      setActionMessage({
        type: "err",
        text: "Vui lòng đăng nhập để lưu từ yêu thích đồng bộ trên tài khoản.",
      });
      return;
    }
    const nextState = !bookmarkedIds.has(item.id);
    setBookmarkedIds((prev) => {
      const copy = new Set(prev);
      if (nextState) copy.add(item.id);
      else copy.delete(item.id);
      return copy;
    });
    try {
      await browserLearningClient.toggleVocabularyBookmark(item.id, { isBookmarked: nextState });
      setActionMessage({
        type: "ok",
        text: nextState ? `Đã lưu "${item.word}" vào danh sách yêu thích.` : `Đã bỏ lưu "${item.word}".`,
      });
    } catch {
      setBookmarkedIds((prev) => {
        const copy = new Set(prev);
        if (nextState) copy.delete(item.id);
        else copy.add(item.id);
        return copy;
      });
      setActionMessage({ type: "err", text: "Không thể cập nhật trạng thái lưu yêu thích lúc này." });
    }
  };

  const handleAddToSrs = async (item: VocabularyItem) => {
    if (!user) {
      setActionMessage({
        type: "err",
        text: "Vui lòng đăng nhập để đẩy từ vựng vào hàng đợi ôn tập SRS.",
      });
      return;
    }
    try {
      await browserLearningClient.recordSrsReview(
        item.id,
        "again",
        `tools_dict_srs:${item.id}:${new Date().toISOString().slice(0, 10)}`
      );
      setSrsAddedIds((prev) => new Set(prev).add(item.id));
      setActionMessage({
        type: "ok",
        text: `Đã thêm "${item.word}" vào hàng đợi Flashcard SRS hôm nay!`,
      });
    } catch {
      setActionMessage({
        type: "err",
        text: `Không thể thêm "${item.word}" vào SRS lúc này. Vui lòng thử lại.`,
      });
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      window.localStorage.removeItem(`${HISTORY_STORAGE_PREFIX}${language}`);
    } catch {
      // ignore
    }
    if (user) {
      void fetch(`/api/tools/history?lang=${language}`, {
        method: "DELETE",
        credentials: "include",
      }).catch(() => undefined);
    }
  };

  const relatedGrammarTopics = useMemo(() => {
    if (!selectedItem) return [];
    const pool = grammarTopics.filter((g) => g.languageCode === language);
    const sameLevel = pool.filter((g) => {
      const a = g.levelCode.toUpperCase().replace(/^HSK\s*/i, "");
      const b = selectedItem.levelCode.toUpperCase().replace(/^HSK\s*/i, "");
      return a === b || a.includes(b) || b.includes(a);
    });
    return (sameLevel.length > 0 ? sameLevel : pool).slice(0, 3);
  }, [selectedItem, language, grammarTopics]);

  return (
    <div className="space-y-4">
      {/* SEARCH & FILTER BAR */}
      <Card className="border-slate-200 bg-white shadow-2xs">
        <CardHeader className="p-5 pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <span>
                  Tra cứu Từ điển & Ngữ nghĩa {isGerman ? "Đức – Việt" : "Trung – Việt"}
                </span>
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Tìm nhanh trong kho{" "}
                <strong data-testid="dict-catalog-total">{catalog.length}</strong> mục từ đã kiểm định
                (từ đơn, cụm từ, nghĩa tiếng Việt, {isGerman ? "IPA, mạo từ, chia động từ" : "Giản/Phồn thể, Pinyin, Zhuyin, lượng từ"}).
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-[11px] font-semibold">
              Khớp: {filteredItems.length}/{catalog.length} từ
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-5 pt-2 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="relative md:col-span-5">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
              <Input
                data-testid="semantic-dict-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && query.trim()) {
                    recordLookupHistory(query.trim(), filteredItems[0]);
                    if (filteredItems[0]) setSelectedItem(filteredItems[0]);
                  }
                }}
                placeholder={
                  isGerman
                    ? "Nhập từ tiếng Đức, nghĩa tiếng Việt, IPA hoặc cụm từ..."
                    : "Nhập chữ Hán (Giản/Phồn), Pinyin, Zhuyin hoặc nghĩa tiếng Việt..."
                }
                className="pl-9 h-10 text-sm"
              />
            </div>

            <select
              data-testid="semantic-dict-level"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="md:col-span-2 h-10 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800"
            >
              <option value="all">Mọi cấp độ</option>
              {availableLevels.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>

            <select
              data-testid="semantic-dict-topic"
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="md:col-span-3 h-10 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800"
            >
              <option value="all">Tất cả chủ đề ({availableTopics.length})</option>
              {availableTopics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>

            <select
              value={selectedPos}
              onChange={(e) => setSelectedPos(e.target.value)}
              className="md:col-span-2 h-10 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800"
            >
              <option value="all">Mọi từ loại</option>
              {availablePos.map((pos) => (
                <option key={pos} value={pos}>
                  {pos}
                </option>
              ))}
            </select>
          </div>

          {/* Favorites toggle & Lookup History Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setOnlyFavorites((prev) => !prev)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border transition-colors ${
                  onlyFavorites
                    ? "bg-amber-500 text-white border-amber-500"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <Bookmark className="h-3 w-3" />
                <span>Đã lưu ({bookmarkedIds.size})</span>
              </button>

              {history.length > 0 && (
                <>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 ml-1">
                    <History className="h-3 w-3" />
                    Gần đây:
                  </span>
                  {history.slice(0, 6).map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setQuery(h.queryText)}
                      className="rounded-full bg-indigo-50/70 border border-indigo-100 px-2.5 py-0.5 text-[11px] font-medium text-indigo-800 hover:bg-indigo-100 transition-colors"
                    >
                      {h.queryText}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleClearHistory}
                    className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-600 ml-1"
                    title="Xóa lịch sử tra cứu"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Xóa</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* RESULTS LIST + SEMANTIC DETAIL INSPECTOR */}
      {loadingCatalog ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
          Đang tải kho từ điển chuẩn hóa...
        </div>
      ) : filteredItems.length === 0 ? (
        <Card className="border-amber-200 bg-amber-50/50 shadow-2xs" data-testid="semantic-dict-empty">
          <CardContent className="p-8 text-center space-y-2.5">
            <AlertCircle className="h-8 w-8 text-amber-600 mx-auto" />
            <h3 className="text-sm font-bold text-slate-900">
              Chưa tìm thấy mục từ &ldquo;{query.trim() || "theo bộ lọc hiện tại"}&rdquo; trong kho dữ liệu đã kiểm định
            </h3>
            <p className="text-xs text-slate-600 max-w-lg mx-auto leading-relaxed">
              ChMany không tự bịa nghĩa hoặc ví dụ khi mục từ chưa có trong kho kiểm định. Hãy kiểm tra lại chính tả,
              thử tìm theo từ gốc / nghĩa tiếng Việt, hoặc bỏ bớt bộ lọc chủ đề &amp; cấp độ.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery("");
                setSelectedTopic("all");
                setSelectedLevel("all");
                setSelectedPos("all");
                setOnlyFavorites(false);
              }}
              className="text-xs bg-white"
            >
              Đặt lại bộ lọc tra cứu
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* LEFT: MATCHING ENTRIES LIST */}
          <div className="lg:col-span-5 space-y-2 max-h-[680px] overflow-y-auto pr-1">
            {filteredItems.slice(0, 50).map((item) => {
              const isSelected = selectedItem?.id === item.id;
              const tier = inferVocabularyDifficultyTier(item);
              const tierMeta = DIFFICULTY_LABELS[tier] || DIFFICULTY_LABELS.medium;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectItem(item)}
                  className={`w-full text-left rounded-xl border p-3.5 transition-all ${
                    isSelected
                      ? "border-primary bg-indigo-50/70 ring-1 ring-primary"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`font-extrabold text-slate-900 ${
                            isGerman ? "text-sm" : "text-base font-chinese"
                          }`}
                        >
                          {item.word}
                        </span>
                        {!isGerman && item.zhTraditional && item.zhTraditional !== item.word && (
                          <span className="text-xs font-chinese text-slate-400">
                            ({item.zhTraditional})
                          </span>
                        )}
                        {bookmarkedIds.has(item.id) && (
                          <BookmarkCheck className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                        )}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                        {isGerman
                          ? item.pronunciationIpa || item.pronunciation || ""
                          : [item.zhPinyin, item.zhZhuyin].filter(Boolean).join(" · ")}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Badge variant="outline" className={`text-[9px] ${tierMeta.className}`}>
                        {item.levelCode}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-xs font-semibold text-primary mt-1 line-clamp-1">
                    {item.translationVi}
                  </div>
                </button>
              );
            })}
            {filteredItems.length > 50 && (
              <p className="text-[11px] text-center text-slate-400 py-2">
                Đang hiển thị 50/{filteredItems.length} kết quả đầu tiên. Hãy gõ từ khóa cụ thể hơn để thu hẹp.
              </p>
            )}
          </div>

          {/* RIGHT: DEEP SEMANTIC INSPECTOR */}
          <div className="lg:col-span-7">
            {selectedItem && (
              <Card
                className="border-slate-200 bg-white shadow-sm sticky top-20"
                data-testid="semantic-dict-detail"
              >
                <CardHeader className="p-5 pb-4 border-b border-slate-100 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {isGerman && selectedItem.deArticle && (
                          <Badge
                            className={`text-xs font-extrabold uppercase ${
                              selectedItem.deArticle === "der"
                                ? "bg-blue-600 text-white"
                                : selectedItem.deArticle === "die"
                                  ? "bg-rose-600 text-white"
                                  : "bg-emerald-600 text-white"
                            }`}
                          >
                            {selectedItem.deArticle}
                          </Badge>
                        )}
                        <h2
                          className={`font-extrabold text-slate-900 ${
                            isGerman ? "text-2xl" : "text-3xl font-chinese"
                          }`}
                        >
                          {selectedItem.word}
                        </h2>
                        {!isGerman &&
                          selectedItem.zhTraditional &&
                          selectedItem.zhTraditional !== selectedItem.word && (
                            <Badge variant="outline" className="text-xs font-chinese">
                              Phồn thể: {selectedItem.zhTraditional}
                            </Badge>
                          )}
                        {!isGerman &&
                          selectedItem.zhSimplified &&
                          selectedItem.zhSimplified !== selectedItem.word && (
                            <Badge variant="outline" className="text-xs font-chinese">
                              Giản thể: {selectedItem.zhSimplified}
                            </Badge>
                          )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                        {(selectedItem.pronunciationIpa || selectedItem.zhPinyin || selectedItem.pronunciation) && (
                          <span className="font-mono font-semibold text-primary">
                            {isGerman
                              ? selectedItem.pronunciationIpa || selectedItem.pronunciation
                              : selectedItem.zhPinyin || selectedItem.pronunciation}
                          </span>
                        )}
                        {!isGerman && selectedItem.zhZhuyin && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
                            Zhuyin: {selectedItem.zhZhuyin}
                          </span>
                        )}
                        {selectedItem.partOfSpeech && (
                          <Badge variant="secondary" className="text-[10px] capitalize">
                            {selectedItem.partOfSpeech}
                          </Badge>
                        )}
                        <Badge variant="outline" className="text-[10px]">
                          {selectedItem.frameworkId?.toUpperCase() || (isGerman ? "CEFR" : "HSK")} ·{" "}
                          {selectedItem.levelCode}
                        </Badge>
                        {selectedItem.topic && (
                          <Badge variant="outline" className="text-[10px] text-slate-600">
                            {selectedItem.topic}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <AudioPronounceButton
                        text={selectedItem.word}
                        language={language}
                        variant={selectedItem.frameworkId === "tocfl" ? "taiwan" : "standard"}
                        size="sm"
                        showSlowToggle={true}
                      />
                    </div>
                  </div>

                  {/* Quick Actions: Bookmark + Push to SRS + Open Flashcard */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => void handleToggleFavorite(selectedItem)}
                      className="h-8 text-xs gap-1.5"
                    >
                      {bookmarkedIds.has(selectedItem.id) ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5 text-amber-500" />
                          <span>Đã lưu yêu thích</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5" />
                          <span>Lưu yêu thích</span>
                        </>
                      )}
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => void handleAddToSrs(selectedItem)}
                      disabled={srsAddedIds.has(selectedItem.id)}
                      className="h-8 text-xs gap-1.5 border-indigo-200 text-primary hover:bg-indigo-50"
                    >
                      {srsAddedIds.has(selectedItem.id) ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Đã thêm vào SRS</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Thêm vào Flashcard / SRS</span>
                        </>
                      )}
                    </Button>

                    <Link
                      href={`/vocabulary?lang=${language}${
                        selectedItem.frameworkId && !isGerman ? `&track=${selectedItem.frameworkId}` : ""
                      }${selectedItem.levelCode ? `&level=${encodeURIComponent(selectedItem.levelCode)}` : ""}`}
                    >
                      <Button type="button" size="sm" variant="ghost" className="h-8 text-xs gap-1 text-slate-600">
                        <span>Mở trong Flashcard</span>
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </Link>
                  </div>

                  {actionMessage && (
                    <div
                      className={`rounded-lg px-3 py-2 text-xs font-medium ${
                        actionMessage.type === "ok"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-rose-50 text-rose-800 border border-rose-200"
                      }`}
                    >
                      {actionMessage.text}
                    </div>
                  )}
                </CardHeader>

                <CardContent className="p-5 space-y-4">
                  {/* Vietnamese Meanings */}
                  <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                      Nghĩa tiếng Việt
                    </div>
                    <div className="text-base font-extrabold text-slate-900">
                      {selectedItem.translationVi}
                    </div>
                    {selectedItem.acceptedMeaningsVi && selectedItem.acceptedMeaningsVi.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {selectedItem.acceptedMeaningsVi.map((alt) => (
                          <Badge key={alt} variant="outline" className="bg-white text-[11px] text-slate-700">
                            {alt}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Language-specific Grammar Metadata */}
                  {isGerman ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedItem.dePlural && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
                          <div className="font-bold text-slate-500 uppercase text-[10px]">
                            Giống &amp; Số nhiều
                          </div>
                          <div className="font-bold text-slate-900 mt-0.5">
                            {selectedItem.deArticle ? `${selectedItem.deArticle} · ` : ""}
                            {selectedItem.dePlural}
                          </div>
                        </div>
                      )}
                      {selectedItem.deCollocation && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
                          <div className="font-bold text-slate-500 uppercase text-[10px]">
                            Cụm từ hay đi cùng (Collocation)
                          </div>
                          <div className="font-semibold text-slate-900 mt-0.5">
                            {selectedItem.deCollocation}
                          </div>
                        </div>
                      )}
                      {selectedItem.deVerbForms && (
                        <div className="sm:col-span-2 rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 text-xs space-y-1.5">
                          <div className="font-bold text-blue-900 uppercase text-[10px]">
                            Dạng chia động từ tiếng Đức
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                            {selectedItem.deVerbForms.present3rd && (
                              <div>
                                <span className="text-slate-500 block">er/sie/es:</span>
                                <strong className="text-slate-900">{selectedItem.deVerbForms.present3rd}</strong>
                              </div>
                            )}
                            {selectedItem.deVerbForms.preterite && (
                              <div>
                                <span className="text-slate-500 block">Präteritum:</span>
                                <strong className="text-slate-900">{selectedItem.deVerbForms.preterite}</strong>
                              </div>
                            )}
                            {selectedItem.deVerbForms.partizip2 && (
                              <div>
                                <span className="text-slate-500 block">Partizip II:</span>
                                <strong className="text-emerald-800">
                                  {selectedItem.deVerbForms.auxiliary ? `${selectedItem.deVerbForms.auxiliary} ` : ""}
                                  {selectedItem.deVerbForms.partizip2}
                                </strong>
                              </div>
                            )}
                            {selectedItem.deVerbForms.prepositionCase && (
                              <div>
                                <span className="text-slate-500 block">Giới từ / Cách:</span>
                                <strong className="text-indigo-800">{selectedItem.deVerbForms.prepositionCase}</strong>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedItem.zhClassifier && (
                        <div className="rounded-xl border border-red-200 bg-red-50/40 p-3 text-xs">
                          <div className="font-bold text-red-800 uppercase text-[10px]">Lượng từ (量词)</div>
                          <div className="font-bold text-slate-900 mt-0.5 font-chinese text-sm">
                            {selectedItem.zhClassifier}
                          </div>
                        </div>
                      )}
                      {(selectedItem.zhLevelTag || selectedItem.zhStage) && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
                          <div className="font-bold text-slate-500 uppercase text-[10px]">Phân hạng chuẩn</div>
                          <div className="font-semibold text-slate-900 mt-0.5">
                            {[selectedItem.zhLevelTag, selectedItem.zhStage].filter(Boolean).join(" · ")}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Example Sentence */}
                  {selectedItem.exampleSentence && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Ví dụ ngữ cảnh thực tế
                        </span>
                        <AudioPronounceButton
                          text={selectedItem.exampleSentence}
                          language={language}
                          variant={selectedItem.frameworkId === "tocfl" ? "taiwan" : "standard"}
                          size="xs"
                        />
                      </div>
                      <p className={`font-semibold text-slate-900 ${isGerman ? "text-sm" : "text-base font-chinese"}`}>
                        {selectedItem.exampleSentence}
                      </p>
                      {!isGerman && selectedItem.zhExamplePinyin && (
                        <p className="text-xs font-mono text-primary">{selectedItem.zhExamplePinyin}</p>
                      )}
                      {selectedItem.exampleTranslationVi && (
                        <p className="text-xs text-slate-600">{selectedItem.exampleTranslationVi}</p>
                      )}
                    </div>
                  )}

                  {/* Related Words: Synonyms / Antonyms / Collocations */}
                  {selectedItem.relatedWords && (
                    <div className="rounded-xl border border-slate-200 p-4 space-y-2.5 text-xs">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Từ đồng nghĩa, trái nghĩa &amp; cụm từ liên quan
                      </div>
                      {selectedItem.relatedWords.synonyms && selectedItem.relatedWords.synonyms.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-emerald-700">Đồng nghĩa:</span>
                          {selectedItem.relatedWords.synonyms.map((w) => (
                            <Badge key={w} variant="outline" className="bg-emerald-50/60 text-emerald-900 text-[11px]">
                              {w}
                            </Badge>
                          ))}
                        </div>
                      )}
                      {selectedItem.relatedWords.antonyms && selectedItem.relatedWords.antonyms.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-rose-700">Trái nghĩa:</span>
                          {selectedItem.relatedWords.antonyms.map((w) => (
                            <Badge key={w} variant="outline" className="bg-rose-50/60 text-rose-900 text-[11px]">
                              {w}
                            </Badge>
                          ))}
                        </div>
                      )}
                      {selectedItem.relatedWords.collocations && selectedItem.relatedWords.collocations.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-indigo-700">Cụm từ đi cùng:</span>
                          {selectedItem.relatedWords.collocations.map((w) => (
                            <Badge key={w} variant="outline" className="bg-indigo-50/60 text-indigo-900 text-[11px]">
                              {w}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Related Grammar Structures */}
                  {relatedGrammarTopics.length > 0 && (
                    <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                          <Layers className="h-3.5 w-3.5 text-primary" />
                          <span>Cấu trúc ngữ pháp liên quan ({selectedItem.levelCode})</span>
                        </span>
                        <Link
                          href={`/grammar?lang=${language}&level=${encodeURIComponent(selectedItem.levelCode)}`}
                          className="text-[11px] font-semibold text-primary hover:underline"
                        >
                          Xem thư viện ngữ pháp →
                        </Link>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {relatedGrammarTopics.map((g) => (
                          <Link
                            key={g.id}
                            href={`/grammar?lang=${language}&level=${encodeURIComponent(g.levelCode)}`}
                            className="rounded-lg border border-slate-100 bg-slate-50/80 p-2.5 hover:border-indigo-200 hover:bg-indigo-50/40 transition-colors"
                          >
                            <Badge variant="outline" className="text-[9px] mb-1">
                              {g.levelCode}
                            </Badge>
                            <div className="text-xs font-bold text-slate-900 line-clamp-2">{g.titleVi}</div>
                            {g.formula && (
                              <div className="text-[10px] font-mono text-primary mt-1 line-clamp-1">
                                {g.formula}
                              </div>
                            )}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
