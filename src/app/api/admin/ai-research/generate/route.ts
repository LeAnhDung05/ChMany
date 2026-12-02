import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { repository } from "@/lib/db/repository";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { contentGenerator } from "@/services/research/generation/content-generator";
import { contentValidator } from "@/services/research/validation/content-validator";
import { deduplicator } from "@/services/research/analysis/deduplicator";
import type { QuestionSkill } from "@/types";

const ADMIN_RESEARCH_ROLES = ["admin", "super_admin", "content_editor"] as const;

const GenerateRequestSchema = z
  .object({
    discoveryId: z.string().trim().min(1).max(160),
    targetLevel: z.string().trim().max(40).optional(),
    focusSkills: z
      .array(z.enum(["listening", "reading", "writing", "speaking", "grammar", "vocabulary"]))
      .max(6)
      .optional(),
    exerciseCount: z.number().int().min(1).max(20).optional().default(4),
  })
  .strict();

export async function POST(request: NextRequest) {
  const auth = await authorizeRoute(request, [...ADMIN_RESEARCH_ROLES]);
  if (auth.response) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = GenerateRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Dữ liệu tạo bản thảo không hợp lệ", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const { discoveryId, targetLevel, focusSkills, exerciseCount } = parsed.data;
    const discovery = await repository.getDiscoveredResourceById(discoveryId);
    if (!discovery) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy tài nguyên gốc" },
        { status: 404 }
      );
    }

    const draft = await contentGenerator.generateFromResource({
      resource: discovery,
      targetLevel,
      focusSkills: focusSkills as QuestionSkill[] | undefined,
      generateExercisesCount: exerciseCount,
    });

    const dupResult = await deduplicator.checkDuplicate(draft);
    draft.duplicateCheck = dupResult;

    const validation = contentValidator.validate(draft);
    draft.qualityScores = validation;

    const saved = await repository.createGeneratedLearningContent(draft);

    return NextResponse.json({
      success: true,
      content: saved,
      validation,
      duplicateCheck: dupResult,
      message: "Đã tạo bản thảo bài giảng và ngân hàng câu hỏi thành công",
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Không thể tạo bản thảo" },
      { status: 500 }
    );
  }
}
