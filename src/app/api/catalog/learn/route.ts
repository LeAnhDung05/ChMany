import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getWave1Catalog } from "@/lib/curriculum/wave1-curriculum";
import type { LanguageCode } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawLang = searchParams.get("lang");
  const lang: LanguageCode = rawLang === "zh" ? "zh" : "de";

  const [allLevels, courses, exams] = await Promise.all([
    repository.getLevels(),
    repository.getCourses(lang),
    repository.getPublishedExaminations(lang),
  ]);

  const levels = allLevels.filter((l) =>
    lang === "de"
      ? l.frameworkId === "cefr"
      : l.frameworkId === "hsk_legacy" || l.frameworkId === "hsk_3_0" || l.frameworkId === "tocfl"
  );

  const courseIds = new Set(courses.map((c) => c.id));
  const units = repository.getAllUnits().filter((u) => courseIds.has(u.courseId));
  const unitIds = new Set(units.map((u) => u.id));
  const lessons = repository
    .getAllLessons()
    .filter((l) => unitIds.has(l.unitId))
    .map(({ blocks: _blocks, ...meta }) => {
      void _blocks;
      return meta;
    });

  const sanitizedExams = exams.map((exam) => ({
    ...exam,
    sections: exam.sections?.map((section) => ({
      ...section,
      questions: section.questions?.map((q) => ({
        ...q,
        correctAnswer: undefined,
        explanationVi: undefined,
      })),
    })),
  }));

  const wave1 = getWave1Catalog();
  const wave1Levels = wave1.levels.filter((l) =>
    lang === "de" ? l.frameworkId === "cefr" : l.frameworkId === "hsk_3_0" || l.frameworkId === "tocfl"
  );

  return NextResponse.json(
    {
      levels,
      courses,
      units,
      lessons,
      exams: sanitizedExams,
      wave1Levels,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    }
  );
}
