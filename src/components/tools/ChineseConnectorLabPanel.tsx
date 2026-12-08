"use client";

import { useMemo, useState } from "react";
import { Eye, EyeOff, Layers, Volume2, Zap } from "lucide-react";
import {
  buildConnectorActiveDrills,
  CHINESE_CONNECTOR_PATTERNS,
} from "@/lib/chinese/radicals-and-connectors";
import { playSpeech } from "@/lib/speech";
import { useAuthStore } from "@/stores/auth-store";
import { useStudyPreferencesStore } from "@/stores/study-preferences-store";
import { ActiveDrillDeck } from "@/components/learning/ActiveDrillDeck";
import { QuickSaveToSrsButton } from "@/components/shared/QuickSaveToSrsButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function ChineseConnectorLabPanel() {
  const { user } = useAuthStore();
  const { hidePinyin, toggleHidePinyin } = useStudyPreferencesStore();
  const chineseScript = user?.preferredChineseScript ?? "simplified";

  const [levelFilter, setLevelFilter] = useState<"all" | "HSK 2" | "HSK 3" | "HSK 4" | "HSK 5">(
    "all"
  );
  const [practiceMode, setPracticeMode] = useState(false);

  const patterns = useMemo(() => {
    if (levelFilter === "all") return CHINESE_CONNECTOR_PATTERNS;
    return CHINESE_CONNECTOR_PATTERNS.filter((p) => p.levelCode === levelFilter);
  }, [levelFilter]);

  const drills = useMemo(
    () => buildConnectorActiveDrills(levelFilter, 6),
    [levelFilter]
  );

  return (
    <div className="space-y-5" data-testid="chinese-connector-lab">
      {/* Top Action & Filter Strip */}
      <div className="rounded-3xl border border-border bg-card p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-[10px] font-extrabold">
              20 cấu trúc nối câu thực chiến
            </Badge>
            <span className="text-[11px] font-semibold text-muted-foreground">
              HSK 2 → HSK 5 · Nói câu dài mượt như người bản xứ
            </span>
          </div>
          <h2 className="text-lg font-extrabold text-foreground">
            Phòng Luyện Ghép Câu Nối Tiếng Trung
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={practiceMode ? "outline" : "default"}
            size="sm"
            data-testid="connector-toggle-drill"
            onClick={() => setPracticeMode((prev) => !prev)}
            className="gap-1.5"
          >
            {practiceMode ? (
              <>
                <Layers className="h-3.5 w-3.5" />
                <span>Xem lại bảng 20 cấu trúc</span>
              </>
            ) : (
              <>
                <Zap className="h-3.5 w-3.5" />
                <span>Luyện ghép câu nối ngay ({drills.length} thẻ)</span>
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={toggleHidePinyin}
            className="gap-1.5 text-xs"
          >
            {hidePinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>{hidePinyin ? "Hiện Pinyin" : "Ẩn Pinyin"}</span>
          </Button>
        </div>
      </div>

      {/* Level Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(["all", "HSK 2", "HSK 3", "HSK 4", "HSK 5"] as const).map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setLevelFilter(lvl)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-bold transition-colors",
              levelFilter === lvl
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card text-muted-foreground hover:text-foreground"
            )}
          >
            {lvl === "all" ? `Tất cả (${CHINESE_CONNECTOR_PATTERNS.length})` : lvl}
          </button>
        ))}
      </div>

      {practiceMode ? (
        <ActiveDrillDeck
          key={`conn_deck_${levelFilter}`}
          drills={drills}
          source="practice"
          chineseScript={chineseScript}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {patterns.map((item) => {
            const displayPattern =
              chineseScript === "traditional" ? item.traditional : item.pattern;
            const displayExample =
              chineseScript === "traditional" ? item.exampleTraditional : item.exampleNative;

            return (
              <Card key={item.id} className="border-border bg-card">
                <CardContent className="p-4 sm:p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <Badge variant="outline" className="text-[10px] font-extrabold">
                        {item.levelCode}
                      </Badge>
                      <h3 className="text-base font-extrabold font-chinese text-foreground pt-0.5">
                        {displayPattern}
                      </h3>
                      {!hidePinyin && (
                        <p className="text-xs font-mono text-primary">{item.pinyin}</p>
                      )}
                      <p className="text-xs font-bold text-foreground/90">{item.meaningVi}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        playSpeech(displayExample, "zh", 0.95, undefined, {
                          variant: chineseScript === "traditional" ? "taiwan" : "standard",
                        })
                      }
                      aria-label={`Nghe ví dụ ${displayPattern}`}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-muted/60 text-foreground hover:text-primary"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="rounded-2xl border border-border/80 bg-muted/35 p-3 space-y-1">
                    <p lang="zh" className="text-sm font-bold font-chinese text-foreground">
                      {displayExample}
                    </p>
                    {!hidePinyin && (
                      <p className="text-[11px] font-mono text-primary">{item.examplePinyin}</p>
                    )}
                    <p className="text-xs text-muted-foreground">{item.exampleVi}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <p className="text-[11px] text-muted-foreground flex-1 leading-relaxed">
                      <strong className="text-foreground">Mẹo dùng: </strong>
                      {item.usageTipVi}
                    </p>
                    <QuickSaveToSrsButton
                      compact
                      languageCode="zh"
                      word={displayExample}
                      meaningVi={`${item.meaningVi} — ${item.exampleVi}`}
                      pronunciation={item.examplePinyin}
                    />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
