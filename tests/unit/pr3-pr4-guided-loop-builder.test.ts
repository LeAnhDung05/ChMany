import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { getBeginnerSteps } from "@/lib/curriculum/beginner-path";
import {
  buildPayloadFromBeginnerStep,
  buildPayloadFromLesson,
} from "@/lib/learning-loop/step-content-builder";
import { repository } from "@/lib/db/repository";
import { siteConfig } from "@/config/site";
import type { Lesson } from "@/types";

describe("PR-3 & PR-4: Guided Step Content Builder & Hybrid Navigation", () => {
  it("builds valid 5-step payloads for all 12 German and 12 Chinese Beginner Steps with strict language separation", () => {
    for (const lang of ["de", "zh"] as const) {
      const steps = getBeginnerSteps(lang);
      expect(steps).toHaveLength(12);

      for (const step of steps) {
        const payload = buildPayloadFromBeginnerStep(step);
        expect(payload.languageCode).toBe(lang);
        expect(payload.contentType).toBe("beginner_step");
        expect(payload.contentRef).toBe(step.id);
        expect(payload.freeLearningHref).toBe(`/beginner?lang=${lang}`);
        expect(payload.learn.items.length).toBeGreaterThan(0);
        expect(payload.listen.lines.length).toBeGreaterThan(0);
        expect(payload.understand.coreRuleVi.length).toBeGreaterThan(10);
        expect(payload.practice.questions.length).toBeGreaterThan(0);
        expect(payload.recall.fallbackCards.length).toBeGreaterThan(0);
      }
    }
  });

  it("builds valid 5-step payloads from published lessons and handles sparse lessons gracefully", async () => {
    const deLesson = await repository.getLessonById("lesson_de_hello");
    expect(deLesson).not.toBeNull();
    if (deLesson) {
      const payload = buildPayloadFromLesson(deLesson, "de");
      expect(payload.contentType).toBe("lesson");
      expect(payload.freeLearningHref).toBe("/lessons/lesson_de_hello");
      expect(payload.learn.items.length).toBeGreaterThanOrEqual(3);
      expect(payload.listen.lines.length).toBeGreaterThanOrEqual(2);
      expect(payload.practice.questions.length).toBeGreaterThanOrEqual(1);
      expect(payload.recall.fallbackCards.length).toBeGreaterThanOrEqual(3);
    }

    const sparseLesson: Lesson = {
      id: "lesson_sparse_test",
      unitId: "unit_test",
      titleVi: "Bài học chỉ có hội thoại",
      estimatedMinutes: 10,
      orderIndex: 1,
      isPublished: true,
      blocks: [
        {
          id: "blk_1",
          lessonId: "lesson_sparse_test",
          blockType: "dialogue",
          orderIndex: 1,
          content: {
            title: "Hội thoại ngắn",
            lines: [
              { speaker: "A", text: "Guten Morgen!", translationVi: "Chào buổi sáng!" },
              { speaker: "B", text: "Wie geht es Ihnen?", translationVi: "Ngài có khỏe không?" },
            ],
          },
        },
      ],
    };

    const sparsePayload = buildPayloadFromLesson(sparseLesson, "de");
    expect(sparsePayload.learn.items).toHaveLength(2);
    expect(sparsePayload.listen.lines).toHaveLength(2);
    expect(sparsePayload.understand.coreRuleVi.length).toBeGreaterThan(10);
    expect(sparsePayload.recall.fallbackCards).toHaveLength(2);
  });

  it("exposes /learning-loop and /roleplay in streamlined Hybrid navigation while preserving middleware protection", () => {
    const hrefs = siteConfig.nav.student.map((item) => item.href);
    expect(hrefs).toContain("/learning-loop");
    expect(hrefs).toContain("/dashboard");
    expect(hrefs).toContain("/courses");
    expect(hrefs).toContain("/roleplay");
    expect(hrefs).toContain("/vocabulary");
    expect(hrefs).toContain("/practice");
    expect(hrefs).toContain("/exams");

    const middlewareSrc = fs.readFileSync(
      path.resolve(process.cwd(), "src/middleware.ts"),
      "utf8"
    );
    expect(middlewareSrc).toContain('"/learning-loop"');
    expect(middlewareSrc).toContain('"/beginner"');
    expect(middlewareSrc).toContain('"/roleplay"');
  });
});
