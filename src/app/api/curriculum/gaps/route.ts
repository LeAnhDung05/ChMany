import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { repository } from "@/lib/db/repository";
import { authorizeRoute } from "@/lib/auth/server-auth";
import {
  LanguageCode,
  CurriculumFramework,
  CurriculumSkill,
  GapWorkflowStatus,
  GapPriority,
  GapClassification,
} from "@/types";

const CURRICULUM_ROLES = ["admin", "super_admin", "teacher", "content_editor"] as const;

const CreateGapSchema = z.object({
  objectiveId: z.string().trim().max(120).optional(),
  language: z.enum(["de", "zh"]),
  framework: z.enum(["cefr", "goethe", "telc", "osd", "testdaf", "hsk_legacy", "hsk_3_0", "tocfl"]),
  level: z.string().trim().min(1).max(40),
  skill: z.enum(["vocabulary", "grammar", "listening", "reading", "writing", "speaking", "exam"]),
  classification: z.enum(["curriculum_gap", "learner_performance_gap", "quality_gap", "exam_alignment_gap"]).default("curriculum_gap"),
  priority: z.enum(["critical", "high", "medium", "low"]).default("medium"),
  titleVi: z.string().trim().min(3).max(240),
  descriptionVi: z.string().trim().min(3).max(2000),
  recommendedActionVi: z.string().trim().max(2000).optional(),
});

export async function GET(request: NextRequest) {
  const auth = await authorizeRoute(request, [...CURRICULUM_ROLES]);
  if (auth.response) return auth.response;

  try {
    const searchParams = request.nextUrl.searchParams;
    const language = (searchParams.get("language") as LanguageCode) || undefined;
    const framework = (searchParams.get("framework") as CurriculumFramework) || undefined;
    const level = searchParams.get("level") || undefined;
    const skill = (searchParams.get("skill") as CurriculumSkill) || undefined;
    const status = (searchParams.get("status") as GapWorkflowStatus) || undefined;
    const priority = (searchParams.get("priority") as GapPriority) || undefined;
    const classification = (searchParams.get("classification") as GapClassification) || undefined;

    const gaps = repository.getCurriculumGaps({
      language,
      framework,
      level,
      skill,
      status,
      priority,
      classification,
    });

    return NextResponse.json({
      success: true,
      gaps,
      total: gaps.length,
      counts: {
        critical: gaps.filter((g) => g.priority === "critical").length,
        high: gaps.filter((g) => g.priority === "high").length,
        medium: gaps.filter((g) => g.priority === "medium").length,
        low: gaps.filter((g) => g.priority === "low").length,
        curriculumGaps: gaps.filter((g) => g.classification === "curriculum_gap").length,
        learnerGaps: gaps.filter((g) => g.classification === "learner_performance_gap").length,
      },
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Lỗi máy chủ khi lấy danh sách lỗ hổng",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await authorizeRoute(request, [...CURRICULUM_ROLES]);
  if (auth.response) return auth.response;

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = CreateGapSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Dữ liệu lỗ hổng giáo trình không hợp lệ", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const actor = {
      id: auth.user.id,
      name: auth.user.fullName,
    };

    const newGap = repository.createCurriculumGap(
      parsed.data as unknown as Parameters<typeof repository.createCurriculumGap>[0],
      actor
    );

    return NextResponse.json({
      success: true,
      gap: newGap,
      message: "Tạo mới lỗ hổng giáo trình thành công",
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Không thể tạo mới lỗ hổng giáo trình",
      },
      { status: 400 }
    );
  }
}
