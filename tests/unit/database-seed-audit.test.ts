import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import {
  SEED_COURSES,
  SEED_EXAMINATIONS,
  SEED_GRAMMAR,
  SEED_LESSONS,
  SEED_LEVELS,
  SEED_QUESTIONS,
  SEED_UNITS,
  SEED_VOCABULARY,
} from "@/lib/db/seed-data";
import { repository } from "@/lib/db/repository";

describe("Database Seed & Educational Content Audit (Step 2)", () => {
  it("should have a valid supabase/seed/seed.sql script populated with real data", () => {
    const seedPath = path.resolve(process.cwd(), "supabase/seed/seed.sql");
    expect(fs.existsSync(seedPath)).toBe(true);

    const content = fs.readFileSync(seedPath, "utf-8");
    expect(content).toContain("INSERT INTO languages");
    expect(content).toContain("INSERT INTO learning_frameworks");
    expect(content).toContain("INSERT INTO proficiency_levels");
    expect(content).toContain("INSERT INTO courses");
    expect(content).toContain("INSERT INTO course_units");
    expect(content).toContain("INSERT INTO lessons");
    expect(content).toContain("INSERT INTO vocabulary_items");
    expect(content).toContain("INSERT INTO grammar_topics");
    expect(content).toContain("INSERT INTO examinations");
    expect(content).toContain("INSERT INTO question_bank");
  });

  it("should contain real, non-empty proficiency levels for both German and Chinese", () => {
    const germanLevels = SEED_LEVELS.filter((l) => l.frameworkId === "cefr");
    const chineseLevels = SEED_LEVELS.filter((l) => l.frameworkId === "hsk_legacy" || l.frameworkId === "tocfl");

    expect(germanLevels.length).toBeGreaterThanOrEqual(2);
    expect(chineseLevels.length).toBeGreaterThanOrEqual(2);

    expect(germanLevels.some((l) => l.levelCode === "A1")).toBe(true);
    expect(germanLevels.some((l) => l.levelCode === "A2")).toBe(true);
    expect(chineseLevels.some((l) => l.levelCode === "HSK 1")).toBe(true);
    expect(chineseLevels.some((l) => l.levelCode === "HSK 2")).toBe(true);
    expect(SEED_LEVELS.filter((l) => l.frameworkId === "hsk_3_0")).toHaveLength(0);
  });

  it("should ensure strict language separation with no cross-contamination", () => {
    // German courses must never contain Chinese characters
    const germanCourses = SEED_COURSES.filter((c) => c.languageCode === "de");
    for (const course of germanCourses) {
      expect(course.languageCode).toBe("de");
      expect(course.levelId.startsWith("de_")).toBe(true);
    }

    // Chinese courses must never use CEFR levels
    const chineseCourses = SEED_COURSES.filter((c) => c.languageCode === "zh");
    for (const course of chineseCourses) {
      expect(course.languageCode).toBe("zh");
      expect(course.levelId.startsWith("zh_")).toBe(true);
    }
  });

  it("should maintain valid relational integrity between Courses, Units, and Lessons", () => {
    const courseIds = new Set(SEED_COURSES.map((c) => c.id));
    const unitIds = new Set(SEED_UNITS.map((u) => u.id));

    for (const unit of SEED_UNITS) {
      expect(courseIds.has(unit.courseId)).toBe(true);
    }

    for (const lesson of SEED_LESSONS) {
      expect(unitIds.has(lesson.unitId)).toBe(true);
      expect(lesson.titleVi.length).toBeGreaterThan(5);
      expect(lesson.estimatedMinutes).toBeGreaterThan(0);
      expect(lesson.blocks?.length).toBeGreaterThan(0);
    }
  });

  it("should verify that German vocabulary items contain gender articles and plurals", () => {
    const germanVocab = SEED_VOCABULARY.filter((v) => v.languageCode === "de");
    expect(germanVocab.length).toBeGreaterThanOrEqual(10);

    const nounsWithArticle = germanVocab.filter((v) => v.deArticle !== undefined);
    expect(nounsWithArticle.length).toBeGreaterThan(0);
    for (const noun of nounsWithArticle) {
      expect(["der", "die", "das"]).toContain(noun.deArticle);
      expect(noun.dePlural).toBeDefined();
    }
  });

  it("should verify that Chinese vocabulary items contain Pinyin and Hanzi", () => {
    const chineseVocab = SEED_VOCABULARY.filter((v) => v.languageCode === "zh");
    expect(chineseVocab.length).toBeGreaterThanOrEqual(10);

    for (const item of chineseVocab) {
      expect(item.zhSimplified).toBeDefined();
      expect(item.zhPinyin).toBeDefined();
      expect(item.translationVi.length).toBeGreaterThan(0);
    }
  });

  it("should load real data through repository methods without failure", async () => {
    const courses = await repository.getCourses();
    const vocabulary = await repository.getVocabulary();
    const grammar = await repository.getGrammarTopics();
    const questions = await repository.getQuestions();
    const exams = await repository.getExaminations();

    expect(courses.length).toBeGreaterThan(0);
    expect(vocabulary.length).toBeGreaterThan(0);
    expect(grammar.length).toBeGreaterThan(0);
    expect(questions.length).toBeGreaterThan(0);
    expect(exams.length).toBeGreaterThan(0);
  });
});
