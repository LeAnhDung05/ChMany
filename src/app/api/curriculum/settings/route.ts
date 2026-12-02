import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { repository } from "@/lib/db/repository";
import { authorizeRoute } from "@/lib/auth/server-auth";

const CURRICULUM_READ_ROLES = ["admin", "super_admin", "teacher", "content_editor"] as const;
const CURRICULUM_SETTINGS_WRITE_ROLES = ["admin", "super_admin"] as const;

const SettingsPatchSchema = z
  .object({
    minLessonsPerObjective: z.number().int().min(1).max(20).optional(),
    minExercisesPerObjective: z.number().int().min(1).max(50).optional(),
    minVocabularyPerObjective: z.number().int().min(1).max(200).optional(),
    minQualityScoreThreshold: z.number().min(0).max(100).optional(),
    autoTriggerAiResearch: z.boolean().optional(),
    autoNotifyOnCriticalGap: z.boolean().optional(),
    analysisScheduleCron: z.string().trim().max(64).optional(),
    learnerFailureRateThreshold: z.number().min(0).max(100).optional(),
  })
  .strict();

export async function GET(request: NextRequest) {
  const auth = await authorizeRoute(request, [...CURRICULUM_READ_ROLES]);
  if (auth.response) return auth.response;

  try {
    const settings = repository.getCurriculumSettings();
    return NextResponse.json({
      success: true,
      settings,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Lỗi máy chủ" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await authorizeRoute(request, [...CURRICULUM_SETTINGS_WRITE_ROLES]);
  if (auth.response) return auth.response;

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = SettingsPatchSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Cấu hình phân tích giáo trình không hợp lệ", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const updated = repository.updateCurriculumSettings(
      parsed.data as Partial<import("@/types").CurriculumIntelligenceSettings>
    );
    return NextResponse.json({
      success: true,
      settings: updated,
      message: "Cập nhật cấu hình hệ thống phân tích giáo trình thành công",
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Không thể cập nhật cấu hình",
      },
      { status: 400 }
    );
  }
}
