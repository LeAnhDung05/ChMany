import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import {
  fetchSupabaseCourseCatalogOverlay,
  mergeCatalogCollections,
} from "@/lib/db/supabase-catalog-bridge";
import type { LanguageCode } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawLang = searchParams.get("lang");
  const lang: LanguageCode | undefined =
    rawLang === "de" || rawLang === "zh" ? rawLang : undefined;
  const includeUnpublished = searchParams.get("includeUnpublished") === "true";
  const withStructure = searchParams.get("withStructure") === "true";

  const [rawLocalCourses, dbOverlay] = await Promise.all([
    repository.getCourses(lang),
    fetchSupabaseCourseCatalogOverlay({ language: lang, includeUnpublished }),
  ]);

  const mergedCourses = mergeCatalogCollections(rawLocalCourses, dbOverlay?.courses);
  const courses = includeUnpublished
    ? mergedCourses
    : mergedCourses.filter((c) => c.isPublished !== false);

  const mergedUnits = mergeCatalogCollections(repository.getAllUnits(), dbOverlay?.units);
  const mergedLessons = mergeCatalogCollections(repository.getAllLessons(), dbOverlay?.lessons);

  const courseIds = new Set(courses.map((c) => c.id));
  const units = mergedUnits
    .filter((u) => courseIds.has(u.courseId))
    .sort((a, b) => a.orderIndex - b.orderIndex);
  const unitIds = new Set(units.map((u) => u.id));
  const lessons = mergedLessons
    .filter((l) => unitIds.has(l.unitId) && (includeUnpublished || l.isPublished !== false))
    .sort((a, b) => a.orderIndex - b.orderIndex);

  // Recompute accurate live totalLessons per course
  const enrichedCourses = courses.map((course) => {
    const cUnitIds = new Set(units.filter((u) => u.courseId === course.id).map((u) => u.id));
    const liveLessonCount = lessons.filter((l) => cUnitIds.has(l.unitId)).length;
    return {
      ...course,
      totalLessons: liveLessonCount || course.totalLessons || 0,
    };
  });

  if (withStructure) {
    return NextResponse.json({
      courses: enrichedCourses,
      units,
      lessons,
      catalogSource: dbOverlay ? "supabase_merged" : "local_verified",
    });
  }

  return NextResponse.json({
    courses: enrichedCourses,
    catalogSource: dbOverlay ? "supabase_merged" : "local_verified",
  });
}
