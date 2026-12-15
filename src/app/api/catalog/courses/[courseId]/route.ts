import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import {
  fetchSupabaseCourseCatalogOverlay,
  mergeCatalogCollections,
} from "@/lib/db/supabase-catalog-bridge";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: { courseId: string } }
) {
  const authUser = await getAuthenticatedUser(request).catch(() => null);
  const isStaff = Boolean(
    authUser?.roles.some((r) => ["admin", "super_admin", "content_editor", "teacher"].includes(r))
  );

  const [localDetail, dbOverlay] = await Promise.all([
    repository.getCourseById(params.courseId),
    fetchSupabaseCourseCatalogOverlay({
      includeUnpublished: isStaff,
      includeBlocks: isStaff,
    }),
  ]);

  const dbCourse = dbOverlay?.courses.find((c) => c.id === params.courseId);
  if (!localDetail && !dbCourse) {
    return NextResponse.json({ error: "Không tìm thấy khóa học." }, { status: 404 });
  }

  const course = dbCourse
    ? { ...(localDetail?.course ?? dbCourse), ...dbCourse }
    : localDetail!.course;

  if (course.isPublished === false && !isStaff) {
    return NextResponse.json({ error: "Khóa học chưa được xuất bản." }, { status: 404 });
  }

  const localUnits = localDetail?.units ?? [];
  const dbUnits = (dbOverlay?.units ?? []).filter((u) => u.courseId === course.id);
  const mergedUnits = mergeCatalogCollections(localUnits, dbUnits).sort(
    (a, b) => a.orderIndex - b.orderIndex
  );

  const localLessons = localUnits.flatMap((u) => u.lessons ?? []);
  const unitIdSet = new Set(mergedUnits.map((u) => u.id));
  const dbLessons = (dbOverlay?.lessons ?? []).filter((l) => unitIdSet.has(l.unitId));
  const mergedLessons = mergeCatalogCollections(localLessons, dbLessons).filter(
    (l) => isStaff || l.isPublished !== false
  );

  // Strip full lesson blocks on course syllabus endpoint so Pro lesson bodies remain gated
  const unitsWithLessons = mergedUnits.map((u) => ({
    ...u,
    lessons: mergedLessons
      .filter((l) => l.unitId === u.id)
      .sort((a, b) => a.orderIndex - b.orderIndex)
      .map((l) => (isStaff ? l : { ...l, blocks: [] })),
  }));

  const totalLessons = unitsWithLessons.reduce((acc, u) => acc + u.lessons.length, 0);

  return NextResponse.json(
    {
      course: { ...course, totalLessons: totalLessons || course.totalLessons },
      units: unitsWithLessons,
    },
    {
      headers: isStaff
        ? { "Cache-Control": "private, no-store, max-age=0" }
        : { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    }
  );
}
