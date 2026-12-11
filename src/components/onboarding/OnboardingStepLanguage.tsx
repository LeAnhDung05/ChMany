"use client";

import {
  CHINESE_FRAMEWORK_OPTIONS,
  type ChineseFrameworkId,
  type ChineseScriptPreference,
} from "@/lib/onboarding/placement-engine";
import type { OnboardingScope } from "@/lib/onboarding/quick-start";
import { Button } from "@/components/ui/button";
import { Zap } from "lucide-react";

interface OnboardingStepLanguageProps {
  chosenScope: OnboardingScope;
  hasChinese: boolean;
  zhFramework: ChineseFrameworkId;
  chineseScript: ChineseScriptPreference;
  isSaving: boolean;
  saveError: string | null;
  onSelectScope: (scope: OnboardingScope) => void;
  onSelectZhFramework: (fw: ChineseFrameworkId) => void;
  onSelectChineseScript: (script: ChineseScriptPreference) => void;
  onQuickStart: () => void;
}

export function OnboardingStepLanguage({
  chosenScope,
  hasChinese,
  zhFramework,
  chineseScript,
  isSaving,
  saveError,
  onSelectScope,
  onSelectZhFramework,
  onSelectChineseScript,
  onQuickStart,
}: OnboardingStepLanguageProps) {
  const quickStartTargetLabel =
    chosenScope === "de"
      ? "Tiếng Đức từ đầu (A1)"
      : chosenScope === "zh"
        ? `Tiếng Trung từ đầu (${zhFramework === "tocfl" ? "TOCFL" : zhFramework === "hsk_3_0" ? "HSK 3.0" : "HSK 2.0"})`
        : "Song ngữ Đức – Trung (mở màn Tiếng Đức)";

  return (
    <div className="space-y-6" data-testid="onboarding-step-1">
      <div className="text-center space-y-1">
        <h2 className="text-xl sm:text-2xl font-extrabold text-foreground">
          Bạn muốn học ngôn ngữ nào?
        </h2>
        <p className="text-xs text-muted-foreground">
          Tiếng Đức và Tiếng Trung có hồ sơ trình độ, mục tiêu và tiến độ tách biệt hoàn toàn.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <button
          type="button"
          data-testid="onboarding-lang-de"
          onClick={() => onSelectScope("de")}
          className={`rounded-2xl border-2 p-4 sm:p-5 text-left transition-all ${
            chosenScope === "de"
              ? "border-primary bg-accent/60 shadow-xs"
              : "border-border bg-card hover:border-primary/40"
          }`}
        >
          <span className="text-3xl" aria-hidden="true">🇩🇪</span>
          <h3 className="font-bold text-foreground mt-2 text-sm">Tiếng Đức</h3>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
            CEFR A1–B2 · Goethe, telc, ÖSD &amp; du học nghề Ausbildung.
          </p>
        </button>

        <button
          type="button"
          data-testid="onboarding-lang-zh"
          onClick={() => onSelectScope("zh")}
          className={`rounded-2xl border-2 p-4 sm:p-5 text-left transition-all ${
            chosenScope === "zh"
              ? "border-primary bg-accent/60 shadow-xs"
              : "border-border bg-card hover:border-primary/40"
          }`}
        >
          <span className="text-3xl" aria-hidden="true">🇨🇳</span>
          <h3 className="font-bold text-foreground mt-2 text-sm">Tiếng Trung</h3>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
            HSK 2.0, HSK 3.0 &amp; TOCFL Đài Loan · Giản thể hoặc Phồn thể.
          </p>
        </button>

        <button
          type="button"
          data-testid="onboarding-lang-both"
          onClick={() => onSelectScope("both")}
          className={`rounded-2xl border-2 p-4 sm:p-5 text-left transition-all ${
            chosenScope === "both"
              ? "border-primary bg-accent/60 shadow-xs"
              : "border-border bg-card hover:border-primary/40"
          }`}
        >
          <span className="text-3xl" aria-hidden="true">🇩🇪🇨🇳</span>
          <h3 className="font-bold text-foreground mt-2 text-sm">Học cả hai</h3>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
            2 hồ sơ trình độ &amp; mục tiêu độc lập · Luân phiên 20 phút/ngày.
          </p>
        </button>
      </div>

      {hasChinese && (
        <div
          className="rounded-2xl border border-border bg-muted/40 p-4 space-y-4"
          data-testid="onboarding-chinese-options"
        >
          <div className="space-y-2">
            <div className="text-xs font-bold text-foreground">
              Chọn khung chương trình Tiếng Trung
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {CHINESE_FRAMEWORK_OPTIONS.map((fw) => {
                const active = zhFramework === fw.id;
                return (
                  <button
                    key={fw.id}
                    type="button"
                    data-testid={`onboarding-zh-fw-${fw.id}`}
                    onClick={() => onSelectZhFramework(fw.id as ChineseFrameworkId)}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      active
                        ? "border-primary bg-accent/70"
                        : "border-border bg-card hover:border-primary/40"
                    }`}
                  >
                    <div className="text-xs font-bold text-foreground">{fw.nameVi}</div>
                    <div className="text-[11px] font-semibold text-primary mt-0.5">
                      {fw.badgeVi}
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                      {fw.descriptionVi}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/70">
            <div>
              <div className="text-xs font-bold text-foreground">Kiểu chữ Hán ưu tiên</div>
              <p className="text-[11px] text-muted-foreground">
                Bạn có thể đổi lại bất cứ lúc nào trong bài học &amp; từ vựng.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="onboarding-script-simplified"
                onClick={() => onSelectChineseScript("simplified")}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                  chineseScript === "simplified"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground"
                }`}
              >
                Giản thể (简体)
              </button>
              <button
                type="button"
                data-testid="onboarding-script-traditional"
                onClick={() => onSelectChineseScript("traditional")}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                  chineseScript === "traditional"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground"
                }`}
              >
                Phồn thể (繁體)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1-Click Quick-Start Option (reduces onboarding friction for beginners) */}
      <div
        data-testid="onboarding-quick-start-card"
        className="rounded-2xl border border-primary/25 bg-accent/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-foreground">
            <Zap className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
            <span>Muốn vào trải nghiệm bài học đầu tiên ngay?</span>
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            Bắt đầu nhanh với lộ trình nhập môn <strong>{quickStartTargetLabel}</strong> · 20 phút/ngày. Bạn có thể tinh chỉnh mục tiêu và trình độ bất cứ lúc nào trong Hồ sơ hoặc Lộ trình học.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isSaving}
          data-testid="onboarding-quick-start-btn"
          onClick={onQuickStart}
          className="shrink-0 gap-1.5 border-primary/40 bg-card hover:bg-primary hover:text-primary-foreground text-xs font-bold"
        >
          <Zap className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isSaving ? "Đang khởi tạo..." : "Bắt đầu nhanh ngay"}</span>
        </Button>
      </div>

      {saveError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-900"
        >
          {saveError}
        </div>
      )}
    </div>
  );
}
