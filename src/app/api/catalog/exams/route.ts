import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import type { LanguageCode } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawLang = searchParams.get("lang");
  const lang: LanguageCode | undefined =
    rawLang === "de" || rawLang === "zh" ? rawLang : undefined;

  const exams = await repository.getPublishedExaminations(lang);
  // Strictly strip all correctAnswer and explanationVi from public catalog payloads
  const sanitized = exams.map((exam) => ({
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

  return NextResponse.json({ exams: sanitized });
}
