import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import type { LanguageCode } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawLang = searchParams.get("lang");
  const lang: LanguageCode | undefined =
    rawLang === "de" || rawLang === "zh" ? rawLang : undefined;
  const includeUnpublished = searchParams.get("includeUnpublished") === "true";
  const withStructure = searchParams.get("withStructure") === "true";

  const rawCourses = await repository.getCourses(lang);
  const courses = includeUnpublished
    ? rawCourses
    : rawCourses.filter((c) => c.isPublished !== false);

  if (withStructure) {
    const courseIds = new Set(courses.map((c) => c.id));
    const units = repository.getAllUnits().filter((u) => courseIds.has(u.courseId));
    const unitIds = new Set(units.map((u) => u.id));
    const lessons = repository.getAllLessons().filter((l) => unitIds.has(l.unitId));
    return NextResponse.json({ courses, units, lessons });
  }

  return NextResponse.json({ courses });
}
