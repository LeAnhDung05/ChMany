"use client";

import { useEffect, useState } from "react";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { repository } from "@/lib/db/repository";
import { GrammarTopic } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Layers, Search, BookOpen, AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, Volume2 } from "lucide-react";
import { playSpeech } from "@/lib/speech";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";

export default function GrammarPage() {
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [topics, setTopics] = useState<GrammarTopic[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const data = await repository.getGrammarTopics(activeLanguage);
      setTopics(data);
      if (data.length > 0) {
        setExpandedId(data[0].id); // Expand first topic by default
      }
    }
    load();
  }, [activeLanguage]);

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
        <div className="flex items-center gap-3">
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
                isExpanded ? "border-primary/50 shadow-xs" : "border-slate-200 shadow-2xs"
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

