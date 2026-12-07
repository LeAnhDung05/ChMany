import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { PUBLIC_TRIAL_LESSON_IDS } from "@/lib/auth/public-learning-routes";
import { canAccessCourse } from "@/lib/subscription";
import {
  fetchSupabaseCourseCatalogOverlay,
  mergeCatalogCollections,
} from "@/lib/db/supabase-catalog-bridge";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: { lessonId: string } }
) {
  const authUser = await getAuthenticatedUser(request).catch(() => null);
  const isStaff = Boolean(
    authUser?.roles.some((r) => ["admin", "super_admin", "content_editor", "teacher"].includes(r))
  );
  const isTrialLesson = PUBLIC_TRIAL_LESSON_IDS.has(params.lessonId);

  if (!authUser && !isTrialLesson) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập để học bài học này.", code: "UNAUTHORIZED" },
      { status: 401 }
    );
  }

  const [localLesson, dbOverlay] = await Promise.all([
    repository.getLessonById(params.lessonId),
    fetchSupabaseCourseCatalogOverlay({ includeUnpublished: isStaff }),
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

  if (lesson.isPublished === false && !isStaff) {
    return NextResponse.json({ error: "Bài học chưa được xuất bản." }, { status: 404 });
  }

  const mergedUnits = mergeCatalogCollections(repository.getAllUnits(), dbOverlay?.units);
  const parentUnit = mergedUnits.find((u) => u.id === lesson.unitId);
  const courseDetail = parentUnit ? await repository.getCourseById(parentUnit.courseId) : null;
  const parentCourse = courseDetail?.course ?? null;

  if (parentCourse && !isStaff && !canAccessCourse(parentCourse, authUser)) {
    return NextResponse.json(
      {
        error: "Bài học này thuộc gói Pro Vĩnh Viễn. Vui lòng nâng cấp để mở khóa.",
        code: "PRO_REQUIRED",
      },
      { status: 403 }
    );
  }

  const mergedCourseUnits = parentUnit
    ? mergedUnits
        .filter((u) => u.courseId === parentUnit.courseId)
        .sort((a, b) => a.orderIndex - b.orderIndex)
    : [];
  const mergedLessons = mergeCatalogCollections(repository.getAllLessons(), dbOverlay?.lessons);
  const siblingLessons = mergedCourseUnits.flatMap((u) =>
    mergedLessons
      .filter((l) => l.unitId === u.id && (isStaff || l.isPublished !== false))
      .sort((a, b) => a.orderIndex - b.orderIndex)
      .map((l) => ({
        id: l.id,
        titleVi: l.titleVi,
        orderIndex: l.orderIndex,
      }))
  );

  return NextResponse.json({
    lesson,
    course: parentCourse,
    siblingLessons,
  });
}
