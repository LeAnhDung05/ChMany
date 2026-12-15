import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import {
  fetchSupabaseCourseCatalogOverlay,
  mergeCatalogCollections,
} from "@/lib/db/supabase-catalog-bridge";
import type { LanguageCode, Profile } from "@/types";

export const dynamic = "force-dynamic";

function isStaffUser(user: Profile | null): boolean {
  if (!user) return false;
  return user.roles.some((r) =>
    ["admin", "super_admin", "content_editor", "teacher"].includes(r)
  );
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawLang = searchParams.get("lang");
  const lang: LanguageCode | undefined =
    rawLang === "de" || rawLang === "zh" ? rawLang : undefined;
  const requestedUnpublished = searchParams.get("includeUnpublished") === "true";
  const withStructure = searchParams.get("withStructure") === "true";

  // Only authenticated editorial/admin staff may view unpublished drafts
  const authUser = requestedUnpublished ? await getAuthenticatedUser(request).catch(() => null) : null;
  const includeUnpublished = requestedUnpublished && isStaffUser(authUser);

  const [rawLocalCourses, dbOverlay] = await Promise.all([
    repository.getCourses(lang),
    fetchSupabaseCourseCatalogOverlay({
      language: lang,
      includeUnpublished,
      includeBlocks: includeUnpublished,
    }),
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

  const cacheHeaders = includeUnpublished
    ? { "Cache-Control": "private, no-store, max-age=0" }
    : { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" };

  if (withStructure) {
    // Strip full lesson blocks from syllabus list responses so paid lesson content stays gated
    const sanitizedLessons = includeUnpublished
      ? lessons
      : lessons.map((lesson) => ({ ...lesson, blocks: [] }));
    return NextResponse.json(
      {
        courses: enrichedCourses,
        units,
        lessons: sanitizedLessons,
        catalogSource: dbOverlay ? "supabase_merged" : "local_verified",
      },
      { headers: cacheHeaders }
    );
  }

  return NextResponse.json(
    {
      courses: enrichedCourses,
      catalogSource: dbOverlay ? "supabase_merged" : "local_verified",
    },
    { headers: cacheHeaders }
  );
}
