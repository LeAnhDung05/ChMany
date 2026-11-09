import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { requireRole } from "@/lib/auth/server-auth";
import { ContentReview } from "@/types/research";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await requireRole(request, ["content_editor", "admin", "super_admin"]);
    const reviewerId = user.id;
    const reviewerName = user.fullName;

    const body = await request.json().catch(() => ({}));
    const { reviewNotes = "Nội dung cần điều chỉnh lại để phù hợp với chuẩn bài học.", accuracyFeedback, licenseFeedback } = body;

    const content = await repository.getGeneratedLearningContentById(id);
    if (!content) {
      return NextResponse.json({ success: false, error: "Nội dung không tồn tại" }, { status: 404 });
    }
    if (content.generationStatus !== "awaiting_approval") {
      return NextResponse.json(
        { success: false, error: "Chỉ bản thảo đang chờ duyệt mới được từ chối." },
        { status: 409 }
      );
    }

    const review: ContentReview = {
      id: `rev_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      generatedContentId: id,
      reviewerId,
      reviewerName,
      reviewStatus: "rejected",
      reviewNotes,
      accuracyFeedback,
      licenseFeedback,
      reviewedAt: new Date().toISOString(),
    };

    await repository.addContentReview(review);
    const updated = await repository.updateGeneratedLearningContent(id, {
      generationStatus: "rejected",
      reviewerId,
      reviewerName,
      reviewNotes,
    });

    return NextResponse.json({
      success: true,
      content: updated,
      review,
      message: "Đã từ chối bản thảo và gửi phản hồi cho biên tập viên",
    });
  } catch (error: unknown) {
    const status = typeof error === "object" && error !== null && "status" in error && typeof error.status === "number"
      ? error.status
      : 500;
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Không thể từ chối nội dung." }, { status });
  }
}
