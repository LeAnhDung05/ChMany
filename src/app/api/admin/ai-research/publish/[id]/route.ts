import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { requireRole } from "@/lib/auth/server-auth";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(request, ["content_editor", "admin", "super_admin"]);
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const { targetCourseId, targetUnitId } = body;

    const content = await repository.getGeneratedLearningContentById(id);
    if (!content) {
      return NextResponse.json({ success: false, error: "Nội dung không tồn tại" }, { status: 404 });
    }

    const result = await repository.publishGeneratedContentToLms(id, {
      targetCourseId,
      targetUnitId,
    });

    return NextResponse.json({
      success: true,
      result,
      message: `Đã xuất bản thành công vào hệ thống học tập LMS (${result.vocabCount || 0} từ vựng, ${result.questionCount || 0} câu hỏi luyện tập, bài học ID: ${result.lessonId})`,
    });
  } catch (error: unknown) {
    const status = typeof error === "object" && error !== null && "status" in error && typeof error.status === "number"
      ? error.status
      : 500;
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Không thể xuất bản nội dung." }, { status });
  }
}
