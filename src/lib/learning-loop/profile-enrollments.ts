import { z } from "zod";
import type { LanguageCode } from "@/types";

export const DEFAULT_DAILY_GOAL_MINUTES = 20;
export const VALID_DAILY_GOAL_MINUTES = [10, 15, 20, 30, 45, 60] as const;

export function isValidDailyGoalMinutes(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    (VALID_DAILY_GOAL_MINUTES as readonly number[]).includes(value)
  );
}

export function resolveSharedDailyGoalMinutes(params: {
  settingsDailyGoalMinutes?: number | null;
  planDailyMinutes?: number | null;
}): number {
  if (isValidDailyGoalMinutes(params.settingsDailyGoalMinutes)) {
    return params.settingsDailyGoalMinutes;
  }
  if (isValidDailyGoalMinutes(params.planDailyMinutes)) {
    return params.planDailyMinutes;
  }
  return DEFAULT_DAILY_GOAL_MINUTES;
}

export function isValidIanaTimeZone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export const EnrollmentUpsertSchema = z.object({
  languageCode: z.enum(["de", "zh"]),
  targetFramework: z.string().trim().min(1).max(50),
  targetLevel: z.string().trim().min(1).max(50),
  learningGoal: z.string().trim().max(300).optional(),
});

export type EnrollmentUpsertInput = z.infer<typeof EnrollmentUpsertSchema>;

export const ProfilePatchSchema = z.object({
  fullName: z.string().trim().min(2, "Họ tên tối thiểu 2 ký tự.").max(120),
  preferredLocale: z.enum(["vi-VN", "en-US"]).optional(),
  preferredChineseScript: z.enum(["simplified", "traditional"]),
  timezone: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .refine((tz) => isValidIanaTimeZone(tz), "Múi giờ IANA không hợp lệ.")
    .optional(),
  activeEnrollment: EnrollmentUpsertSchema.optional(),
  enrollments: z.array(EnrollmentUpsertSchema).min(1).max(2).optional(),
  dailyGoalMinutes: z
    .number()
    .int()
    .refine((v) => isValidDailyGoalMinutes(v), {
      message: "Thời lượng học phải là 10, 15, 20, 30, 45 hoặc 60 phút.",
    })
    .optional(),
});

export type ProfilePatchInput = z.infer<typeof ProfilePatchSchema>;

/**
 * Merges `enrollments[]` (PR-1 bilingual contract) and legacy `activeEnrollment`
 * into a deduplicated list keyed by `languageCode` (de/zh).
 */
export function resolveEnrollmentsToUpsert(input: {
  activeEnrollment?: EnrollmentUpsertInput;
  enrollments?: EnrollmentUpsertInput[];
}): EnrollmentUpsertInput[] {
  const byLanguage = new Map<LanguageCode, EnrollmentUpsertInput>();

  if (input.activeEnrollment) {
    byLanguage.set(input.activeEnrollment.languageCode, input.activeEnrollment);
  }
  if (input.enrollments) {
    for (const enr of input.enrollments) {
      byLanguage.set(enr.languageCode, enr);
    }
  }

  return Array.from(byLanguage.values());
}
