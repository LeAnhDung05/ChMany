import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const source = await repository.getContentSourceById(id);
    if (!source) {
      return NextResponse.json({ success: false, error: "Nguồn không tồn tại" }, { status: 404 });
    }
    return NextResponse.json({ success: true, source });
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
    const updated = await repository.updateContentSource(id, updates);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Nguồn không tồn tại" }, { status: 404 });
    }
    return NextResponse.json({ success: true, source: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deleted = await repository.deleteContentSource(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Nguồn không tồn tại" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Đã xóa nguồn thành công" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
