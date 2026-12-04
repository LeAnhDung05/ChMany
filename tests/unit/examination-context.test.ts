import { describe, expect, it } from "vitest";
import { repository } from "@/lib/db/repository";

describe("examination route filters", () => {
  it("filters by language and selected level", async () => {
    const exams = await repository.getExaminations("zh", undefined, "HSK 1");

    expect(exams.map((exam) => exam.id)).toEqual(["exam_hsk1_mock"]);
    expect(exams.every((exam) => exam.languageCode === "zh" && exam.levelCode === "HSK 1")).toBe(true);
  });

  it("filters by framework and level", async () => {
    const exams = await repository.getExaminations("zh", "tocfl", "Band A (Level 1-2)");

    expect(exams.map((exam) => exam.id)).toEqual(["exam_tocfl_band_a_mock"]);
  });

  it("does not expose unpublished HSK 3 and 4 exams to learners", async () => {
    const exams = await repository.getPublishedExaminations("zh", "hsk_legacy");
    const levels = exams.map((exam) => exam.levelCode);

    expect(levels).toContain("HSK 1");
    expect(levels).toContain("HSK 2");
    expect(levels).not.toContain("HSK 3");
    expect(levels).not.toContain("HSK 4");
    expect(exams.every((exam) => exam.isPublished)).toBe(true);
  });

  it("keeps unpublished exams visible to content administrators", async () => {
    const exams = await repository.getExaminations("zh", "hsk_legacy", "HSK 3");

    expect(exams.map((exam) => exam.id)).toContain("exam_hsk3_mock");
  });

  it("preserves invalid empty framework values as a filter that matches no exams", async () => {
    const exams = await repository.getExaminations("zh", "", "HSK 1");

    expect(exams).toEqual([]);
  });

  it("preserves an invalid empty level value as a filter that matches no exams", async () => {
    const exams = await repository.getExaminations("zh", "hsk_legacy", "");

    expect(exams).toEqual([]);
  });

  it("treats the old HSK route name as the legacy HSK framework", async () => {
    const exams = await repository.getExaminations("zh", "hsk", "HSK 1");

    expect(exams.map((exam) => exam.id)).toEqual(["exam_hsk1_mock"]);
  });

  it("does not return another language when a level is selected", async () => {
    const exams = await repository.getExaminations("de", undefined, "HSK 1");

    expect(exams).toEqual([]);
  });
});
