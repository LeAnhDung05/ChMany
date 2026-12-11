"use client";

import {
  CHINESE_GOAL_OPTIONS,
  GERMAN_GOAL_OPTIONS,
  type ChineseFrameworkId,
} from "@/lib/onboarding/placement-engine";
import type { OnboardingScope } from "@/lib/onboarding/quick-start";
import type { LanguageCode } from "@/types";
import { Badge } from "@/components/ui/badge";

interface OnboardingStepGoalsProps {
  chosenScope: OnboardingScope;
  hasGerman: boolean;
  hasChinese: boolean;
  zhFramework: ChineseFrameworkId;
  goals: Record<LanguageCode, string>;
  onSelectGoal: (lang: LanguageCode, goalId: string) => void;
}

export function OnboardingStepGoals({
  chosenScope,
  hasGerman,
  hasChinese,
  zhFramework,
  goals,
  onSelectGoal,
}: OnboardingStepGoalsProps) {
  return (
    <div className="space-y-6" data-testid="onboarding-step-2">
      <div className="text-center space-y-1">
        <h2 className="text-xl sm:text-2xl font-extrabold text-foreground">
          Mục tiêu học tập của bạn là gì?
        </h2>
        <p className="text-xs text-muted-foreground">
          {chosenScope === "both"
            ? "Chọn mục tiêu riêng cho Tiếng Đức và Tiếng Trung — không cần giống nhau."
            : "Hệ thống sẽ kết nối bài học, luyện tập và kiểm tra theo đúng mục tiêu bạn chọn."}
        </p>
      </div>

      <div
        className={`grid grid-cols-1 ${
          hasGerman && hasChinese ? "md:grid-cols-2" : ""
        } gap-4`}
      >
        {hasGerman && (
          <div className="rounded-2xl border border-border bg-muted/30 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <Badge variant="german" className="text-xs font-bold">
                🇩🇪 Mục tiêu Tiếng Đức
              </Badge>
              <span className="text-[11px] text-muted-foreground">CEFR</span>
            </div>
            <div className="space-y-2">
              {GERMAN_GOAL_OPTIONS.map((goal) => {
                const active = goals.de === goal.id;
                return (
                  <button
                    key={goal.id}
                    type="button"
                    data-testid={`onboarding-goal-de-${goal.id}`}
                    onClick={() => onSelectGoal("de", goal.id)}
                    className={`w-full rounded-xl border p-3 text-left transition-all ${
                      active
                        ? "border-primary bg-accent/70"
                        : "border-border bg-card hover:border-primary/40"
                    }`}
                  >
                    <div className="text-xs font-bold text-foreground">{goal.titleVi}</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
                      {goal.descriptionVi}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {hasChinese && (
          <div className="rounded-2xl border border-border bg-muted/30 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <Badge variant="chinese" className="text-xs font-bold">
                🇨🇳 Mục tiêu Tiếng Trung
              </Badge>
              <span className="text-[11px] text-muted-foreground uppercase">
                {zhFramework === "hsk_legacy"
                  ? "HSK 2.0"
                  : zhFramework === "hsk_3_0"
                    ? "HSK 3.0"
                    : "TOCFL"}
              </span>
            </div>
            <div className="space-y-2">
              {CHINESE_GOAL_OPTIONS.map((goal) => {
                const active = goals.zh === goal.id;
                return (
                  <button
                    key={goal.id}
                    type="button"
                    data-testid={`onboarding-goal-zh-${goal.id}`}
                    onClick={() => onSelectGoal("zh", goal.id)}
                    className={`w-full rounded-xl border p-3 text-left transition-all ${
                      active
                        ? "border-primary bg-accent/70"
                        : "border-border bg-card hover:border-primary/40"
                    }`}
                  >
                    <div className="text-xs font-bold text-foreground">{goal.titleVi}</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
                      {goal.descriptionVi}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
