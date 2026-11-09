import { describe, expect, it } from "vitest";
import sourceJson from "../../content/wave-1/curriculum.json";
import { getWave1Catalog, getWave1Courses } from "@/lib/curriculum/wave1-curriculum";

describe("Wave 1B German A1 checked batch", () => {
  const source: any = sourceJson;
  const course = source.courses.find((item: any) => item.frameworkId === "cefr" && item.levelCode === "A1")!;
  const lessons: any[] = course.units.flatMap((unit: any) => unit.lessons);

  it("contains five distinct lessons after the verified content batches", () => {
    expect(lessons).toHaveLength(5);
    expect(new Set(lessons.map((lesson) => lesson.id)).size).toBe(5);
  });

  it("gives every A1 lesson ten new words and at least six keyed questions", () => {
    for (const lesson of lessons) {
      expect(lesson.vocabulary, lesson.titleVi).toHaveLength(10);
      expect(1 + lesson.exercises.length, lesson.titleVi).toBeGreaterThanOrEqual(6);
      expect(lesson.vocabulary.every((item: any) => item.pronunciation && item.exampleSentence && item.exampleTranslationVi && item.collocation)).toBe(true);
      expect(lesson.exercises.every((item: any) => item.options.includes(item.answer) && item.explanation.trim().length > 10)).toBe(true);
    }
  });

  it("provides reading translations and clearly marks missing recordings", () => {
    for (const lesson of lessons) {
      expect(lesson.reading.translationVi).toBeTruthy();
      expect(lesson.reading.grammarNotes.length).toBeGreaterThan(0);
      expect(lesson.dialogue.audioStatus).toBe("audio_pending");
      expect(lesson.dialogue.transcript).toBeTruthy();
    }
  });

  it("assigns every generated lesson block a unique stable key and order", () => {
    const catalog = getWave1Catalog();
    for (const lesson of catalog.lessons.filter((item) => item.frameworkId === "cefr" && item.levelCode === "A1")) {
      const blocks = lesson.blocks ?? [];
      const blockIds = blocks.map((block) => block.id);
      const orderIndexes = blocks.map((block) => block.orderIndex);
      expect(new Set(blockIds).size, lesson.titleVi).toBe(blockIds.length);
      expect(new Set(orderIndexes).size, lesson.titleVi).toBe(orderIndexes.length);
    }
  });

  it("keeps the course as an unpublished editorial preview", () => {
    const [learnerCourse] = getWave1Courses({ languageCode: "de", frameworkId: "cefr", levelCode: "A1" });
    expect(learnerCourse.editorialStatus).toBe("needs_human_review");
    expect(learnerCourse.isPublished).toBe(false);
    expect(learnerCourse.totalLessons).toBe(5);
  });
});
