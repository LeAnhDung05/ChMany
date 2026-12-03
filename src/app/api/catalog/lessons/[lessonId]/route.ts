import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import {
  fetchSupabaseCourseCatalogOverlay,
  mergeCatalogCollections,
} from "@/lib/db/supabase-catalog-bridge";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: { lessonId: string } }
) {
  const [localLesson, dbOverlay] = await Promise.all([
    repository.getLessonById(params.lessonId),
    fetchSupabaseCourseCatalogOverlay({ includeUnpublished: true }),
  ]);

  const dbLesson = dbOverlay?.lessons.find((l) => l.id === params.lessonId);
  if (!localLesson && !dbLesson) {
    return NextResponse.json({ error: "Không tìm thấy bài học." }, { status: 404 });
  }

  const lesson = dbLesson
    ? {
        ...(localLesson ?? dbLesson),
        ...dbLesson,
        blocks:
          dbLesson.blocks && dbLesson.blocks.length > 0
            ? dbLesson.blocks
            : localLesson?.blocks ?? [],
      }
    : localLesson!;

  const mergedUnits = mergeCatalogCollections(repository.getAllUnits(), dbOverlay?.units);
  const parentUnit = mergedUnits.find((u) => u.id === lesson.unitId);
  const courseDetail = parentUnit ? await repository.getCourseById(parentUnit.courseId) : null;
  const mergedCourseUnits = parentUnit
    ? mergedUnits
        .filter((u) => u.courseId === parentUnit.courseId)
        .sort((a, b) => a.orderIndex - b.orderIndex)
    : [];
  const mergedLessons = mergeCatalogCollections(repository.getAllLessons(), dbOverlay?.lessons);
  const siblingLessons = mergedCourseUnits.flatMap((u) =>
    mergedLessons
      .filter((l) => l.unitId === u.id)
      .sort((a, b) => a.orderIndex - b.orderIndex)
      .map((l) => ({
        id: l.id,
        titleVi: l.titleVi,
        orderIndex: l.orderIndex,
      }))
  );

  return NextResponse.json({
    lesson,
    course: courseDetail?.course ?? null,
    siblingLessons,
  });
}
