import { z } from "zod";
import {
  GUIDED_STEP_ORDER,
  type GuidedLearningSession,
  type GuidedStepKey,
  type GuidedStepStatus,
  type GuidedStepsMap,
} from "./types";

export const GuidedStepKeySchema = z.enum(GUIDED_STEP_ORDER);
export const GuidedStepStatusSchema = z.enum([
  "pending",
  "in_progress",
  "completed",
  "skipped",
]);
export const GuidedContentTypeSchema = z.enum(["beginner_step", "lesson"]);
export const GuidedSessionStatusSchema = z.enum([
  "in_progress",
  "completed",
  "abandoned",
]);

export const GuidedStepStateSchema = z.object({
  status: GuidedStepStatusSchema,
  completedAt: z.string().nullable(),
  result: z.object({
    correct: z.number().int().min(0).max(5),
    total: z.number().int().min(0).max(5),
  }).refine(r => r.correct <= r.total).optional().catch(undefined),
  durationSeconds: z.number().int().min(0).max(86_400),
});

export const GuidedStepsMapSchema = z.object({
  learn: GuidedStepStateSchema,
  listen: GuidedStepStateSchema,
  understand: GuidedStepStateSchema,
  practice: GuidedStepStateSchema,
  recall: GuidedStepStateSchema,
});

export function createDefaultStepsMap(): GuidedStepsMap {
  return {
    learn: { status: "pending", completedAt: null, durationSeconds: 0 },
    listen: { status: "pending", completedAt: null, durationSeconds: 0 },
    understand: { status: "pending", completedAt: null, durationSeconds: 0 },
    practice: { status: "pending", completedAt: null, durationSeconds: 0 },
    recall: { status: "pending", completedAt: null, durationSeconds: 0 },
  };
}

export function normalizeStepsJson(raw: unknown): GuidedStepsMap {
  const defaults = createDefaultStepsMap();
  if (!raw || typeof raw !== "object") return defaults;
  const obj = raw as Record<string, unknown>;
  const result = { ...defaults };

  for (const key of GUIDED_STEP_ORDER) {
    const parsed = GuidedStepStateSchema.safeParse(obj[key]);
    if (parsed.success) {
      result[key] = parsed.data;
    }
  }
  return result;
}

export const CreateGuidedSessionSchema = z.object({
  languageCode: z.enum(["de", "zh"]),
  contentType: GuidedContentTypeSchema.optional(),
  contentRef: z.string().trim().min(2).max(160).optional(),
  targetMinutes: z.number().int().min(5).max(90).optional(),
  idempotencyKey: z.string().trim().min(4).max(160).optional(),
});

const practiceChoices = z.record(z.string().min(1).max(200), z.string().min(1).max(2000))
  .refine(a => Object.keys(a).length <= 5);

export const PatchGuidedSessionSchema = z
  .object({
    answers: practiceChoices.optional(),
    firstAnswers: practiceChoices.optional(),
    stepKey: GuidedStepKeySchema.optional(),
    stepStatus: GuidedStepStatusSchema.optional(),
    stepDurationSeconds: z.number().int().min(0).max(7200).optional(),
    elapsedSeconds: z.number().int().min(0).max(86_400).optional(),
    status: z.enum(["in_progress", "abandoned"]).optional(),
  })
  .refine(
    (data) =>
      data.stepKey !== undefined ||
      data.elapsedSeconds !== undefined ||
      data.status !== undefined,
    {
      message: "Cần ít nhất một trường cập nhật cho phiên học.",
    }
  )
  .refine(
    (data) =>
      (data.stepKey === undefined && data.stepStatus === undefined) ||
      (data.stepKey !== undefined && data.stepStatus !== undefined),
    {
      message: "Cần cung cấp đồng thời stepKey và stepStatus.",
    }
  );

export const CompleteGuidedSessionSchema = z.object({
  elapsedSeconds: z.number().int().min(0).max(86_400).optional(),
});

export function applyStepUpdate(
  currentSteps: GuidedStepsMap,
  params: {
    stepKey: GuidedStepKey;
    stepStatus: GuidedStepStatus;
    stepDurationSeconds?: number;
    nowIso: string;
  }
): GuidedStepsMap {
  const existing = currentSteps[params.stepKey];
  const nextDuration =
    params.stepDurationSeconds !== undefined
      ? Math.max(existing.durationSeconds, params.stepDurationSeconds)
      : existing.durationSeconds;

  const completedAt =
    params.stepStatus === "completed"
      ? existing.completedAt ?? params.nowIso
      : params.stepStatus === "pending" || params.stepStatus === "in_progress"
        ? null
        : existing.completedAt;

  return {
    ...currentSteps,
    [params.stepKey]: {
      status: params.stepStatus,
      completedAt,
      durationSeconds: nextDuration,
    },
  };
}

export interface SessionCompletionEvaluation {
  canComplete: boolean;
  isFullCompletion: boolean;
  completedCount: number;
  skippedCount: number;
  unresolvedSteps: GuidedStepKey[];
  reasonVi?: string;
}

export function evaluateSessionCompletion(
  steps: GuidedStepsMap
): SessionCompletionEvaluation {
  let completedCount = 0;
  let skippedCount = 0;
  const unresolvedSteps: GuidedStepKey[] = [];

  for (const key of GUIDED_STEP_ORDER) {
    const st = steps[key].status;
    if (st === "completed") completedCount++;
    else if (st === "skipped") skippedCount++;
    else unresolvedSteps.push(key);
  }

  if (unresolvedSteps.length > 0) {
    return {
      canComplete: false,
      isFullCompletion: false,
      completedCount,
      skippedCount,
      unresolvedSteps,
      reasonVi: `Còn ${unresolvedSteps.length} bước chưa hoàn tất (${unresolvedSteps.join(", ")}).`,
    };
  }

  if (completedCount === 0) {
    return {
      canComplete: false,
      isFullCompletion: false,
      completedCount,
      skippedCount,
      unresolvedSteps,
      reasonVi: "Cần hoàn thành ít nhất 1 bước trước khi kết thúc phiên học.",
    };
  }

  return {
    canComplete: true,
    isFullCompletion: completedCount === GUIDED_STEP_ORDER.length,
    completedCount,
    skippedCount,
    unresolvedSteps: [],
  };
}

export function mapGuidedSessionRow(row: Record<string, unknown>): GuidedLearningSession {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    localDate: String(row.local_date),
    timezone: String(row.timezone || "Asia/Ho_Chi_Minh"),
    languageCode: row.language_code === "zh" ? "zh" : "de",
    contentType: row.content_type === "beginner_step" ? "beginner_step" : "lesson",
    contentRef: String(row.content_ref),
    status:
      row.status === "completed" || row.status === "abandoned"
        ? row.status
        : "in_progress",
    targetMinutes: Number(row.target_minutes) || 20,
    elapsedSeconds: Math.max(0, Number(row.elapsed_seconds) || 0),
    steps: normalizeStepsJson(row.steps_json),
    idempotencyKey: String(row.idempotency_key || ""),
    xpAwarded: Math.max(0, Number(row.xp_awarded) || 0),
    xpRewardStatus: row.xp_reward_status === "awarded" ? "awarded" : "pending",
    startedAt: String(row.started_at || row.created_at || new Date().toISOString()),
    lastActiveAt: String(row.last_active_at || row.updated_at || new Date().toISOString()),
    completedAt: row.completed_at ? String(row.completed_at) : null,
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}
