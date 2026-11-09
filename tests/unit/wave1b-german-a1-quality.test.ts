import { describe, expect, it } from "vitest";
import source from "../../content/wave-1/curriculum.json";
import { getWave1Courses } from "@/lib/curriculum/wave1-curriculum";

describe("Wave 1B German A1 content quality audit", () => {
  const course = source.courses.find((item) => item.frameworkId === "cefr" && item.levelCode === "A1")!;
  const lessons: any[] = (course.units as any[]).flatMap((unit) => unit.lessons);

  it("contains valid distinct preview lessons after the checked batch", () => {
    expect(lessons.length).toBeGreaterThanOrEqual(2);
    expect(new Set(lessons.map((lesson) => lesson.id)).size).toBe(lessons.length);
  });

  it("gives every A1 lesson context-rich words and answer-keyed questions", () => {
    const allQuestions = source.courses.flatMap((item: any) =>
      item.units.flatMap((unit: any) =>
        unit.lessons.flatMap((lesson: any) => [lesson.grammar.exercise, ...lesson.exercises])
      )
    );
    const questionsByLesson = new Map<string, number>();
    for (const lesson of lessons) questionsByLesson.set(lesson.id, 0);
    for (const lesson of lessons) questionsByLesson.set(lesson.id, 1 + lesson.exercises.length);

    for (const lesson of lessons) {
      expect(lesson.vocabulary.length, lesson.titleVi).toBeGreaterThanOrEqual(5);
      expect(questionsByLesson.get(lesson.id), lesson.titleVi).toBeGreaterThanOrEqual(3);
      expect(
        lesson.vocabulary.every(
          (item: any) => item.pronunciation && item.exampleSentence && item.exampleTranslationVi && item.collocation
        )
      ).toBe(true);
      expect(
        lesson.exercises.every(
          (item: any) => item.options.includes(item.answer) && item.explanation.trim().length > 10
        )
      ).toBe(true);
      expect(allQuestions.length).toBeGreaterThan(0);
    }
  });

  it("includes reading body and dialogue lines for each lesson", () => {
    for (const lesson of lessons) {
      expect(lesson.reading.body).toBeTruthy();
      expect(lesson.dialogue.lines.length).toBeGreaterThanOrEqual(2);
      expect(lesson.dialogue.lines.every((l: any) => l.speaker && l.text && l.translationVi)).toBe(true);
    }
  });

  it("keeps the preview unpublished and pending human review", () => {
    const learnerCourses = getWave1Courses({ languageCode: "de", frameworkId: "cefr", levelCode: "A1" });
    expect(learnerCourses).toHaveLength(1);
    expect(learnerCourses[0].editorialStatus).toBe("needs_human_review");
    expect(learnerCourses[0].isPublished).toBe(false);
    expect(learnerCourses[0].totalLessons).toBeGreaterThanOrEqual(2);
  });
});
