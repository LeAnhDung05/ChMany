"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { siteConfig } from "@/config/site";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { DEFAULT_DAILY_GOAL_MINUTES } from "@/lib/learning-loop/profile-enrollments";
import { studentDataReadiness } from "@/config/student-data-readiness";
import {
  evaluateLanguagePlacement,
  getPublishedLevelOptions,
  resolveNextTargetLevel,
  type ChineseFrameworkId,
  type ChineseScriptPreference,
  type LanguagePlacementResult,
  type OnboardingFrameworkId,
} from "@/lib/onboarding/placement-engine";
import {
  buildOnboardingSubmission,
  buildQuickStartOnboardingSubmission,
  type BuiltOnboardingSubmission,
  type OnboardingScope,
} from "@/lib/onboarding/quick-start";
import type { LanguageCode } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { OnboardingStepLanguage } from "@/components/onboarding/OnboardingStepLanguage";
import { OnboardingStepGoals } from "@/components/onboarding/OnboardingStepGoals";
import { OnboardingStepLevel } from "@/components/onboarding/OnboardingStepLevel";
import { OnboardingStepPlacement } from "@/components/onboarding/OnboardingStepPlacement";
import { OnboardingStepSummary } from "@/components/onboarding/OnboardingStepSummary";
import { ArrowLeft, ArrowRight, Compass } from "lucide-react";

const STEP_LABELS = [
  "1. Ngôn ngữ",
  "2. Mục tiêu",
  "3. Trình độ",
  "4. Đánh giá",
  "5. Lộ trình",
] as const;

export default function OnboardingPage() {
  const router = useRouter();
  const { user, setUser, setActiveLanguage, setEnrollments } = useAuthStore();

  const [step, setStep] = useState(1);
  const [chosenScope, setChosenScope] = useState<OnboardingScope>("de");

  // Chinese-specific framework & script preferences
  const [zhFramework, setZhFramework] = useState<ChineseFrameworkId>("hsk_legacy");
  const [chineseScript, setChineseScript] = useState<ChineseScriptPreference>(
    user?.preferredChineseScript === "traditional" ? "traditional" : "simplified"
  );

  // Strictly independent per-language goals, declared levels, placement answers, skip flags, and manual overrides
  const [goals, setGoals] = useState<Record<LanguageCode, string>>({
    de: "communication_de",
    zh: "communication_zh",
  });
  const [declaredLevels, setDeclaredLevels] = useState<Record<LanguageCode, string>>({
    de: "zero",
    zh: "zero",
  });
  const [placementTab, setPlacementTab] = useState<LanguageCode>("de");
  const [placementAnswers, setPlacementAnswers] = useState<
    Record<LanguageCode, Record<string, string>>
  >({
    de: {},
    zh: {},
  });
  const [placementSkipped, setPlacementSkipped] = useState<Record<LanguageCode, boolean>>({
    de: false,
    zh: false,
  });
  const [manualLevelOverrides, setManualLevelOverrides] = useState<
    Partial<Record<LanguageCode, string>>
  >({});

  // Daily goal & first session language choice (never silently forces German when `both`)
  const [dailyMinutes, setDailyMinutes] = useState<number>(DEFAULT_DAILY_GOAL_MINUTES);
  const [firstSessionLanguage, setFirstSessionLanguage] = useState<LanguageCode>("de");

  // Persistence state (never loses form inputs on error)
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const selectedLanguages: LanguageCode[] = useMemo(() => {
    if (chosenScope === "both") return ["de", "zh"];
    return [chosenScope];
  }, [chosenScope]);

  const hasGerman = selectedLanguages.includes("de");
  const hasChinese = selectedLanguages.includes("zh");

  const frameworksByLang: Record<LanguageCode, OnboardingFrameworkId> = useMemo(
    () => ({
      de: "cefr",
      zh: zhFramework,
    }),
    [zhFramework]
  );

  // Independent placement evaluation per language (zero cross-language contamination)
  const dePlacement: LanguagePlacementResult = useMemo(
    () =>
      evaluateLanguagePlacement({
        languageCode: "de",
        targetFramework: "cefr",
        selfDeclaredLevelId: declaredLevels.de,
        answers: placementAnswers.de,
        skipped: placementSkipped.de,
      }),
    [declaredLevels.de, placementAnswers.de, placementSkipped.de]
  );

  const zhPlacement: LanguagePlacementResult = useMemo(
    () =>
      evaluateLanguagePlacement({
        languageCode: "zh",
        targetFramework: zhFramework,
        selfDeclaredLevelId: declaredLevels.zh,
        answers: placementAnswers.zh,
        skipped: placementSkipped.zh,
        chineseScript,
      }),
    [declaredLevels.zh, placementAnswers.zh, placementSkipped.zh, zhFramework, chineseScript]
  );

  const placementByLang: Record<LanguageCode, LanguagePlacementResult> = {
    de: dePlacement,
    zh: zhPlacement,
  };

  const getConfirmedCurrentLevel = (lang: LanguageCode): string =>
    manualLevelOverrides[lang] ?? placementByLang[lang].recommendedCurrentLevel;

  const getConfirmedTargetLevel = (lang: LanguageCode): string =>
    resolveNextTargetLevel(lang, frameworksByLang[lang], getConfirmedCurrentLevel(lang));

  const effectivePlacementTab: LanguageCode =
    chosenScope === "both" ? placementTab : chosenScope;

  const effectiveStartLanguage: LanguageCode =
    chosenScope === "both" ? firstSessionLanguage : chosenScope;

  const totalSteps = STEP_LABELS.length;
  const progressPercent = (step / totalSteps) * 100;

  const handleSelectScope = (scope: OnboardingScope) => {
    setChosenScope(scope);
    if (scope === "de") {
      setPlacementTab("de");
      setFirstSessionLanguage("de");
    } else if (scope === "zh") {
      setPlacementTab("zh");
      setFirstSessionLanguage("zh");
    }
    setSaveError(null);
  };

  const handleSelectZhFramework = (fw: ChineseFrameworkId) => {
    setZhFramework(fw);
    const options = getPublishedLevelOptions("zh", fw);
    if (!options.some((opt) => opt.id === declaredLevels.zh || opt.levelCode === declaredLevels.zh)) {
      setDeclaredLevels((prev) => ({ ...prev, zh: "zero" }));
    }
    setManualLevelOverrides((prev) => {
      const next = { ...prev };
      delete next.zh;
      return next;
    });
    if (fw === "tocfl") {
      setChineseScript("traditional");
    }
  };

  const handleSelectDeclaredLevel = (lang: LanguageCode, levelId: string) => {
    setDeclaredLevels((prev) => ({ ...prev, [lang]: levelId }));
    setManualLevelOverrides((prev) => {
      const next = { ...prev };
      delete next[lang];
      return next;
    });
    if (levelId === "zero") {
      setPlacementSkipped((prev) => ({ ...prev, [lang]: false }));
    }
  };

  const handleSelectPlacementAnswer = (lang: LanguageCode, questionId: string, option: string) => {
    setPlacementAnswers((prev) => ({
      ...prev,
      [lang]: { ...prev[lang], [questionId]: option },
    }));
    setManualLevelOverrides((prev) => {
      const next = { ...prev };
      delete next[lang];
      return next;
    });
  };

  const persistSubmissionAndNavigate = async (
    submission: BuiltOnboardingSubmission,
    destinationMode: "guided" | "dashboard"
  ) => {
    setIsSaving(true);
    setSaveError(null);

    const enrollmentsPayload = submission.enrollments.map((e) => ({
      languageCode: e.languageCode,
      targetFramework: e.targetFramework,
      targetLevel: e.targetLevel,
      learningGoal: e.learningGoal,
    }));

    const primaryLang = submission.primaryLanguage;
    const primaryPayload =
      enrollmentsPayload.find((e) => e.languageCode === primaryLang) ?? enrollmentsPayload[0];

    const storeEnrollments = submission.enrollments.map((e) => ({
      id: e.id,
      userId: e.userId,
      languageCode: e.languageCode,
      targetFramework: e.targetFramework,
      targetLevel: e.targetLevel,
      learningGoal: e.learningGoal,
      isActive: e.isActive,
      createdAt: e.createdAt,
    }));

    if (user && studentDataReadiness.durablePersistence) {
      try {
        const profileRes = await browserLearningClient.updateUserProfile({
          fullName: user.fullName || `Học viên ${siteConfig.name}`,
          preferredChineseScript: submission.chineseScript,
          timezone: user.timezone || "Asia/Ho_Chi_Minh",
          activeEnrollment: primaryPayload,
          enrollments: enrollmentsPayload,
          dailyGoalMinutes: submission.dailyGoalMinutes,
        });

        await Promise.all(
          submission.enrollments.map((entry) =>
            browserLearningClient.saveStudyPlan({
              languageCode: entry.languageCode,
              targetFramework: entry.targetFramework,
              currentLevel: entry.currentLevel,
              targetLevel: entry.targetLevel,
              dailyMinutes: submission.dailyGoalMinutes,
              learningPurpose: entry.learningPurpose,
            })
          )
        );

        if (Array.isArray(profileRes.enrollments) && profileRes.enrollments.length > 0) {
          setEnrollments(
            profileRes.enrollments as Array<{
              id: string;
              userId: string;
              languageCode: LanguageCode;
              targetFramework: string;
              targetLevel: string;
              learningGoal?: string;
              isActive: boolean;
              createdAt: string;
            }>
          );
        } else {
          setEnrollments(storeEnrollments);
        }
        setUser({ ...user, preferredChineseScript: submission.chineseScript });
      } catch (err) {
        setIsSaving(false);
        setSaveError(
          err instanceof Error
            ? `Chưa lưu được lộ trình lên máy chủ: ${err.message}. Thông tin bạn chọn vẫn được giữ nguyên, hãy thử lại.`
            : "Chưa lưu được lộ trình lên máy chủ. Thông tin bạn chọn vẫn được giữ nguyên, vui lòng thử lại."
        );
        return;
      }
    } else {
      setEnrollments(storeEnrollments);
      if (user) {
        setUser({ ...user, preferredChineseScript: submission.chineseScript });
      }
    }

    setActiveLanguage(primaryLang);
    setIsSaving(false);

    const targetHref =
      destinationMode === "guided" ? `/learning-loop?lang=${primaryLang}` : "/dashboard";
    router.push(targetHref);
  };

  const handleQuickStart = async () => {
    const submission = buildQuickStartOnboardingSubmission({
      userId: user?.id || "demo_student",
      scope: chosenScope,
      zhFramework,
      chineseScript,
      dailyGoalMinutes: dailyMinutes,
    });
    await persistSubmissionAndNavigate(submission, "guided");
  };

  const handleFinish = async (destinationMode: "guided" | "dashboard" = "guided") => {
    const submission = buildOnboardingSubmission({
      userId: user?.id || "demo_student",
      selectedLanguages,
      primaryLanguage: effectiveStartLanguage,
      frameworksByLang,
      goalsByLang: goals,
      currentLevelByLang: {
        de: getConfirmedCurrentLevel("de"),
        zh: getConfirmedCurrentLevel("zh"),
      },
      chineseScript,
      dailyGoalMinutes: dailyMinutes,
    });
    await persistSubmissionAndNavigate(submission, destinationMode);
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-6 sm:py-8 bg-background">
      <Card className="w-full max-w-3xl border-border bg-card shadow-sm rounded-3xl">
        <CardHeader className="space-y-3 pb-4 border-b border-border/70">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-primary" aria-hidden="true" />
              <h1 className="font-bold text-foreground">
                Thiết lập lộ trình cá nhân hóa · {siteConfig.name} 2.0
              </h1>
            </div>
            <span className="font-bold text-primary">
              Bước {step} / {totalSteps}
            </span>
          </div>

          <Progress value={progressPercent} className="h-1.5" />

          <div
            className="grid grid-cols-5 gap-1.5"
            role="tablist"
            aria-label="Các bước thiết lập lộ trình"
          >
            {STEP_LABELS.map((label, idx) => {
              const stepNum = idx + 1;
              const isActive = step === stepNum;
              const isVisited = step > stepNum;
              return (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setStep(stepNum)}
                  className={`rounded-xl px-2 py-1.5 text-[11px] font-semibold truncate transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : isVisited
                        ? "bg-accent text-primary"
                        : "bg-muted/70 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </CardHeader>

        <CardContent className="pt-6 pb-6">
          {step === 1 && (
            <OnboardingStepLanguage
              chosenScope={chosenScope}
              hasChinese={hasChinese}
              zhFramework={zhFramework}
              chineseScript={chineseScript}
              isSaving={isSaving}
              saveError={saveError}
              onSelectScope={handleSelectScope}
              onSelectZhFramework={handleSelectZhFramework}
              onSelectChineseScript={setChineseScript}
              onQuickStart={() => void handleQuickStart()}
            />
          )}

          {step === 2 && (
            <OnboardingStepGoals
              chosenScope={chosenScope}
              hasGerman={hasGerman}
              hasChinese={hasChinese}
              zhFramework={zhFramework}
              goals={goals}
              onSelectGoal={(lang, goalId) =>
                setGoals((prev) => ({ ...prev, [lang]: goalId }))
              }
            />
          )}

          {step === 3 && (
            <OnboardingStepLevel
              selectedLanguages={selectedLanguages}
              hasGerman={hasGerman}
              hasChinese={hasChinese}
              frameworksByLang={frameworksByLang}
              declaredLevels={declaredLevels}
              onSelectDeclaredLevel={handleSelectDeclaredLevel}
            />
          )}

          {step === 4 && (
            <OnboardingStepPlacement
              chosenScope={chosenScope}
              effectivePlacementTab={effectivePlacementTab}
              chineseScript={chineseScript}
              placementByLang={placementByLang}
              placementAnswers={placementAnswers}
              placementSkipped={placementSkipped}
              onChangePlacementTab={setPlacementTab}
              onSelectAnswer={handleSelectPlacementAnswer}
              onToggleSkip={(lang, skipped) =>
                setPlacementSkipped((prev) => ({ ...prev, [lang]: skipped }))
              }
            />
          )}

          {step === 5 && (
            <OnboardingStepSummary
              userName={user?.fullName || "Bạn"}
              chosenScope={chosenScope}
              selectedLanguages={selectedLanguages}
              hasGerman={hasGerman}
              hasChinese={hasChinese}
              frameworksByLang={frameworksByLang}
              goals={goals}
              chineseScript={chineseScript}
              placementByLang={placementByLang}
              getConfirmedCurrentLevel={getConfirmedCurrentLevel}
              getConfirmedTargetLevel={getConfirmedTargetLevel}
              dailyMinutes={dailyMinutes}
              firstSessionLanguage={firstSessionLanguage}
              isSaving={isSaving}
              saveError={saveError}
              onOverrideLevel={(lang, levelCode) =>
                setManualLevelOverrides((prev) => ({ ...prev, [lang]: levelCode }))
              }
              onSelectDailyMinutes={setDailyMinutes}
              onSelectFirstSessionLanguage={setFirstSessionLanguage}
              onFinish={(mode) => void handleFinish(mode)}
            />
          )}
        </CardContent>

        <CardFooter className="flex items-center justify-between border-t border-border/70 pt-4">
          {step > 1 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setStep(step - 1)}
              className="gap-1.5 text-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Quay lại</span>
            </Button>
          ) : (
            <div />
          )}

          {step < totalSteps ? (
            <Button
              type="button"
              size="sm"
              data-testid="onboarding-next-step"
              onClick={() => setStep(step + 1)}
              className="gap-1.5 text-xs font-bold"
            >
              <span>Tiếp tục</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <span className="text-[11px] text-muted-foreground">
              Bước cuối · Nhấn nút chính phía trên để bắt đầu
            </span>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
