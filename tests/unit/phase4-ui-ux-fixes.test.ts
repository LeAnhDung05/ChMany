import { describe, expect, it } from "vitest";
import { isSidebarItemActive } from "@/components/layout/Sidebar";
import { getFourSkillBank } from "@/lib/skills/four-skills-bank";
import { buildMeaningHint } from "@/lib/vocabulary/vocabulary-ui-helpers";
import { SEED_LESSONS } from "@/lib/db/seed-data";
import type { VocabularyItem } from "@/types";

describe("Phase 4 UI/UX & Functional Bug Fixes", () => {
  describe("Sidebar active route segment matching", () => {
    it("does not highlight /learn when visiting /learning-loop", () => {
      expect(isSidebarItemActive("/learning-loop", "/learn")).toBe(false);
      expect(isSidebarItemActive("/learning-loop", "/learning-loop")).toBe(true);
      expect(isSidebarItemActive("/learning-loop/step-2", "/learning-loop")).toBe(true);
    });

    it("matches exact segments and nested subroutes cleanly", () => {
      expect(isSidebarItemActive("/learn", "/learn")).toBe(true);
      expect(isSidebarItemActive("/learn/german", "/learn")).toBe(true);
      expect(isSidebarItemActive("/exams/exam_hsk1_mock", "/exams")).toBe(true);
      expect(isSidebarItemActive("/exam-history", "/exams")).toBe(false);
      expect(isSidebarItemActive("/courses/course_de_a1", "/courses")).toBe(true);
      expect(isSidebarItemActive("/dashboard", "/dashboard")).toBe(true);
      expect(isSidebarItemActive("/dashboard/settings", "/dashboard")).toBe(false);
    });
  });

  describe("4-Skill Bank HSK 5 sentence reorder & HSK 6 writing passage", () => {
    it("exposes deterministically shuffled word chunks for HSK 5 writing sentence_order tasks", () => {
      const hsk5Writing = getFourSkillBank("zh", "writing", "HSK 5");
      const reorderTask = hsk5Writing.find((t) => t.id === "bank_q_q_hsk20_5_w1");

      expect(reorderTask).toBeDefined();
      expect(reorderTask?.taskKind).toBe("open_response");
      expect(Array.isArray(reorderTask?.options)).toBe(true);
      expect(reorderTask?.options?.length).toBeGreaterThanOrEqual(4);
      // Shuffled order must not equal the raw joined answer string
      expect(reorderTask?.options?.join("")).not.toBe(reorderTask?.correctAnswer);
      // Deterministic across repeated calls
      const repeat = getFourSkillBank("zh", "writing", "HSK 5").find(
        (t) => t.id === "bank_q_q_hsk20_5_w1"
      );
      expect(repeat?.options).toEqual(reorderTask?.options);
    });

    it("preserves passageText for HSK 6 writing summary tasks", () => {
      const hsk6Writing = getFourSkillBank("zh", "writing", "HSK 6");
      const summaryTask = hsk6Writing.find((t) => t.id === "bank_q_q_hsk20_6_w1");

      expect(summaryTask).toBeDefined();
      expect(summaryTask?.passageText).toBeTruthy();
      expect((summaryTask?.passageText ?? "").length).toBeGreaterThan(20);
    });
  });

  describe("Natural Vietnamese vocabulary meaning hints", () => {
    const sampleFather: VocabularyItem = {
      id: "voc_de_vater_test",
      languageCode: "de",
      word: "der Vater",
      lemma: "Vater",
      deArticle: "der",
      partOfSpeech: "noun",
      topic: "Gia đình",
      levelCode: "A1",
      translationVi: "Người Cha",
      exampleSentence: "Mein Vater arbeitet als Ingenieur.",
      exampleTranslationVi: "Cha tôi làm kỹ sư.",
    };

    it("skips generic Vietnamese classifiers on stage 0 hints", () => {
      const hint0 = buildMeaningHint(sampleFather, 0);
      expect(hint0).toContain("Danh từ");
      expect(hint0).toContain("Chủ đề: Gia đình");
      expect(hint0).toContain('"C..."');
      expect(hint0).not.toContain('"N..."');
    });

    it("provides masked structure with example context on stage 1 and partial reveal on stage 2", () => {
      const hint1 = buildMeaningHint(sampleFather, 1);
      expect(hint1).toContain("Khung nghĩa:");
      expect(hint1).toContain("Cha tôi làm kỹ sư.");

      const hint2 = buildMeaningHint(sampleFather, 2);
      expect(hint2).toContain("Gợi ý sát đáp án:");
    });
  });

  describe("Course unit lesson numbering consistency", () => {
    it("starts numbered units at Bài 1 and has no duplicate Bài N titles inside any unit", () => {
      const byUnit = new Map<string, typeof SEED_LESSONS>();
      for (const lesson of SEED_LESSONS) {
        const list = byUnit.get(lesson.unitId) ?? [];
        list.push(lesson);
        byUnit.set(lesson.unitId, list);
      }

      for (const [, unitLessons] of byUnit.entries()) {
        const sorted = [...unitLessons].sort((a, b) => a.orderIndex - b.orderIndex);
        const seenPrefixes = new Set<string>();

        for (const lesson of sorted) {
          const match = lesson.titleVi.match(/^(Bài\s+\d+)\s*:/i);
          if (!match) continue;
          const prefix = match[1].toLowerCase();
          expect(seenPrefixes.has(prefix)).toBe(false);
          seenPrefixes.add(prefix);
        }

        const firstMatch = sorted[0]?.titleVi.match(/^Bài\s+(\d+)\s*:/i);
        if (firstMatch && sorted[0]?.orderIndex === 1) {
          expect(Number(firstMatch[1])).toBe(1);
        }
      }
    });
  });
});
