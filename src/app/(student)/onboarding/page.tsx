"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { siteConfig } from "@/config/site";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { DEFAULT_DAILY_GOAL_MINUTES } from "@/lib/learning-loop/profile-enrollments";
import { studentDataReadiness } from "@/config/student-data-readiness";
import {
  CHINESE_FRAMEWORK_OPTIONS,
  CHINESE_GOAL_OPTIONS,
  GERMAN_GOAL_OPTIONS,
  describeRecommendedCourse,
  evaluateLanguagePlacement,
  getGoalTitleVi,
  getPlacementQuestions,
  getPublishedLevelOptions,
  getQuestionDisplay,
  mapGoalIdToStudyPurpose,
  resolveNextTargetLevel,
  type ChineseFrameworkId,
  type ChineseScriptPreference,
  type LanguagePlacementResult,
  type OnboardingFrameworkId,
} from "@/lib/onboarding/placement-engine";
import type { LanguageCode } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  ShieldCheck,
  SkipForward,
  Sparkles,
  X,
} from "lucide-react";

const DAILY_MINUTES_OPTIONS = [10, 15, 20, 30] as const;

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
  const [chosenScope, setChosenScope] = useState<"de" | "zh" | "both">("de");

  // Chinese-specific framework & script preferences
  const [zhFramework, setZhFramework] = useState<ChineseFrameworkId>("hsk_legacy");
  const [chineseScript, setChineseScript] = useState<ChineseScriptPreference>(
    user?.preferredChineseScript === "traditional" ? "traditional" : "simplified"
  );

  // Strictly independent per-language goals, declared levels, placement answers, skip flags, and manual overrides
  const [goals, setGoals] = useState<Record<LanguageCode, string>>({
    de: "ausbildung",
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

  const totalSteps = 5;
  const progressPercent = (step / totalSteps) * 100;

  const handleSelectScope = (scope: "de" | "zh" | "both") => {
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
    // Reset Chinese level override if no longer in the framework's published levels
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

  const handleFinish = async (destinationMode: "guided" | "dashboard" = "guided") => {
    setIsSaving(true);
    setSaveError(null);

    const nowIso = new Date().toISOString();
    const enrollments = selectedLanguages.map((lang) => {
      const confirmedCurrent = getConfirmedCurrentLevel(lang);
      const confirmedTarget = getConfirmedTargetLevel(lang);
      const goalLabel = getGoalTitleVi(lang, goals[lang]);
      return {
        id: `enr_${lang}`,
        userId: user?.id || "demo_student",
        languageCode: lang,
        targetFramework: frameworksByLang[lang],
        targetLevel: confirmedTarget,
        learningGoal: goalLabel,
        isActive: true,
        createdAt: nowIso,
        _currentLevel: confirmedCurrent,
      };
    });

    const enrollmentsPayload = enrollments.map((e) => ({
      languageCode: e.languageCode,
      targetFramework: e.targetFramework,
      targetLevel: e.targetLevel,
      learningGoal: e.learningGoal,
    }));

    const primaryLang = effectiveStartLanguage;
    const primaryPayload =
      enrollmentsPayload.find((e) => e.languageCode === primaryLang) ?? enrollmentsPayload[0];

    if (user && studentDataReadiness.durablePersistence) {
      try {
        const profileRes = await browserLearningClient.updateUserProfile({
          fullName: user.fullName || `Học viên ${siteConfig.name}`,
          preferredChineseScript: chineseScript,
          timezone: user.timezone || "Asia/Ho_Chi_Minh",
          activeEnrollment: primaryPayload,
          enrollments: enrollmentsPayload,
          dailyGoalMinutes: dailyMinutes,
        });

        // Persist each language's confirmed current_level, target_level, framework, and purpose independently
        await Promise.all(
          selectedLanguages.map((lang) =>
            browserLearningClient.saveStudyPlan({
              languageCode: lang,
              targetFramework: frameworksByLang[lang],
              currentLevel: getConfirmedCurrentLevel(lang),
              targetLevel: getConfirmedTargetLevel(lang),
              dailyMinutes,
              learningPurpose: mapGoalIdToStudyPurpose(lang, goals[lang]),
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
          setEnrollments(enrollments);
        }
        setUser({ ...user, preferredChineseScript: chineseScript });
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
      setEnrollments(enrollments);
      if (user) {
        setUser({ ...user, preferredChineseScript: chineseScript });
      }
    }

    setActiveLanguage(primaryLang);
    setIsSaving(false);

    const targetHref =
      destinationMode === "guided" ? `/learning-loop?lang=${primaryLang}` : "/dashboard";
    router.push(targetHref);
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
          {/* ============================================================== */}
          {/* STEP 1: CHOOSE LANGUAGE (+ CHINESE FRAMEWORK & SCRIPT)         */}
          {/* ============================================================== */}
          {step === 1 && (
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
                  onClick={() => handleSelectScope("de")}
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
                  onClick={() => handleSelectScope("zh")}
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
                  onClick={() => handleSelectScope("both")}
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
                            onClick={() => handleSelectZhFramework(fw.id as ChineseFrameworkId)}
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
                        onClick={() => setChineseScript("simplified")}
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
                        onClick={() => setChineseScript("traditional")}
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
            </div>
          )}

          {/* ============================================================== */}
          {/* STEP 2: INDEPENDENT GOALS PER LANGUAGE                         */}
          {/* ============================================================== */}
          {step === 2 && (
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
                            onClick={() => setGoals((prev) => ({ ...prev, de: goal.id }))}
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
                            onClick={() => setGoals((prev) => ({ ...prev, zh: goal.id }))}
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
          )}

          {/* ============================================================== */}
          {/* STEP 3: INDEPENDENT CURRENT LEVEL (PUBLISHED CATALOG ONLY)     */}
          {/* ============================================================== */}
          {step === 3 && (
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
                              onClick={() => handleSelectDeclaredLevel(lang, opt.id)}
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
          )}

          {/* ============================================================== */}
          {/* STEP 4: INDEPENDENT OPTIONAL PLACEMENT (6 QUESTIONS / LANG)    */}
          {/* ============================================================== */}
          {step === 4 && (
            <div className="space-y-5" data-testid="onboarding-step-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="text-lg sm:text-xl font-extrabold text-foreground">
                    Kiểm tra đầu vào nhanh (Tùy chọn)
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    6 câu/ngôn ngữ chấm hoàn toàn độc lập. Bạn luôn có thể bỏ qua và bắt đầu học ngay.
                  </p>
                </div>

                {chosenScope === "both" && (
                  <div
                    className="flex items-center gap-1.5 rounded-xl border border-border bg-muted/50 p-1"
                    role="tablist"
                    aria-label="Chọn ngôn ngữ kiểm tra đầu vào"
                  >
                    {(["de", "zh"] as const).map((lang) => {
                      const active = effectivePlacementTab === lang;
                      const res = placementByLang[lang];
                      return (
                        <button
                          key={lang}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          data-testid={`onboarding-placement-tab-${lang}`}
                          onClick={() => setPlacementTab(lang)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                            active
                              ? "bg-primary text-primary-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {lang === "de" ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}
                          {res.mode === "zero_beginner"
                            ? " (Số 0)"
                            : res.mode === "skipped"
                              ? " (Bỏ qua)"
                              : res.answeredCount > 0
                                ? ` (${res.answeredCount}/${res.totalQuestions})`
                                : ""}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {(() => {
                const lang = effectivePlacementTab;
                const res = placementByLang[lang];
                const questions = getPlacementQuestions(lang);
                const langLabel = lang === "de" ? "Tiếng Đức" : "Tiếng Trung";

                if (res.mode === "zero_beginner") {
                  return (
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
                  );
                }

                if (placementSkipped[lang]) {
                  return (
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
                        onClick={() =>
                          setPlacementSkipped((prev) => ({ ...prev, [lang]: false }))
                        }
                        className="text-xs"
                      >
                        Làm lại bài đánh giá {langLabel}
                      </Button>
                    </div>
                  );
                }

                return (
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
                        onClick={() =>
                          setPlacementSkipped((prev) => ({ ...prev, [lang]: true }))
                        }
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
                                  style = "border-emerald-500 bg-emerald-50/90 text-emerald-950 font-semibold dark:bg-emerald-950/40 dark:text-emerald-100";
                                } else if (isAnswered && isSelected && !isCorrect) {
                                  style = "border-rose-400 bg-rose-50/90 text-rose-950 dark:bg-rose-950/40 dark:text-rose-100";
                                }

                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => handleSelectPlacementAnswer(lang, q.id, opt)}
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
                            Kết quả đề xuất ({langLabel}): {res.recommendedCurrentLevel}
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
                );
              })()}
            </div>
          )}

          {/* ============================================================== */}
          {/* STEP 5: PERSONALIZED LEARNING PLAN & SINGLE PRIMARY CTA        */}
          {/* ============================================================== */}
          {step === 5 && (
            <div className="space-y-5" data-testid="onboarding-step-5">
              <div className="text-center space-y-1.5">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary">
                  <Sparkles className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-foreground">
                  Lộ Trình Học Cá Nhân Hóa Đã Sẵn Sàng
                </h2>
                <p className="text-xs text-muted-foreground max-w-lg mx-auto">
                  {user?.fullName || "Bạn"} có thể điều chỉnh lại trình độ khởi đầu bên dưới trước khi lưu và vào ngay phiên Guided Learning đầu tiên.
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
                          onChange={(e) =>
                            setManualLevelOverrides((prev) => ({
                              ...prev,
                              [lang]: e.target.value,
                            }))
                          }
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
                        onClick={() => setDailyMinutes(mins)}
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
                        onClick={() => setFirstSessionLanguage("de")}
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
                        onClick={() => setFirstSessionLanguage("zh")}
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
                  onClick={() => void handleFinish("guided")}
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
                  onClick={() => void handleFinish("dashboard")}
                  className="text-xs font-semibold text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
                >
                  Lưu lộ trình và về Bàn học trước
                </button>
              </div>
            </div>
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
