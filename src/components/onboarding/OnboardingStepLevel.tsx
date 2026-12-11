"use client";

import {
  getPublishedLevelOptions,
  type OnboardingFrameworkId,
} from "@/lib/onboarding/placement-engine";
import type { LanguageCode } from "@/types";
import { Badge } from "@/components/ui/badge";

interface OnboardingStepLevelProps {
  selectedLanguages: LanguageCode[];
  hasGerman: boolean;
  hasChinese: boolean;
  frameworksByLang: Record<LanguageCode, OnboardingFrameworkId>;
  declaredLevels: Record<LanguageCode, string>;
  onSelectDeclaredLevel: (lang: LanguageCode, levelId: string) => void;
}

export function OnboardingStepLevel({
  selectedLanguages,
  hasGerman,
  hasChinese,
  frameworksByLang,
  declaredLevels,
  onSelectDeclaredLevel,
}: OnboardingStepLevelProps) {
  return (
    <div className="space-y-6" data-testid="onboarding-step-3">
      <div className="text-center space-y-1">
        <h2 className="text-xl sm:text-2xl font-extrabold text-foreground">
          Trình độ hiện tại của bạn
        </h2>
        <p className="text-xs text-muted-foreground">
          Người mới hoàn toàn sẽ bắt đầu từ Beginner Path; người đã có nền tảng sẽ vào thẳng khóa đúng cấp độ, không bị ép học lại từ đầu.
        </p>
      </div>

      <div
        className={`grid grid-cols-1 ${
          hasGerman && hasChinese ? "md:grid-cols-2" : ""
        } gap-4`}
      >
        {selectedLanguages.map((lang) => {
          const options = getPublishedLevelOptions(lang, frameworksByLang[lang]);
          return (
            <div
              key={lang}
              className="rounded-2xl border border-border bg-muted/30 p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between pb-1">
                <Badge
                  variant={lang === "de" ? "german" : "chinese"}
                  className="text-xs font-bold"
                >
                  {lang === "de" ? "🇩🇪 Trình độ Tiếng Đức" : "🇨🇳 Trình độ Tiếng Trung"}
                </Badge>
                <span className="text-[11px] text-muted-foreground">
                  Cấp độ đã phát hành
                </span>
              </div>

              <div className="space-y-2">
                {options.map((opt) => {
                  const active = declaredLevels[lang] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`onboarding-level-${lang}-${opt.id}`}
                      onClick={() => onSelectDeclaredLevel(lang, opt.id)}
                      className={`w-full rounded-xl border p-3 text-left transition-all ${
                        active
                          ? "border-primary bg-accent/70"
                          : "border-border bg-card hover:border-primary/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-foreground">
                          {opt.labelVi}
                        </span>
                        {opt.isProTrack && (
                          <Badge variant="secondary" className="text-[10px]">
                            Pro
                          </Badge>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
                        {opt.descriptionVi}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
