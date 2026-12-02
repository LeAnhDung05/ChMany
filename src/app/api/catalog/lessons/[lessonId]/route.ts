import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: { lessonId: string } }
) {
  const lesson = await repository.getLessonById(params.lessonId);
  if (!lesson) {
    return NextResponse.json({ error: "Không tìm thấy bài học." }, { status: 404 });
  }

  const units = repository.getAllUnits();
  const parentUnit = units.find((u) => u.id === lesson.unitId);
  const courseDetail = parentUnit ? await repository.getCourseById(parentUnit.courseId) : null;
  const siblingLessons = courseDetail
    ? courseDetail.units
        .flatMap((u) => u.lessons ?? [])
        .map((l) => ({
          id: l.id,
          titleVi: l.titleVi,
          orderIndex: l.orderIndex,
        }))
    : [];

  return NextResponse.json({
    lesson,
    course: courseDetail?.course ?? null,
    siblingLessons,
  });
}
