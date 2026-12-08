"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Clock,
  MessageSquare,
  Sparkles,
  Target,
} from "lucide-react";
import { useRouteLanguage } from "@/hooks/use-route-language";
import {
  getRoleplayScenarioById,
  getRoleplayScenariosByLanguage,
  type RoleplayScenario,
} from "@/lib/roleplay/scenarios";
import type { RoleplayCustomContext } from "@/services/ai/roleplay-service";
import { RoleplaySessionStudio } from "@/components/roleplay/RoleplaySessionStudio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function RoleplayPageContent() {
  const searchParams = useSearchParams();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const isGerman = activeLanguage === "de";

  const scenarioParam = searchParams.get("scenario");
  const topicParam = searchParams.get("topic");
  const levelParam = searchParams.get("level");
  const phrasesParam = searchParams.get("phrases");

  const [selectedCategory, setSelectedCategory] = useState<"all" | "daily" | "travel" | "work">(
    "all"
  );
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [activeScenario, setActiveScenario] = useState<RoleplayScenario | null>(null);
  const [customContext, setCustomContext] = useState<RoleplayCustomContext | undefined>(undefined);

  const scenarios = useMemo(
    () => getRoleplayScenariosByLanguage(activeLanguage),
    [activeLanguage]
  );

  // Sync URL ?scenario= or ?topic= deep link (e.g. launched from Lesson Player or SessionSummary)
  useEffect(() => {
    if (scenarioParam) {
      const found = getRoleplayScenarioById(scenarioParam);
      if (found) {
        if (found.languageCode !== activeLanguage) {
          setActiveLanguage(found.languageCode);
        }
        setActiveScenario(found);
        setCustomContext(undefined);
        return;
      }
    }

    if (topicParam) {
      const phrases = phrasesParam
        ? phrasesParam
            .split("|")
            .map((p) => p.trim())
            .filter(Boolean)
            .slice(0, 6)
        : [];
      const fallbackCustom: RoleplayScenario = {
        id: `lesson_custom_${activeLanguage}`,
        languageCode: activeLanguage,
        levelCode: levelParam || (isGerman ? "A1" : "HSK 1"),
        category: "daily",
        categoryLabelVi: "Thực chiến bài học",
        titleVi: topicParam,
        settingVi: `Ứng dụng ngay từ vựng và mẫu câu từ bài "${topicParam}" vào hội thoại 2 chiều với người bản xứ.`,
        aiRoleVi: isGerman ? "Người bản xứ Đức (Đối thoại)" : "Người bản xứ Trung (Đối thoại)",
        estimatedMinutes: 3,
        openingLine: isGerman
          ? {
              native: `Hallo! Wollen wir heute kurz über „${topicParam}“ sprechen? Wie fängst du an?`,
              translationVi: `Chào bạn! Hôm nay mình trò chuyện nhanh về "${topicParam}" nhé? Bạn muốn mở lời thế nào?`,
            }
          : {
              native: `你好！我们来直接练习一下“${topicParam}”的真实对话吧，你先说第一句？`,
              traditional: `你好！我們來直接練習一下「${topicParam}」的真實對話吧，你先說第一句？`,
              pinyin: "Nǐ hǎo! Wǒmen lái zhíjiē liànxí yīxià zhēnshí duìhuà ba, nǐ xiān shuō dì yī jù?",
              translationVi: `Xin chào! Hãy cùng thực chiến hội thoại thật về "${topicParam}" nhé, bạn nói câu đầu tiên nào?`,
            },
        missions: [
          {
            id: "m1",
            labelVi: "Chào hỏi và đưa ra 1 câu đúng chủ đề bài học",
            hintNative: phrases[0] || (isGerman ? "Hallo! Ich möchte gern über dieses Thema sprechen." : "你好！我想聊一下这个话题。"),
            keywords: phrases.map((p) => p.toLowerCase()),
          },
          {
            id: "m2",
            labelVi: "Phản hồi tự nhiên câu hỏi tiếp theo của AI",
            hintNative: phrases[1] || (isGerman ? "Ja, das passt sehr gut für mich." : "好的，我觉得很合适。"),
            keywords: [],
          },
          {
            id: "m3",
            labelVi: "Kết thúc đoạn hội thoại lịch sự",
            hintNative: isGerman ? "Vielen Dank für das Gespräch, bis bald!" : "非常感谢，回头见！",
            keywords: isGerman ? ["danke", "tschüss", "bald"] : ["谢谢", "謝謝", "再见", "再見"],
          },
        ],
        usefulPhrases: phrases.map((p) => ({
          native: p,
          meaningVi: "Cụm từ trọng tâm từ bài học",
        })),
        fallbackReplies: isGerman
          ? [
              {
                native: "Super Einstieg! Kannst du dazu noch ein Beispiel oder eine Frage stellen?",
                translationVi: "Mở lời tốt lắm! Bạn có thể đưa thêm một ví dụ hoặc đặt một câu hỏi không?",
              },
              {
                native: "Sehr klar ausgedrückt! Möchtest du noch etwas ergänzen, bevor wir abschließen?",
                translationVi: "Diễn đạt rất rõ ràng! Bạn muốn bổ sung thêm gì trước khi kết thúc không?",
              },
              {
                native: "Ausgezeichnet! Du hast das Thema direkt im Gespräch angewendet.",
                translationVi: "Xuất sắc! Bạn đã áp dụng trực tiếp kiến thức bài học vào hội thoại thực tế.",
              },
            ]
          : [
              {
                native: "开场很自然！你能再多说一句或者问我一个问题吗？",
                traditional: "開場很自然！你能再多說一句或者問我一個問題嗎？",
                pinyin: "Kāichǎng hěn zìrán! Nǐ néng zài duō shuō yī jù huòzhě wèn wǒ yīgè wèntí ma?",
                translationVi: "Mở lời rất tự nhiên! Bạn có thể nói thêm một câu hoặc hỏi mình một câu không?",
              },
              {
                native: "表达得很清楚！结束前还有什么想补充的吗？",
                traditional: "表達得很清楚！結束前還有什麼想補充的嗎？",
                pinyin: "Biǎodá de hěn qīngchu! Jiéshù qián hái yǒu shénme xiǎng bǔchōng de ma?",
                translationVi: "Diễn đạt rất rõ! Trước khi kết thúc bạn còn muốn bổ sung gì không?",
              },
              {
                native: "太棒了！你已经把课文里的句子用进真实对话了。",
                traditional: "太棒了！你已經把課文裡的句子用進真實對話了。",
                pinyin: "Tài bàngle! Nǐ yǐjīng bǎ kèwén lǐ de jùzi yòng jìn zhēnshí duìhuà le.",
                translationVi: "Tuyệt vời! Bạn đã đưa ngay câu từ bài học vào giao tiếp thật rồi.",
              },
            ],
      };

      setActiveScenario(fallbackCustom);
      setCustomContext({
        titleVi: topicParam,
        levelCode: levelParam || (isGerman ? "A1" : "HSK 1"),
        keyPhrases: phrases,
      });
    }
  }, [activeLanguage, isGerman, levelParam, phrasesParam, scenarioParam, setActiveLanguage, topicParam]);

  // Reset active catalog scenario if user switches language from topbar
  useEffect(() => {
    if (activeScenario && activeScenario.languageCode !== activeLanguage && !topicParam) {
      setActiveScenario(null);
      setCustomContext(undefined);
    }
    setSelectedLevel("all");
  }, [activeLanguage, activeScenario, topicParam]);

  const availableLevels = useMemo(
    () => Array.from(new Set(scenarios.map((s) => s.levelCode))),
    [scenarios]
  );

  const filteredScenarios = useMemo(() => {
    return scenarios.filter((s) => {
      if (selectedCategory !== "all" && s.category !== selectedCategory) return false;
      if (selectedLevel !== "all" && s.levelCode !== selectedLevel) return false;
      return true;
    });
  }, [scenarios, selectedCategory, selectedLevel]);

  if (activeScenario) {
    return (
      <RoleplaySessionStudio
        scenario={activeScenario}
        customContext={customContext}
        onBack={() => {
          setActiveScenario(null);
          setCustomContext(undefined);
        }}
      />
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Editorial Warm Bento Header */}
      <section className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-[0_1px_2px_rgba(31,29,26,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-accent px-3 py-1 text-[11px] font-bold text-primary">
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Thực chiến 2 chiều · 3–5 phút mỗi tình huống</span>
              </span>
              <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                {isGerman ? "🇩🇪 Tiếng Đức (CEFR A1–B2)" : "🇨🇳 Tiếng Trung (HSK 1–4 / TOCFL)"}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Phòng Thực Chiến Tình Huống AI
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Không còn đọc kịch bản thụ động. Chọn 1 tình huống đời sống hoặc công việc thật,
              đối thoại 2 chiều qua giọng nói hoặc gõ nhanh, hoàn thành 3 mục tiêu giao tiếp và nhận
              câu nói chuẩn người bản xứ ngay sau mỗi lượt.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveLanguage("de")}
              aria-pressed={isGerman}
              className={cn(
                "rounded-xl px-3.5 py-2 text-xs font-bold transition-colors border",
                isGerman
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:bg-muted"
              )}
            >
              🇩🇪 Tiếng Đức ({getRoleplayScenariosByLanguage("de").length})
            </button>
            <button
              type="button"
              onClick={() => setActiveLanguage("zh")}
              aria-pressed={!isGerman}
              className={cn(
                "rounded-xl px-3.5 py-2 text-xs font-bold transition-colors border",
                !isGerman
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:bg-muted"
              )}
            >
              🇨🇳 Tiếng Trung ({getRoleplayScenariosByLanguage("zh").length})
            </button>
          </div>
        </div>

        {/* Category & Level Filter Strip */}
        <div className="mt-5 pt-4 border-t border-border/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: "Tất cả tình huống" },
                { id: "daily", label: "Đời sống" },
                { id: "travel", label: "Di chuyển" },
                { id: "work", label: "Thủ tục & Công việc" },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                  selectedCategory === cat.id
                    ? "bg-foreground text-background"
                    : "border border-border bg-muted/50 text-muted-foreground hover:text-foreground"
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedLevel("all")}
              className={cn(
                "rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors",
                selectedLevel === "all"
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-muted-foreground hover:text-foreground"
              )}
            >
              Mọi cấp độ
            </button>
            {availableLevels.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSelectedLevel(lvl)}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors",
                  selectedLevel === lvl
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Scenario Cards Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredScenarios.map((scenario) => (
          <Card
            key={scenario.id}
            className="border-border bg-card hover:border-primary/40 transition-all flex flex-col justify-between"
          >
            <CardContent className="p-5 space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Badge variant="outline" className="text-[10px] font-extrabold">
                      {scenario.levelCode}
                    </Badge>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                      {scenario.categoryLabelVi}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    ~{scenario.estimatedMinutes}p
                  </span>
                </div>

                <div className="space-y-1">
                  <h2 className="text-base font-extrabold text-foreground leading-snug">
                    {scenario.titleVi}
                  </h2>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {scenario.settingVi}
                  </p>
                </div>

                {/* Preview 3 Missions */}
                <div className="rounded-2xl border border-border/80 bg-muted/35 p-3 space-y-1.5">
                  <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-primary">
                    <Target className="h-3 w-3" />
                    <span>3 mục tiêu thực chiến</span>
                  </div>
                  <ul className="space-y-1 text-[11px] text-muted-foreground">
                    {scenario.missions.map((m, idx) => (
                      <li key={m.id} className="truncate">
                        {idx + 1}. {m.labelVi}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between gap-2 border-t border-border/60">
                <span className="text-[11px] font-medium text-muted-foreground truncate">
                  Đóng vai: <strong className="text-foreground">{scenario.aiRoleVi}</strong>
                </span>
                <Button
                  type="button"
                  size="sm"
                  data-testid={`start-roleplay-${scenario.id}`}
                  onClick={() => {
                    setActiveScenario(scenario);
                    setCustomContext(undefined);
                  }}
                  className="gap-1.5 shrink-0"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Vào thực chiến</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function RoleplayPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-3xl border border-border bg-card p-8 text-center text-xs text-muted-foreground">
          Đang tải Phòng Thực Chiến Tình Huống AI...
        </div>
      }
    >
      <RoleplayPageContent />
    </Suspense>
  );
}
