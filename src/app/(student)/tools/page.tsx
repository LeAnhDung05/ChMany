"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouteLanguage } from "@/hooks/use-route-language";
import {
  convertPinyinNumbersToMarks,
  convertChineseScript,
  GERMAN_VERB_CONJUGATIONS,
  lookupGermanArticle,
  SIMPLIFIED_TRADITIONAL_CONTRAST_DECK,
} from "@/lib/tools/language-tools";
import { CHINESE_CORE_RADICALS } from "@/lib/chinese/radicals-and-connectors";
import { WorkspaceHubTabs } from "@/components/layout/WorkspaceHubTabs";
import { QuickSaveToSrsButton } from "@/components/shared/QuickSaveToSrsButton";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";

const PanelLoadingFallback = () => (
  <div className="h-48 rounded-2xl border border-border bg-card/60 animate-pulse" />
);

const SemanticDictionaryPanel = dynamic(
  () => import("@/components/tools/SemanticDictionaryPanel").then((m) => m.SemanticDictionaryPanel),
  { loading: PanelLoadingFallback }
);
const ChineseRadicalsAndWritingPanel = dynamic(
  () =>
    import("@/components/tools/ChineseRadicalsAndWritingPanel").then(
      (m) => m.ChineseRadicalsAndWritingPanel
    ),
  { loading: PanelLoadingFallback }
);
const ChineseConnectorLabPanel = dynamic(
  () =>
    import("@/components/tools/ChineseConnectorLabPanel").then((m) => m.ChineseConnectorLabPanel),
  { loading: PanelLoadingFallback }
);
const GermanVerbPrepositionLabPanel = dynamic(
  () =>
    import("@/components/tools/GermanVerbPrepositionLabPanel").then(
      (m) => m.GermanVerbPrepositionLabPanel
    ),
  { loading: PanelLoadingFallback }
);
const GermanExamAndDachPanel = dynamic(
  () => import("@/components/tools/GermanExamAndDachPanel").then((m) => m.GermanExamAndDachPanel),
  { loading: PanelLoadingFallback }
);
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search,
  Wrench,
  Copy,
  Check,
  Volume2,
  ArrowLeftRight,
  BookOpen,
  Keyboard,
} from "lucide-react";

const UMLAUT_KEYS = ["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü", "€", "„", "“"];

const TONE_REFERENCE = [
  { tone: "Thanh 1 (ā)", contour: "5–5 (Ngang cao)", hanzi: "妈", pinyin: "mā", meaning: "mẹ" },
  { tone: "Thanh 2 (á)", contour: "3–5 (Đi lên)", hanzi: "麻", pinyin: "má", meaning: "tê, gai" },
  { tone: "Thanh 3 (ǎ)", contour: "2–1–4 (Xuống–Lên)", hanzi: "马", pinyin: "mǎ", meaning: "con ngựa" },
  { tone: "Thanh 4 (à)", contour: "5–1 (Xuống mạnh)", hanzi: "骂", pinyin: "mà", meaning: "mắng" },
  { tone: "Thanh nhẹ (a)", contour: "Ngắn, lướt nhẹ", hanzi: "吗", pinyin: "ma", meaning: "trợ từ hỏi" },
];

export default function StudyToolsPage() {
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const isGerman = activeLanguage === "de";

  // German tools state
  const [articleInput, setArticleInput] = useState("Wohnung");
  const [verbQuery, setVerbQuery] = useState("");
  const [umlautDraft, setUmlautDraft] = useState("Ich möchte gerne eine Tasse Kaffee und ein Brötchen.");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Chinese tools state
  const [pinyinInput, setPinyinInput] = useState("ni3 hao3, wo3 xue2xi2 Han4yu3. zhe4 shi4 lv4 cha2!");
  const [scriptInput, setScriptInput] = useState("我学习汉语，喜欢去台湾旅游。");
  const [scriptDirection, setScriptDirection] = useState<"s2t" | "t2s">("s2t");

  const articleResult = useMemo(() => lookupGermanArticle(articleInput), [articleInput]);

  const filteredVerbs = useMemo(() => {
    const q = verbQuery.trim().toLowerCase();
    if (!q) return GERMAN_VERB_CONJUGATIONS;
    return GERMAN_VERB_CONJUGATIONS.filter(
      (v) => v.infinitive.toLowerCase().includes(q) || v.meaningVi.toLowerCase().includes(q)
    );
  }, [verbQuery]);

  const convertedPinyin = useMemo(() => convertPinyinNumbersToMarks(pinyinInput), [pinyinInput]);
  const convertedScript = useMemo(
    () => convertChineseScript(scriptInput, scriptDirection),
    [scriptInput, scriptDirection]
  );

  const handleCopy = (id: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
      setCopiedKey(id);
      setTimeout(() => setCopiedKey(null), 1500);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <WorkspaceHubTabs
        ariaLabel="Điều hướng Từ vựng SRS và Công cụ tra cứu"
        activeLanguage={activeLanguage}
        items={[
          { label: "Ôn tập SRS & Kho từ", href: "/vocabulary" },
          { label: "Từ điển & Công cụ tra cứu", href: "/tools" },
        ]}
      />

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-[11px] font-bold text-primary mb-1.5">
            <Wrench className="h-3.5 w-3.5" />
            <span>Bộ Công Cụ Học Tập Thực Chiến</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Công Cụ Tra Cứu {isGerman ? "Tiếng Đức" : "Tiếng Trung"}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            {isGerman
              ? `24 cụm Động từ + Giới từ & Nomen-Verb A2–B2, sổ tay khẩu lệnh thi Goethe A1–B2 & D-A-CH, tra giống der/die/das, bảng chia ${GERMAN_VERB_CONJUGATIONS.length} động từ cốt lõi và bàn phím Umlaut.`
              : `Tra từ điển Hán–Việt, ${CHINESE_CORE_RADICALS.length} bộ thủ chiết tự & tạo vở tập viết Ô Mễ/Điền, 20 cấu trúc nối câu thực chiến, chuyển đổi 300+ chữ Giản ↔ Phồn (TOCFL) và Pinyin.`}
          </p>
        </div>

        <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setActiveLanguage("de")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
              isGerman ? "bg-amber-600 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>🇩🇪</span>
            <span>Công cụ Tiếng Đức</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveLanguage("zh")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
              !isGerman ? "bg-red-600 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>🇨🇳</span>
            <span>Công cụ Tiếng Trung</span>
          </button>
        </div>
      </div>

      {/* GERMAN TOOLS */}
      {isGerman ? (
        <Tabs defaultValue="verb-prep" className="space-y-5">
          <TabsList className="bg-slate-100 p-1 flex-wrap h-auto">
            <TabsTrigger value="verb-prep" data-testid="tools-tab-de-verb-prep" className="text-xs gap-1.5">
              <span>24 Động từ + Giới từ</span>
            </TabsTrigger>
            <TabsTrigger value="goethe-dach" data-testid="tools-tab-de-goethe-dach" className="text-xs gap-1.5">
              <span>Goethe A1–B2 &amp; D-A-CH</span>
            </TabsTrigger>
            <TabsTrigger value="article" className="text-xs gap-1.5">
              <span>Tra giống der/die/das</span>
            </TabsTrigger>
            <TabsTrigger value="verbs" className="text-xs gap-1.5">
              <span>{GERMAN_VERB_CONJUGATIONS.length} Động từ A1–B2</span>
            </TabsTrigger>
            <TabsTrigger value="dict" className="text-xs gap-1.5">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Từ điển Đức – Việt</span>
            </TabsTrigger>
            <TabsTrigger value="umlaut" className="text-xs gap-1.5">
              <Keyboard className="h-3.5 w-3.5" />
              <span>Bàn phím Umlaut</span>
            </TabsTrigger>
          </TabsList>

          {/* 0A. 24 GERMAN VERB + PREPOSITION & NOMEN-VERB LAB */}
          <TabsContent value="verb-prep">
            <GermanVerbPrepositionLabPanel />
          </TabsContent>

          {/* 0B. GOETHE A1-B2 INSTRUCTIONS, D-A-CH & B2 IDIOMS/FACHÄRZTE */}
          <TabsContent value="goethe-dach">
            <GermanExamAndDachPanel />
          </TabsContent>

          {/* 1. GERMAN ARTICLE LOOKUP */}
          <TabsContent value="article" className="space-y-4">
            <Card className="border-slate-200 bg-white shadow-2xs">
              <CardHeader className="p-5 pb-3">
                <CardTitle className="text-base font-bold text-slate-900">
                  Tra cứu & Dự đoán Quán từ (der / die / das)
                </CardTitle>
                <CardDescription className="text-xs">
                  Nhập danh từ tiếng Đức để tra từ điển ChMany hoặc phân tích hậu tố nhận diện giống chuẩn xác.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-5 pt-2 space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={articleInput}
                    onChange={(e) => setArticleInput(e.target.value)}
                    placeholder="Ví dụ: Wohnung, Mädchen, Buch, Lehrer, Freiheit..."
                    className="h-10 text-sm"
                  />
                </div>

                {articleResult.noun && (
                  <div
                    className={`rounded-xl border p-4 space-y-2 ${
                      articleResult.article === "der"
                        ? "border-blue-300 bg-blue-50/70"
                        : articleResult.article === "die"
                          ? "border-rose-300 bg-rose-50/70"
                          : articleResult.article === "das"
                            ? "border-emerald-300 bg-emerald-50/70"
                            : "border-slate-200 bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {articleResult.article !== "unknown" && (
                          <Badge
                            className={`text-sm font-extrabold uppercase px-3 py-1 ${
                              articleResult.article === "der"
                                ? "bg-blue-600 text-white"
                                : articleResult.article === "die"
                                  ? "bg-rose-600 text-white"
                                  : "bg-emerald-600 text-white"
                            }`}
                          >
                            {articleResult.article}
                          </Badge>
                        )}
                        <span className="text-xl font-extrabold text-slate-900">{articleResult.noun}</span>
                      </div>
                      <AudioPronounceButton
                        text={
                          articleResult.article !== "unknown"
                            ? `${articleResult.article} ${articleResult.noun}`
                            : articleResult.noun
                        }
                        language="de"
                        size="sm"
                      />
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{articleResult.explanationVi}</p>
                    {articleResult.plural && (
                      <p className="text-xs font-semibold text-slate-600">
                        Số nhiều: <span className="text-rose-700">{articleResult.plural}</span>
                      </p>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                  <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-3.5 text-xs space-y-1">
                    <div className="font-extrabold text-blue-800">DER (Giống Đực)</div>
                    <p className="text-slate-700">Đuôi: -ling, -ismus, -ist, -or, -er (chỉ người). Ngày, tháng, mùa.</p>
                  </div>
                  <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-3.5 text-xs space-y-1">
                    <div className="font-extrabold text-rose-800">DIE (Giống Cái)</div>
                    <p className="text-slate-700">Đuôi: -ung, -heit, -keit, -schaft, -tion, -tät, -in. Mọi danh từ số nhiều.</p>
                  </div>
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 text-xs space-y-1">
                    <div className="font-extrabold text-emerald-800">DAS (Giống Trung)</div>
                    <p className="text-slate-700">Đuôi: -chen, -lein, -ment, -um, -tum. Động từ danh từ hóa (das Essen).</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 2. GERMAN VERB CONJUGATION */}
          <TabsContent value="verbs" className="space-y-4">
            <Card className="border-slate-200 bg-white shadow-2xs">
              <CardHeader className="p-5 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base font-bold text-slate-900">
                    Bảng chia động từ Tiếng Đức cốt lõi (A1–B2)
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Đầy đủ 6 ngôi Hiện tại (Präsens), Quá khứ (Präteritum) và Hoàn thành (Perfekt).
                  </CardDescription>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                  <Input
                    value={verbQuery}
                    onChange={(e) => setVerbQuery(e.target.value)}
                    placeholder="Tìm động từ (vd: sprechen, đi)..."
                    className="pl-9 h-9 text-xs"
                  />
                </div>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-600 border-y border-slate-200">
                    <tr>
                      <th className="p-3 font-bold">Nguyên mẫu</th>
                      <th className="p-3 font-bold">ich</th>
                      <th className="p-3 font-bold">du</th>
                      <th className="p-3 font-bold">er/sie/es</th>
                      <th className="p-3 font-bold">wir/sie/Sie</th>
                      <th className="p-3 font-bold">Präteritum</th>
                      <th className="p-3 font-bold">Perfekt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredVerbs.map((v) => (
                      <tr key={v.infinitive} className="hover:bg-slate-50/60">
                        <td className="p-3">
                          <div className="flex items-center gap-1.5">
                            <span className="font-extrabold text-slate-900">{v.infinitive}</span>
                            <AudioPronounceButton text={v.infinitive} language="de" size="xs" />
                          </div>
                          <div className="text-[11px] text-slate-500">{v.meaningVi}</div>
                        </td>
                        <td className="p-3 font-medium">{v.ich}</td>
                        <td className="p-3 font-semibold text-primary">{v.du}</td>
                        <td className="p-3 font-semibold text-primary">{v.erSieEs}</td>
                        <td className="p-3">{v.wir}</td>
                        <td className="p-3 font-mono text-slate-700">{v.praeteritum}</td>
                        <td className="p-3 font-mono text-emerald-700 font-semibold">{v.perfekt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 3. UMLAUT KEYBOARD */}
          <TabsContent value="umlaut">
            <Card className="border-slate-200 bg-white shadow-2xs">
              <CardHeader className="p-5 pb-3">
                <CardTitle className="text-base font-bold text-slate-900">
                  Bàn phím Ký tự Đặc biệt Tiếng Đức (Umlaut & Eszett)
                </CardTitle>
                <CardDescription className="text-xs">
                  Bấm để chèn nhanh ký tự, nghe máy đọc kiểm tra phát âm và sao chép để dùng ngay.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-5 pt-2 space-y-4">
                <div className="flex flex-wrap gap-2">
                  {UMLAUT_KEYS.map((ch) => (
                    <Button
                      key={ch}
                      type="button"
                      variant="outline"
                      onClick={() => setUmlautDraft((prev) => prev + ch)}
                      className="h-10 min-w-[44px] font-bold text-base"
                    >
                      {ch}
                    </Button>
                  ))}
                </div>
                <textarea
                  rows={4}
                  value={umlautDraft}
                  onChange={(e) => setUmlautDraft(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <AudioPronounceButton
                    text={umlautDraft}
                    language="de"
                    showSlowToggle={true}
                    size="md"
                    label="Đọc to đoạn văn"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy("umlaut", umlautDraft)}
                    className="gap-1.5 text-xs"
                  >
                    {copiedKey === "umlaut" ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedKey === "umlaut" ? "Đã sao chép!" : "Sao chép văn bản"}</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 4. DICTIONARY */}
          <TabsContent value="dict">
            <SemanticDictionaryPanel language="de" />
          </TabsContent>
        </Tabs>
      ) : (
        /* CHINESE TOOLS */
        <Tabs defaultValue="radicals" className="space-y-5">
          <TabsList className="bg-slate-100 p-1 flex-wrap h-auto">
            <TabsTrigger value="radicals" data-testid="tools-tab-radicals" className="text-xs gap-1.5">
              <span>Bộ thủ &amp; Tập viết Hán tự</span>
            </TabsTrigger>
            <TabsTrigger value="connectors" data-testid="tools-tab-connectors" className="text-xs gap-1.5">
              <span>20 Cấu trúc nối câu</span>
            </TabsTrigger>
            <TabsTrigger value="script" data-testid="tools-tab-script" className="text-xs gap-1.5">
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span>Giản ↔ Phồn (300+ chữ)</span>
            </TabsTrigger>
            <TabsTrigger value="dict" className="text-xs gap-1.5">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Từ điển Trung – Việt</span>
            </TabsTrigger>
            <TabsTrigger value="pinyin" className="text-xs">
              Pinyin số → Dấu
            </TabsTrigger>
            <TabsTrigger value="tones" className="text-xs gap-1.5">
              <Volume2 className="h-3.5 w-3.5" />
              <span>4 Thanh điệu</span>
            </TabsTrigger>
          </TabsList>

          {/* 0A. RADICALS, DECOMPOSER & WRITING SHEET */}
          <TabsContent value="radicals">
            <ChineseRadicalsAndWritingPanel />
          </TabsContent>

          {/* 0B. 20 PRACTICAL CONNECTORS + ACTIVE DRILL */}
          <TabsContent value="connectors">
            <ChineseConnectorLabPanel />
          </TabsContent>

          {/* 1. PINYIN CONVERTER */}
          <TabsContent value="pinyin">
            <Card className="border-slate-200 bg-white shadow-2xs">
              <CardHeader className="p-5 pb-3">
                <CardTitle className="text-base font-bold text-slate-900">
                  Chuyển đổi Pinyin dạng số (ni3 hao3) sang dấu thanh chuẩn (nǐ hǎo)
                </CardTitle>
                <CardDescription className="text-xs">
                  Hỗ trợ quy tắc đặt dấu thanh chuẩn quốc tế (a/e ưu tiên, ou đặt trên o, hỗ trợ v/u: → ü).
                </CardDescription>
              </CardHeader>
              <CardContent className="p-5 pt-2 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                    Nhập Pinyin có số thanh điệu (1–5):
                  </label>
                  <Input
                    value={pinyinInput}
                    onChange={(e) => setPinyinInput(e.target.value)}
                    placeholder="Ví dụ: ni3 hao3, wo3 shi4 Yue4nan2 ren2."
                    className="h-11 text-sm font-mono"
                  />
                </div>
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-bold uppercase text-primary mb-1">Kết quả chuẩn Pinyin:</div>
                    <div className="text-lg font-bold text-slate-900">{convertedPinyin}</div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy("pinyin", convertedPinyin)}
                    className="gap-1.5 text-xs bg-white shrink-0"
                  >
                    {copiedKey === "pinyin" ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedKey === "pinyin" ? "Đã chép" : "Sao chép"}</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 2. SIMPLIFIED <-> TRADITIONAL CONVERTER */}
          <TabsContent value="script">
            <Card className="border-slate-200 bg-white shadow-2xs">
              <CardHeader className="p-5 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base font-bold text-slate-900">
                    Chuyển đổi Chữ Hán Giản thể (HSK) ↔ Phồn thể (TOCFL Đài Loan)
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Đối chiếu nhanh giữa văn bản tiếng Trung Đại Lục và Đài Loan kèm phát âm.
                  </CardDescription>
                </div>
                <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setScriptDirection("s2t")}
                    className={`px-3 py-1 rounded-md font-semibold ${
                      scriptDirection === "s2t" ? "bg-red-600 text-white" : "text-slate-600"
                    }`}
                  >
                    Giản → Phồn
                  </button>
                  <button
                    type="button"
                    onClick={() => setScriptDirection("t2s")}
                    className={`px-3 py-1 rounded-md font-semibold ${
                      scriptDirection === "t2s" ? "bg-red-600 text-white" : "text-slate-600"
                    }`}
                  >
                    Phồn → Giản
                  </button>
                </div>
              </CardHeader>
              <CardContent className="p-5 pt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-700">
                    Văn bản gốc ({scriptDirection === "s2t" ? "Giản thể" : "Phồn thể"}):
                  </label>
                  <textarea
                    rows={4}
                    value={scriptInput}
                    onChange={(e) => setScriptInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-3.5 text-lg font-chinese text-slate-900"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-700">
                    Kết quả chuyển đổi ({scriptDirection === "s2t" ? "Phồn thể Đài Loan" : "Giản thể Đại Lục"}):
                  </label>
                  <div className="min-h-[116px] rounded-xl border border-red-200 bg-red-50/40 p-3.5 text-lg font-chinese text-slate-900">
                    {convertedScript}
                  </div>
                  <div className="flex items-center gap-2">
                    <AudioPronounceButton
                      text={convertedScript}
                      language="zh"
                      variant={scriptDirection === "s2t" ? "taiwan" : "standard"}
                      size="sm"
                      label="Nghe đọc"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopy("script", convertedScript)}
                      className="text-xs gap-1"
                    >
                      {copiedKey === "script" ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedKey === "script" ? "Đã chép" : "Sao chép"}</span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* TOCFL Simplified vs Traditional High-Frequency Contrast Cards */}
            <Card className="border-border bg-card mt-4">
              <CardHeader className="p-5 pb-3">
                <CardTitle className="text-base font-extrabold text-foreground">
                  Bộ Thẻ Đối Chiếu Giản Thể ↔ Phồn Thể (Ôn TOCFL Đài Loan)
                </CardTitle>
                <CardDescription className="text-xs">
                  Nắm quy tắc rút gọn bộ thủ cốt lõi giúp đọc hiểu song song cả chữ Đại Lục và chữ Đài Loan.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-5 pt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {SIMPLIFIED_TRADITIONAL_CONTRAST_DECK.map((pair) => (
                  <div
                    key={pair.simplified}
                    className="rounded-2xl border border-border bg-muted/30 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-chinese text-lg font-extrabold text-foreground">
                        <span>{pair.simplified}</span>
                        <span className="text-xs text-muted-foreground">→</span>
                        <span className="text-primary">{pair.traditional}</span>
                      </div>
                      <AudioPronounceButton
                        text={pair.traditional}
                        language="zh"
                        variant="taiwan"
                        size="xs"
                      />
                    </div>
                    <div className="text-[11px] font-mono text-primary font-semibold">
                      {pair.pinyin} · <span className="font-sans text-foreground">{pair.meaningVi}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      {pair.ruleTipVi}
                    </p>
                    <QuickSaveToSrsButton
                      compact
                      languageCode="zh"
                      word={`${pair.simplified} (${pair.traditional})`}
                      meaningVi={pair.meaningVi}
                      pronunciation={pair.pinyin}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* 3. TONE REFERENCE */}
          <TabsContent value="tones">
            <Card className="border-slate-200 bg-white shadow-2xs">
              <CardHeader className="p-5 pb-3">
                <CardTitle className="text-base font-bold text-slate-900">
                  Bảng Tham Chiếu 4 Thanh Điệu & Thanh Nhẹ Tiếng Trung
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 pt-2 grid grid-cols-1 sm:grid-cols-5 gap-3">
                {TONE_REFERENCE.map((t) => (
                  <div key={t.tone} className="rounded-xl border border-slate-200 p-4 text-center space-y-2">
                    <Badge variant="chinese" className="text-[10px]">{t.tone}</Badge>
                    <div className="text-3xl font-extrabold font-chinese text-slate-900">{t.hanzi}</div>
                    <div className="text-sm font-mono font-bold text-primary">{t.pinyin}</div>
                    <div className="text-xs font-semibold text-slate-800">{t.meaning}</div>
                    <div className="text-[11px] text-slate-500">{t.contour}</div>
                    <div className="pt-1 flex justify-center">
                      <AudioPronounceButton text={t.hanzi} language="zh" size="sm" />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* 4. HANZI DICTIONARY */}
          <TabsContent value="dict">
            <SemanticDictionaryPanel language="zh" />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
