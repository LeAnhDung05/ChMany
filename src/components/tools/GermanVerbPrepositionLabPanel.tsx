"use client";

import { useMemo, useState } from "react";
import {
  buildGermanVerbPrepActiveDrills,
  GERMAN_VERB_PREPOSITIONS,
} from "@/lib/german/practical-a1-b2";
import { ActiveDrillDeck } from "@/components/learning/ActiveDrillDeck";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { QuickSaveToSrsButton } from "@/components/shared/QuickSaveToSrsButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Search, Sparkles } from "lucide-react";

type LevelFilter = "all" | "A2" | "B1" | "B2";

export function GermanVerbPrepositionLabPanel() {
  const [levelFilter, setLevelFilter] = useState<LevelFilter>("all");
  const [query, setQuery] = useState("");
  const [practiceMode, setPracticeMode] = useState(false);

  const filteredPatterns = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GERMAN_VERB_PREPOSITIONS.filter((item) => {
      if (levelFilter !== "all" && item.levelCode !== levelFilter) return false;
      if (!q) return true;
      return (
        item.expression.toLowerCase().includes(q) ||
        item.meaningVi.toLowerCase().includes(q) ||
        item.exampleDe.toLowerCase().includes(q) ||
        item.preposition.toLowerCase().includes(q)
      );
    });
  }, [levelFilter, query]);

  const activeDrills = useMemo(
    () => buildGermanVerbPrepActiveDrills(levelFilter, 6),
    [levelFilter]
  );

  return (
    <div className="space-y-4">
      {/* Header banner */}
      <div className="rounded-3xl border border-[#E6E0D6] dark:border-[#37332E] bg-[#FCFBF8] dark:bg-[#1F1C19] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-[#6D5CAE] text-white px-2.5 py-0.5 text-[11px] font-bold">
              24 Cụm Động từ + Giới từ &amp; Nomen-Verb
            </span>
            <span className="text-[11px] font-medium text-[#6F6A61] dark:text-[#A8A095]">
              Chuẩn Goethe A2 → B2 · Hết nhầm Akkusativ / Dativ
            </span>
          </div>
          <h2 className="text-lg font-extrabold text-[#1F1D1A] dark:text-[#F5F2EB]">
            Phòng Luyện Động Từ Đi Giới Từ &amp; Nomen-Verb
          </h2>
        </div>

        <Button
          type="button"
          data-testid="de-verb-prep-toggle-drill"
          onClick={() => setPracticeMode((prev) => !prev)}
          className="rounded-xl bg-[#2F665D] hover:bg-[#26524A] text-white text-xs font-bold h-9 px-4 gap-1.5 self-start sm:self-auto"
        >
          {practiceMode ? (
            <>
              <BookOpen className="h-3.5 w-3.5" />
              <span>Xem lại bảng 24 cụm</span>
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              <span>Luyện ghép câu &amp; chọn giới từ</span>
            </>
          )}
        </Button>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "A2", "B1", "B2"] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition-all ${
                levelFilter === lvl
                  ? "bg-[#2F665D] text-white border-[#2F665D]"
                  : "bg-[#FCFBF8] dark:bg-[#1F1C19] text-[#6F6A61] dark:text-[#A8A095] border-[#E6E0D6] dark:border-[#37332E] hover:border-[#2F665D]/40"
              }`}
            >
              {lvl === "all" ? `Tất cả (${GERMAN_VERB_PREPOSITIONS.length})` : lvl}
            </button>
          ))}
        </div>

        {!practiceMode && (
          <div className="relative w-full sm:w-64">
            <Search className="h-3.5 w-3.5 text-[#6F6A61] absolute left-3 top-2.5" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm warten, auf, đơn xin..."
              className="pl-8 h-9 rounded-full text-xs border-[#E6E0D6] dark:border-[#37332E] bg-[#FCFBF8] dark:bg-[#1F1C19]"
            />
          </div>
        )}
      </div>

      {practiceMode ? (
        <div data-testid="de-verb-prep-drill-container">
          <ActiveDrillDeck
            key={`de_vp_${levelFilter}`}
            drills={activeDrills}
            source="practice"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredPatterns.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-[#E6E0D6] dark:border-[#37332E] bg-[#FCFBF8] dark:bg-[#1F1C19] p-4 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <Badge className="bg-[#F4F1EA] dark:bg-[#2A2622] text-[#2F665D] dark:text-[#7FD1C2] border border-[#E6E0D6] dark:border-[#37332E] text-[10px] font-bold">
                      {item.levelCode}
                    </Badge>
                    <Badge
                      className={`text-[10px] font-bold border ${
                        item.grammaticalCase === "Akkusativ"
                          ? "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800/40"
                          : item.grammaticalCase === "Dativ"
                            ? "bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/30 dark:text-indigo-300 dark:border-indigo-800/40"
                            : "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/40"
                      }`}
                    >
                      {item.category === "nomen_verb" ? "Nomen-Verb" : item.grammaticalCase}
                    </Badge>
                    <span className="text-[11px] font-semibold text-[#6D5CAE] dark:text-[#B3A4E8]">
                      {item.questionCue}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-[#1F1D1A] dark:text-[#F5F2EB]">
                    {item.expression}
                  </h3>
                  <p className="text-xs font-semibold text-[#2F665D] dark:text-[#7FD1C2]">
                    {item.meaningVi}
                  </p>
                </div>

                <AudioPronounceButton
                  text={item.exampleDe}
                  language="de"
                  size="sm"
                />
              </div>

              <div className="rounded-xl bg-[#F4F1EA]/80 dark:bg-[#161412] border border-[#E6E0D6]/80 dark:border-[#37332E] p-3 space-y-1">
                <p className="text-sm font-bold text-[#1F1D1A] dark:text-[#F5F2EB]">
                  {item.exampleDe}
                </p>
                <p className="text-xs text-[#6F6A61] dark:text-[#A8A095]">
                  {item.exampleVi}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <p className="text-[11px] text-[#6F6A61] dark:text-[#A8A095] leading-relaxed">
                  <span className="font-bold text-[#B85D38]">Mẹo:</span> {item.usageTipVi}
                </p>
                <QuickSaveToSrsButton
                  compact
                  languageCode="de"
                  word={item.expression}
                  meaningVi={`${item.meaningVi} — ${item.exampleDe}`}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
