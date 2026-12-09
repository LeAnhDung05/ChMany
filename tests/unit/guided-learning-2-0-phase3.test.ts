import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { calculateSM2, formatSm2IntervalVi, getSM2IntervalPreview } from "@/services/srs/sm2";

describe("Phase 3 — Guided Learning 2.0, Accurate SM-2 Recall & Lesson Player Persistence", () => {
  describe("P1 #5: Real SM-2 Interval Previews (No Hardcoded Recall Labels)", () => {
    it("computes exact interval previews matching calculateSM2 across new, learning, and mature cards", () => {
      const now = new Date("2026-12-09T12:00:00Z");

      const newCard = { repetitionCount: 0, intervalDays: 0, easeFactor: 2.5 };
      const newPreview = getSM2IntervalPreview(newCard, now);
      expect(newPreview.again.intervalDays).toBe(calculateSM2(newCard, "again", now).intervalDays);
      expect(newPreview.hard.intervalDays).toBe(calculateSM2(newCard, "hard", now).intervalDays);
      expect(newPreview.good.intervalDays).toBe(calculateSM2(newCard, "good", now).intervalDays);
      expect(newPreview.easy.intervalDays).toBe(calculateSM2(newCard, "easy", now).intervalDays);
      expect(newPreview.easy.labelVi).toBe("3 ngày");

      const matureCard = { repetitionCount: 3, intervalDays: 6, easeFactor: 2.5 };
      const maturePreview = getSM2IntervalPreview(matureCard, now);
      expect(maturePreview.again.intervalDays).toBe(1);
      expect(maturePreview.hard.intervalDays).toBe(calculateSM2(matureCard, "hard", now).intervalDays);
      expect(maturePreview.good.intervalDays).toBe(calculateSM2(matureCard, "good", now).intervalDays);
      expect(maturePreview.easy.intervalDays).toBe(calculateSM2(matureCard, "easy", now).intervalDays);
      expect(maturePreview.good.intervalDays).toBeGreaterThan(maturePreview.hard.intervalDays);
      expect(maturePreview.easy.intervalDays).toBeGreaterThan(maturePreview.good.intervalDays);
    });

    it("formats Vietnamese SM-2 intervals clearly for days and months", () => {
      expect(formatSm2IntervalVi(1)).toBe("1 ngày");
      expect(formatSm2IntervalVi(6)).toBe("6 ngày");
      expect(formatSm2IntervalVi(60)).toBe("2 tháng");
    });

    it("removes hardcoded RecallStep interval strings and enforces SM-2 preview + dedupe + mistake priority", () => {
      const recallSrc = fs.readFileSync(
        path.resolve(process.cwd(), "src/components/learning-loop/steps/RecallStep.tsx"),
        "utf8"
      );
      expect(recallSrc).toContain("getSM2IntervalPreview");
      expect(recallSrc).toContain("useMistakeNotebookStore");
      expect(recallSrc).toContain("ratedVocabIds");
      expect(recallSrc).not.toContain('sub: "< 1 ngày"');
      expect(recallSrc).not.toContain('sub: "1–2 ngày"');
      expect(recallSrc).not.toContain('sub: "3–5 ngày"');
      expect(recallSrc).not.toContain('sub: "7+ ngày"');
    });
  });

  describe("Guided Learning 2.0 Steps (Learn, Listen, Practice) & Lesson Player Resume", () => {
    it("supports slow audio mode and honest TTS fallback state in ListenStep", () => {
      const listenSrc = fs.readFileSync(
        path.resolve(process.cwd(), "src/components/learning-loop/steps/ListenStep.tsx"),
        "utf8"
      );
      expect(listenSrc).toContain("listen-slow-toggle");
      expect(listenSrc).toContain("listen-tts-fallback-banner");
      expect(listenSrc).toContain("0.72");
    });

    it("chunks vocabulary into bite-sized groups and color-codes German articles in LearnStep", () => {
      const learnSrc = fs.readFileSync(
        path.resolve(process.cwd(), "src/components/learning-loop/steps/LearnStep.tsx"),
        "utf8"
      );
      expect(learnSrc).toContain("CHUNK_SIZE = 4");
      expect(learnSrc).toContain("articleBadgeStyle");
    });

    it("defaults Lesson Player to Focus mode and flushes partial progress reliably on navigation/visibility change", () => {
      const hookSrc = fs.readFileSync(
        path.resolve(process.cwd(), "src/hooks/use-lesson-player.ts"),
        "utf8"
      );
      expect(hookSrc).toContain("flushPendingPartialSync");
      expect(hookSrc).toContain("visibilitychange");
      expect(hookSrc).toContain("syncFocusStep");

      const pageSrc = fs.readFileSync(
        path.resolve(process.cwd(), "src/app/(student)/lessons/[lessonId]/page.tsx"),
        "utf8"
      );
      expect(pageSrc).toContain('useState<StudyMode>("focus")');
      expect(pageSrc).toContain("syncFocusStep");
    });
  });
});
