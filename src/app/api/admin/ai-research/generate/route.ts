import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { contentGenerator } from "@/services/research/generation/content-generator";
import { contentValidator } from "@/services/research/validation/content-validator";
import { deduplicator } from "@/services/research/analysis/deduplicator";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { discoveryId, targetLevel, focusSkills, exerciseCount = 4 } = body;

    if (!discoveryId) {
      return NextResponse.json({ success: false, error: "Thiếu discoveryId" }, { status: 400 });
    }

    const discovery = await repository.getDiscoveredResourceById(discoveryId);
    if (!discovery) {
      return NextResponse.json({ success: false, error: "Không tìm thấy tài nguyên gốc" }, { status: 404 });
    }

    // Generate content draft
    const draft = await contentGenerator.generateFromResource({
      resource: discovery,
      targetLevel,
      focusSkills,
      generateExercisesCount: exerciseCount,
    });

    // Deduplication check
    const dupResult = await deduplicator.checkDuplicate(draft);
    draft.duplicateCheck = dupResult;

    // Validation
    const validation = contentValidator.validate(draft);
    draft.qualityScores = validation;

    // Save to repository
    const saved = await repository.createGeneratedLearningContent(draft);

    return NextResponse.json({
      success: true,
      content: saved,
      validation,
      duplicateCheck: dupResult,
      message: "Đã tạo bản thảo bài giảng và ngân hàng câu hỏi thành công",
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
