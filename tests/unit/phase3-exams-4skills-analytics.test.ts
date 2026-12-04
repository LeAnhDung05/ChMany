import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  AI_EVALUATION_DISCLAIMER_VI,
  OFFICIAL_EXAM_BLUEPRINTS,
  SPEAKING_RUBRIC_CRITERIA,
  WRITING_RUBRIC_CRITERIA,
  findBlueprintForExam,
} from "@/lib/exams/exam-blueprints";
import {
  PHASE3_EXPANSION_EXAMINATIONS,
  PHASE3_EXPANSION_QUESTIONS,
} from "@/lib/db/phase3-exams-data";
import { repository } from "@/lib/db/repository";
import { gradeExaminationAttempt } from "@/services/scoring/scoring-engine";
import { getFourSkillBank, type FourSkillType } from "@/lib/skills/four-skills-bank";
import { buildLearnerAnalyticsReport } from "@/lib/analytics/learner-analytics-engine";
import { toCatalogUuid } from "@/lib/db/slug-uuid";
import type { LearningSummaryResponse } from "@/lib/db/browser-learning-client";
import type { ExamResult } from "@/types";

describe("Phase 3 — Section IX: Official Goethe A1-C2 & HSK 2.0/3.0 Blueprints & Rubrics", () => {
  it("defines distinct official blueprints for Goethe A1..C2 and separates HSK 2.0 from HSK 3.0", () => {
    const goetheLevels = ["A1", "A2", "B1", "B2", "C1", "C2"];
    for (const lvl of goetheLevels) {
      const bp = findBlueprintForExam("goethe", lvl);
      expect(bp).toBeDefined();
      expect(bp?.languageCode).toBe("de");
      expect(bp?.sections.length).toBeGreaterThanOrEqual(4);
    }

    // Goethe B1-C2 must support modular mode while A1-A2 are full-exam
    expect(findBlueprintForExam("goethe", "A1")?.isModular).toBe(false);
    expect(findBlueprintForExam("goethe", "B1")?.isModular).toBe(true);
    expect(findBlueprintForExam("goethe", "C2")?.isModular).toBe(true);

    // HSK 2.0 vs HSK 3.0 must have completely separate blueprints
    const hsk20L3 = findBlueprintForExam("hsk_legacy", "HSK 3");
    const hsk30L3 = findBlueprintForExam("hsk_3_0", "3");
    expect(hsk20L3).toBeDefined();
    expect(hsk30L3).toBeDefined();
    expect(hsk20L3?.id).not.toBe(hsk30L3?.id);
    expect(hsk20L3?.frameworkId).toBe("hsk_legacy");
    expect(hsk30L3?.frameworkId).toBe("hsk_3_0");

    // HSK 3.0 Level 7-9 must exist
    const hsk30L79 = findBlueprintForExam("hsk_3_0", "7-9");
    expect(hsk30L79).toBeDefined();
    expect(OFFICIAL_EXAM_BLUEPRINTS.length).toBeGreaterThanOrEqual(12);
  });

  it("defines 100-point Writing & Speaking Rubrics with explicit AI reference disclaimer", () => {
    const writingTotal = WRITING_RUBRIC_CRITERIA.reduce((sum, c) => sum + c.maxPoints, 0);
    const speakingTotal = SPEAKING_RUBRIC_CRITERIA.reduce((sum, c) => sum + c.maxPoints, 0);
    expect(writingTotal).toBe(100);
    expect(speakingTotal).toBe(100);
    expect(AI_EVALUATION_DISCLAIMER_VI).toMatch(/tham khảo/i);
    expect(AI_EVALUATION_DISCLAIMER_VI).toMatch(/Goethe-Institut/i);
  });
});

describe("Phase 3 — Section IX: Expanded 10-Exam Bank Integrity & Deterministic Scoring", () => {
  it("loads 10 new exams (5 DE Goethe A2-C2 + 5 ZH HSK 2.0/3.0) with valid points and zero duplicate IDs", () => {
    expect(PHASE3_EXPANSION_EXAMINATIONS).toHaveLength(10);

    const deExams = PHASE3_EXPANSION_EXAMINATIONS.filter((e) => e.languageCode === "de");
    const zhExams = PHASE3_EXPANSION_EXAMINATIONS.filter((e) => e.languageCode === "zh");
    expect(deExams).toHaveLength(5);
    expect(zhExams).toHaveLength(5);

    const examIds = new Set(PHASE3_EXPANSION_EXAMINATIONS.map((e) => e.id));
    expect(examIds.size).toBe(10);

    const questionIds = new Set<string>();
    for (const exam of PHASE3_EXPANSION_EXAMINATIONS) {
      expect(exam.examCode).toBeTruthy();
      expect(exam.blueprintVersion).toBeTruthy();
      expect((exam.sections ?? []).length).toBeGreaterThanOrEqual(3);

      let sumPoints = 0;
      for (const sec of exam.sections ?? []) {
        for (const q of sec.questions ?? []) {
          expect(questionIds.has(q.id)).toBe(false);
          questionIds.add(q.id);
          expect(q.languageCode).toBe(exam.languageCode);
          sumPoints += q.points ?? q.defaultPoints ?? 0;

          if (
            q.questionType === "single_choice" ||
            q.questionType === "true_false" ||
            q.questionType === "audio_choice"
          ) {
            expect(Array.isArray(q.options)).toBe(true);
            expect(q.options).toContain(q.correctAnswer);
          }
          expect(String(q.explanationVi || "").length).toBeGreaterThan(8);
        }
      }
      expect(Math.round(sumPoints)).toBe(exam.totalScore);
    }
    expect(PHASE3_EXPANSION_QUESTIONS.length).toBe(questionIds.size);
  });

  it("exposes full Goethe A1-C2 and separated HSK 2.0 / HSK 3.0 exams via repository & grades deterministically", async () => {
    const dePublished = await repository.getPublishedExaminations("de");
    const zhPublished = await repository.getPublishedExaminations("zh");

    for (const lvl of ["A1", "A2", "B1", "B2", "C1", "C2"]) {
      expect(dePublished.some((e) => e.levelCode === lvl)).toBe(true);
    }
    expect(zhPublished.some((e) => e.examFramework === "hsk_legacy" && e.levelCode === "HSK 5")).toBe(true);
    expect(zhPublished.some((e) => e.examFramework === "hsk_legacy" && e.levelCode === "HSK 6")).toBe(true);
    expect(zhPublished.some((e) => e.examFramework === "hsk_3_0" && e.levelCode === "1")).toBe(true);
    expect(zhPublished.some((e) => e.examFramework === "hsk_3_0" && e.levelCode === "3")).toBe(true);
    expect(zhPublished.some((e) => e.examFramework === "hsk_3_0" && e.levelCode === "7-9")).toBe(true);

    // Verify deterministic server grading on HSK 3.0 Level 1 exam
    const hsk30L1 = PHASE3_EXPANSION_EXAMINATIONS.find((e) => e.id === "exam_hsk30_1_mock")!;
    const allCorrectAnswers: Record<string, { studentAnswer: unknown }> = {};
    for (const sec of hsk30L1.sections ?? []) {
      for (const q of sec.questions ?? []) {
        allCorrectAnswers[q.id] = { studentAnswer: q.correctAnswer };
      }
    }
    const graded = gradeExaminationAttempt(
      hsk30L1,
      allCorrectAnswers,
      "att_p3_test",
      "user_p3_test"
    );
    expect(graded.result.isPassed).toBe(true);
    expect(graded.result.percentage).toBe(100);
    expect(graded.result.gradingStatus).toBe("complete");
  });
});

describe("Phase 3 — Section VII: 4-Skill Question Bank (>= 10 per skill per language)", () => {
  it("provides at least 10 strictly language-separated tasks for every skill in both DE and ZH", () => {
    const skills: FourSkillType[] = ["reading", "listening", "writing", "speaking"];
    for (const lang of ["de", "zh"] as const) {
      for (const skill of skills) {
        const items = getFourSkillBank(lang, skill);
        expect(items.length).toBeGreaterThanOrEqual(10);
        expect(items.every((i) => i.languageCode === lang && i.skill === skill)).toBe(true);
        const ids = new Set(items.map((i) => i.id));
        expect(ids.size).toBe(items.length);
      }
    }
  });
});

describe("Phase 3 — Section X: Real Learner Analytics Engine", () => {
  it("returns honest no_data (zero fabricated numbers) when learner has no history", () => {
    const report = buildLearnerAnalyticsReport({
      language: "de",
      summary: null,
      skillLogs: [],
      dueSrsCount: 0,
    });
    expect(report.skillMetrics.every((m) => m.averagePercentage === null && m.status === "no_data")).toBe(true);
    expect(report.strongestSkill).toBeNull();
    expect(report.weakestSkill).toBeNull();
    expect(report.examTrend).toHaveLength(0);
    expect(report.recommendations.length).toBeGreaterThanOrEqual(2);
  });

  it("computes real 4-skill metrics, strongest/weakest skill, and exam delta strictly separated by language", () => {
    const mockExamResults: ExamResult[] = [
      {
        id: "res_de_1",
        attemptId: "att_de_1",
        userId: "u1",
        examinationId: "exam_goethe_b1_mock",
        languageCode: "de",
        totalScore: 60,
        maxScore: 100,
        percentage: 60,
        isPassed: true,
        gradingStatus: "complete",
        correctCount: 6,
        incorrectCount: 4,
        unansweredCount: 0,
        sectionScores: {
          s1: { titleVi: "Lesen", skill: "reading", score: 22, maxScore: 25, percentage: 88 },
          s2: { titleVi: "Hören", skill: "listening", score: 12, maxScore: 25, percentage: 48 },
        },
        gradedAt: "2026-12-01T10:00:00Z",
      },
      {
        id: "res_de_2",
        attemptId: "att_de_2",
        userId: "u1",
        examinationId: "exam_goethe_b1_mock_v2",
        languageCode: "de",
        totalScore: 76,
        maxScore: 100,
        percentage: 76,
        isPassed: true,
        gradingStatus: "complete",
        correctCount: 8,
        incorrectCount: 2,
        unansweredCount: 0,
        sectionScores: {
          s1: { titleVi: "Lesen", skill: "reading", score: 23, maxScore: 25, percentage: 92 },
          s2: { titleVi: "Hören", skill: "listening", score: 15, maxScore: 25, percentage: 60 },
        },
        gradedAt: "2026-12-03T10:00:00Z",
      },
      // Chinese exam should NOT contaminate German analytics!
      {
        id: "res_zh_1",
        attemptId: "att_zh_1",
        userId: "u1",
        examinationId: "exam_hsk30_1_mock",
        languageCode: "zh",
        totalScore: 300,
        maxScore: 300,
        percentage: 100,
        isPassed: true,
        gradingStatus: "complete",
        correctCount: 6,
        incorrectCount: 0,
        unansweredCount: 0,
        sectionScores: {
          s1: { titleVi: "Listening", skill: "listening", score: 100, maxScore: 100, percentage: 100 },
        },
        gradedAt: "2026-12-03T12:00:00Z",
      },
    ];

    const summary = {
      examResults: mockExamResults,
      lessonProgressDetails: [],
    } as unknown as LearningSummaryResponse;

    const reportDe = buildLearnerAnalyticsReport({
      language: "de",
      summary,
      dueSrsCount: 5,
    });

    expect(reportDe.examTrend).toHaveLength(2);
    expect(reportDe.latestExamDelta).toBe(16); // 76 - 60
    expect(reportDe.strongestSkill?.skill).toBe("reading");
    expect(reportDe.strongestSkill?.averagePercentage).toBe(90);
    expect(reportDe.weakestSkill?.skill).toBe("listening");
    expect(reportDe.weakestSkill?.averagePercentage).toBe(54); // (48+60)/2, NOT contaminated by ZH 100%
    expect(reportDe.recommendations.some((r) => r.category === "srs")).toBe(true);
    expect(reportDe.recommendations.some((r) => r.id === "rec_weak_skill_listening")).toBe(true);
  });
});

describe("Phase 3 — Migrations 025 & 026 Safety & Deterministic FK Seeding", () => {
  it("Migration 025 defines additive exam metadata, user_skill_practice_logs RLS, NOTIFY pgrst, and rollback guide", () => {
    const sql = fs.readFileSync(
      path.join(process.cwd(), "supabase/migrations/025_phase3_exams_and_skill_analytics.sql"),
      "utf8"
    );
    expect(sql).toContain("ADD COLUMN IF NOT EXISTS exam_code");
    expect(sql).toContain("ADD COLUMN IF NOT EXISTS is_modular");
    expect(sql).toContain("CREATE TABLE IF NOT EXISTS public.user_skill_practice_logs");
    expect(sql).toContain("ENABLE ROW LEVEL SECURITY");
    expect(sql).toContain("Users can read own skill practice logs");
    expect(sql).toContain("Users can insert own skill practice logs");
    expect(sql).toContain("Users can delete own skill practice logs");
    expect(sql).toContain("NOTIFY pgrst, 'reload schema'");
    expect(sql).toContain("ROLLBACK GUIDE");
  });

  it("Migration 026 seeds all 10 Phase 3 exams with deterministic UUIDv5 keys matching toCatalogUuid", () => {
    const sql = fs.readFileSync(
      path.join(process.cwd(), "supabase/migrations/026_seed_phase3_examinations.sql"),
      "utf8"
    );
    for (const exam of PHASE3_EXPANSION_EXAMINATIONS) {
      expect(sql).toContain(`'${toCatalogUuid("exam", exam.id)}'::uuid`);
      expect(sql).toContain(`'${exam.id}'`);
    }
    expect(sql).toContain("ON CONFLICT (id) DO UPDATE SET");
    expect(sql).toContain("NOTIFY pgrst, 'reload schema'");
    expect(sql).toContain("ROLLBACK GUIDE");
  });
});
