import { describe, it, expect } from "vitest";
import { repository } from "@/lib/db/repository";
import {
  SEED_COURSES,
  SEED_UNITS,
  SEED_LESSONS,
  SEED_QUESTIONS,
  SEED_VOCABULARY,
} from "@/lib/db/seed-data";
import { gameRewardService } from "@/services/gamezone/game-reward-service";

describe("P0 Fixes & Quality Assurance Suite", () => {
  it("Issue 1: ensures vocabulary catalog is accessible without authentication", async () => {
    const deVocab = await repository.getVocabulary({ language: "de" });
    const zhVocab = await repository.getVocabulary({ language: "zh" });

    expect(deVocab.length).toBeGreaterThanOrEqual(15);
    expect(zhVocab.length).toBeGreaterThanOrEqual(15);

    // Verify first item structure
    expect(deVocab[0].word).toBeDefined();
    expect(deVocab[0].translationVi).toBeDefined();
    expect(zhVocab[0].zhSimplified).toBeDefined();
  });

  it("Issue 2: ensures language separation is maintained in repository filters", async () => {
    const deOnly = await repository.getVocabulary({ language: "de" });
    const zhOnly = await repository.getVocabulary({ language: "zh" });

    deOnly.forEach((item) => expect(item.languageCode).toBe("de"));
    zhOnly.forEach((item) => expect(item.languageCode).toBe("zh"));
  });

  it("Issue 3: ensures every reading question has an authentic passageText (no empty fallbacks)", async () => {
    const readingQuestions = SEED_QUESTIONS.filter((q) => q.skill === "reading");
    expect(readingQuestions.length).toBeGreaterThanOrEqual(6);

    readingQuestions.forEach((q) => {
      expect(q.passageText).toBeDefined();
      expect(q.passageText?.trim().length).toBeGreaterThan(20);
      expect(q.promptVi.trim().length).toBeGreaterThan(10);
      expect(q.correctAnswer).toBeDefined();
      expect(q.explanationVi).toBeDefined();
    });
  });

  it("Issue 4: ensures listening question bank is expanded for both German and Chinese", async () => {
    const deListening = await repository.getQuestions({ language: "de", skill: "listening" });
    const zhListening = await repository.getQuestions({ language: "zh", skill: "listening" });

    expect(deListening.length).toBeGreaterThanOrEqual(3);
    expect(zhListening.length).toBeGreaterThanOrEqual(3);

    [...deListening, ...zhListening].forEach((q) => {
      expect(q.passageText).toBeDefined();
      expect(q.promptVi.length).toBeGreaterThan(10);
      expect(q.options?.length).toBeGreaterThanOrEqual(
        q.questionType === "true_false" ? 2 : 3
      );
      expect(q.correctAnswer).toBeDefined();
    });
  });

  it("Issue 5: ensures all active curriculum courses have at least 4 lessons", () => {
    const activeCourseIds = [
      "course_de_a1_intro",
      "course_de_a1_life",
      "course_de_a2_daily",
      "course_de_a2_career",
      "course_zh_hsk1_basics",
      "course_zh_hsk2_elementary",
      "course_zh_tocfl_band_a",
    ];

    activeCourseIds.forEach((courseId) => {
      const course = SEED_COURSES.find((c) => c.id === courseId);
      expect(course).toBeDefined();
      expect(course?.totalLessons).toBeGreaterThanOrEqual(4);

      const units = SEED_UNITS.filter((u) => u.courseId === courseId);
      expect(units.length).toBeGreaterThanOrEqual(2);

      const allUnitIds = units.map((u) => u.id);
      const lessons = SEED_LESSONS.filter((l) => allUnitIds.includes(l.unitId));
      expect(lessons.length).toBeGreaterThanOrEqual(4);

      // Verify each lesson has comprehensive interactive blocks
      lessons.forEach((l) => {
        if (!l.blocks || l.blocks.length < 2) {
          throw new Error(`Lesson ${l.id} has only ${l.blocks?.length} blocks`);
        }
        expect(l.blocks?.length).toBeGreaterThanOrEqual(2);
        expect(l.isPublished).toBe(true);
        expect(l.titleVi.length).toBeGreaterThan(5);
      });
    });
  });

  it("Issue 6: ensures achievements are synchronized and non-empty", () => {
    const achievements = gameRewardService.getUserAchievements("user_student_demo");
    expect(achievements.length).toBeGreaterThanOrEqual(7);

    achievements.forEach((ach) => {
      expect(ach.id).toBeDefined();
      expect(ach.titleVi.length).toBeGreaterThan(3);
      expect(ach.descriptionVi.length).toBeGreaterThan(10);
      expect(ach.rewardXp).toBeGreaterThan(0);
    });
  });

  it("Repository: ensures getUserLessonProgress returns user progress dictionary", async () => {
    const testUserId = "test_user_progress";
    await repository.saveLessonProgress(testUserId, "lesson_de_hello", true);
    await repository.saveLessonProgress(testUserId, "lesson_de_alphabet_zahlen", true);

    const progress = await repository.getUserLessonProgress(testUserId);
    expect(progress["lesson_de_hello"]).toBe(true);
    expect(progress["lesson_de_alphabet_zahlen"]).toBe(true);
    expect(progress["lesson_de_artikel"]).toBeUndefined();
  });
});
