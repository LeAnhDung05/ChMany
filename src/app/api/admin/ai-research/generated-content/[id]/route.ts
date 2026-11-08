import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const content = await repository.getGeneratedLearningContentById(id);
    if (!content) {
      return NextResponse.json({ success: false, error: "Nội dung không tồn tại" }, { status: 404 });
    }
    const provenance = await repository.getContentProvenance(id);
    const reviews = await repository.getContentReviews(id);

    return NextResponse.json({
      success: true,
      content,
      provenance,
      reviews,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const updates = await request.json();
    const updated = await repository.updateGeneratedLearningContent(id, updates);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Nội dung không tồn tại" }, { status: 404 });
    }
    return NextResponse.json({ success: true, content: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
