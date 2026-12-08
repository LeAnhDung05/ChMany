"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Grid,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  XCircle,
  Zap,
} from "lucide-react";
import {
  CHINESE_CORE_RADICALS,
  findRadicalsInText,
  type ChineseRadicalEntry,
  type RadicalCategory,
} from "@/lib/chinese/radicals-and-connectors";
import { playSpeech } from "@/lib/speech";
import { useMistakeNotebookStore } from "@/stores/mistake-notebook-store";
import { useStudyPreferencesStore } from "@/stores/study-preferences-store";
import { QuickSaveToSrsButton } from "@/components/shared/QuickSaveToSrsButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function ChineseRadicalsAndWritingPanel() {
  const { mistakes, savedPhrases, hydrateFromStorage, recordMistake } =
    useMistakeNotebookStore();
  const { hidePinyin } = useStudyPreferencesStore();

  const [subMode, setSubMode] = useState<"browse" | "quiz" | "sheet">("browse");
  const [category, setCategory] = useState<"all" | RadicalCategory>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRadical, setSelectedRadical] = useState<ChineseRadicalEntry>(
    CHINESE_CORE_RADICALS[0]
  );

  // Printable Hanzi Grid Sheet state
  const [sheetText, setSheetText] = useState("学习汉语加油朋友谢谢");
  const [gridStyle, setGridStyle] = useState<"mi" | "tian">("mi");

  // Radical Mini-Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSelected, setQuizSelected] = useState<string | null>(null);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizSeed, setQuizSeed] = useState(0);

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  const filteredRadicals = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const byText = q ? findRadicalsInText(searchTerm) : [];
    return CHINESE_CORE_RADICALS.filter((rad) => {
      if (category !== "all" && rad.category !== category) return false;
      if (!q) return true;
      return (
        rad.glyph.includes(searchTerm.trim()) ||
        (rad.variant && rad.variant.includes(searchTerm.trim())) ||
        rad.sinoVi.toLowerCase().includes(q) ||
        rad.meaningVi.toLowerCase().includes(q) ||
        rad.pinyin.toLowerCase().includes(q) ||
        byText.some((m) => m.id === rad.id)
      );
    });
  }, [category, searchTerm]);

  const quizDeck = useMemo(() => {
    const total = CHINESE_CORE_RADICALS.length;
    const offset = (quizSeed * 5) % total;
    const picked: ChineseRadicalEntry[] = [];
    for (let i = 0; i < 5; i++) {
      picked.push(CHINESE_CORE_RADICALS[(offset + i * 3) % total]);
    }
    return picked.map((target, idx) => {
      const distractors = CHINESE_CORE_RADICALS.filter((r) => r.id !== target.id)
        .slice((offset + idx * 4) % Math.max(1, total - 3), ((offset + idx * 4) % Math.max(1, total - 3)) + 3)
        .map((r) => `${r.sinoVi} — ${r.meaningVi}`);
      const correctOpt = `${target.sinoVi} — ${target.meaningVi}`;
      const options = Array.from(new Set([correctOpt, ...distractors])).sort((a, b) =>
        `${target.id}_${a}`.localeCompare(`${target.id}_${b}`)
      );
      return { target, correctOpt, options };
    });
  }, [quizSeed]);

  const sheetChars = useMemo(() => {
    return Array.from(sheetText)
      .filter((ch) => /[\u4e00-\u9fff]/.test(ch))
      .slice(0, 16);
  }, [sheetText]);

  const handleLoadFromNotebook = () => {
    const zhWords = [
      ...mistakes.filter((m) => m.languageCode === "zh").map((m) => m.correctAnswer),
      ...savedPhrases.filter((p) => p.languageCode === "zh").map((p) => p.word),
    ];
    const uniqueHanzi = Array.from(
      new Set(
        zhWords
          .join("")
          .split("")
          .filter((ch) => /[\u4e00-\u9fff]/.test(ch))
      )
    )
      .slice(0, 16)
      .join("");
    if (uniqueHanzi.length > 0) {
      setSheetText(uniqueHanzi);
    }
  };

  return (
    <div className="space-y-5" data-testid="chinese-radicals-panel">
      {/* Sub-mode Switch Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSubMode("browse")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors",
              subMode === "browse"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{CHINESE_CORE_RADICALS.length} Bộ thủ &amp; Chiết tự</span>
          </button>
          <button
            type="button"
            data-testid="radicals-quiz-tab"
            onClick={() => {
              setSubMode("quiz");
              setQuizIndex(0);
              setQuizSelected(null);
              setQuizCorrect(0);
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors",
              subMode === "quiz"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Kiểm tra nhanh 5 bộ thủ</span>
          </button>
          <button
            type="button"
            data-testid="radicals-sheet-tab"
            onClick={() => setSubMode("sheet")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors",
              subMode === "sheet"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Grid className="h-3.5 w-3.5" />
            <span>Tạo vở tập viết Ô Mễ / Ô Điền</span>
          </button>
        </div>

        <span className="text-[11px] font-semibold text-muted-foreground px-2">
          Nắm vững bộ thủ cốt lõi giúp suy luận &gt;80% chữ Hán HSK / TOCFL
        </span>
      </div>

      {/* MODE 1: RADICAL EXPLORER + CHARACTER DECOMPOSER */}
      {subMode === "browse" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Filter & Grid of Radicals */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Tìm bộ thủ, nghĩa tiếng Việt hoặc dán chữ Hán (VD: 休, 奶茶, Nhân)..."
                  className="pl-9 h-9 text-xs"
                />
              </div>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { id: "all", label: "Tất cả" },
                    { id: "human", label: "Con người" },
                    { id: "nature", label: "Thiên nhiên" },
                    { id: "action", label: "Hành động" },
                    { id: "life", label: "Đời sống" },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors",
                      category === cat.id
                        ? "bg-foreground text-background"
                        : "border border-border bg-card text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
              {filteredRadicals.map((rad) => {
                const isSelected = selectedRadical.id === rad.id;
                return (
                  <button
                    key={rad.id}
                    type="button"
                    onClick={() => setSelectedRadical(rad)}
                    className={cn(
                      "rounded-2xl border p-3 text-center transition-all flex flex-col items-center gap-1",
                      isSelected
                        ? "border-primary bg-accent text-primary ring-1 ring-primary/25 shadow-2xs"
                        : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-muted/50"
                    )}
                  >
                    <span className="text-2xl font-extrabold font-chinese leading-none">
                      {rad.glyph}
                    </span>
                    <span className="text-[11px] font-bold truncate w-full">
                      {rad.sinoVi}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {rad.strokes} nét
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Chiết tự Detail Card */}
          <Card className="lg:col-span-5 border-border bg-card sticky top-24">
            <CardHeader className="p-5 pb-3 border-b border-border/70">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-primary/25 bg-accent text-3xl font-extrabold font-chinese text-primary">
                    {selectedRadical.glyph}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Badge variant="outline" className="text-[10px] font-bold">
                        {selectedRadical.categoryLabelVi}
                      </Badge>
                      <span className="text-[11px] text-muted-foreground">
                        {selectedRadical.strokes} nét
                      </span>
                    </div>
                    <CardTitle className="text-lg font-extrabold text-foreground mt-0.5">
                      Bộ {selectedRadical.sinoVi}
                      {selectedRadical.variant ? ` (${selectedRadical.variant})` : ""}
                    </CardTitle>
                    {!hidePinyin && (
                      <p className="text-xs font-mono font-semibold text-primary">
                        {selectedRadical.pinyin}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => playSpeech(selectedRadical.variant ?? selectedRadical.glyph, "zh")}
                  aria-label={`Nghe bộ ${selectedRadical.sinoVi}`}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted/60 text-foreground hover:text-primary"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
              <CardDescription className="text-xs pt-2 text-foreground/85 leading-relaxed">
                <strong>Ý nghĩa gốc:</strong> {selectedRadical.meaningVi}.{" "}
                {selectedRadical.memoryCueVi}
              </CardDescription>
            </CardHeader>

            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Chiết tự chữ Hán thường gặp
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const chars = selectedRadical.examples.map((e) => e.char).join("");
                    setSheetText(chars);
                    setSubMode("sheet");
                  }}
                  className="text-[11px] font-bold text-primary hover:underline"
                >
                  Đưa vào tờ tập viết →
                </button>
              </div>

              <div className="space-y-2.5">
                {selectedRadical.examples.map((ex) => (
                  <div
                    key={ex.char}
                    className="rounded-2xl border border-border bg-muted/35 p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl font-extrabold font-chinese text-foreground">
                          {ex.char}
                        </span>
                        {ex.traditional && ex.traditional !== ex.char && (
                          <span className="text-xs text-muted-foreground font-chinese">
                            (繁 {ex.traditional})
                          </span>
                        )}
                        {!hidePinyin && (
                          <span className="text-xs font-mono font-semibold text-primary">
                            {ex.pinyin}
                          </span>
                        )}
                        <span className="text-xs font-bold text-foreground">— {ex.meaningVi}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => playSpeech(ex.char, "zh")}
                        aria-label={`Nghe chữ ${ex.char}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card text-foreground hover:text-primary"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      {ex.breakdownVi}
                    </p>
                    <QuickSaveToSrsButton
                      compact
                      languageCode="zh"
                      word={ex.char}
                      meaningVi={`${ex.meaningVi} (${ex.breakdownVi})`}
                      pronunciation={ex.pinyin}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* MODE 2: 5-QUESTION RADICAL REFLEX QUIZ */}
      {subMode === "quiz" && (
        <Card className="border-border bg-card max-w-2xl mx-auto">
          <CardContent className="p-6 space-y-5">
            {quizIndex >= quizDeck.length ? (
              <div className="text-center space-y-4 py-4">
                <CheckCircle2 className="h-10 w-10 text-primary mx-auto" />
                <div className="space-y-1">
                  <h3 className="text-lg font-extrabold text-foreground">
                    Hoàn thành kiểm tra 5 bộ thủ!
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Bạn nhận diện chính xác <strong className="text-primary">{quizCorrect}/5</strong> bộ thủ.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setQuizSeed((s) => s + 1);
                    setQuizIndex(0);
                    setQuizSelected(null);
                    setQuizCorrect(0);
                  }}
                  className="gap-1.5"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Làm vòng 5 bộ thủ mới</span>
                </Button>
              </div>
            ) : (
              (() => {
                const q = quizDeck[quizIndex];
                const isDone = quizSelected !== null;
                const isRight = quizSelected === q.correctOpt;
                return (
                  <>
                    <div className="flex items-center justify-between text-xs">
                      <Badge variant="secondary">Câu {quizIndex + 1} / 5</Badge>
                      <span className="font-bold text-primary">Đúng: {quizCorrect}</span>
                    </div>

                    <div className="rounded-2xl border border-border bg-muted/40 p-6 text-center space-y-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                        Đây là bộ thủ gì và mang ý nghĩa gốc nào?
                      </span>
                      <div className="text-5xl font-extrabold font-chinese text-foreground">
                        {q.target.glyph}
                      </div>
                      {q.target.variant && (
                        <div className="text-xs text-muted-foreground">
                          Dạng độc lập: <strong className="font-chinese">{q.target.variant}</strong>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      {q.options.map((opt) => {
                        const chosen = quizSelected === opt;
                        const correct = opt === q.correctOpt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={isDone}
                            onClick={() => {
                              setQuizSelected(opt);
                              if (correct) {
                                setQuizCorrect((c) => c + 1);
                              } else {
                                recordMistake({
                                  languageCode: "zh",
                                  prompt: `Nhận diện bộ thủ "${q.target.glyph}"`,
                                  correctAnswer: q.target.sinoVi,
                                  userWrongAnswer: opt,
                                  explanationVi: `${q.target.sinoVi}: ${q.target.meaningVi}. ${q.target.memoryCueVi}`,
                                  source: "practice",
                                });
                              }
                            }}
                            className={cn(
                              "rounded-xl border px-4 py-3 text-left text-xs font-semibold transition-all",
                              isDone
                                ? correct
                                  ? "border-primary bg-accent text-primary font-bold"
                                  : chosen
                                    ? "border-destructive bg-destructive/10 text-destructive"
                                    : "border-border bg-card opacity-55"
                                : "border-border bg-card hover:border-primary/40 hover:bg-muted/50"
                            )}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {isDone && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 p-3.5 text-xs">
                        <div className="flex items-start gap-2">
                          {isRight ? (
                            <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                          )}
                          <span className="text-muted-foreground">{q.target.memoryCueVi}</span>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => {
                            setQuizIndex((i) => i + 1);
                            setQuizSelected(null);
                          }}
                        >
                          {quizIndex < 4 ? "Câu tiếp theo →" : "Xem kết quả"}
                        </Button>
                      </div>
                    )}
                  </>
                );
              })()
            )}
          </CardContent>
        </Card>
      )}

      {/* MODE 3: PRINTABLE HANZI WRITING SHEET (MI / TIAN GRID) */}
      {subMode === "sheet" && (
        <Card className="border-border bg-card" data-testid="hanzi-writing-sheet">
          <CardHeader className="p-5 pb-3 border-b border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
            <div>
              <CardTitle className="text-base font-extrabold text-foreground">
                Tạo Tờ Tập Viết Chữ Hán (Ô Mễ 米字格 / Ô Điền 田字格)
              </CardTitle>
              <CardDescription className="text-xs">
                Nhập bất kỳ chữ Hán nào bạn đang học hoặc nạp ngay từ Sổ lỗi sai, rồi bấm In / Lưu PDF để luyện viết tay.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleLoadFromNotebook}
                className="h-8 text-xs"
              >
                Nạp từ Sổ lỗi sai
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => window.print()}
                className="h-8 text-xs gap-1.5"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>In / Lưu PDF</span>
              </Button>
            </div>
          </CardHeader>

          <CardContent className="p-5 space-y-5">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center print:hidden">
              <Input
                value={sheetText}
                onChange={(e) => setSheetText(e.target.value)}
                placeholder="Nhập chuỗi chữ Hán cần tạo vở tập viết (tối đa 16 chữ)..."
                className="font-chinese text-base h-10 flex-1"
              />
              <div className="inline-flex rounded-xl border border-border bg-muted p-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setGridStyle("mi")}
                  className={cn(
                    "rounded-lg px-3 py-1 text-xs font-bold",
                    gridStyle === "mi" ? "bg-card text-primary shadow-2xs" : "text-muted-foreground"
                  )}
                >
                  Ô Mễ (米字格)
                </button>
                <button
                  type="button"
                  onClick={() => setGridStyle("tian")}
                  className={cn(
                    "rounded-lg px-3 py-1 text-xs font-bold",
                    gridStyle === "tian" ? "bg-card text-primary shadow-2xs" : "text-muted-foreground"
                  )}
                >
                  Ô Điền (田字格)
                </button>
              </div>
            </div>

            {sheetChars.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-6">
                Hãy nhập ít nhất 1 chữ Hán (ví dụ: 学习汉语) để hiển thị lưới tập viết.
              </p>
            ) : (
              <div className="space-y-3 overflow-x-auto">
                {sheetChars.map((ch, rowIdx) => (
                  <div key={`${ch}_${rowIdx}`} className="flex items-center gap-1.5 min-w-[560px]">
                    {Array.from({ length: 8 }).map((_, colIdx) => {
                      const isModel = colIdx === 0;
                      const isTrace = colIdx === 1 || colIdx === 2;
                      return (
                        <div
                          key={colIdx}
                          className="relative flex h-16 w-16 shrink-0 items-center justify-center border border-primary/45 bg-card"
                          style={{
                            backgroundImage:
                              gridStyle === "mi"
                                ? "linear-gradient(to right, transparent calc(50% - 0.5px), rgba(47,102,93,0.22) 50%, transparent calc(50% + 0.5px)), linear-gradient(to bottom, transparent calc(50% - 0.5px), rgba(47,102,93,0.22) 50%, transparent calc(50% + 0.5px)), linear-gradient(45deg, transparent calc(50% - 0.5px), rgba(47,102,93,0.14) 50%, transparent calc(50% + 0.5px)), linear-gradient(-45deg, transparent calc(50% - 0.5px), rgba(47,102,93,0.14) 50%, transparent calc(50% + 0.5px))"
                                : "linear-gradient(to right, transparent calc(50% - 0.5px), rgba(47,102,93,0.25) 50%, transparent calc(50% + 0.5px)), linear-gradient(to bottom, transparent calc(50% - 0.5px), rgba(47,102,93,0.25) 50%, transparent calc(50% + 0.5px))",
                          }}
                        >
                          {(isModel || isTrace) && (
                            <span
                              lang="zh"
                              className={cn(
                                "font-chinese text-4xl leading-none select-none",
                                isModel
                                  ? "font-bold text-foreground"
                                  : "font-normal text-foreground/20"
                              )}
                            >
                              {ch}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
