import type { CourseUnit, Lesson } from "@/types";
import openGermanLessonsJson from "../../../content/data/open_vocab_german_lessons.json";
import openChineseLessonsJson from "../../../content/data/open_vocab_chinese_lessons.json";

interface OpenVocabLessonBundle {
  units: CourseUnit[];
  lessons: Lesson[];
}

const deBundle = openGermanLessonsJson as unknown as OpenVocabLessonBundle;
const zhBundle = openChineseLessonsJson as unknown as OpenVocabLessonBundle;

export const OPEN_VOCAB_EXPANSION_UNITS: CourseUnit[] = [
  ...deBundle.units,
  ...zhBundle.units,
];

export const OPEN_VOCAB_EXPANSION_LESSONS: Lesson[] = [
  ...deBundle.lessons,
  ...zhBundle.lessons,
].map((lesson) => ({
  ...lesson,
  objectives: lesson.objectives ?? lesson.learningObjectivesVi,
  editorialStatus: lesson.editorialStatus ?? "approved",
  sourceOrigin: lesson.sourceOrigin ?? "original_chmany",
  rightsStatus: lesson.rightsStatus ?? "original_owned",
  contentVersion: lesson.contentVersion ?? "v2.1.0-open",
}));
