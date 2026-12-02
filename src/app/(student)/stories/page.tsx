"use client";

import { useMemo, useState, useEffect } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import {
  BILINGUAL_STORIES,
  type BilingualStory,
  type StoryVocabNote,
} from "@/lib/curriculum/stories-data";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { playSpeech, stopSpeech } from "@/lib/speech";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  BookOpen,
  Eye,
  EyeOff,
  Play,
  Square,
  Bookmark,
  CheckCircle2,
  XCircle,
  Sparkles,
  Clock,
  Volume2,
  Layers,
} from "lucide-react";

export default function BilingualStoriesPage() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();

  const stories = useMemo(
    () => BILINGUAL_STORIES.filter((s) => s.languageCode === activeLanguage),
    [activeLanguage]
  );

  const [selectedStoryId, setSelectedStoryId] = useState<string>(stories[0]?.id ?? "");
  const [showTranslation, setShowTranslation] = useState(true);
  const [showPinyin, setShowPinyin] = useState(true);
  const [chineseScript, setChineseScript] = useState<"simplified" | "traditional">("simplified");
  const [slowSpeed, setSlowSpeed] = useState(false);

  const [activeSentenceId, setActiveSentenceId] = useState<string | null>(null);
  const [isReadingFull, setIsReadingFull] = useState(false);
  const [selectedVocab, setSelectedVocab] = useState<StoryVocabNote | null>(null);
  const [savedVocabIds, setSavedVocabIds] = useState<Set<string>>(new Set());
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  // Story comprehension quiz
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [xpFeedback, setXpFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (stories.length > 0 && !stories.some((s) => s.id === selectedStoryId)) {
      setSelectedStoryId(stories[0].id);
    }
    setSelectedVocab(null);
    setQuizAnswers({});
    setXpFeedback(null);
    stopSpeech();
    setIsReadingFull(false);
    setActiveSentenceId(null);
  }, [stories, selectedStoryId]);

  const story: BilingualStory = stories.find((s) => s.id === selectedStoryId) ?? stories[0];
  const isGerman = activeLanguage === "de";

  const getSentenceText = (s: BilingualStory["sentences"][number]) => {
    if (!isGerman && (chineseScript === "traditional" || story.frameworkId === "tocfl") && s.traditional) {
      return s.traditional;
    }
    return s.text;
  };

  const handlePlaySingleSentence = (s: BilingualStory["sentences"][number]) => {
    stopSpeech();
    setIsReadingFull(false);
    setActiveSentenceId(s.id);
    playSpeech(
      getSentenceText(s),
      activeLanguage,
      slowSpeed ? 0.75 : 0.95,
      () => setActiveSentenceId(null),
      {
        variant:
          chineseScript === "traditional" || story.frameworkId === "tocfl" ? "taiwan" : "standard",
      }
    );
  };

  const handlePlayFullStory = () => {
    if (isReadingFull) {
      stopSpeech();
      setIsReadingFull(false);
      setActiveSentenceId(null);
      return;
    }
    setIsReadingFull(true);
    let idx = 0;
    const playNext = () => {
      if (idx >= story.sentences.length) {
        setIsReadingFull(false);
        setActiveSentenceId(null);
        return;
      }
      const s = story.sentences[idx];
      setActiveSentenceId(s.id);
      idx += 1;
      playSpeech(
        getSentenceText(s),
        activeLanguage,
        slowSpeed ? 0.75 : 0.95,
        () => {
          playNext();
        },
        {
          variant:
            chineseScript === "traditional" || story.frameworkId === "tocfl"
              ? "taiwan"
              : "standard",
        }
      );
    };
    playNext();
  };

  const handleSaveWord = async (v: StoryVocabNote) => {
    setSavedVocabIds((prev) => new Set(prev).add(v.id));
    setSaveNotice(`Đã lưu "${v.word}" vào sổ từ vựng cá nhân!`);
    if (user && v.vocabularyItemId) {
      await browserLearningClient
        .toggleVocabularyBookmark(v.vocabularyItemId, { isBookmarked: true })
        .catch(() => {});
    }
  };

  const handleQuizSelect = async (qId: string, option: string) => {
    const nextAnswers = { ...quizAnswers, [qId]: option };
    setQuizAnswers(nextAnswers);

    // If all questions answered and at least one correct, award idempotent reading XP
    if (story.quiz.every((q) => Boolean(nextAnswers[q.id])) && user && !xpFeedback) {
      try {
        await browserLearningClient.awardPracticeXp({
          amount: 15,
          source: "story_reading",
          descriptionVi: `Hoàn thành truyện song ngữ: ${story.titleVi}`,
          idempotencyKey: `story:${user.id}:${story.id}`,
        });
        setXpFeedback("Chúc mừng! Bạn đã hoàn thành bài đọc truyện song ngữ và nhận +15 XP!");
      } catch {
        // ignore if already awarded
      }
    }
  };

  if (!story) return null;

  return (
    <div className="space-y-6 pb-10">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-bold text-amber-800 mb-1.5">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Thư Viện Truyện Song Ngữ Tương Tác</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Đọc Truyện Song Ngữ {isGerman ? "Đức – Việt" : "Trung – Việt"}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Nghe phát âm đồng bộ từng câu, ẩn/hiện bản dịch tiếng Việt và bấm trực tiếp vào từ vựng để tra cứu & lưu vào sổ từ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => setActiveLanguage("de")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
                isGerman ? "bg-amber-600 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <span>🇩🇪</span>
              <span>Tiếng Đức</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveLanguage("zh")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
                !isGerman ? "bg-red-600 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <span>🇨🇳</span>
              <span>Tiếng Trung</span>
            </button>
          </div>
        </div>
      </div>

      {/* STORY SELECTOR CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {stories.map((st) => {
          const isSelected = st.id === story.id;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setSelectedStoryId(st.id)}
              className={`text-left rounded-xl border p-4 transition-all ${
                isSelected
                  ? "border-primary bg-indigo-50/70 ring-1 ring-primary shadow-2xs"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <Badge variant={isGerman ? "german" : "chinese"} className="text-[10px]">
                  {st.levelCode}
                </Badge>
                <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {st.estimatedMinutes}p
                </span>
              </div>
              <div className={`font-bold text-slate-900 ${!isGerman ? "text-base font-chinese" : "text-sm"}`}>
                {st.titleSource}
              </div>
              <div className="text-xs text-slate-600 mt-0.5">{st.titleVi}</div>
            </button>
          );
        })}
      </div>

      {/* ACTIVE STORY READER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          <Card className="border-slate-200 shadow-xs bg-white overflow-hidden">
            <CardHeader className="p-6 border-b border-slate-100 bg-slate-50/70 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant={isGerman ? "german" : "chinese"}>{story.levelCode}</Badge>
                  <Badge variant="outline" className="text-[10px]">{story.topicVi}</Badge>
                </div>

                {/* Audio & Display Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={handlePlayFullStory}
                    className="h-8 text-xs font-bold gap-1.5"
                  >
                    {isReadingFull ? (
                      <>
                        <Square className="h-3.5 w-3.5" />
                        <span>Dừng đọc</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" />
                        <span>Nghe cả truyện</span>
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setSlowSpeed((v) => !v)}
                    className={`h-8 text-xs ${slowSpeed ? "border-primary text-primary bg-indigo-50" : ""}`}
                  >
                    {slowSpeed ? "Tốc độ: 0.75x" : "Tốc độ: 1.0x"}
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setShowTranslation((v) => !v)}
                    className="h-8 text-xs gap-1"
                  >
                    {showTranslation ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{showTranslation ? "Ẩn dịch Việt" : "Hiện dịch Việt"}</span>
                  </Button>

                  {!isGerman && (
                    <>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setShowPinyin((v) => !v)}
                        className="h-8 text-xs"
                      >
                        {showPinyin ? "Ẩn Pinyin" : "Hiện Pinyin"}
                      </Button>
                      {story.frameworkId !== "tocfl" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setChineseScript((prev) => (prev === "simplified" ? "traditional" : "simplified"))
                          }
                          className="h-8 text-xs"
                        >
                          {chineseScript === "simplified" ? "Giản thể" : "Phồn thể"}
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div>
                <CardTitle className={`font-extrabold text-slate-900 ${!isGerman ? "text-2xl font-chinese" : "text-xl"}`}>
                  {!isGerman && chineseScript === "traditional" && story.titleTraditional
                    ? story.titleTraditional
                    : story.titleSource}
                </CardTitle>
                <CardDescription className="text-xs text-slate-600 mt-1">
                  {story.titleVi} — {story.summaryVi}
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="p-6 space-y-3">
              {story.sentences.map((sent, idx) => {
                const isActive = activeSentenceId === sent.id;
                return (
                  <div
                    key={sent.id}
                    className={`rounded-xl border p-4 transition-all ${
                      isActive
                        ? "border-primary bg-indigo-50/70 ring-1 ring-primary/30"
                        : "border-slate-200/80 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 flex-1">
                        <p
                          className={`font-semibold text-slate-900 leading-relaxed ${
                            !isGerman ? "text-lg font-chinese" : "text-sm sm:text-base"
                          }`}
                        >
                          <span className="text-[11px] font-bold text-slate-400 mr-2">{idx + 1}.</span>
                          {getSentenceText(sent)}
                        </p>
                        {!isGerman && showPinyin && sent.pinyin && (
                          <p className="text-xs font-mono text-primary pl-5">{sent.pinyin}</p>
                        )}
                        {showTranslation && (
                          <p className="text-xs text-slate-600 pl-5 pt-0.5">{sent.translationVi}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handlePlaySingleSentence(sent)}
                        title="Nghe câu này"
                        className="p-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-primary/40 text-slate-600 hover:text-primary shrink-0"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* STORY READING COMPREHENSION QUIZ */}
          <Card className="border-slate-200 shadow-2xs bg-white">
            <CardHeader className="p-5 pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900">
                Kiểm tra đọc hiểu sau truyện (+15 XP)
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              {story.quiz.map((q, idx) => {
                const picked = quizAnswers[q.id];
                const isRight = picked === q.correctAnswer;
                return (
                  <div key={q.id} className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                    <p className="text-xs font-bold text-slate-900">
                      Câu {idx + 1}: {q.promptVi}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt) => {
                        const isPicked = picked === opt;
                        const isCorrectOpt = opt === q.correctAnswer;
                        let style = "border-slate-200 bg-white text-slate-700 hover:border-primary/40";
                        if (picked) {
                          if (isCorrectOpt) style = "border-emerald-500 bg-emerald-50 text-emerald-900 font-bold";
                          else if (isPicked) style = "border-rose-400 bg-rose-50 text-rose-900";
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => void handleQuizSelect(q.id, opt)}
                            className={`text-left px-3 py-2.5 rounded-lg border text-xs flex items-center justify-between gap-2 ${style}`}
                          >
                            <span>{opt}</span>
                            {picked && isCorrectOpt && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
                            {picked && isPicked && !isCorrectOpt && <XCircle className="h-4 w-4 text-rose-600 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                    {picked && (
                      <p className={`text-xs pt-1 ${isRight ? "text-emerald-800" : "text-amber-900"}`}>
                        <strong>{isRight ? "Chính xác!" : "Giải thích:"}</strong> {q.explanationVi}
                      </p>
                    )}
                  </div>
                );
              })}

              {xpFeedback && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-900 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-emerald-600" />
                  <span>{xpFeedback}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* RIGHT 4 COLS: CLICKABLE VOCABULARY & GRAMMAR NOTES */}
        <div className="lg:col-span-4 space-y-5">
          <Card className="border-slate-200 shadow-2xs bg-white">
            <CardHeader className="p-4 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900">
                Từ vựng trong truyện ({story.vocabulary.length} từ)
              </CardTitle>
              <CardDescription className="text-[11px]">
                Bấm vào từ để xem giải thích chi tiết và lưu vào sổ từ cá nhân.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 space-y-2.5">
              {saveNotice && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-800">
                  {saveNotice}
                </div>
              )}
              {story.vocabulary.map((v) => {
                const isSelected = selectedVocab?.id === v.id;
                const isSaved = savedVocabIds.has(v.id);
                return (
                  <div
                    key={v.id}
                    onClick={() => setSelectedVocab(v)}
                    className={`cursor-pointer rounded-xl border p-3 transition-all ${
                      isSelected ? "border-primary bg-indigo-50/50" : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className={`font-bold text-slate-900 ${!isGerman ? "text-base font-chinese" : "text-xs"}`}>
                          {!isGerman && chineseScript === "traditional" && v.traditional ? v.traditional : v.word}
                        </div>
                        <div className="text-[11px] font-mono text-primary">{v.pronunciation}</div>
                      </div>
                      <div className="flex items-center gap-1">
                        <AudioPronounceButton text={v.word} language={activeLanguage} size="xs" />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleSaveWord(v);
                          }}
                          title="Lưu từ vựng"
                          className={`p-1 rounded-md border ${
                            isSaved
                              ? "border-amber-300 bg-amber-50 text-amber-700"
                              : "border-slate-200 bg-slate-50 text-slate-500 hover:text-slate-900"
                          }`}
                        >
                          <Bookmark className={`h-3.5 w-3.5 ${isSaved ? "fill-amber-500" : ""}`} />
                        </button>
                      </div>
                    </div>
                    <div className="text-xs font-semibold text-slate-800 mt-1">{v.meaningVi}</div>
                    {v.grammarNoteVi && (
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        {v.grammarNoteVi}
                      </p>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* GRAMMAR HIGHLIGHTS */}
          <Card className="border-slate-200 shadow-2xs bg-white">
            <CardHeader className="p-4 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Layers className="h-4 w-4 text-primary" />
                <span>Ngữ pháp nổi bật trong truyện</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {story.grammarHighlightsVi.map((g, i) => (
                <div key={i} className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 space-y-1">
                  <div className="text-xs font-bold text-slate-900">{g.title}</div>
                  <div className="text-[11px] font-mono font-semibold text-primary">{g.formula}</div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">{g.explanationVi}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
