import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: { courseId: string } }
) {
  const detail = await repository.getCourseById(params.courseId);
  if (!detail) {
    return NextResponse.json({ error: "Không tìm thấy khóa học." }, { status: 404 });
  }
  return NextResponse.json(detail);
}
