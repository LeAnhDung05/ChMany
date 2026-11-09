import { describe, expect, it } from "vitest";
import source from "../../content/wave-1/curriculum.json";
import {
  getWave1Catalog,
  getWave1Courses,
} from "@/lib/curriculum/wave1-curriculum";

describe("Wave 1 curriculum source", () => {
  const catalog = getWave1Catalog();

  it("defines six independent learner courses across the requested tracks", () => {
    expect(catalog.courses).toHaveLength(6);
    expect(catalog.units).toHaveLength(14);
    expect(catalog.courses.map((course) => `${course.frameworkId}:${course.levelCode}`).sort()).toEqual([
      "cefr:A1",
      "cefr:A2",
      "hsk_3_0:1",
      "hsk_3_0:2",
      "tocfl:1",
      "tocfl:2",
    ]);
  });

  it("gives each lesson complete original teaching and keyed practice", () => {
    expect(catalog.lessons.length).toBeGreaterThanOrEqual(12);
    for (const lesson of catalog.lessons) {
      expect(lesson.objectives?.length).toBeGreaterThanOrEqual(2);
      expect(lesson.blocks?.some((block) => block.blockType === "dialogue")).toBe(true);
      expect(lesson.blocks?.filter((block) => block.blockType === "exercise_embed").length).toBeGreaterThanOrEqual(2);
      expect(lesson.blocks?.every((block) => block.id && block.content)).toBe(true);
    }
  });

  it("keeps HSK 3.0 and the two TOCFL levels isolated in catalog queries", () => {
    expect(getWave1Courses({ languageCode: "zh", frameworkId: "hsk_3_0" }).map((course) => course.levelCode).sort()).toEqual(["1", "2"]);
    expect(getWave1Courses({ languageCode: "zh", frameworkId: "tocfl" }).map((course) => course.levelCode).sort()).toEqual(["1", "2"]);
    expect(getWave1Courses({ languageCode: "zh", frameworkId: "tocfl", levelCode: "1" })).toHaveLength(1);
    expect(getWave1Courses({ languageCode: "de" }).map((course) => course.levelCode).sort()).toEqual(["A1", "A2"]);
  });

  it("uses unique, database-safe identifiers and content metadata", () => {
    const rows = [
      ...catalog.courses,
      ...catalog.units,
      ...catalog.lessons,
      ...catalog.vocabulary,
      ...catalog.grammar,
      ...catalog.questions,
    ];
    const ids = rows.map((row) => row.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))).toBe(true);
    expect(catalog.courses.every((course) => course.editorialStatus === "needs_human_review")).toBe(true);
    expect(catalog.vocabulary.every((item) => ["original_chmany", "official_syllabus_mapping", "reference_mapping_pending_review"].includes(item.sourceOrigin || ""))).toBe(true);
  });

  it("keeps vocabulary unique within each language framework and level", () => {
    const keys = catalog.vocabulary.map((item) => `${item.frameworkId}:${item.levelCode}:${item.word.normalize("NFC")}`);
    expect(new Set(keys).size).toBe(keys.length);
    for (const item of catalog.vocabulary.filter((word) => word.languageCode === "zh")) {
      expect(item.zhPinyin).toBeTruthy();
      expect(item.zhSimplified).toBeTruthy();
      expect(item.zhTraditional).toBeTruthy();
    }
  });

  it("distinguishes HSK official mappings from TOCFL mappings pending current-standard review", () => {
    const hskMapped = catalog.vocabulary.filter((item) => item.sourceOrigin === "official_syllabus_mapping");
    const tocflPending = catalog.vocabulary.filter((item) => item.sourceOrigin === "reference_mapping_pending_review");
    expect(hskMapped).toHaveLength(21);
    expect(hskMapped.every((item) => item.frameworkId === "hsk_3_0" && item.rightsStatus === "rights_review_required_official_syllabus_mapping")).toBe(true);
    expect(tocflPending).toHaveLength(20);
    expect(tocflPending.every((item) => item.frameworkId === "tocfl" && item.rightsStatus === "rights_review_required_current_standard_mapping")).toBe(true);
    expect(catalog.vocabulary.filter((item) => item.sourceOrigin === "original_chmany").every((item) => item.rightsStatus === "original_chmany_content")).toBe(true);
  });

  it("provides at least three authored listening questions per Wave 1 level", () => {
    for (const course of catalog.courses) {
      const listeningQuestions = catalog.questions.filter((question) =>
        question.frameworkId === course.frameworkId && question.levelCode === course.levelCode && question.skill === "listening"
      );
      expect(listeningQuestions.length, `${course.frameworkId}:${course.levelCode}`).toBeGreaterThanOrEqual(3);
    }
  });

  it("keeps the TOCFL Level 2 reading answer supported by its Traditional Chinese passage", () => {
    const readingQuestion = catalog.questions.find((question) =>
      question.frameworkId === "tocfl" && question.levelCode === "2" && question.skill === "reading" && question.tags?.includes("Sở thích và cảm giác đau đầu")
    )!;

    expect(readingQuestion.passageText).toContain("看醫生");
    expect(readingQuestion.passageText).not.toContain("看医生");
    expect(readingQuestion.passageText).toContain(readingQuestion.correctAnswer as string);
  });

  it("links lesson review lists and every exercise answer to available records", () => {
    const vocabularyIds = new Set(catalog.vocabulary.map((item) => item.id));
    const questionIds = new Set(catalog.questions.map((item) => item.id));
    for (const course of source.courses) {
      for (const unit of course.units) {
        for (const lesson of unit.lessons) {
          expect(lesson.reviewVocabularyIds.every((id: string) => vocabularyIds.has(id))).toBe(true);
          for (const exercise of [lesson.grammar.exercise, ...lesson.exercises]) {
            expect(exercise.options).toContain(exercise.answer);
          }
        }
      }
    }
    expect(questionIds.size).toBe(catalog.questions.length);
  });
});
