"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { repository } from "@/lib/db/repository";
import { ReviewRating, VocabularyItem, VocabularyReview } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { playSpeech } from "@/lib/speech";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { UpgradeModal } from "@/components/subscription/UpgradeModal";
import { isUserPro } from "@/lib/subscription";
import {
  BrainCircuit,
  Search,
  Sparkles,
  Volume2,
  RotateCcw,
  Check,
  ChevronRight,
  BookOpen,
  Filter,
  Zap,
  Crown,
} from "lucide-react";

export default function VocabularyPage() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [items, setItems] = useState<VocabularyItem[]>([]);
  const [srsQueue, setSrsQueue] = useState<VocabularyReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("all");
  const [chineseScript, setChineseScript] = useState<"simplified" | "traditional">("simplified");
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  const hasPro = isUserPro(user);

  useEffect(() => {
    let isCurrent = true;

    async function load() {
      setIsLoading(true);
      setLoadError(null);
      setItems([]);
      setSrsQueue([]);
      try {
        // Load vocabulary regardless of whether user is logged in or a guest
        const allVocab = await repository.getVocabulary({ language: activeLanguage, search: searchTerm });

        let queue: VocabularyReview[] = [];
        if (user) {
          queue = await repository.getSrsQueue(user.id, activeLanguage);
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
        setItems(allVocab);
        setSrsQueue(queue);
        setCurrentIndex(0);
        setIsFlipped(false);
      } catch {
        if (!isCurrent) return;
        setItems([]);
        setSrsQueue([]);
        setLoadError("Không thể tải dữ liệu từ vựng. Vui lòng thử tải lại trang.");
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    void load();
    return () => {
      isCurrent = false;
    };
  }, [user, activeLanguage, searchTerm]);

  const currentReview = srsQueue[currentIndex];

  const handleRate = async (rating: ReviewRating) => {
    if (!currentReview) return;
    if (user) {
      await repository.recordSrsReview(user.id, currentReview.vocabularyId, rating);
    }

    setIsFlipped(false);
    if (currentIndex + 1 < srsQueue.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Completed queue
      setCurrentIndex(srsQueue.length);
    }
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
            Luyện tập theo thuật toán SM-2. Trạng thái ôn tập của phiên này chưa được lưu bền vững.
          </p>
        </div>

        {/* Language switch */}
        <div className="flex items-center gap-2">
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

          <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
            <button
              onClick={() => setActiveLanguage("de")}
              className={`px-3 py-1 rounded-md font-semibold transition-all ${
                activeLanguage === "de" ? "bg-amber-500 text-white" : "text-slate-600"
              }`}
            >
              🇩🇪 Tiếng Đức
            </button>
            <button
              onClick={() => setActiveLanguage("zh")}
              className={`px-3 py-1 rounded-md font-semibold transition-all ${
                activeLanguage === "zh" ? "bg-red-600 text-white" : "text-slate-600"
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
              <Button size="sm" variant="outline" className="h-8 text-xs font-bold gap-1.5 border-amber-300 text-amber-900 bg-amber-50/50 hover:bg-amber-100/60 shadow-2xs">
                <Zap className="h-3.5 w-3.5 text-amber-500 fill-amber-400" />
                <span>Thử Thách Phản Xạ 60s</span>
              </Button>
            </Link>

            {hasPro ? (
              <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-xs font-bold gap-1 py-1 px-2.5">
                <Crown className="h-3 w-3 text-emerald-600 fill-emerald-500" />
                <span>SRS Không Giới Hạn</span>
              </Badge>
            ) : (
              <Button
                size="sm"
                onClick={() => setUpgradeModalOpen(true)}
                className="h-8 text-xs font-bold gap-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-2xs"
              >
                <Crown className="h-3 w-3 fill-white" />
                <span>Mở khóa SRS Pro</span>
              </Button>
            )}
          </div>
        </div>

        {/* TAB 1: SM-2 SPACED REPETITION FLASHCARD SESSION */}
        <TabsContent value="srs">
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

              {/* 3D Flip Flashcard */}
              <div
                onClick={() => setIsFlipped(!isFlipped)}
                className="cursor-pointer min-h-[320px] rounded-3xl border-2 border-slate-200 bg-white p-8 shadow-md hover:shadow-lg transition-all flex flex-col items-center justify-center text-center relative select-none"
              >
                {!isFlipped ? (
                  // FRONT OF CARD
                  <div className="space-y-4">
                    {/* German Article Badge */}
                    {activeLanguage === "de" && currentReview.vocabulary?.deArticle && (
                      <Badge
                        className={`text-xs px-3 py-1 uppercase font-extrabold ${
                          currentReview.vocabulary.deArticle === "der"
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

                    {currentReview.vocabulary?.pronunciation && (
                      <p className="text-base text-slate-600 font-medium tracking-wide">
                        {currentReview.vocabulary.pronunciation}
                      </p>
                    )}

                    <div className="pt-2 flex items-center justify-center gap-2">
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

                    <p className="text-xs text-slate-400 mt-4 flex items-center justify-center gap-1">
                      <RotateCcw className="h-3 w-3" />
                      <span>Nhấp để lật xem nghĩa & ví dụ</span>
                    </p>
                  </div>
                ) : (
                  // BACK OF CARD
                  <div className="space-y-4 animate-in fade-in zoom-in-95 duration-200">
                    <h3 className="text-2xl font-bold text-primary">
                      {currentReview.vocabulary?.translationVi}
                    </h3>

                    {activeLanguage === "de" && currentReview.vocabulary?.dePlural && (
                      <div className="text-xs text-slate-600">
                        <span className="font-semibold text-slate-400">Số nhiều: </span>
                        <span className="font-bold text-slate-800">{currentReview.vocabulary.dePlural}</span>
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
            {/* Search & Topic Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredItems.map((item) => (
                <Card key={item.id} className="border-slate-200 shadow-2xs hover:border-primary/50 transition-all">
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        {activeLanguage === "de" && item.deArticle && (
                          <Badge
                            className={`text-[10px] py-0 px-1.5 uppercase font-bold ${
                              item.deArticle === "der"
                                ? "bg-blue-100 text-blue-800"
                                : item.deArticle === "die"
                                ? "bg-rose-100 text-rose-800"
                                : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {item.deArticle}
                          </Badge>
                        )}
                        <h4 className="font-bold text-base text-slate-900">
                          {activeLanguage === "zh"
                            ? chineseScript === "traditional"
                              ? item.zhTraditional || item.word
                              : item.zhSimplified || item.word
                            : item.word}
                        </h4>
                      </div>
                      <div className="flex items-center gap-1.5">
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

                    <p className="text-xs font-semibold text-primary">
                      {item.translationVi}
                    </p>

                    {item.pronunciation && (
                      <p className="text-[11px] text-slate-400 font-mono">
                        {item.pronunciation}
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
                  </CardContent>
                </Card>
                ))}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <UpgradeModal
        open={upgradeModalOpen}
        onOpenChange={setUpgradeModalOpen}
        reasonMessage="Chưa có gói trả phí hoặc quyền lợi Pro/VIP nào đang được bán hay kích hoạt."
      />
    </div>
  );
}

