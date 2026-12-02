"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { browserCatalogClient } from "@/lib/db/browser-catalog-client";
import { GrammarTopic } from "@/types";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { resolveVocabularyRouteSelection } from "@/lib/vocabulary-routing";

export default function GrammarPage() {
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const searchParams = useSearchParams();
  const [topics, setTopics] = useState<GrammarTopic[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [exerciseAnswers, setExerciseAnswers] = useState<Record<string, string>>({});
  const [selectedFramework, setSelectedFramework] = useState("hsk_3_0");
  const [selectedLevelCode, setSelectedLevelCode] = useState("");

  useEffect(() => {
    const selection = resolveVocabularyRouteSelection(
      activeLanguage,
      searchParams.get("track"),
      searchParams.get("level"),
    );
    setSelectedFramework(selection.frameworkId);
    setSelectedLevelCode(selection.levelCode);
  }, [activeLanguage, searchParams]);

  useEffect(() => {
    async function load() {
      const frameworkId = activeLanguage === "de" ? "cefr" : selectedFramework;
      const data = await browserCatalogClient.getGrammarTopics(
        activeLanguage,
        selectedLevelCode || undefined,
        frameworkId
      );
      setTopics(data);
      if (data.length > 0) {
        setExpandedId(data[0].id); // Expand first topic by default
      }
    }
    load();
  }, [activeLanguage, selectedFramework, selectedLevelCode]);

  const filteredTopics = topics.filter(
    (t) =>
      t.titleVi.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.summaryVi.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.ruleExplanationVi.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {activeLanguage === "de" ? "Ngữ Pháp Tiếng Đức Chuyên Sâu" : "Ngữ Pháp Tiếng Trung Trọng Điểm"}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Hệ thống chuyên đề ngữ pháp giải thích chi tiết bằng tiếng Việt kèm ví dụ thực tế và các ngoại lệ cần lưu ý.
          </p>
        </div>

        {/* Search & Language toggle */}
        <div className="flex items-center gap-3 flex-wrap">
          {activeLanguage === "de" && (
            <select
              aria-label="Cấp độ ngữ pháp tiếng Đức"
              value={selectedLevelCode}
              onChange={(event) => setSelectedLevelCode(event.target.value)}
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
                aria-label="Chương trình ngữ pháp tiếng Trung"
                value={selectedFramework}
                onChange={(event) => { setSelectedFramework(event.target.value); setSelectedLevelCode(""); }}
                className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs"
              >
                <option value="hsk_3_0">HSK 3.0</option>
                <option value="hsk_legacy">HSK Legacy 2.0</option>
                <option value="tocfl">TOCFL</option>
              </select>
              <select
                aria-label="Cấp độ ngữ pháp"
                value={selectedLevelCode}
                onChange={(event) => setSelectedLevelCode(event.target.value)}
                className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs"
              >
                <option value="">Tất cả cấp độ</option>
                {(selectedFramework === "hsk_3_0"
                  ? ["1", "2", "3", "4"]
                  : selectedFramework === "hsk_legacy"
                  ? ["HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5", "HSK 6"]
                  : ["1", "2", "Band A (Level 1-2)", "Band B (Level 3-4)"]
                ).map((level) => (
                  <option key={level} value={level}>
                    {selectedFramework === "hsk_3_0"
                      ? `HSK 3.0 Cấp ${level}`
                      : selectedFramework === "tocfl" && (level === "1" || level === "2")
                        ? `TOCFL Level ${level}`
                        : level}
                  </option>
                ))}
              </select>
            </>
          )}
          <div className="relative w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Tìm chuyên đề ngữ pháp..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 text-xs"
            />
          </div>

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

      {/* Grammar Topics Accordion List */}
      <div className="space-y-4">
        {filteredTopics.map((topic) => {
          const isExpanded = expandedId === topic.id;

          return (
            <Card
              key={topic.id}
              className={`border transition-all overflow-hidden ${
                isExpanded ? "border-primary/50 shadow-sm" : "border-slate-200 shadow-sm"
              }`}
            >
              <CardHeader
                onClick={() => setExpandedId(isExpanded ? null : topic.id)}
                className="p-5 cursor-pointer hover:bg-slate-50/50 transition-colors flex flex-row items-center justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant={activeLanguage === "de" ? "german" : "chinese"} className="text-[10px]">
                      {topic.levelCode}
                    </Badge>
                    <CardTitle className="text-base font-bold text-slate-900">
                      {topic.titleVi}
                    </CardTitle>
                  </div>
                  <CardDescription className="text-xs text-slate-500">
                    {topic.summaryVi}
                  </CardDescription>
                </div>

                <div className="text-slate-400">
                  {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                </div>
              </CardHeader>

              {isExpanded && (
                <CardContent className="p-6 pt-0 border-t border-slate-100 space-y-5 animate-in fade-in duration-200">
                  {/* Detailed Explanation */}
                  <div className="mt-4 text-xs sm:text-sm text-slate-700 leading-relaxed space-y-2">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-slate-900">
                      Quy tắc & Giải thích:
                    </h4>
                    <p className="bg-slate-50/80 p-4 rounded-xl border border-slate-100">
                      {topic.ruleExplanationVi}
                    </p>
                    {topic.formula && (
                      <p className="rounded-lg border border-indigo-100 bg-indigo-50/60 px-4 py-3 font-semibold text-indigo-900">
                        Công thức: {topic.formula}
                      </p>
                    )}
                  </div>

                  {/* Examples */}
                  <div className="space-y-2">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-slate-900">
                      Ví dụ minh họa:
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {topic.examples.map((ex, exIdx) => (
                        <div key={exIdx} className="rounded-xl border border-indigo-100 bg-indigo-50/30 p-3.5 space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-bold text-xs text-slate-900 leading-snug">{ex.source}</p>
                            <AudioPronounceButton
                              text={ex.source}
                              language={activeLanguage}
                              size="xs"
                              showSlowToggle={true}
                              className="shrink-0"
                            />
                          </div>
                          <p className="text-xs text-slate-600">{ex.translationVi}</p>
                          {ex.note && (
                            <p className="text-[11px] text-primary italic pt-1 border-t border-indigo-100/60">
                              💡 {ex.note}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {topic.commonErrorsVi && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-xs text-amber-900">
                      <p className="font-bold">Lỗi thường gặp</p>
                      <p className="mt-1 leading-relaxed">{topic.commonErrorsVi}</p>
                    </div>
                  )}

                  {topic.practiceItem && (
                    <div className="rounded-xl border border-purple-200 bg-purple-50/40 p-4 space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wide text-purple-900">Luyện tập: {topic.practiceItem.title}</h4>
                      <p className="text-sm font-semibold text-slate-900">{topic.practiceItem.prompt}</p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {topic.practiceItem.options.map((option) => {
                          const selected = exerciseAnswers[topic.id];
                          const isAnswer = selected === option && option === topic.practiceItem?.answer;
                          const isWrong = selected === option && option !== topic.practiceItem?.answer;
                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() => setExerciseAnswers((current) => ({ ...current, [topic.id]: option }))}
                              className={`rounded-lg border p-3 text-left text-xs transition-colors ${
                                isAnswer ? "border-emerald-500 bg-emerald-50 text-emerald-900" :
                                isWrong ? "border-rose-400 bg-rose-50 text-rose-900" :
                                "border-slate-200 bg-white text-slate-800 hover:border-purple-300"
                              }`}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                      {exerciseAnswers[topic.id] && (
                        <p role="status" className="rounded-lg bg-white/80 p-3 text-xs text-slate-700">
                          Đáp án: <strong>{topic.practiceItem.answer}</strong>. {topic.practiceItem.explanation}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Exceptions */}
                  {topic.exceptionsVi && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-xs text-amber-900 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold">
                        <AlertTriangle className="h-4 w-4 text-amber-600" />
                        <span>Ngoại lệ & Lưu ý quan trọng:</span>
                      </div>
                      <p className="leading-relaxed text-amber-800">{topic.exceptionsVi}</p>
                    </div>
                  )}
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

