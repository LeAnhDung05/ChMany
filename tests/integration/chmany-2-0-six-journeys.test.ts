import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CHINESE_PLACEMENT_QUESTIONS,
  GERMAN_PLACEMENT_QUESTIONS,
  evaluateLanguagePlacement,
  getQuestionDisplay,
} from "@/lib/onboarding/placement-engine";
import {
  resolveTodayLearningContent,
  selectCourseForLearnerLevel,
} from "@/lib/learning-loop/content-resolver";
import { buildPayloadFromBeginnerStep, buildPayloadFromLesson } from "@/lib/learning-loop/step-content-builder";
import { getBeginnerSteps } from "@/lib/curriculum/beginner-path";
import { computeBilingualProgressBreakdown } from "@/lib/dashboard/dashboard-selectors";
import { calculateSM2, getSM2IntervalPreview } from "@/services/srs/sm2";
import { repository } from "@/lib/db/repository";

/**
 * ChMany 2.0 PRD §17 — All 6 Mandatory End-to-End Learner Journeys
 * Deterministic integration verification (zero production database mutations).
 */
describe("ChMany 2.0 Phase 5 — 6 Mandatory Learner Journeys (PRD §17)", () => {
  it("Scenario 1 — Complete Beginner (German): zero -> skip placement -> Beginner Path Step 1 -> reload resumes Step 2", async () => {
    const placement = evaluateLanguagePlacement({
      languageCode: "de",
      targetFramework: "cefr",
      selfDeclaredLevelId: "zero",
      answers: {},
      skipped: true,
    });
    expect(placement.mode).toBe("zero_beginner");
    expect(placement.recommendedCurrentLevel).toBe("Số 0 (Mới bắt đầu)");

    const deCourses = await repository.getCourses("de");
    const firstDetail = await repository.getCourseById(deCourses[0].id);
    const lessons = firstDetail?.units.flatMap((u) => u.lessons ?? []) ?? [];

    const day1 = resolveTodayLearningContent({
      languageCode: "de",
      currentLevel: placement.recommendedCurrentLevel,
      targetFramework: "cefr",
      completedBeginnerStepIds: [],
      completedLessonIds: new Set(),
      lessonProgressDetails: [],
      courses: deCourses,
      courseLessons: lessons,
    });
    expect(day1.contentType).toBe("beginner_step");
    expect(day1.contentRef).toBe("de_b01_alphabet");

    // Complete Step 1 and simulate page reload
    const afterReload = resolveTodayLearningContent({
      languageCode: "de",
      currentLevel: placement.recommendedCurrentLevel,
      targetFramework: "cefr",
      completedBeginnerStepIds: ["de_b01_alphabet"],
      completedLessonIds: new Set(),
      lessonProgressDetails: [],
      courses: deCourses,
      courseLessons: lessons,
    });
    expect(afterReload.contentType).toBe("beginner_step");
    expect(afterReload.contentRef).not.toBe("de_b01_alphabet");
    expect(afterReload.isResumed).toBe(true);
  });

  it("Scenario 2 — Complete Beginner (Chinese): Traditional/TOCFL -> Beginner Pinyin step -> valid 5-step payload", async () => {
    const placement = evaluateLanguagePlacement({
      languageCode: "zh",
      targetFramework: "tocfl",
      selfDeclaredLevelId: "zero",
      answers: {},
      skipped: false,
      chineseScript: "traditional",
    });
    expect(placement.targetFramework).toBe("tocfl");
    expect(placement.recommendedTargetLevel).toBe("Band A (Level 1-2)");

    const zhSteps = getBeginnerSteps("zh");
    const step1Payload = buildPayloadFromBeginnerStep(zhSteps[0]);
    expect(step1Payload.languageCode).toBe("zh");
    expect(step1Payload.learn.items.length).toBeGreaterThan(0);
    expect(step1Payload.listen.lines.length).toBeGreaterThan(0);
    expect(step1Payload.understand.coreRuleVi.length).toBeGreaterThan(10);
    expect(step1Payload.practice.questions.length).toBeGreaterThan(0);
    expect(step1Payload.recall.fallbackCards.length).toBeGreaterThan(0);
  });

  it("Scenario 3 — Bilingual Learner: independent DE & ZH placement, independent courses, isolated progress", async () => {
    const deAnswers: Record<string, string> = {};
    for (const q of GERMAN_PLACEMENT_QUESTIONS.slice(0, 4)) {
      deAnswers[q.id] = q.correctAnswer;
    }
    const zhAnswers: Record<string, string> = {
      [CHINESE_PLACEMENT_QUESTIONS[0].id]: getQuestionDisplay(
        CHINESE_PLACEMENT_QUESTIONS[0],
        "simplified"
      ).correctAnswer,
      [CHINESE_PLACEMENT_QUESTIONS[1].id]: "wrong_option",
    };

    const deResult = evaluateLanguagePlacement({
      languageCode: "de",
      targetFramework: "cefr",
      selfDeclaredLevelId: "unsure",
      answers: deAnswers,
      skipped: false,
    });
    const zhResult = evaluateLanguagePlacement({
      languageCode: "zh",
      targetFramework: "hsk_legacy",
      selfDeclaredLevelId: "unsure",
      answers: zhAnswers,
      skipped: false,
    });

    expect(deResult.recommendedCurrentLevel).toBe("A2");
    expect(zhResult.recommendedCurrentLevel).toBe("HSK 1");

    // German progress must NOT inflate Chinese progress
    const breakdown = computeBilingualProgressBreakdown({
      userId: "u_bilingual",
      totalXp: 50,
      streak: { userId: "u_bilingual", currentStreak: 2, longestStreak: 2, lastActiveDate: "2026-12-09" },
      lessonProgress: { lesson_de_wohnen: true },
      lessonProgressDetails: [
        {
          lessonId: "lesson_de_wohnen",
          lessonSlug: "lesson_de_wohnen",
          courseId: "course_de_a2_daily",
          isCompleted: true,
          status: "completed",
          completionPercent: 100,
          lastBlockIndex: 4,
          notesText: null,
          completedAt: "2026-12-09T10:00:00Z",
          lastAccessedAt: "2026-12-09T10:00:00Z",
          updatedAt: "2026-12-09T10:00:00Z",
        },
      ],
      srsReviews: [],
      srsHistory: [],
      bookmarks: [],
      examResults: [],
      examAttempts: [],
      recentXpTransactions: [],
      persistenceMode: "supabase",
    });

    expect(breakdown.de.completedLessons).toBe(1);
    expect(breakdown.zh.completedLessons).toBe(0);
    expect(breakdown.zh.hasAnyActivity).toBe(false);
  });

  it("Scenario 4 — Existing Learner (P0): confirmed German A2 with 0 history goes straight to A2 course, never Beginner Path", async () => {
    const deCourses = await repository.getCourses("de");
    const a2Course = selectCourseForLearnerLevel(deCourses, {
      languageCode: "de",
      targetFramework: "cefr",
      currentLevel: "A2",
    });
    expect(a2Course?.levelCode).toBe("A2");

    const detail = a2Course ? await repository.getCourseById(a2Course.id) : null;
    const a2Lessons = detail?.units.flatMap((u) => u.lessons ?? []) ?? [];
    expect(a2Lessons.length).toBeGreaterThan(0);

    const today = resolveTodayLearningContent({
      languageCode: "de",
      currentLevel: "A2",
      targetFramework: "cefr",
      completedBeginnerStepIds: [],
      completedLessonIds: new Set(),
      lessonProgressDetails: [],
      courses: deCourses,
      courseLessons: a2Lessons,
    });

    expect(today.contentType).toBe("lesson");
    expect(today.contentRef).toBe(a2Lessons[0].id);

    const payload = buildPayloadFromLesson(a2Lessons[0], "de");
    expect(payload.languageCode).toBe("de");
    expect(payload.contentType).toBe("lesson");
  });

  it("Scenario 5 — Persistence & Resume: in-progress lesson resumes exact lesson across reload", async () => {
    const deCourses = await repository.getCourses("de");
    const detail = await repository.getCourseById(deCourses[0].id);
    const lessons = detail?.units.flatMap((u) => u.lessons ?? []) ?? [];
    const target = lessons[1] ?? lessons[0];

    const resumed = resolveTodayLearningContent({
      languageCode: "de",
      currentLevel: "A1",
      targetFramework: "cefr",
      completedBeginnerStepIds: [],
      completedLessonIds: new Set([lessons[0].id]),
      lessonProgressDetails: [
        {
          lessonId: target.id,
          lessonSlug: target.id,
          isCompleted: false,
          completionPercent: 40,
        },
      ],
      courses: deCourses,
      courseLessons: lessons,
    });

    expect(resumed.contentType).toBe("lesson");
    expect(resumed.contentRef).toBe(target.id);
    expect(resumed.isResumed).toBe(true);
  });

  it("Scenario 6 — SRS SM-2 Accuracy: preview matches real SM-2 schedule and progresses cleanly across ratings", () => {
    const t0 = new Date("2026-12-09T12:00:00Z");
    const card = { repetitionCount: 1, intervalDays: 1, easeFactor: 2.5 };

    const preview = getSM2IntervalPreview(card, t0);
    const goodResult = calculateSM2(card, "good", t0);
    const againResult = calculateSM2(card, "again", t0);

    expect(preview.good.intervalDays).toBe(goodResult.intervalDays);
    expect(preview.good.intervalDays).toBe(6);
    expect(preview.again.intervalDays).toBe(againResult.intervalDays);
    expect(preview.again.intervalDays).toBe(1);
    expect(goodResult.repetitionCount).toBe(2);
    expect(againResult.repetitionCount).toBe(0);
  });

  it("CI Quality Gate: GitHub Actions workflow includes dedicated E2E quality gate job", () => {
    const ciSrc = fs.readFileSync(
      path.resolve(process.cwd(), ".github/workflows/ci.yml"),
      "utf8"
    );
    expect(ciSrc).toContain("e2e:");
    expect(ciSrc).toContain("pnpm test:e2e");
    expect(ciSrc).toContain("pnpm test:e2e:learning-loop");
  });
});
