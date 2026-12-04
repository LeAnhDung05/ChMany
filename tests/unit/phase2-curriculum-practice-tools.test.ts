import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  getAvatarPaletteClass,
  getVietnameseInitials,
} from "@/lib/utils/avatar-initials";
import {
  PHASE2_EXPANSION_LESSONS,
  PHASE2_EXPANSION_UNITS,
} from "@/lib/db/phase2-curriculum-data";
import { repository } from "@/lib/db/repository";
import { mergeCatalogCollections } from "@/lib/db/supabase-catalog-bridge";
import { toCatalogUuid } from "@/lib/db/slug-uuid";
import {
  generatePracticeSession,
  getAvailablePracticeTopics,
  PRACTICE_MODES,
} from "@/services/practice/practice-generator";

describe("Phase 2 — Section VIII: Vietnamese Multi-Word Avatar Initials", () => {
  it("extracts full Vietnamese initials preserving diacritics", () => {
    expect(getVietnameseInitials("Lê Anh Dũng")).toBe("LAD");
    expect(getVietnameseInitials("Đặng Hoàng Bảo")).toBe("ĐHB");
    expect(getVietnameseInitials("Nguyễn Thị Minh Anh")).toBe("NMA");
    expect(getVietnameseInitials("Trần Thảo")).toBe("TT");
    expect(getVietnameseInitials("Hùng")).toBe("HÙ");
  });

  it("handles extra whitespace, email fallback, and empty fallback", () => {
    expect(getVietnameseInitials("   Lê   Anh   Dũng  ")).toBe("LAD");
    expect(getVietnameseInitials("", "dung.le@example.com")).toBe("DL");
    expect(getVietnameseInitials("", "chmany@example.com")).toBe("CH");
    expect(getVietnameseInitials(null, null)).toBe("HV");
  });

  it("returns deterministic avatar palette class", () => {
    const clsA = getAvatarPaletteClass("Lê Anh Dũng");
    const clsB = getAvatarPaletteClass("Lê Anh Dũng");
    expect(clsA).toBe(clsB);
    expect(clsA).toContain("bg-");
  });
});

describe("Phase 2 — Section IV: Topic Curriculum Expansion & CMS Bridge", () => {
  it("loads 4 new units and 12 rich lessons (6 DE B1-B2 + 6 ZH HSK 3-4 / TOCFL B)", () => {
    expect(PHASE2_EXPANSION_UNITS).toHaveLength(4);
    expect(PHASE2_EXPANSION_LESSONS).toHaveLength(12);

    const deLessons = PHASE2_EXPANSION_LESSONS.filter((l) => l.languageCode === "de");
    const zhLessons = PHASE2_EXPANSION_LESSONS.filter((l) => l.languageCode === "zh");
    expect(deLessons).toHaveLength(6);
    expect(zhLessons).toHaveLength(6);

    expect(zhLessons.some((l) => l.frameworkId === "tocfl")).toBe(true);
    expect(deLessons.every((l) => l.frameworkId === "cefr")).toBe(true);
  });

  it("enforces zero duplicate IDs and valid multi-block structure in every lesson", () => {
    const unitIds = new Set(PHASE2_EXPANSION_UNITS.map((u) => u.id));
    expect(unitIds.size).toBe(PHASE2_EXPANSION_UNITS.length);

    const lessonIds = new Set(PHASE2_EXPANSION_LESSONS.map((l) => l.id));
    expect(lessonIds.size).toBe(PHASE2_EXPANSION_LESSONS.length);

    const blockIds = new Set<string>();
    for (const lesson of PHASE2_EXPANSION_LESSONS) {
      const blocks = lesson.blocks ?? [];
      expect(blocks.length).toBeGreaterThanOrEqual(9);
      expect(lesson.topicSlug).toBeTruthy();
      expect((lesson.skillTags ?? []).length).toBeGreaterThanOrEqual(2);
      expect(lesson.reviewSummaryVi).toBeTruthy();

      const vocabBlock = blocks.find((b) => b.blockType === "vocabulary_spotlight");
      expect(vocabBlock).toBeDefined();
      const words = (vocabBlock?.content.words as Array<Record<string, unknown>>) ?? [];
      expect(words.length).toBeGreaterThanOrEqual(6);

      const grammarBlock = blocks.find((b) => b.blockType === "grammar_breakdown");
      expect(grammarBlock).toBeDefined();

      const dialogueBlock = blocks.find((b) => b.blockType === "dialogue");
      expect(dialogueBlock).toBeDefined();
      const lines = (dialogueBlock?.content.lines as Array<Record<string, unknown>>) ?? [];
      expect(lines.length).toBeGreaterThanOrEqual(6);

      const exercises = blocks.filter((b) => b.blockType === "exercise_embed");
      expect(exercises.length).toBeGreaterThanOrEqual(3);
      for (const ex of exercises) {
        const options = ex.content.options as string[];
        const correct = ex.content.correctAnswer as string;
        expect(Array.isArray(options)).toBe(true);
        expect(options.length).toBeGreaterThanOrEqual(3);
        expect(options).toContain(correct);
        expect(String(ex.content.explanationVi || "").length).toBeGreaterThan(10);
      }

      for (const b of blocks) {
        expect(blockIds.has(b.id)).toBe(false);
        blockIds.add(b.id);
      }
    }
  });

  it("integrates all 12 new lessons cleanly into repository with strict DE/ZH separation", async () => {
    for (const lesson of PHASE2_EXPANSION_LESSONS) {
      const found = await repository.getLessonById(lesson.id);
      expect(found).toBeDefined();
      expect(found?.id).toBe(lesson.id);
    }

    const deB2Course = await repository.getCourseById("course_de_b2_professional");
    expect(deB2Course).not.toBeNull();
    expect(deB2Course?.units.some((u) => u.id === "unit_de_b2_3")).toBe(true);
    const deB2Lessons = deB2Course?.units.flatMap((u) => u.lessons ?? []) ?? [];
    expect(deB2Lessons.some((l) => l.id === "lesson_de_b2_p2_1")).toBe(true);
    expect(deB2Lessons.every((l) => (l.languageCode ?? "de") === "de")).toBe(true);

    const zhTocflBCourse = await repository.getCourseById("course_zh_tocfl_band_b");
    expect(zhTocflBCourse).not.toBeNull();
    const zhTocflBLessons = zhTocflBCourse?.units.flatMap((u) => u.lessons ?? []) ?? [];
    expect(zhTocflBLessons.some((l) => l.id === "lesson_zh_tocfl_b_p2_1")).toBe(true);
    expect(zhTocflBLessons.every((l) => (l.languageCode ?? "zh") === "zh")).toBe(true);
  });

  it("merges Supabase CMS records without clobbering undefined optional fields or local blocks", () => {
    const localLesson = PHASE2_EXPANSION_LESSONS[0];
    const dbOverlay = [
      {
        ...localLesson,
        titleVi: "Updated CMS Title",
        topicSlug: undefined,
        skillTags: undefined,
        blocks: [],
      },
    ];
    const merged = mergeCatalogCollections([localLesson], dbOverlay);
    expect(merged).toHaveLength(1);
    expect(merged[0].titleVi).toBe("Updated CMS Title");
    expect(merged[0].topicSlug).toBe(localLesson.topicSlug);
    expect(merged[0].skillTags).toEqual(localLesson.skillTags);
    expect((merged[0].blocks ?? []).length).toBe((localLesson.blocks ?? []).length);
  });
});

describe("Phase 2 — Section V: Practice Center 12-Mode Multi-Axis Generator", () => {
  it("exposes 12+ practice modes including true_false and vocab_matching", () => {
    expect(PRACTICE_MODES.length).toBeGreaterThanOrEqual(12);
    expect(PRACTICE_MODES.some((m) => m.id === "true_false")).toBe(true);
    expect(PRACTICE_MODES.some((m) => m.id === "vocab_matching")).toBe(true);
  });

  it("generates full-pool DE B2 & ZH HSK 3/4 sessions with true_false and vocab_matching", () => {
    const deTf = generatePracticeSession({
      language: "de",
      mode: "true_false",
      levelCode: "B2",
      count: 6,
    });
    expect(deTf.length).toBeGreaterThanOrEqual(5);
    expect(deTf.every((q) => q.languageCode === "de")).toBe(true);
    expect(deTf.every((q) => (q.options ?? []).length === 2)).toBe(true);

    const zhMatch = generatePracticeSession({
      language: "zh",
      mode: "vocab_matching",
      levelCode: "HSK 3",
      count: 6,
    });
    expect(zhMatch.length).toBeGreaterThanOrEqual(5);
    expect(zhMatch.every((q) => q.languageCode === "zh")).toBe(true);
    expect(zhMatch.every((q) => (q.options ?? []).includes(q.correctAnswer))).toBe(true);
  });

  it("returns distinct topic lists per language and supports difficulty filter", () => {
    const deTopics = getAvailablePracticeTopics("de");
    const zhTopics = getAvailablePracticeTopics("zh");
    expect(deTopics.length).toBeGreaterThanOrEqual(10);
    expect(zhTopics.length).toBeGreaterThanOrEqual(10);

    const deAdvanced = generatePracticeSession({
      language: "de",
      levelCode: "B2",
      mode: "vocab_recognition",
      difficulty: "advanced",
      count: 8,
    });
    expect(deAdvanced.length).toBeGreaterThanOrEqual(6);
    expect(deAdvanced.every((q) => q.languageCode === "de")).toBe(true);
  });
});

describe("Phase 2 — Migrations 023 & 024 Safety & FK Integrity", () => {
  it("Migration 023 defines additive columns, user_dictionary_history RLS, NOTIFY pgrst, and rollback guide", () => {
    const sql = fs.readFileSync(
      path.join(process.cwd(), "supabase/migrations/023_phase2_curriculum_and_lookup.sql"),
      "utf8"
    );
    expect(sql).toContain("ADD COLUMN IF NOT EXISTS topic_slug");
    expect(sql).toContain("ADD COLUMN IF NOT EXISTS skill_tags");
    expect(sql).toContain("CREATE TABLE IF NOT EXISTS public.user_dictionary_history");
    expect(sql).toContain("ENABLE ROW LEVEL SECURITY");
    expect(sql).toContain("Users can read own dictionary history");
    expect(sql).toContain("Users can insert own dictionary history");
    expect(sql).toContain("Users can delete own dictionary history");
    expect(sql).toContain("NOTIFY pgrst, 'reload schema'");
    expect(sql).toContain("ROLLBACK GUIDE");
  });

  it("Migration 024 seeds all 4 units, 12 lessons, and deterministic UUIDv5 keys matching toCatalogUuid", () => {
    const sql = fs.readFileSync(
      path.join(process.cwd(), "supabase/migrations/024_seed_phase2_curriculum.sql"),
      "utf8"
    );
    for (const unit of PHASE2_EXPANSION_UNITS) {
      expect(sql).toContain(`'${toCatalogUuid("unit", unit.id)}'::uuid`);
      expect(sql).toContain(`'${unit.id}'`);
    }
    for (const lesson of PHASE2_EXPANSION_LESSONS) {
      expect(sql).toContain(`'${toCatalogUuid("lesson", lesson.id)}'::uuid`);
      expect(sql).toContain(`'${lesson.id}'`);
    }
    expect(sql).toContain("ON CONFLICT (id) DO UPDATE SET");
    expect(sql).toContain("NOTIFY pgrst, 'reload schema'");
    expect(sql).toContain("ROLLBACK GUIDE");
  });
});
