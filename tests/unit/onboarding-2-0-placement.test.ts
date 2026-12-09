import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CHINESE_PLACEMENT_QUESTIONS,
  GERMAN_PLACEMENT_QUESTIONS,
  evaluateLanguagePlacement,
  getPublishedLevelOptions,
  getQuestionDisplay,
  resolveNextTargetLevel,
} from "@/lib/onboarding/placement-engine";
import {
  isExplicitNonZeroLevel,
  resolveTodayLearningContent,
  selectCourseForLearnerLevel,
} from "@/lib/learning-loop/content-resolver";
import { repository } from "@/lib/db/repository";

describe("Phase 1 — Onboarding 2.0 Bilingual Placement & P0 Routing", () => {
  describe("P0: True Bilingual Independence in Placement Engine", () => {
    it("evaluates German and Chinese independently without cross-language contamination", () => {
      // Learner aces all 6 German questions, but starts Chinese from zero
      const allGermanCorrect: Record<string, string> = {};
      for (const q of GERMAN_PLACEMENT_QUESTIONS) {
        allGermanCorrect[q.id] = q.correctAnswer;
      }

      const deResult = evaluateLanguagePlacement({
        languageCode: "de",
        targetFramework: "cefr",
        selfDeclaredLevelId: "unsure",
        answers: allGermanCorrect,
        skipped: false,
      });

      // Passing German answers into Chinese evaluation must have zero effect
      const zhResultFromZero = evaluateLanguagePlacement({
        languageCode: "zh",
        targetFramework: "hsk_legacy",
        selfDeclaredLevelId: "zero",
        answers: allGermanCorrect,
        skipped: false,
      });

      const zhResultUnsureWithOnlyGermanAnswers = evaluateLanguagePlacement({
        languageCode: "zh",
        targetFramework: "hsk_legacy",
        selfDeclaredLevelId: "unsure",
        answers: allGermanCorrect,
        skipped: false,
      });

      expect(deResult.mode).toBe("assessed");
      expect(deResult.recommendedCurrentLevel).toBe("B1");
      expect(deResult.recommendedTargetLevel).toBe("B2");
      expect(deResult.confidence).toBe("high");

      expect(zhResultFromZero.mode).toBe("zero_beginner");
      expect(zhResultFromZero.recommendedCurrentLevel).toBe("Số 0 (Mới bắt đầu)");
      expect(zhResultFromZero.recommendedTargetLevel).toBe("HSK 1");

      expect(zhResultUnsureWithOnlyGermanAnswers.answeredCount).toBe(0);
      expect(zhResultUnsureWithOnlyGermanAnswers.recommendedCurrentLevel).toBe("HSK 1");
    });

    it("supports independent mixed-level bilingual profile (German A2 + Chinese HSK 1)", () => {
      const deSkippedA2 = evaluateLanguagePlacement({
        languageCode: "de",
        targetFramework: "cefr",
        selfDeclaredLevelId: "A2",
        answers: {},
        skipped: true,
      });

      const zhAssessedHsk1 = evaluateLanguagePlacement({
        languageCode: "zh",
        targetFramework: "hsk_legacy",
        selfDeclaredLevelId: "HSK 1",
        answers: {
          [CHINESE_PLACEMENT_QUESTIONS[0].id]: CHINESE_PLACEMENT_QUESTIONS[0].correctAnswer,
          [CHINESE_PLACEMENT_QUESTIONS[1].id]: CHINESE_PLACEMENT_QUESTIONS[1].correctAnswer,
          [CHINESE_PLACEMENT_QUESTIONS[2].id]: "wrong",
          [CHINESE_PLACEMENT_QUESTIONS[3].id]: "wrong",
          [CHINESE_PLACEMENT_QUESTIONS[4].id]: "wrong",
          [CHINESE_PLACEMENT_QUESTIONS[5].id]: "wrong",
        },
        skipped: false,
      });

      expect(deSkippedA2.recommendedCurrentLevel).toBe("A2");
      expect(deSkippedA2.recommendedTargetLevel).toBe("B1");
      expect(zhAssessedHsk1.recommendedCurrentLevel).toBe("HSK 1");
      expect(zhAssessedHsk1.recommendedTargetLevel).toBe("HSK 2");
    });

    it("supports TOCFL Traditional Chinese placement questions and grading", () => {
      const tradAnswers: Record<string, string> = {};
      for (const q of CHINESE_PLACEMENT_QUESTIONS.slice(0, 5)) {
        const display = getQuestionDisplay(q, "traditional");
        tradAnswers[q.id] = display.correctAnswer;
      }

      const tocflResult = evaluateLanguagePlacement({
        languageCode: "zh",
        targetFramework: "tocfl",
        selfDeclaredLevelId: "unsure",
        answers: tradAnswers,
        skipped: false,
        chineseScript: "traditional",
      });

      expect(tocflResult.targetFramework).toBe("tocfl");
      expect(tocflResult.correctCount).toBe(5);
      expect(tocflResult.recommendedCurrentLevel).toBe("Band B (Level 3-4)");
      expect(tocflResult.strengthsVi.length).toBeGreaterThan(0);
    });

    it("only lists published catalog levels in Onboarding Step 3", () => {
      const deLevels = getPublishedLevelOptions("de", "cefr").map((l) => l.levelCode);
      expect(deLevels).toContain("A1");
      expect(deLevels).toContain("A2");
      expect(deLevels).toContain("B1");
      expect(deLevels).toContain("B2");
      expect(deLevels).not.toContain("C1");
      expect(deLevels).not.toContain("C2");

      const hskLevels = getPublishedLevelOptions("zh", "hsk_legacy").map((l) => l.levelCode);
      expect(hskLevels).toContain("HSK 1");
      expect(hskLevels).toContain("HSK 4");
      expect(hskLevels).not.toContain("HSK 5");
      expect(hskLevels).not.toContain("HSK 6");

      const tocflLevels = getPublishedLevelOptions("zh", "tocfl").map((l) => l.levelCode);
      expect(tocflLevels).toContain("Band A (Level 1-2)");
      expect(tocflLevels).toContain("Band B (Level 3-4)");
      expect(tocflLevels).not.toContain("Band C (Level 5-6)");
    });

    it("computes next target level accurately across frameworks", () => {
      expect(resolveNextTargetLevel("de", "cefr", "Số 0 (Mới bắt đầu)")).toBe("A1");
      expect(resolveNextTargetLevel("de", "cefr", "A2")).toBe("B1");
      expect(resolveNextTargetLevel("zh", "hsk_legacy", "HSK 1")).toBe("HSK 2");
      expect(resolveNextTargetLevel("zh", "tocfl", "Band A (Level 1-2)")).toBe(
        "Band B (Level 3-4)"
      );
    });
  });

  describe("P0: Existing Learner Is NEVER Forced Back to Beginner Path", () => {
    it("recognizes explicit non-zero levels vs zero-level indicators", () => {
      expect(isExplicitNonZeroLevel("A2")).toBe(true);
      expect(isExplicitNonZeroLevel("B1")).toBe(true);
      expect(isExplicitNonZeroLevel("HSK 2")).toBe(true);
      expect(isExplicitNonZeroLevel("Band A (Level 1-2)")).toBe(true);
      expect(isExplicitNonZeroLevel("Số 0 (Mới bắt đầu)")).toBe(false);
      expect(isExplicitNonZeroLevel("beginner")).toBe(false);
      expect(isExplicitNonZeroLevel(null)).toBe(false);
      expect(isExplicitNonZeroLevel("unsure")).toBe(false);
    });

    it("routes a brand-new German A2 learner (0 lesson history) directly to A2 published course instead of Beginner Path", async () => {
      const deCourses = await repository.getCourses("de");
      const matchedCourse = selectCourseForLearnerLevel(deCourses, {
        languageCode: "de",
        targetFramework: "cefr",
        currentLevel: "A2",
      });

      expect(matchedCourse).toBeDefined();
      expect(matchedCourse?.levelCode).toBe("A2");

      const detail = matchedCourse ? await repository.getCourseById(matchedCourse.id) : null;
      const lessons = detail?.units.flatMap((u) => u.lessons ?? []) ?? [];
      expect(lessons.length).toBeGreaterThan(0);

      const content = resolveTodayLearningContent({
        languageCode: "de",
        currentLevel: "A2",
        targetFramework: "cefr",
        completedBeginnerStepIds: [],
        completedLessonIds: new Set(),
        lessonProgressDetails: [],
        courses: deCourses,
        courseLessons: lessons,
      });

      expect(content.contentType).toBe("lesson");
      expect(content.contentRef).toBe(lessons[0].id);
      expect(content.levelLabel).toBe("A2");
      expect(content.freeLearningHref).not.toContain("/beginner");
    });

    it("routes a brand-new Chinese TOCFL Band A learner directly to TOCFL Band A course instead of HSK 1 or Beginner Path", async () => {
      const zhCourses = await repository.getCourses("zh");
      const matchedCourse = selectCourseForLearnerLevel(zhCourses, {
        languageCode: "zh",
        targetFramework: "tocfl",
        currentLevel: "Band A (Level 1-2)",
      });

      expect(matchedCourse).toBeDefined();
      expect(matchedCourse?.frameworkId).toBe("tocfl");

      const detail = matchedCourse ? await repository.getCourseById(matchedCourse.id) : null;
      const lessons = detail?.units.flatMap((u) => u.lessons ?? []) ?? [];

      const content = resolveTodayLearningContent({
        languageCode: "zh",
        currentLevel: "Band A (Level 1-2)",
        targetFramework: "tocfl",
        completedBeginnerStepIds: [],
        completedLessonIds: new Set(),
        lessonProgressDetails: [],
        courses: zhCourses,
        courseLessons: lessons,
      });

      expect(content.contentType).toBe("lesson");
      expect(content.courseTitle).toContain("TOCFL");
    });

    it("still routes a Complete Beginner (Số 0) to Beginner Path Step 1", async () => {
      const deCourses = await repository.getCourses("de");
      const detail = await repository.getCourseById(deCourses[0].id);
      const lessons = detail?.units.flatMap((u) => u.lessons ?? []) ?? [];

      const content = resolveTodayLearningContent({
        languageCode: "de",
        currentLevel: "Số 0 (Mới bắt đầu)",
        targetFramework: "cefr",
        completedBeginnerStepIds: [],
        completedLessonIds: new Set(),
        lessonProgressDetails: [],
        courses: deCourses,
        courseLessons: lessons,
      });

      expect(content.contentType).toBe("beginner_step");
      expect(content.contentRef).toBe("de_b01_alphabet");
    });
  });

  describe("Onboarding 2.0 UI Persistence & Guardrails", () => {
    it("persists both enrollments and per-language study plans and does not default both-language CTA to a hardcoded German lesson", () => {
      const src = fs.readFileSync(
        path.resolve(process.cwd(), "src/app/(student)/onboarding/page.tsx"),
        "utf8"
      );
      expect(src).toContain("browserLearningClient.updateUserProfile");
      expect(src).toContain("browserLearningClient.saveStudyPlan");
      expect(src).toContain("evaluateLanguagePlacement");
      expect(src).toContain("/learning-loop?lang=");
      expect(src).not.toContain("/lessons/lesson_de_hello");
      expect(src).not.toContain('chosenLanguage === "zh" ? CHINESE_PLACEMENT_QUESTIONS : GERMAN_PLACEMENT_QUESTIONS');
    });
  });
});
