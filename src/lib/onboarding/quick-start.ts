import type { LanguageCode } from "@/types";
import {
  getGoalTitleVi,
  mapGoalIdToStudyPurpose,
  resolveNextTargetLevel,
  type ChineseFrameworkId,
  type ChineseScriptPreference,
  type OnboardingFrameworkId,
} from "@/lib/onboarding/placement-engine";
import { DEFAULT_DAILY_GOAL_MINUTES } from "@/lib/learning-loop/profile-enrollments";

export type OnboardingScope = "de" | "zh" | "both";

export interface OnboardingEnrollmentDraft {
  id: string;
  userId: string;
  languageCode: LanguageCode;
  targetFramework: OnboardingFrameworkId;
  targetLevel: string;
  learningGoal: string;
  isActive: boolean;
  createdAt: string;
  currentLevel: string;
  learningPurpose: ReturnType<typeof mapGoalIdToStudyPurpose>;
}

export interface BuiltOnboardingSubmission {
  primaryLanguage: LanguageCode;
  chineseScript: ChineseScriptPreference;
  dailyGoalMinutes: number;
  enrollments: OnboardingEnrollmentDraft[];
}

export const ZERO_BEGINNER_LEVEL_LABEL = "Số 0 (Mới bắt đầu)";

export function buildOnboardingSubmission(params: {
  userId: string;
  selectedLanguages: LanguageCode[];
  primaryLanguage: LanguageCode;
  frameworksByLang: Record<LanguageCode, OnboardingFrameworkId>;
  goalsByLang: Record<LanguageCode, string>;
  currentLevelByLang: Record<LanguageCode, string>;
  chineseScript: ChineseScriptPreference;
  dailyGoalMinutes: number;
  nowIso?: string;
}): BuiltOnboardingSubmission {
  const nowIso = params.nowIso ?? new Date().toISOString();
  const enrollments: OnboardingEnrollmentDraft[] = params.selectedLanguages.map((lang) => {
    const targetFramework = params.frameworksByLang[lang];
    const currentLevel = params.currentLevelByLang[lang];
    const targetLevel = resolveNextTargetLevel(lang, targetFramework, currentLevel);
    const goalId = params.goalsByLang[lang];

    return {
      id: `enr_${lang}`,
      userId: params.userId,
      languageCode: lang,
      targetFramework,
      targetLevel,
      learningGoal: getGoalTitleVi(lang, goalId),
      isActive: true,
      createdAt: nowIso,
      currentLevel,
      learningPurpose: mapGoalIdToStudyPurpose(lang, goalId),
    };
  });

  return {
    primaryLanguage: params.primaryLanguage,
    chineseScript: params.chineseScript,
    dailyGoalMinutes: params.dailyGoalMinutes,
    enrollments,
  };
}

/**
 * 1-click Quick-Start starter payload for new learners who want to experience
 * their first Guided Learning session immediately without completing all 5 steps.
 * Preserves strict DE / ZH separation and can be refined later in Profile or Study Plan.
 */
export function buildQuickStartOnboardingSubmission(params: {
  userId: string;
  scope: OnboardingScope;
  zhFramework?: ChineseFrameworkId;
  chineseScript?: ChineseScriptPreference;
  dailyGoalMinutes?: number;
  nowIso?: string;
}): BuiltOnboardingSubmission {
  const selectedLanguages: LanguageCode[] =
    params.scope === "both" ? ["de", "zh"] : [params.scope];
  const primaryLanguage: LanguageCode = params.scope === "zh" ? "zh" : "de";
  const zhFramework: ChineseFrameworkId = params.zhFramework ?? "hsk_legacy";
  const chineseScript: ChineseScriptPreference =
    params.chineseScript ?? (zhFramework === "tocfl" ? "traditional" : "simplified");

  return buildOnboardingSubmission({
    userId: params.userId,
    selectedLanguages,
    primaryLanguage,
    frameworksByLang: {
      de: "cefr",
      zh: zhFramework,
    },
    goalsByLang: {
      de: "communication_de",
      zh: zhFramework === "tocfl" ? "tocfl_taiwan" : "communication_zh",
    },
    currentLevelByLang: {
      de: ZERO_BEGINNER_LEVEL_LABEL,
      zh: ZERO_BEGINNER_LEVEL_LABEL,
    },
    chineseScript,
    dailyGoalMinutes: params.dailyGoalMinutes ?? DEFAULT_DAILY_GOAL_MINUTES,
    nowIso: params.nowIso,
  });
}
