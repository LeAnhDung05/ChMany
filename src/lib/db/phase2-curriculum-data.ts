import type { CourseUnit, Lesson } from "@/types";
import phase2GermanJson from "../../../content/data/phase2_german_curriculum.json";
import phase2ChineseJson from "../../../content/data/phase2_chinese_curriculum.json";

interface Phase2CurriculumFile {
  units: CourseUnit[];
  lessons: Lesson[];
}

const deBundle = phase2GermanJson as unknown as Phase2CurriculumFile;
const zhBundle = phase2ChineseJson as unknown as Phase2CurriculumFile;

export const PHASE2_EXPANSION_UNITS: CourseUnit[] = [
  ...deBundle.units,
  ...zhBundle.units,
];

function inferPhase2LessonMeta(lesson: Lesson): Pick<Lesson, "frameworkId" | "levelCode"> {
  if (lesson.languageCode === "de") {
    const levelCode = lesson.id.includes("_b2_") ? "B2" : "B1";
    return { frameworkId: lesson.frameworkId ?? "cefr", levelCode: lesson.levelCode ?? levelCode };
  }
  if (lesson.id.includes("tocfl")) {
    return {
      frameworkId: lesson.frameworkId ?? "tocfl",
      levelCode: lesson.levelCode ?? "Band B (Level 3-4)",
    };
  }
  const levelCode = lesson.id.includes("hsk4") ? "HSK 4" : "HSK 3";
  return {
    frameworkId: lesson.frameworkId ?? "hsk_legacy",
    levelCode: lesson.levelCode ?? levelCode,
  };
}

export const PHASE2_EXPANSION_LESSONS: Lesson[] = [
  ...deBundle.lessons,
  ...zhBundle.lessons,
].map((lesson) => ({
  ...lesson,
  ...inferPhase2LessonMeta(lesson),
  objectives: lesson.objectives ?? lesson.learningObjectivesVi,
  editorialStatus: lesson.editorialStatus ?? "approved",
  sourceOrigin: lesson.sourceOrigin ?? "original_chmany",
  rightsStatus: lesson.rightsStatus ?? "original_owned",
  contentVersion: lesson.contentVersion ?? "v2.0.0-phase2",
}));
