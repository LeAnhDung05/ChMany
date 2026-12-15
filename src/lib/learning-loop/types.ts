import type { LanguageCode } from "@/types";

export const GUIDED_STEP_ORDER = [
  "learn",
  "listen",
  "understand",
  "practice",
  "recall",
] as const;

export type GuidedStepKey = (typeof GUIDED_STEP_ORDER)[number];

export type GuidedStepStatus = "pending" | "in_progress" | "completed" | "skipped";

export type GuidedContentType = "beginner_step" | "lesson";

export type GuidedSessionStatus = "in_progress" | "completed" | "abandoned";

export interface GuidedPracticeAnswers {
  answers: Record<string, string>;
  firstAnswers: Record<string, string>;
}

export interface GuidedStepState {
  status: GuidedStepStatus;
  completedAt: string | null;
  durationSeconds: number;
  result?: { correct: number; total: number };
}

export type GuidedStepsMap = Record<GuidedStepKey, GuidedStepState>;

export interface GuidedLearningSession {
  id: string;
  userId: string;
  localDate: string;
  timezone: string;
  languageCode: LanguageCode;
  contentType: GuidedContentType;
  contentRef: string;
  status: GuidedSessionStatus;
  targetMinutes: number;
  elapsedSeconds: number;
  steps: GuidedStepsMap;
  idempotencyKey: string;
  xpAwarded: number;
  xpRewardStatus: "pending" | "awarded";
  startedAt: string;
  lastActiveAt: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LanguageRotationRecommendation {
  recommendedLanguage: LanguageCode;
  localDate: string;
  timezone: string;
  weekday: number; // 0 = Sun, 1 = Mon ... 6 = Sat
  isSundayChoice: boolean;
  reasonVi: string;
}

export interface ResolvedGuidedContentSummary {
  contentType: GuidedContentType;
  contentRef: string;
  titleVi: string;
  subtitleVi: string;
  estimatedMinutes: number;
  levelLabel: string;
  courseTitle: string;
  freeLearningHref: string;
  isResumed: boolean;
}

export interface TodayLearningPlanResponse {
  localDate: string;
  timezone: string;
  targetMinutes: number;
  selectedLanguage: LanguageCode;
  enrolledLanguages: LanguageCode[];
  languageLockedForToday: boolean;
  lockedLanguageReasonVi: string | null;
  rotation: LanguageRotationRecommendation;
  content: ResolvedGuidedContentSummary;
  srsDueCount: number;
  sessionReviewedIds?: string[];
  session: GuidedLearningSession | null;
  schemaReady?: boolean;
  schemaWarningVi?: string | null;
}
