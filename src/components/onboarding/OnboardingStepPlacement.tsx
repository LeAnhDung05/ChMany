"use client";

import {
  getPlacementQuestions,
  getQuestionDisplay,
  type ChineseScriptPreference,
  type LanguagePlacementResult,
} from "@/lib/onboarding/placement-engine";
import type { OnboardingScope } from "@/lib/onboarding/quick-start";
import type { LanguageCode } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, CheckCircle2, SkipForward, X } from "lucide-react";

interface OnboardingStepPlacementProps {
  chosenScope: OnboardingScope;
  effectivePlacementTab: LanguageCode;
  chineseScript: ChineseScriptPreference;
  placementByLang: Record<LanguageCode, LanguagePlacementResult>;
  placementAnswers: Record<LanguageCode, Record<string, string>>;
  placementSkipped: Record<LanguageCode, boolean>;
  onChangePlacementTab: (lang: LanguageCode) => void;
  onSelectAnswer: (lang: LanguageCode, questionId: string, option: string) => void;
  onToggleSkip: (lang: LanguageCode, skipped: boolean) => void;
}

export function OnboardingStepPlacement({
  chosenScope,
  effectivePlacementTab,
  chineseScript,
  placementByLang,
  placementAnswers,
  placementSkipped,
  onChangePlacementTab,
  onSelectAnswer,
  onToggleSkip,
}: OnboardingStepPlacementProps) {
  const lang = effectivePlacementTab;
  const res = placementByLang[lang];
  const questions = getPlacementQuestions(lang);
  const langLabel = lang === "de" ? "Tiếng Đức" : "Tiếng Trung";

  return (
    <div className="space-y-5" data-testid="onboarding-step-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-extrabold text-foreground">
            Kiểm tra đầu vào nhanh (Tùy chọn)
          </h2>
          <p className="text-xs text-muted-foreground">
            6 câu/ngôn ngữ chấm độc lập để ước lượng lộ trình ban đầu (không phải chứng chỉ CEFR/HSK/TOCFL chính thức). Bạn luôn có thể bỏ qua và điều chỉnh lại sau.
          </p>
        </div>

        {chosenScope === "both" && (
          <div
            className="flex items-center gap-1.5 rounded-xl border border-border bg-muted/50 p-1"
            role="tablist"
            aria-label="Chọn ngôn ngữ kiểm tra đầu vào"
          >
            {(["de", "zh"] as const).map((tabLang) => {
              const active = effectivePlacementTab === tabLang;
              const tabRes = placementByLang[tabLang];
              return (
                <button
                  key={tabLang}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`onboarding-placement-tab-${tabLang}`}
                  onClick={() => onChangePlacementTab(tabLang)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tabLang === "de" ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}
                  {tabRes.mode === "zero_beginner"
                    ? " (Số 0)"
                    : tabRes.mode === "skipped"
                      ? " (Bỏ qua)"
                      : tabRes.answeredCount > 0
                        ? ` (${tabRes.answeredCount}/${tabRes.totalQuestions})`
                        : ""}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {res.mode === "zero_beginner" ? (
        <div
          className="rounded-2xl border border-primary/25 bg-accent/50 p-6 text-center space-y-3"
          data-testid={`onboarding-placement-zero-${lang}`}
        >
          <CheckCircle2 className="h-8 w-8 text-primary mx-auto" aria-hidden="true" />
          <div className="text-sm font-bold text-foreground">
            Miễn kiểm tra đầu vào cho {langLabel} (Bắt đầu từ Số 0)
          </div>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Hệ thống sẽ đưa bạn vào thẳng <strong>Lộ trình Nhập môn 12 bước</strong> để học chuẩn phát âm và nền tảng trước khi sang khóa chính thức.
          </p>
          {chosenScope === "both" && (
            <p className="text-xs font-semibold text-primary">
              Hãy kiểm tra tab {lang === "de" ? "🇨🇳 Tiếng Trung" : "🇩🇪 Tiếng Đức"} phía trên nếu ngôn ngữ còn lại của bạn đã có nền tảng!
            </p>
          )}
        </div>
      ) : placementSkipped[lang] ? (
        <div
          className="rounded-2xl border border-border bg-muted/40 p-6 text-center space-y-3"
          data-testid={`onboarding-placement-skipped-${lang}`}
        >
          <div className="text-sm font-bold text-foreground">
            Đã bỏ qua bài đánh giá {langLabel}
          </div>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            {res.explanationVi}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onToggleSkip(lang, false)}
            className="text-xs"
          >
            Làm lại bài đánh giá {langLabel}
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-xs">
            <span className="font-semibold text-foreground">
              Đang đánh giá: {langLabel} · Đã trả lời {res.answeredCount}/{res.totalQuestions} câu
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              data-testid={`onboarding-skip-placement-${lang}`}
              onClick={() => onToggleSkip(lang, true)}
              className="h-7 px-2.5 text-xs font-semibold text-muted-foreground hover:text-foreground gap-1"
            >
              <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bỏ qua kiểm tra {langLabel}</span>
            </Button>
          </div>

          <div className="space-y-3">
            {questions.map((q) => {
              const display = getQuestionDisplay(q, chineseScript);
              const selected = placementAnswers[lang][q.id];
              const isAnswered = Boolean(selected);

              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-border bg-muted/25 p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs sm:text-sm font-bold text-foreground">
                      {display.promptVi}
                    </p>
                    <Badge variant="outline" className="text-[10px] shrink-0">
                      {q.levelTag}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {display.options.map((opt) => {
                      const isSelected = selected === opt;
                      const isCorrect = opt === display.correctAnswer;
                      let style =
                        "border-border bg-card text-foreground hover:border-primary/40";
                      if (isAnswered && isCorrect) {
                        style =
                          "border-emerald-500 bg-emerald-50/90 text-emerald-950 font-semibold dark:bg-emerald-950/40 dark:text-emerald-100";
                      } else if (isAnswered && isSelected && !isCorrect) {
                        style =
                          "border-rose-400 bg-rose-50/90 text-rose-950 dark:bg-rose-950/40 dark:text-rose-100";
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => onSelectAnswer(lang, q.id, opt)}
                          className={`rounded-xl border p-2.5 text-left text-xs transition-all flex items-center justify-between gap-2 ${style}`}
                        >
                          <span>{opt}</span>
                          {isAnswered && isSelected && isCorrect && (
                            <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          )}
                          {isAnswered && isSelected && !isCorrect && (
                            <X className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <p className="text-xs text-muted-foreground bg-card rounded-xl p-2.5 border border-border/70">
                      💡 {q.explanationVi}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {res.answeredCount > 0 && (
            <div className="rounded-2xl border border-primary/25 bg-accent/50 p-4 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-extrabold text-foreground">
                  Mức đề xuất ban đầu ({langLabel}): {res.recommendedCurrentLevel}
                </span>
                <Badge variant="secondary" className="text-[11px]">
                  {res.confidenceLabelVi}
                </Badge>
              </div>
              <p className="text-muted-foreground">{res.explanationVi}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <div>
                  <strong className="text-foreground">Đã nắm tốt:</strong>{" "}
                  <span className="text-muted-foreground">{res.strengthsVi.join(", ")}</span>
                </div>
                <div>
                  <strong className="text-foreground">Cần củng cố:</strong>{" "}
                  <span className="text-muted-foreground">{res.gapsVi.join(", ")}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
