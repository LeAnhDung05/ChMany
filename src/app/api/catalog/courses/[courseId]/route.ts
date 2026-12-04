import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import {
  fetchSupabaseCourseCatalogOverlay,
  mergeCatalogCollections,
} from "@/lib/db/supabase-catalog-bridge";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: { courseId: string } }
) {
  const [localDetail, dbOverlay] = await Promise.all([
    repository.getCourseById(params.courseId),
    fetchSupabaseCourseCatalogOverlay({ includeUnpublished: true }),
  ]);

  const dbCourse = dbOverlay?.courses.find((c) => c.id === params.courseId);
  if (!localDetail && !dbCourse) {
    return NextResponse.json({ error: "Không tìm thấy khóa học." }, { status: 404 });
  }

  const course = dbCourse
    ? { ...(localDetail?.course ?? dbCourse), ...dbCourse }
    : localDetail!.course;

  const localUnits = localDetail?.units ?? [];
  const dbUnits = (dbOverlay?.units ?? []).filter((u) => u.courseId === course.id);
  const mergedUnits = mergeCatalogCollections(localUnits, dbUnits).sort(
    (a, b) => a.orderIndex - b.orderIndex
  );

  const localLessons = localUnits.flatMap((u) => u.lessons ?? []);
  const unitIdSet = new Set(mergedUnits.map((u) => u.id));
  const dbLessons = (dbOverlay?.lessons ?? []).filter((l) => unitIdSet.has(l.unitId));
  const mergedLessons = mergeCatalogCollections(localLessons, dbLessons);

  const unitsWithLessons = mergedUnits.map((u) => ({
    ...u,
    lessons: mergedLessons
      .filter((l) => l.unitId === u.id)
      .sort((a, b) => a.orderIndex - b.orderIndex),
  }));

  const totalLessons = unitsWithLessons.reduce((acc, u) => acc + u.lessons.length, 0);

  return NextResponse.json({
    course: { ...course, totalLessons: totalLessons || course.totalLessons },
    units: unitsWithLessons,
  });
}
