"use client";

import {
  describeRecommendedCourse,
  getGoalTitleVi,
  getPublishedLevelOptions,
  type ChineseScriptPreference,
  type LanguagePlacementResult,
  type OnboardingFrameworkId,
} from "@/lib/onboarding/placement-engine";
import type { OnboardingScope } from "@/lib/onboarding/quick-start";
import type { LanguageCode } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Clock, ShieldCheck, Sparkles } from "lucide-react";

const DAILY_MINUTES_OPTIONS = [10, 15, 20, 30] as const;

interface OnboardingStepSummaryProps {
  userName: string;
  chosenScope: OnboardingScope;
  selectedLanguages: LanguageCode[];
  hasGerman: boolean;
  hasChinese: boolean;
  frameworksByLang: Record<LanguageCode, OnboardingFrameworkId>;
  goals: Record<LanguageCode, string>;
  chineseScript: ChineseScriptPreference;
  placementByLang: Record<LanguageCode, LanguagePlacementResult>;
  getConfirmedCurrentLevel: (lang: LanguageCode) => string;
  getConfirmedTargetLevel: (lang: LanguageCode) => string;
  dailyMinutes: number;
  firstSessionLanguage: LanguageCode;
  isSaving: boolean;
  saveError: string | null;
  onOverrideLevel: (lang: LanguageCode, levelCode: string) => void;
  onSelectDailyMinutes: (mins: number) => void;
  onSelectFirstSessionLanguage: (lang: LanguageCode) => void;
  onFinish: (destinationMode: "guided" | "dashboard") => void;
}

export function OnboardingStepSummary({
  userName,
  chosenScope,
  selectedLanguages,
  hasGerman,
  hasChinese,
  frameworksByLang,
  goals,
  chineseScript,
  placementByLang,
  getConfirmedCurrentLevel,
  getConfirmedTargetLevel,
  dailyMinutes,
  firstSessionLanguage,
  isSaving,
  saveError,
  onOverrideLevel,
  onSelectDailyMinutes,
  onSelectFirstSessionLanguage,
  onFinish,
}: OnboardingStepSummaryProps) {
  return (
    <div className="space-y-5" data-testid="onboarding-step-5">
      <div className="text-center space-y-1.5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary">
          <Sparkles className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-foreground">
          Lộ Trình Học Cá Nhân Hóa Đã Sẵn Sàng
        </h2>
        <p className="text-xs text-muted-foreground max-w-lg mx-auto">
          {userName || "Bạn"} có thể điều chỉnh lại trình độ khởi đầu bên dưới trước khi lưu và vào ngay phiên Guided Learning đầu tiên.
        </p>
      </div>

      {/* Independent Per-Language Plan Cards */}
      <div
        className={`grid grid-cols-1 ${
          hasGerman && hasChinese ? "md:grid-cols-2" : ""
        } gap-4`}
      >
        {selectedLanguages.map((lang) => {
          const res = placementByLang[lang];
          const fw = frameworksByLang[lang];
          const confirmedCurrent = getConfirmedCurrentLevel(lang);
          const confirmedTarget = getConfirmedTargetLevel(lang);
          const levelChoices = getPublishedLevelOptions(lang, fw).filter(
            (opt) => !opt.isUnsure
          );
          const courseLabel = describeRecommendedCourse(lang, fw, confirmedCurrent);

          return (
            <div
              key={lang}
              data-testid={`onboarding-plan-card-${lang}`}
              className="rounded-2xl border border-border bg-muted/25 p-4 space-y-3 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <Badge
                  variant={lang === "de" ? "german" : "chinese"}
                  className="text-xs font-bold"
                >
                  {lang === "de" ? "🇩🇪 Lộ trình Tiếng Đức" : "🇨🇳 Lộ trình Tiếng Trung"}
                </Badge>
                <span className="font-semibold text-muted-foreground uppercase">
                  {fw === "cefr"
                    ? "CEFR"
                    : fw === "hsk_legacy"
                      ? "HSK 2.0"
                      : fw === "hsk_3_0"
                        ? "HSK 3.0"
                        : "TOCFL"}
                </span>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor={`override-level-${lang}`}
                  className="block text-[11px] font-semibold text-muted-foreground"
                >
                  Trình độ khởi đầu (có thể chỉnh lại):
                </label>
                <select
                  id={`override-level-${lang}`}
                  data-testid={`onboarding-confirm-level-${lang}`}
                  value={confirmedCurrent}
                  onChange={(e) => onOverrideLevel(lang, e.target.value)}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  {levelChoices.map((opt) => (
                    <option key={opt.id} value={opt.levelCode}>
                      {opt.labelVi}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1 rounded-xl border border-border/70 bg-card p-3">
                <div>
                  <span className="text-muted-foreground">Khóa khởi đầu: </span>
                  <strong className="text-foreground">{courseLabel}</strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Mục tiêu kế tiếp: </span>
                  <strong className="text-primary">{confirmedTarget}</strong>
                  <span className="text-muted-foreground">
                    {" "}
                    · {getGoalTitleVi(lang, goals[lang])}
                  </span>
                </div>
                {lang === "zh" && (
                  <div>
                    <span className="text-muted-foreground">Kiểu chữ: </span>
                    <strong className="text-foreground">
                      {chineseScript === "traditional" ? "Phồn thể (繁體)" : "Giản thể (简体)"}
                    </strong>
                  </div>
                )}
              </div>

              <div className="space-y-1 text-[11px] text-muted-foreground">
                <div className="flex items-center gap-1.5 text-foreground font-semibold">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>{res.confidenceLabelVi}</span>
                </div>
                <div>• Đã nắm: {res.strengthsVi.join(", ")}</div>
                <div>• Củng cố: {res.gapsVi.join(", ")}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Daily Time Goal & Bilingual First-Session Language Choice */}
      <div className="rounded-2xl border border-border bg-muted/35 p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
              <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>Thời lượng học mỗi ngày (chung 1 phiên Guided)</span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Mặc định 20 phút/ngày (không nhân đôi thành 40 phút khi học song ngữ).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {DAILY_MINUTES_OPTIONS.map((mins) => (
              <button
                key={mins}
                type="button"
                data-testid={`onboarding-minutes-${mins}`}
                onClick={() => onSelectDailyMinutes(mins)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                  dailyMinutes === mins
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:border-primary/40"
                }`}
              >
                {mins} phút
              </button>
            ))}
          </div>
        </div>

        {chosenScope === "both" && (
          <div
            className="pt-3 border-t border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            data-testid="onboarding-first-language-picker"
          >
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-foreground">
                Chọn ngôn ngữ cho phiên học đầu tiên hôm nay
              </div>
              <p className="text-[11px] text-muted-foreground">
                Lịch luân phiên T2/T4/T6 Đức · T3/T5/T7 Trung · CN tự chọn. Hôm nay bạn muốn mở màn ngôn ngữ nào?
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                data-testid="onboarding-start-lang-de"
                onClick={() => onSelectFirstSessionLanguage("de")}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                  firstSessionLanguage === "de"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground"
                }`}
              >
                🇩🇪 Tiếng Đức
              </button>
              <button
                type="button"
                data-testid="onboarding-start-lang-zh"
                onClick={() => onSelectFirstSessionLanguage("zh")}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                  firstSessionLanguage === "zh"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground"
                }`}
              >
                🇨🇳 Tiếng Trung
              </button>
            </div>
          </div>
        )}
      </div>

      {saveError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-900"
        >
          {saveError}
        </div>
      )}

      {/* SINGLE PRIMARY CTA PER PRD §6 */}
      <div className="flex flex-col items-center gap-2 pt-1">
        <Button
          type="button"
          size="lg"
          disabled={isSaving}
          data-testid="onboarding-primary-cta"
          onClick={() => onFinish("guided")}
          className="w-full sm:w-auto min-w-[280px] gap-2 text-sm font-extrabold"
        >
          <span>
            {isSaving ? "Đang lưu lộ trình..." : "Bắt đầu hành trình học tập"}
          </span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
        <button
          type="button"
          disabled={isSaving}
          onClick={() => onFinish("dashboard")}
          className="text-xs font-semibold text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
        >
          Lưu lộ trình và về Bàn học trước
        </button>
      </div>
    </div>
  );
}
