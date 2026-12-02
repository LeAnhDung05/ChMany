"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { siteConfig } from "@/config/site";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { browserCatalogClient } from "@/lib/db/browser-catalog-client";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import {
  classifyPersistenceError,
  PersistenceStatusBanner,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";
import { ReviewRating, VocabularyItem, VocabularyReview } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { playSpeech } from "@/lib/speech";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { isUserPro } from "@/lib/subscription";
import { getChineseScriptForFramework, resolveVocabularyRouteSelection } from "@/lib/vocabulary-routing";
import {
  BrainCircuit,
  Search,
  Sparkles,
  Volume2,
  RotateCcw,
  Check,
  BookOpen,
  Zap,
  Crown,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Bookmark,
  FileText,
} from "lucide-react";

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getDisplayPronunciation(item?: VocabularyItem | null): string | undefined {
  if (!item) return undefined;
  if (item.languageCode === "de") {
    return item.pronunciationIpa || item.pronunciation || undefined;
  }
  return item.zhPinyin || item.pronunciation || undefined;
}

function formatPartOfSpeechVi(pos?: string): string | null {
  if (!pos) return null;
  const raw = pos.trim();
  const lower = raw.toLowerCase();
  const map: Record<string, string> = {
    noun: "Danh từ",
    verb: "Động từ",
    adjective: "Tính từ",
    adverb: "Trạng từ",
    phrase: "Cụm từ",
    pronoun: "Đại từ",
    preposition: "Giới từ",
    conjunction: "Liên từ",
    number: "Số từ",
    "名": "Danh từ (名)",
    "动": "Động từ (动)",
    "形": "Tính từ (形)",
    "副": "Phó từ (副)",
    "助": "Trợ từ (助)",
    "数": "Số từ (数)",
    "量": "Lượng từ (量)",
    "代": "Đại từ (代)",
    "介": "Giới từ (介)",
    "连": "Liên từ (连)",
    "叹": "Thán từ (叹)",
  };
  return map[lower] || map[raw] || raw;
}

function maskVocabularyInSentence(
  sentence: string,
  item: VocabularyItem,
  chineseScript: "simplified" | "traditional"
): string {
  if (!sentence) return "";
  const candidates: string[] = [];

  if (item.languageCode === "zh") {
    const preferred =
      chineseScript === "traditional"
        ? [item.zhTraditional, item.zhSimplified, item.word]
        : [item.zhSimplified, item.zhTraditional, item.word];
    for (const c of preferred) {
      if (c && c.trim()) candidates.push(c.trim());
    }
  } else {
    const rawWord = item.word.trim();
    const stripped = rawWord.replace(/^(der|die|das)\s+/i, "").trim();
    if (rawWord) candidates.push(rawWord);
    if (item.lemma?.trim()) candidates.push(item.lemma.trim());
    if (stripped) candidates.push(stripped);
    // Also handle German plural form or verb stem (e.g. "lernen" -> "lernt", "wohnen" -> "wohnt")
    if (item.dePlural && !item.dePlural.startsWith("(")) {
      const strippedPlural = item.dePlural
        .replace(/\s*\(.*\)$/, "")
        .replace(/^die\s+/i, "")
        .trim();
      if (strippedPlural) candidates.push(strippedPlural);
    }
    if (item.partOfSpeech === "verb" && stripped.length >= 4) {
      const stem = stripped.replace(/(en|n)$/i, "");
      if (stem.length >= 3) candidates.push(stem);
    }
  }

  // Deduplicate & match longest candidates first
  const unique = Array.from(new Set(candidates)).sort((a, b) => b.length - a.length);
  for (const cand of unique) {
    if (item.languageCode === "de" && item.partOfSpeech === "verb" && cand.length >= 3 && !cand.includes(" ")) {
      const verbRe = new RegExp(`\\b${escapeRegExp(cand)}[a-zäöüß]*\\b`, "gi");
      if (verbRe.test(sentence)) {
        return sentence.replace(verbRe, "_____");
      }
    }
    const exactRe = new RegExp(escapeRegExp(cand), "gi");
    if (exactRe.test(sentence)) {
      return sentence.replace(exactRe, "_____");
    }
  }

  return `${sentence}  [ _____ ]`;
}

function normalizeVietnamese(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFC")
    .trim()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?"'…“”]/g, " ")
    .replace(/\s+/g, " ");
}

function stripVietnameseClassifiers(str: string): string {
  return str
    .replace(/^(con|cái|chiếc|người|quyển|cuốn|căn|ngôi|bức|cây|củ|quả|trái|bạn)\s+/i, "")
    .trim();
}

function checkVietnameseMeaningMatch(userInput: string, targetTranslation: string): boolean {
  if (!userInput.trim() || !targetTranslation.trim()) return false;

  const normInput = normalizeVietnamese(userInput);
  const cleanInput = stripVietnameseClassifiers(normInput);

  // Split targets by '/', ',', ';', ' hoặc ', ' hay '
  const rawVariants = targetTranslation.split(/[/,;]|\s+hoặc\s+|\s+hay\s+/i);
  const candidates: string[] = [];

  for (const v of rawVariants) {
    const norm = normalizeVietnamese(v);
    if (norm) {
      candidates.push(norm);
      const stripped = stripVietnameseClassifiers(norm);
      if (stripped && stripped !== norm) {
        candidates.push(stripped);
      }
    }
  }

  // Also include the whole normalized target
  const wholeNorm = normalizeVietnamese(targetTranslation);
  candidates.push(wholeNorm);
  const strippedWhole = stripVietnameseClassifiers(wholeNorm);
  if (strippedWhole) candidates.push(strippedWhole);

  for (const candidate of candidates) {
    if (normInput === candidate || cleanInput === candidate) {
      return true;
    }
    // Substring match for phrases
    if (candidate.length >= 3 && (normInput.includes(candidate) || candidate.includes(normInput))) {
      const minLen = Math.min(normInput.length, candidate.length);
      const maxLen = Math.max(normInput.length, candidate.length);
      if (minLen / maxLen >= 0.4) {
        return true;
      }
    }
  }

  return false;
}

export default function VocabularyPage() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const searchParams = useSearchParams();
  const [items, setItems] = useState<VocabularyItem[]>([]);
  const [srsQueue, setSrsQueue] = useState<VocabularyReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("all");
  const [chineseScript, setChineseScript] = useState<"simplified" | "traditional">(
    user?.preferredChineseScript === "traditional" ? "traditional" : "simplified"
  );
  const [selectedFramework, setSelectedFramework] = useState("hsk_3_0");

  useEffect(() => {
    if (user?.preferredChineseScript && selectedFramework !== "tocfl") {
      setChineseScript(user.preferredChineseScript);
    }
  }, [user?.preferredChineseScript, selectedFramework]);
  const [selectedLevelCode, setSelectedLevelCode] = useState("");
  const [flashcardMode, setFlashcardMode] = useState<"word_to_meaning" | "meaning_to_word" | "fill_in_blank" | "audio_to_word">("word_to_meaning");

  // Interactive Vietnamese meaning guessing states on Flashcard front
  const [meaningInput, setMeaningInput] = useState("");
  const [meaningHintStage, setMeaningHintStage] = useState(0);
  const [meaningFeedback, setMeaningFeedback] = useState<{
    isChecked: boolean;
    isCorrect: boolean;
    message: string;
    guidance?: string;
  } | null>(null);

  // Interactive Fill-in-the-blank & Active recall states
  const [fillInput, setFillInput] = useState("");
  const [hintStage, setHintStage] = useState<number>(0);
  const [checkFeedback, setCheckFeedback] = useState<{
    isChecked: boolean;
    isCorrect: boolean;
    message: string;
    guidance: string;
  } | null>(null);

  // Active recall toggle in dictionary
  const [hideMeanings, setHideMeanings] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());

  // Central Vocabulary Engine: Detail Modal, Pagination & Bookmarks
  const [selectedDetailItem, setSelectedDetailItem] = useState<VocabularyItem | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(36);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [masteredIds, setMasteredIds] = useState<Set<string>>(new Set());
  const [srsStatus, setSrsStatus] = useState<PersistenceStatusInfo>({ state: "idle" });
  const [isRecordingReview, setIsRecordingReview] = useState(false);
  const srsSessionNonceRef = useRef<string>(`srs_${Date.now()}`);

  const toggleBookmark = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const nextValue = !bookmarkedIds.has(id);
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (nextValue) next.add(id);
      else next.delete(id);
      return next;
    });
    if (!user) return;
    try {
      await browserLearningClient.toggleVocabularyBookmark(id, { isBookmarked: nextValue });
    } catch (err) {
      setBookmarkedIds((prev) => {
        const revert = new Set(prev);
        if (nextValue) revert.delete(id);
        else revert.add(id);
        return revert;
      });
      setSrsStatus(classifyPersistenceError(err));
    }
  };

  const toggleMastered = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const nextValue = !masteredIds.has(id);
    setMasteredIds((prev) => {
      const next = new Set(prev);
      if (nextValue) next.add(id);
      else next.delete(id);
      return next;
    });
    if (!user) return;
    try {
      await browserLearningClient.toggleVocabularyBookmark(id, { isMastered: nextValue });
    } catch (err) {
      setMasteredIds((prev) => {
        const revert = new Set(prev);
        if (nextValue) revert.delete(id);
        else revert.add(id);
        return revert;
      });
      setSrsStatus(classifyPersistenceError(err));
    }
  };

  const hasPro = isUserPro(user);

  useEffect(() => {
    const selection = resolveVocabularyRouteSelection(
      activeLanguage,
      searchParams.get("track"),
      searchParams.get("level"),
    );
    setSelectedFramework(selection.frameworkId);
    setSelectedLevelCode(selection.levelCode);
    if (activeLanguage === "zh") {
      setChineseScript(getChineseScriptForFramework(selection.frameworkId as "hsk_3_0" | "hsk_legacy" | "tocfl"));
    }
  }, [activeLanguage, searchParams]);

  useEffect(() => {
    let isCurrent = true;

    async function load() {
      setIsLoading(true);
      setLoadError(null);
      setItems([]);
      setSrsQueue([]);
      try {
        // Load vocabulary regardless of whether user is logged in or a guest
        const frameworkId = activeLanguage === "de" ? "cefr" : selectedFramework;
        const allVocab = await browserCatalogClient.getVocabulary({
          language: activeLanguage,
          frameworkId,
          level: selectedLevelCode || undefined,
          search: searchTerm,
        });

        let queue: VocabularyReview[] = [];
        if (user) {
          const [fetchedQueue, bookmarks] = await Promise.all([
            browserLearningClient.getSrsQueue(
              activeLanguage,
              frameworkId,
              selectedLevelCode || undefined
            ),
            browserLearningClient.getVocabularyBookmarks(activeLanguage).catch(() => []),
          ]);
          queue = fetchedQueue;
          if (isCurrent) {
            setBookmarkedIds(
              new Set(bookmarks.filter((b) => b.isBookmarked).map((b) => b.vocabularyId))
            );
            setMasteredIds(
              new Set(bookmarks.filter((b) => b.isMastered).map((b) => b.vocabularyId))
            );
          }
        } else {
          // Guest mode: generate demo flashcards from vocabulary list so visitors can practice immediately
          queue = allVocab.slice(0, 8).map((v) => ({
            id: `guest_rev_${v.id}`,
            userId: "guest",
            vocabularyId: v.id,
            repetitionCount: 0,
            intervalDays: 1,
            easeFactor: 2.5,
            nextReviewAt: new Date().toISOString(),
            lastReviewedAt: new Date().toISOString(),
            status: "new" as const,
            vocabulary: v,
          }));
        }

        if (!isCurrent) return;
        srsSessionNonceRef.current = `srs_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        setItems(allVocab);
        setSrsQueue(queue);
        setCurrentIndex(0);
        setIsFlipped(false);
      } catch (err) {
        if (!isCurrent) return;
        setItems([]);
        setSrsQueue([]);
        setLoadError(
          err instanceof Error
            ? err.message
            : "Không thể tải dữ liệu từ vựng. Vui lòng thử tải lại trang."
        );
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    void load();
    return () => {
      isCurrent = false;
    };
  }, [user, activeLanguage, searchTerm, selectedFramework, selectedLevelCode]);

  const currentReview = srsQueue[currentIndex];

  const handleRate = async (rating: ReviewRating) => {
    if (!currentReview || isRecordingReview) return;
    if (user) {
      setIsRecordingReview(true);
      setSrsStatus({ state: "saving", message: "Đang lưu tiến độ ôn tập SRS..." });
      try {
        await browserLearningClient.recordSrsReview(
          currentReview.vocabularyId,
          rating,
          `${srsSessionNonceRef.current}:${currentReview.vocabularyId}:${currentIndex}:${currentReview.repetitionCount}:${rating}`
        );
        setSrsStatus({
          state: "saved",
          message: "Đã lưu lịch sử SRS và cộng +5 XP lên máy chủ.",
          updatedAt: new Date().toISOString(),
        });
      } catch (err) {
        setSrsStatus(classifyPersistenceError(err));
        setIsRecordingReview(false);
        return;
      } finally {
        setIsRecordingReview(false);
      }
    }

    setIsFlipped(false);
    setFillInput("");
    setHintStage(0);
    setCheckFeedback(null);
    setMeaningInput("");
    setMeaningHintStage(0);
    setMeaningFeedback(null);

    if (currentIndex + 1 < srsQueue.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Completed queue
      setCurrentIndex(srsQueue.length);
    }
  };

  const handleRequestMeaningHint = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setMeaningHintStage((prev) => Math.min(prev + 1, 2));
  };

  const handleCheckMeaning = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentReview?.vocabulary) return;
    const target = currentReview.vocabulary.translationVi || "";
    if (!meaningInput.trim()) {
      setMeaningFeedback({
        isChecked: true,
        isCorrect: false,
        message: "Vui lòng nhập nghĩa tiếng Việt bạn đoán trước khi kiểm tra.",
      });
      return;
    }

    const isMatch = checkVietnameseMeaningMatch(meaningInput, target);
    if (isMatch) {
      setMeaningFeedback({
        isChecked: true,
        isCorrect: true,
        message: `Chính xác! Nghĩa chuẩn là: "${target}".`,
        guidance: currentReview.vocabulary.exampleTranslationVi
          ? `Ngữ cảnh: "${currentReview.vocabulary.exampleSentence || ""}" (${currentReview.vocabulary.exampleTranslationVi})`
          : "Tuyệt vời! Bạn đã ghi nhớ từ vựng này rất chuẩn xác.",
      });
    } else {
      setMeaningFeedback({
        isChecked: true,
        isCorrect: false,
        message: `Chưa chính xác (Bạn đã nhập: "${meaningInput}").`,
        guidance: "Hãy xem thêm gợi ý bên dưới hoặc bấm 'Chọn lật thẻ hẳn' để học từ vựng này nhé!",
      });
      if (meaningHintStage === 0) {
        setMeaningHintStage(1);
      }
    }
  };

  const handleNextCardAfterCorrect = () => {
    void handleRate("good");
  };

  const handleRequestHint = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (hintStage === 0) setHintStage(1);
    else if (hintStage === 1) setHintStage(2);
  };

  const handleCheckFillIn = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentReview?.vocabulary) return;
    const targetWord = currentReview.vocabulary.word.trim();
    // Normalize target & input (strip articles like der/die/das for comparison if student omitted them)
    const cleanTarget = targetWord.toLowerCase().replace(/^(der|die|das)\s+/i, "").trim();
    const cleanInput = fillInput.toLowerCase().replace(/^(der|die|das)\s+/i, "").trim();

    const isMatch = cleanInput === cleanTarget || cleanInput === targetWord.toLowerCase();

    if (isMatch) {
      setCheckFeedback({
        isChecked: true,
        isCorrect: true,
        message: `Chính xác! Từ chuẩn là: "${targetWord}".`,
        guidance: currentReview.vocabulary.exampleSentence
          ? `Ngữ cảnh: "${currentReview.vocabulary.exampleSentence}" (${currentReview.vocabulary.exampleTranslationVi || ""})`
          : `Nghĩa: "${currentReview.vocabulary.translationVi}". Bạn đã ghi nhớ từ này rất vững!`,
      });
    } else {
      let guidance = "";
      if (activeLanguage === "de") {
        const article = currentReview.vocabulary.deArticle ? `Mạo từ: "${currentReview.vocabulary.deArticle}". ` : "";
        guidance = `${article}Lưu ý cấu trúc âm tiết, đuôi từ hoặc biến âm Umlaut. Hãy gõ lại một lần nữa để não bộ ghi nhớ sâu!`;
      } else {
        guidance = `Phiên âm: "${currentReview.vocabulary.pronunciation || ""}". Hãy chú ý thanh điệu và số nét chữ Hán.`;
      }
      setCheckFeedback({
        isChecked: true,
        isCorrect: false,
        message: `Chưa chính xác (Bạn đã nhập: "${fillInput || "(trống)"}").`,
        guidance,
      });
    }
  };

  const toggleRevealMeaning = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const topics = Array.from(new Set(items.map((i) => i.topic).filter(Boolean)));
  const filteredItems = items.filter((i) => selectedTopic === "all" || i.topic === selectedTopic);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {activeLanguage === "de" ? "Từ Vựng Tiếng Đức (SRS)" : "Từ Vựng Tiếng Trung (SRS)"}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Ôn tập từ vựng theo thuật toán lặp lại ngắt quãng SM-2 và tra cứu từ điển chuẩn hóa theo cấp độ.
          </p>
        </div>

        {/* Language switch and filters */}
        <div className="flex items-center gap-2 flex-wrap">
          {activeLanguage === "de" && (
            <select
              aria-label="Cấp độ từ vựng tiếng Đức"
              value={selectedLevelCode}
              onChange={(event) => {
                setSelectedLevelCode(event.target.value);
                setVisibleLimit(36);
              }}
              className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs"
            >
              <option value="">Tất cả cấp độ (A1–B2)</option>
              <option value="A1">A1 - Mới bắt đầu</option>
              <option value="A2">A2 - Sơ cấp</option>
              <option value="B1">B1 - Trung cấp</option>
              <option value="B2">B2 - Trung cao cấp</option>
            </select>
          )}

          {activeLanguage === "zh" && (
            <>
              <select
                aria-label="Chương trình tiếng Trung"
                value={selectedFramework}
                onChange={(event) => {
                  const framework = event.target.value as "hsk_3_0" | "hsk_legacy" | "tocfl";
                  setSelectedFramework(framework);
                  setSelectedLevelCode("");
                  setVisibleLimit(36);
                  setChineseScript(getChineseScriptForFramework(framework));
                }}
                className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs"
              >
                <option value="hsk_3_0">HSK 3.0 (Chuẩn CTI)</option>
                <option value="hsk_legacy">HSK Legacy 2.0</option>
                <option value="tocfl">TOCFL (Đài Loan)</option>
              </select>
              <select
                aria-label="Cấp độ từ vựng"
                value={selectedLevelCode}
                onChange={(event) => {
                  setSelectedLevelCode(event.target.value);
                  setVisibleLimit(36);
                }}
                className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs"
              >
                <option value="">Tất cả cấp độ</option>
                {(selectedFramework === "hsk_3_0"
                  ? [
                    { val: "1", label: "HSK 1 (Sơ cấp - 500 từ)" },
                    { val: "2", label: "HSK 2 (Sơ cấp - 772 từ)" },
                    { val: "3", label: "HSK 3 (Sơ cấp - 973 từ)" },
                    { val: "4", label: "HSK 4 (Trung cấp - 1000 từ)" },
                    { val: "5", label: "HSK 5 (Trung cấp - 1071 từ)" },
                    { val: "6", label: "HSK 6 (Trung cấp - 1140 từ)" },
                    { val: "7-9", label: "HSK 7-9 (Cao cấp - 5636 từ)" },
                  ]
                  : selectedFramework === "hsk_legacy"
                    ? ["HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5", "HSK 6"].map((l) => ({ val: l, label: l }))
                    : [
                      { val: "1", label: "TOCFL Cấp 1" },
                      { val: "2", label: "TOCFL Cấp 2" },
                      { val: "Band A (Level 1-2)", label: "Band A (Cấp 1-2)" },
                      { val: "Band B (Level 3-4)", label: "Band B (Cấp 3-4)" },
                    ]
                ).map((level) => (
                  <option key={level.val} value={level.val}>
                    {level.label}
                  </option>
                ))}
              </select>
            </>
          )}
          {activeLanguage === "zh" && (
            <div className="flex items-center rounded-lg border border-slate-200 bg-white p-1 text-xs">
              <button
                onClick={() => setChineseScript("simplified")}
                className={`px-2.5 py-1 rounded font-medium ${chineseScript === "simplified" ? "bg-red-600 text-white" : "text-slate-600"}`}
              >
                Giản thể
              </button>
              <button
                onClick={() => setChineseScript("traditional")}
                className={`px-2.5 py-1 rounded font-medium ${chineseScript === "traditional" ? "bg-red-600 text-white" : "text-slate-600"}`}
              >
                Phồn thể (Đài Loan)
              </button>
            </div>
          )}

          <div className="flex lg:hidden rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
            <button
              onClick={() => setActiveLanguage("de")}
              className={`px-3 py-1 rounded-md font-semibold transition-all ${activeLanguage === "de" ? "bg-amber-500 text-white" : "text-slate-600"
                }`}
            >
              🇩🇪 Tiếng Đức
            </button>
            <button
              onClick={() => setActiveLanguage("zh")}
              className={`px-3 py-1 rounded-md font-semibold transition-all ${activeLanguage === "zh" ? "bg-red-600 text-white" : "text-slate-600"
                }`}
            >
              🇨🇳 Tiếng Trung
            </button>
          </div>
        </div>
      </div>

      <Tabs defaultValue="srs" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <TabsList className="bg-slate-100 p-1">
            <TabsTrigger value="srs" className="gap-2 text-xs">
              <BrainCircuit className="h-4 w-4" />
              <span>Phiên ôn tập SRS ({isLoading ? "…" : srsQueue.length - currentIndex > 0 ? srsQueue.length - currentIndex : 0})</span>
            </TabsTrigger>
            <TabsTrigger value="dictionary" className="gap-2 text-xs">
              <BookOpen className="h-4 w-4" />
              <span>Kho từ vựng ({isLoading ? "đang tải" : `${items.length} từ`})</span>
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2">
            <Link href="/speed-quiz">
              <Button size="sm" variant="outline" className="h-8 text-xs font-semibold gap-1.5 border-slate-200 text-slate-700 hover:bg-slate-50">
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                <span>Luyện Phản Xạ 60s</span>
              </Button>
            </Link>

            {hasPro && (
              <Badge className="bg-emerald-50 text-emerald-800 border-emerald-200 text-xs font-semibold gap-1 py-1 px-2.5">
                <Crown className="h-3 w-3 text-emerald-600" />
                <span>Toàn quyền</span>
              </Badge>
            )}
          </div>
        </div>

        {/* TAB 1: SM-2 SPACED REPETITION FLASHCARD SESSION */}
        <TabsContent value="srs">
          {srsStatus.state !== "idle" && (
            <div className="mb-4 max-w-xl mx-auto">
              <PersistenceStatusBanner status={srsStatus} compact />
            </div>
          )}
          {isLoading ? (
            <div className="py-12 text-center text-sm text-slate-500" role="status">Đang tải phiên ôn tập...</div>
          ) : loadError ? (
            <div className="py-12 text-center text-sm text-red-700" role="alert">{loadError}</div>
          ) : currentReview && currentIndex < srsQueue.length ? (
            <div className="max-w-xl mx-auto space-y-6">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Thẻ {currentIndex + 1} / {srsQueue.length}</span>
                <Badge variant="outline" className="text-[10px]">
                  Cấp độ: {currentReview.vocabulary?.levelCode}
                </Badge>
              </div>

              {/* 4 Flashcard Modes Selector */}
              <div className="flex items-center justify-center gap-1.5 p-1 bg-slate-100 rounded-xl text-xs flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setFlashcardMode("word_to_meaning");
                    setIsFlipped(false);
                  }}
                  className={`px-3 py-1 rounded-lg font-medium transition-all ${flashcardMode === "word_to_meaning" ? "bg-white text-primary shadow-sm font-bold" : "text-slate-600 hover:text-slate-900"
                    }`}
                >
                  Từ vựng → Nghĩa
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFlashcardMode("meaning_to_word");
                    setIsFlipped(false);
                  }}
                  className={`px-3 py-1 rounded-lg font-medium transition-all ${flashcardMode === "meaning_to_word" ? "bg-white text-primary shadow-sm font-bold" : "text-slate-600 hover:text-slate-900"
                    }`}
                >
                  Nghĩa → Từ vựng
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFlashcardMode("fill_in_blank");
                    setIsFlipped(false);
                  }}
                  className={`px-3 py-1 rounded-lg font-medium transition-all ${flashcardMode === "fill_in_blank" ? "bg-white text-primary shadow-sm font-bold" : "text-slate-600 hover:text-slate-900"
                    }`}
                >
                  Điền vào chỗ trống
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFlashcardMode("audio_to_word");
                    setIsFlipped(false);
                  }}
                  className={`px-3 py-1 rounded-lg font-medium transition-all ${flashcardMode === "audio_to_word" ? "bg-white text-primary shadow-sm font-bold" : "text-slate-600 hover:text-slate-900"
                    }`}
                >
                  Nghe âm → Từ
                </button>
              </div>

              {/* 3D Flip Flashcard */}
              <div
                onClick={() => setIsFlipped(!isFlipped)}
                className="cursor-pointer min-h-[320px] rounded-3xl border-2 border-slate-200 bg-white p-8 shadow-md hover:shadow-lg transition-all flex flex-col items-center justify-center text-center relative select-none"
              >
                {!isFlipped ? (
                  // FRONT OF CARD BY MODE
                  <div className="space-y-4 w-full">
                    {flashcardMode === "word_to_meaning" && (
                      <div className="space-y-4 w-full">
                        {activeLanguage === "de" && currentReview.vocabulary?.deArticle && (
                          <Badge
                            className={`text-xs px-3 py-1 uppercase font-extrabold ${currentReview.vocabulary.deArticle === "der"
                                ? "bg-blue-100 text-blue-800 border-blue-300"
                                : currentReview.vocabulary.deArticle === "die"
                                  ? "bg-rose-100 text-rose-800 border-rose-300"
                                  : "bg-emerald-100 text-emerald-800 border-emerald-300"
                              }`}
                          >
                            {currentReview.vocabulary.deArticle} (Giống {currentReview.vocabulary.deArticle === "der" ? "Đực" : currentReview.vocabulary.deArticle === "die" ? "Cái" : "Trung"})
                          </Badge>
                        )}
                        <h2 className={`text-4xl font-extrabold text-slate-900 tracking-tight ${activeLanguage === "zh" ? "font-chinese" : ""}`}>
                          {activeLanguage === "zh"
                            ? chineseScript === "traditional"
                              ? currentReview.vocabulary?.zhTraditional || currentReview.vocabulary?.word
                              : currentReview.vocabulary?.zhSimplified || currentReview.vocabulary?.word
                            : currentReview.vocabulary?.word}
                        </h2>
                        {getDisplayPronunciation(currentReview.vocabulary) && (
                          <p className="text-base text-slate-600 font-medium font-mono tracking-wide">
                            {getDisplayPronunciation(currentReview.vocabulary)}
                          </p>
                        )}
                        <div className="pt-1 flex items-center justify-center gap-2">
                          <AudioPronounceButton
                            text={
                              activeLanguage === "zh"
                                ? chineseScript === "traditional"
                                  ? currentReview.vocabulary?.zhTraditional || currentReview.vocabulary?.word || ""
                                  : currentReview.vocabulary?.zhSimplified || currentReview.vocabulary?.word || ""
                                : currentReview.vocabulary?.word || ""
                            }
                            language={activeLanguage}
                            variant={chineseScript === "traditional" ? "taiwan" : "standard"}
                            showSlowToggle={true}
                            size="md"
                            label="Phát âm"
                          />
                        </div>

                        {/* Interactive Meaning Recall & Progressive Hints */}
                        <div
                          className="mt-4 pt-4 border-t border-slate-100 text-left space-y-3 w-full max-w-md mx-auto"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                            <span className="font-bold text-slate-700 flex items-center gap-1.5">
                              <Sparkles className="h-3.5 w-3.5 text-primary" />
                              <span>Nhập nghĩa tiếng Việt của từ:</span>
                            </span>
                            {currentReview.vocabulary?.topic && (
                              <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md font-medium">
                                Chủ đề: {currentReview.vocabulary.topic}
                              </span>
                            )}
                          </div>

                          {/* Progressive Hint Box */}
                          <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3 text-xs text-indigo-950 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-primary flex items-center gap-1">
                                💡 Gợi ý ({meaningHintStage === 0 ? "cơ bản" : `mức ${meaningHintStage}/2`}):
                              </span>
                              {meaningHintStage < 2 && (
                                <button
                                  type="button"
                                  onClick={handleRequestMeaningHint}
                                  className="text-[11px] font-bold text-primary hover:underline"
                                >
                                  + Gợi ý thêm
                                </button>
                              )}
                            </div>
                            <p className="text-slate-700 leading-relaxed">
                              {(() => {
                                const primary = (currentReview.vocabulary?.translationVi || "").split(/[/,;]/)[0].trim();
                                const wordCount = primary.split(/\s+/).filter(Boolean).length;
                                const firstChar = primary.charAt(0).toUpperCase();

                                if (meaningHintStage === 0) {
                                  return `Cụm gồm ${wordCount} từ tiếng Việt · Bắt đầu bằng chữ "${firstChar}..."`;
                                } else if (meaningHintStage === 1) {
                                  const masked = primary
                                    .split(/\s+/)
                                    .filter(Boolean)
                                    .map((w) => (w[0] ? w[0].toUpperCase() + "_".repeat(Math.max(1, w.length - 1)) : ""))
                                    .join(" ");
                                  return `Cấu trúc: ${masked}${currentReview.vocabulary?.exampleTranslationVi
                                      ? ` (Ngữ cảnh: "${currentReview.vocabulary.exampleTranslationVi}")`
                                      : ""
                                    }`;
                                } else {
                                  return `Gợi ý chi tiết: Bắt đầu bằng "${primary.slice(0, 3)}..."${currentReview.vocabulary?.exampleSentence
                                      ? ` · Câu ví dụ: "${currentReview.vocabulary.exampleSentence}"`
                                      : ""
                                    }`;
                                }
                              })()}
                            </p>
                          </div>

                          {/* Input row */}
                          {!meaningFeedback?.isCorrect && (
                            <div className="space-y-2">
                              <div className="flex gap-2">
                                <Input
                                  placeholder="Gõ nghĩa tiếng Việt vào đây..."
                                  value={meaningInput}
                                  onChange={(e) => setMeaningInput(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      e.preventDefault();
                                      handleCheckMeaning();
                                    }
                                  }}
                                  className="h-10 text-xs font-medium bg-white"
                                />
                                <Button
                                  type="button"
                                  onClick={() => handleCheckMeaning()}
                                  className="h-10 px-4 text-xs font-bold shrink-0 bg-primary hover:bg-primary/90 text-white shadow-sm"
                                >
                                  Kiểm tra
                                </Button>
                              </div>

                              <div className="flex items-center justify-between text-xs pt-0.5">
                                <button
                                  type="button"
                                  onClick={handleRequestMeaningHint}
                                  disabled={meaningHintStage >= 2}
                                  className="text-[11px] font-semibold text-slate-500 hover:text-primary disabled:opacity-40"
                                >
                                  {meaningHintStage < 2 ? "💡 Gợi ý tiếp" : "Đã hết gợi ý"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setIsFlipped(true)}
                                  className="text-[11px] font-bold text-indigo-700 hover:underline"
                                >
                                  Chọn lật thẻ hẳn →
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Feedback Banner */}
                          {meaningFeedback && (
                            <div
                              className={`p-3.5 rounded-xl border text-xs text-left space-y-2 animate-in fade-in ${meaningFeedback.isCorrect
                                  ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                                  : "bg-rose-50 border-rose-200 text-rose-950"
                                }`}
                            >
                              <div className="flex items-center gap-2 font-bold">
                                {meaningFeedback.isCorrect ? (
                                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                                ) : (
                                  <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                                )}
                                <span>{meaningFeedback.message}</span>
                              </div>
                              {meaningFeedback.guidance && (
                                <p className="text-slate-600 text-[11px] leading-relaxed">
                                  {meaningFeedback.guidance}
                                </p>
                              )}

                              {meaningFeedback.isCorrect ? (
                                <div className="pt-1">
                                  <Button
                                    type="button"
                                    onClick={handleNextCardAfterCorrect}
                                    className="w-full h-9 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 shadow-sm"
                                  >
                                    <span>Qua thẻ tiếp theo</span>
                                    <ArrowRight className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              ) : (
                                <div className="pt-1 flex items-center gap-2">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleRequestMeaningHint}
                                    className="h-8 text-[11px] font-bold border-rose-200 text-rose-800 hover:bg-rose-100"
                                  >
                                    💡 Gợi ý tiếp
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setIsFlipped(true)}
                                    className="h-8 text-[11px] font-bold text-slate-700 hover:text-primary"
                                  >
                                    Chọn lật thẻ hẳn →
                                  </Button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {flashcardMode === "meaning_to_word" && (
                      <>
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                          Đoán từ vựng {activeLanguage === "de" ? "tiếng Đức" : "tiếng Trung"} từ nghĩa:
                        </span>
                        <h2 className="text-3xl font-extrabold text-primary tracking-tight">
                          {currentReview.vocabulary?.translationVi}
                        </h2>
                        {currentReview.vocabulary?.topic && (
                          <p className="text-xs text-slate-500">Chủ đề: {currentReview.vocabulary.topic}</p>
                        )}
                      </>
                    )}

                    {flashcardMode === "fill_in_blank" && (
                      <div className="space-y-4 text-left" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                            Điền từ còn thiếu vào câu
                          </span>
                          <span className="text-[11px] text-slate-400">
                            Gợi ý từng mức · Không hiện ngay kết quả
                          </span>
                        </div>

                        {/* Sentence with blank */}
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                          <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
                            {currentReview.vocabulary?.exampleSentence
                              ? maskVocabularyInSentence(
                                currentReview.vocabulary.exampleSentence,
                                currentReview.vocabulary,
                                chineseScript
                              )
                              : `[ _____ ] (${currentReview.vocabulary?.translationVi})`}
                          </h3>
                          {currentReview.vocabulary?.exampleTranslationVi && (
                            <p className="text-xs text-slate-500 italic mt-1.5">
                              "{currentReview.vocabulary.exampleTranslationVi}"
                            </p>
                          )}
                        </div>

                        {/* Hint box if requested */}
                        {hintStage > 0 && (
                          <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-left text-xs text-amber-950 space-y-1 animate-in fade-in">
                            <div className="flex items-center gap-1.5 font-bold text-amber-900">
                              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                              <span>Gợi ý mức {hintStage}/2:</span>
                            </div>
                            {hintStage === 1 && (
                              <p>
                                {activeLanguage === "de"
                                  ? `Từ gồm ${(currentReview.vocabulary?.word || "").replace(/^(der|die|das)\s+/i, "").length} chữ cái, ${currentReview.vocabulary?.deArticle ? `mạo từ "${currentReview.vocabulary.deArticle}", ` : ""
                                  }bắt đầu bằng chữ "${(currentReview.vocabulary?.word || "").replace(/^(der|die|das)\s+/i, "")[0] || ""}".`
                                  : `Từ gồm ${(currentReview.vocabulary?.word || "").length} chữ, phiên âm "${currentReview.vocabulary?.pronunciation || ""}".`}
                              </p>
                            )}
                            {hintStage === 2 && (
                              <p>
                                Bắt đầu bằng:{" "}
                                <span className="font-mono font-bold tracking-wider text-amber-900 bg-amber-100 px-1.5 py-0.5 rounded">
                                  {(currentReview.vocabulary?.word || "").replace(/^(der|die|das)\s+/i, "").slice(0, 2)}
                                  {"_".repeat(Math.max(1, ((currentReview.vocabulary?.word || "").replace(/^(der|die|das)\s+/i, "")).length - 2))}
                                </span>
                              </p>
                            )}
                          </div>
                        )}

                        {/* Input form */}
                        <div className="space-y-3">
                          <div className="flex gap-2">
                            <Input
                              placeholder="Gõ từ cần điền vào đây..."
                              value={fillInput}
                              onChange={(e) => setFillInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleCheckFillIn();
                                }
                              }}
                              className="text-xs h-10 font-medium"
                            />
                            <Button
                              type="button"
                              onClick={() => handleCheckFillIn()}
                              size="sm"
                              className="h-10 px-4 text-xs font-bold shrink-0 shadow-sm"
                            >
                              Kiểm tra
                            </Button>
                          </div>

                          <div className="flex items-center justify-between text-xs pt-1">
                            <button
                              type="button"
                              onClick={handleRequestHint}
                              disabled={hintStage >= 2}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 hover:text-amber-800 disabled:opacity-50"
                            >
                              <Sparkles className="h-3.5 w-3.5" />
                              <span>{hintStage === 0 ? "💡 Xin gợi ý (không hiện đáp án)" : hintStage === 1 ? "💡 Gợi ý thêm 1 chữ cái" : "Đã hết gợi ý"}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setIsFlipped(true)}
                              className="text-[11px] text-slate-500 hover:underline"
                            >
                              Xem đáp án đầy đủ →
                            </button>
                          </div>
                        </div>

                        {/* Feedback result */}
                        {checkFeedback?.isChecked && (
                          <div
                            className={`p-3.5 rounded-xl border text-xs text-left space-y-1.5 animate-in fade-in ${checkFeedback.isCorrect
                                ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                                : "bg-red-50 border-red-200 text-red-950"
                              }`}
                          >
                            <div className="flex items-center gap-1.5 font-bold">
                              {checkFeedback.isCorrect ? (
                                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                              ) : (
                                <RotateCcw className="h-4 w-4 text-red-600 shrink-0" />
                              )}
                              <span>{checkFeedback.message}</span>
                            </div>
                            <p className="text-slate-600 leading-relaxed">{checkFeedback.guidance}</p>
                            {!checkFeedback.isCorrect && (
                              <div className="pt-1 flex gap-2">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setFillInput("");
                                    setCheckFeedback(null);
                                  }}
                                  className="h-7 text-[11px] font-semibold border-red-200 text-red-800 hover:bg-red-100"
                                >
                                  Thử lại một lần nữa
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setIsFlipped(true)}
                                  className="h-7 text-[11px] font-semibold text-slate-600"
                                >
                                  Lật thẻ xem toàn bộ
                                </Button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {flashcardMode === "audio_to_word" && (
                      <div className="space-y-3">
                        <span className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200">
                          Nghe phát âm và đoán từ
                        </span>
                        <div className="py-4 flex justify-center">
                          <AudioPronounceButton
                            text={
                              activeLanguage === "zh"
                                ? chineseScript === "traditional"
                                  ? currentReview.vocabulary?.zhTraditional || currentReview.vocabulary?.word || ""
                                  : currentReview.vocabulary?.zhSimplified || currentReview.vocabulary?.word || ""
                                : currentReview.vocabulary?.word || ""
                            }
                            language={activeLanguage}
                            variant={chineseScript === "traditional" ? "taiwan" : "standard"}
                            showSlowToggle={true}
                            size="md"
                            label="Nghe phát âm"
                          />
                        </div>
                        <p className="text-xs text-slate-400">Nhấp vào loa để nghe lại trước khi lật thẻ</p>
                      </div>
                    )}

                    <p className="text-xs text-slate-400 mt-4 flex items-center justify-center gap-1">
                      <RotateCcw className="h-3 w-3" />
                      <span>Nhấp để lật xem đáp án</span>
                    </p>
                  </div>
                ) : (
                  // BACK OF CARD
                  <div className="space-y-4 animate-in fade-in zoom-in-95 duration-200 w-full">
                    <div className="border-b border-slate-100 pb-3">
                      <div className="flex items-center justify-center gap-1.5 flex-wrap mb-1">
                        {activeLanguage === "de" && currentReview.vocabulary?.deArticle && (
                          <Badge className="text-xs px-2 py-0.5 uppercase" variant="outline">
                            {currentReview.vocabulary.deArticle}
                          </Badge>
                        )}
                        {formatPartOfSpeechVi(currentReview.vocabulary?.partOfSpeech) && (
                          <Badge className="text-[11px] px-2 py-0.5 bg-slate-100 text-slate-700 border-slate-200" variant="outline">
                            {formatPartOfSpeechVi(currentReview.vocabulary?.partOfSpeech)}
                          </Badge>
                        )}
                      </div>
                      <h2 className={`text-3xl font-extrabold text-slate-900 ${activeLanguage === "zh" ? "font-chinese" : ""}`}>
                        {activeLanguage === "zh"
                          ? chineseScript === "traditional"
                            ? currentReview.vocabulary?.zhTraditional || currentReview.vocabulary?.word
                            : currentReview.vocabulary?.zhSimplified || currentReview.vocabulary?.word
                          : currentReview.vocabulary?.word}
                      </h2>
                      {getDisplayPronunciation(currentReview.vocabulary) && (
                        <p className="text-sm text-slate-500 font-mono mt-0.5">
                          {getDisplayPronunciation(currentReview.vocabulary)}
                        </p>
                      )}
                    </div>

                    <h3 className="text-2xl font-bold text-primary">
                      {currentReview.vocabulary?.translationVi}
                    </h3>

                    {activeLanguage === "de" && currentReview.vocabulary?.dePlural && (
                      <div className="text-xs text-slate-600">
                        <span className="font-semibold text-slate-400">Số nhiều: </span>
                        <span className="font-bold text-slate-800">{currentReview.vocabulary.dePlural}</span>
                      </div>
                    )}

                    {activeLanguage === "zh" &&
                      currentReview.vocabulary?.additionalMeanings &&
                      currentReview.vocabulary.additionalMeanings.length > 0 && (
                        <div className="rounded-xl bg-amber-50/90 border border-amber-200 p-3 text-left text-[11px] space-y-1">
                          <p className="font-bold text-amber-900">Đa âm tự (多音字) &amp; cách đọc khác:</p>
                          <ul className="space-y-0.5 text-amber-900/90 list-disc pl-4">
                            {currentReview.vocabulary.additionalMeanings.map((reading, idx) => (
                              <li key={idx}>{reading}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                    {currentReview.vocabulary?.exampleSentence && (
                      <div className="mt-4 rounded-xl bg-slate-50 p-4 border border-slate-100 text-left text-xs space-y-1 relative group">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold text-slate-900">{currentReview.vocabulary.exampleSentence}</p>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (currentReview.vocabulary?.exampleSentence) {
                                playSpeech(currentReview.vocabulary.exampleSentence, activeLanguage);
                              }
                            }}
                            className="text-slate-400 hover:text-primary p-1 rounded transition-colors shrink-0"
                            title="Nghe câu ví dụ"
                          >
                            <Volume2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="text-slate-500">{currentReview.vocabulary.exampleTranslationVi}</p>
                      </div>
                    )}

                    <p className="text-[11px] text-slate-400">
                      Chủ đề: {currentReview.vocabulary?.topic || "Tổng quát"}
                    </p>
                  </div>
                )}
              </div>

              {/* SM-2 Rating Controls */}
              {isFlipped ? (
                <div className="grid grid-cols-4 gap-2 pt-2 animate-in fade-in slide-in-from-bottom-2">
                  <button
                    onClick={() => handleRate("again")}
                    className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 p-3 text-red-800 hover:bg-red-100 transition-colors"
                  >
                    <span className="font-bold text-xs">Quên</span>
                    <span className="text-[10px] text-red-600 mt-0.5">&lt; 1 ngày</span>
                  </button>
                  <button
                    onClick={() => handleRate("hard")}
                    className="flex flex-col items-center justify-center rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-800 hover:bg-amber-100 transition-colors"
                  >
                    <span className="font-bold text-xs">Khó</span>
                    <span className="text-[10px] text-amber-600 mt-0.5">1-2 ngày</span>
                  </button>
                  <button
                    onClick={() => handleRate("good")}
                    className="flex flex-col items-center justify-center rounded-xl border border-blue-200 bg-blue-50 p-3 text-blue-800 hover:bg-blue-100 transition-colors"
                  >
                    <span className="font-bold text-xs">Nhớ tốt</span>
                    <span className="text-[10px] text-blue-600 mt-0.5">3-5 ngày</span>
                  </button>
                  <button
                    onClick={() => handleRate("easy")}
                    className="flex flex-col items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-800 hover:bg-emerald-100 transition-colors"
                  >
                    <span className="font-bold text-xs">Dễ</span>
                    <span className="text-[10px] text-emerald-600 mt-0.5">7+ ngày</span>
                  </button>
                </div>
              ) : meaningFeedback?.isCorrect ? (
                <Button
                  onClick={handleNextCardAfterCorrect}
                  className="w-full text-xs font-bold py-5 bg-emerald-600 hover:bg-emerald-700 text-white gap-2 shadow-sm"
                >
                  <span>Qua thẻ tiếp theo</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  onClick={() => setIsFlipped(true)}
                  className="w-full text-xs font-semibold py-5"
                >
                  Hiển thị đáp án (Lật thẻ)
                </Button>
              )}
            </div>
          ) : (
            <div className="max-w-md mx-auto rounded-3xl border border-emerald-200 bg-emerald-50/50 p-8 text-center space-y-4" role="status">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
                <Check className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                Xuất Sắc! Bạn Đã Hoàn Thành Phiên Ôn Tập Hôm Nay
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Tất cả các từ vựng đến hạn đã được cập nhật chu kỳ ghi nhớ SM-2. Hãy quay lại vào ngày mai hoặc tra cứu thêm từ vựng mới!
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2 text-xs"
                onClick={() => {
                  setCurrentIndex(0);
                  setIsFlipped(false);
                }}
              >
                Ôn tập lại danh sách này
              </Button>
            </div>
          )}
        </TabsContent>

        {/* TAB 2: COMPREHENSIVE VOCABULARY DICTIONARY */}
        <TabsContent value="dictionary">
          <div className="space-y-4">
            {/* Search, Topic Filters & Active Recall Tools */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 space-y-1.5">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder={
                      activeLanguage === "de"
                        ? "Tìm từ tiếng Đức (hỗ trợ ä, ö, ü, ß) hoặc nghĩa tiếng Việt..."
                        : "Tìm chữ Hán, phiên âm Pinyin hoặc nghĩa tiếng Việt..."
                    }
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 text-xs"
                  />
                </div>
                {activeLanguage === "de" && (
                  <div className="flex items-center gap-1 flex-wrap" aria-label="Phím tắt ký tự tiếng Đức">
                    <span className="text-[11px] text-slate-400 mr-1">Chèn nhanh:</span>
                    {["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"].map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => setSearchTerm((prev) => `${prev}${ch}`)}
                        className="h-6 min-w-[24px] rounded border border-slate-200 bg-white px-1.5 text-xs font-bold text-slate-700 hover:border-primary hover:bg-indigo-50"
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="rounded-md border border-input bg-background px-3 py-1.5 text-xs text-slate-700"
              >
                <option value="all">Tất cả chủ đề</option>
                {topics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setHideMeanings(!hideMeanings)}
                className={`h-9 text-xs font-semibold gap-1.5 transition-all shrink-0 ${hideMeanings
                    ? "bg-amber-100 border-amber-400 text-amber-900 shadow-sm"
                    : "text-slate-700 hover:bg-slate-50"
                  }`}
                title="Bật tính năng che nghĩa tiếng Việt để tự nhớ từ vựng"
              >
                <BrainCircuit className="h-3.5 w-3.5 text-amber-600" />
                <span>{hideMeanings ? "Đang che nghĩa (Bấm xem)" : "Che nghĩa tự kiểm tra"}</span>
              </Button>
            </div>

            {/* Vocabulary Table / Cards */}
            {isLoading ? (
              <div className="py-12 text-center text-sm text-slate-500" role="status">Đang tải kho từ vựng...</div>
            ) : loadError ? (
              <div className="py-12 text-center text-sm text-red-700" role="alert">{loadError}</div>
            ) : filteredItems.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500" role="status">
                {searchTerm ? "Không tìm thấy từ phù hợp." : "Chưa có từ vựng cho ngôn ngữ này."}
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredItems.slice(0, visibleLimit).map((item) => (
                    <Card
                      key={item.id}
                      onClick={() => setSelectedDetailItem(item)}
                      className="border-slate-200 shadow-sm hover:border-primary/50 hover:shadow-md transition-all cursor-pointer group"
                    >
                      <CardContent className="p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            {activeLanguage === "de" && item.deArticle && (
                              <Badge
                                className={`text-[10px] py-0 px-1.5 uppercase font-bold ${item.deArticle === "der"
                                    ? "bg-blue-100 text-blue-800"
                                    : item.deArticle === "die"
                                      ? "bg-rose-100 text-rose-800"
                                      : "bg-emerald-100 text-emerald-800"
                                  }`}
                              >
                                {item.deArticle}
                              </Badge>
                            )}
                            <h4 className="font-bold text-base text-slate-900 group-hover:text-primary transition-colors">
                              {activeLanguage === "zh"
                                ? chineseScript === "traditional"
                                  ? item.zhTraditional || item.word
                                  : item.zhSimplified || item.word
                                : item.word}
                            </h4>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => toggleBookmark(item.id, e)}
                              className={`p-1 rounded hover:bg-slate-100 transition-colors ${bookmarkedIds.has(item.id) ? "text-amber-500 fill-amber-500" : "text-slate-400"
                                }`}
                              title="Lưu từ yêu thích"
                            >
                              <Bookmark className="h-3.5 w-3.5" />
                            </button>
                            <AudioPronounceButton
                              text={
                                activeLanguage === "zh"
                                  ? chineseScript === "traditional"
                                    ? item.zhTraditional || item.word
                                    : item.zhSimplified || item.word
                                  : item.word
                              }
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
                              toggleRevealMeaning(item.id);
                            }}
                            className="w-full text-left py-1 px-2 rounded-lg bg-amber-50/80 border border-amber-200 text-amber-900 font-semibold text-[11px] hover:bg-amber-100 transition-colors"
                            title="Bấm để kiểm tra đáp án nghĩa tiếng Việt"
                          >
                            🔒 Bấm để xem nghĩa tiếng Việt
                          </button>
                        ) : (
                          <p className="text-xs font-semibold text-primary">
                            {item.translationVi}
                          </p>
                        )}

                        {getDisplayPronunciation(item) && (
                          <p className="text-[11px] text-slate-400 font-mono">
                            {getDisplayPronunciation(item)}
                          </p>
                        )}

                        {item.topic && (
                          <p className="text-[10px] text-slate-400">
                            Chủ đề: <span className="font-medium text-slate-600">{item.topic}</span>
                          </p>
                        )}

                        {activeLanguage === "de" && item.dePlural && (
                          <p className="text-[11px] text-slate-500">
                            Số nhiều: <span className="font-semibold">{item.dePlural}</span>
                          </p>
                        )}

                        {item.exampleSentence && (
                          <div className="border-t border-slate-100 pt-2 text-[11px] text-slate-600">
                            <div className="flex items-start justify-between gap-1.5">
                              <p className="font-medium text-slate-800 leading-snug">{item.exampleSentence}</p>
                              <AudioPronounceButton
                                text={item.exampleSentence}
                                language={activeLanguage}
                                variant={chineseScript === "traditional" ? "taiwan" : "standard"}
                                size="xs"
                                className="shrink-0"
                              />
                            </div>
                            <p className="text-slate-400 mt-0.5">{item.exampleTranslationVi}</p>
                          </div>
                        )}

                        {item.sourcePage && (
                          <div className="border-t border-slate-50 pt-1.5 flex items-center justify-between text-[10px] text-slate-400">
                            <span>Nguồn: p.{item.sourcePage}</span>
                            <span className="text-primary group-hover:underline">Chi tiết →</span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {filteredItems.length > visibleLimit && (
                  <div className="text-center pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setVisibleLimit((prev) => prev + 36)}
                      className="text-xs font-semibold px-6 border-slate-300 hover:bg-slate-50"
                    >
                      Xem thêm 36 từ vựng nữa (Đang hiển thị {Math.min(visibleLimit, filteredItems.length)} / {filteredItems.length} từ)
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* RICH WORD DETAIL MODAL / DRAWER */}
      <Dialog open={Boolean(selectedDetailItem)} onOpenChange={(open) => !open && setSelectedDetailItem(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {selectedDetailItem?.deArticle && (
                  <Badge
                    className={`text-xs px-2 py-0.5 uppercase font-extrabold ${selectedDetailItem.deArticle === "der"
                        ? "bg-blue-100 text-blue-800 border-blue-300"
                        : selectedDetailItem.deArticle === "die"
                          ? "bg-rose-100 text-rose-800 border-rose-300"
                          : "bg-emerald-100 text-emerald-800 border-emerald-300"
                      }`}
                  >
                    {selectedDetailItem.deArticle} (Giống {selectedDetailItem.deArticle === "der" ? "Đực" : selectedDetailItem.deArticle === "die" ? "Cái" : "Trung"})
                  </Badge>
                )}
                <DialogTitle className="text-2xl font-bold text-slate-900">
                  {activeLanguage === "zh"
                    ? (chineseScript === "traditional"
                      ? selectedDetailItem?.zhTraditional || selectedDetailItem?.word
                      : selectedDetailItem?.zhSimplified || selectedDetailItem?.word)
                    : selectedDetailItem?.word}
                </DialogTitle>
                <AudioPronounceButton
                  text={
                    activeLanguage === "zh"
                      ? chineseScript === "traditional"
                        ? selectedDetailItem?.zhTraditional || selectedDetailItem?.word || ""
                        : selectedDetailItem?.zhSimplified || selectedDetailItem?.word || ""
                      : selectedDetailItem?.word || ""
                  }
                  language={activeLanguage}
                  variant={chineseScript === "traditional" ? "taiwan" : "standard"}
                  size="sm"
                />
              </div>
              <div className="flex items-center gap-1.5">
                {formatPartOfSpeechVi(selectedDetailItem?.partOfSpeech) && (
                  <Badge variant="secondary" className="text-[11px]">
                    {formatPartOfSpeechVi(selectedDetailItem?.partOfSpeech)}
                  </Badge>
                )}
                <Badge variant="outline" className="text-xs">
                  {selectedDetailItem?.levelCode}
                </Badge>
              </div>
            </div>
            {getDisplayPronunciation(selectedDetailItem) && (
              <p className="text-sm font-mono text-slate-500">
                {selectedDetailItem?.languageCode === "de" ? "IPA: " : "Pinyin: "}
                {getDisplayPronunciation(selectedDetailItem)}
              </p>
            )}
            {selectedDetailItem?.languageCode === "zh" &&
              selectedDetailItem.zhSimplified &&
              selectedDetailItem.zhTraditional &&
              selectedDetailItem.zhSimplified !== selectedDetailItem.zhTraditional && (
                <p className="text-xs text-slate-500">
                  Giản thể: <span className="font-semibold text-slate-800">{selectedDetailItem.zhSimplified}</span>
                  {" · "}
                  Phồn thể: <span className="font-semibold text-slate-800">{selectedDetailItem.zhTraditional}</span>
                </p>
              )}
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div className="p-3 bg-primary/5 rounded-xl border border-primary/20">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Nghĩa tiếng Việt</span>
              <p className="text-base font-bold text-primary">{selectedDetailItem?.translationVi}</p>
            </div>

            {selectedDetailItem?.dePlural && (
              <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg">
                <span className="text-slate-500 font-medium">Dạng số nhiều:</span>
                <span className="font-bold text-slate-800">{selectedDetailItem.dePlural}</span>
              </div>
            )}

            {selectedDetailItem?.deCollocation && (
              <div className="p-2.5 bg-slate-50 rounded-lg space-y-1">
                <span className="text-slate-500 font-medium block">Cụm từ thông dụng (Collocation):</span>
                <span className="font-semibold text-slate-800">{selectedDetailItem.deCollocation}</span>
              </div>
            )}

            {selectedDetailItem?.additionalMeanings &&
              selectedDetailItem.additionalMeanings.length > 0 && (
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-amber-800 block">
                    {selectedDetailItem.languageCode === "zh"
                      ? "Đa âm tự (多音字) & Cách đọc theo ngữ cảnh"
                      : "Nghĩa mở rộng & Ngữ cảnh sử dụng"}
                  </span>
                  <ul className="space-y-1 text-xs text-amber-950 list-disc pl-4">
                    {selectedDetailItem.additionalMeanings.map((entry, idx) => (
                      <li key={idx}>{entry}</li>
                    ))}
                  </ul>
                </div>
              )}

            {selectedDetailItem?.exampleSentence && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Ví dụ minh họa ngữ cảnh</span>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-900">{selectedDetailItem.exampleSentence}</p>
                  <AudioPronounceButton
                    text={selectedDetailItem.exampleSentence}
                    language={activeLanguage}
                    variant={chineseScript === "traditional" ? "taiwan" : "standard"}
                    size="xs"
                  />
                </div>
                {selectedDetailItem.exampleTranslationVi && (
                  <p className="text-xs text-slate-600">{selectedDetailItem.exampleTranslationVi}</p>
                )}
              </div>
            )}

            {/* Source Document & Provenance */}
            <div className="p-3 bg-slate-100/70 rounded-xl text-[11px] space-y-1 text-slate-600 border border-slate-200">
              <div className="flex items-center gap-1.5 font-bold text-slate-700">
                <FileText className="h-3.5 w-3.5 text-primary" />
                <span>Hồ sơ xuất xứ & Nguồn học liệu</span>
              </div>
              <p>
                <span className="text-slate-400">Tài liệu: </span>
                <span className="font-medium text-slate-800">
                  {selectedDetailItem?.sourceDocId === "src_doc_german_5555_a1_b1"
                    ? `Kho Từ Vựng Tiếng Đức CEFR A1–B1 Chuẩn Duden (${siteConfig.name})`
                    : selectedDetailItem?.sourceDocId === "src_doc_chinese_ctihsk_1_9"
                      ? `Kho Từ Vựng Tiếng Trung HSK 3.0 Chuẩn Hóa (${siteConfig.name})`
                      : selectedDetailItem?.sourceDocId === "src_doc_chinese_tocfl_band_a"
                        ? `Kho Từ Vựng Tiếng Trung Phồn Thể TOCFL Band A (${siteConfig.name})`
                        : `Ngân Hàng Học Liệu Chuẩn ${siteConfig.name}`}
                </span>
              </p>
              {selectedDetailItem?.zhZhuyin && (
                <p>
                  <span className="text-slate-400">Chú âm Zhuyin (Bopomofo): </span>
                  <span className="font-semibold text-slate-800">{selectedDetailItem.zhZhuyin}</span>
                </p>
              )}
              {selectedDetailItem?.sourcePage && (
                <p>
                  <span className="text-slate-400">Trang tài liệu gốc: </span>
                  <span className="font-semibold text-slate-800">Trang {selectedDetailItem.sourcePage}</span>
                  {selectedDetailItem.zhHskOrder && (
                    <span> · Thứ tự chuẩn HSK #{selectedDetailItem.zhHskOrder}</span>
                  )}
                </p>
              )}
              {selectedDetailItem?.topic && (
                <p>
                  <span className="text-slate-400">Chủ đề phân loại: </span>
                  <span className="font-medium text-slate-800">{selectedDetailItem.topic}</span>
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2">
              <Button
                variant={selectedDetailItem && bookmarkedIds.has(selectedDetailItem.id) ? "default" : "outline"}
                size="sm"
                onClick={() => selectedDetailItem && toggleBookmark(selectedDetailItem.id)}
                className="gap-1.5 text-xs font-semibold flex-1"
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>{selectedDetailItem && bookmarkedIds.has(selectedDetailItem.id) ? "Đã lưu sổ tay" : "Lưu vào sổ tay"}</span>
              </Button>

              <Button
                variant={selectedDetailItem && masteredIds.has(selectedDetailItem.id) ? "default" : "outline"}
                size="sm"
                onClick={() => selectedDetailItem && toggleMastered(selectedDetailItem.id)}
                className="gap-1.5 text-xs font-semibold flex-1"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                <span>{selectedDetailItem && masteredIds.has(selectedDetailItem.id) ? "Đã thuộc" : "Đánh dấu đã thuộc"}</span>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}

