import { describe, expect, it } from "vitest";
import { repository } from "@/lib/db/repository";
import { getWave1Catalog } from "@/lib/curriculum/wave1-curriculum";

describe("Wave 1 learner repository integration", () => {
  const catalog = getWave1Catalog();

  it("serves framework-separated course detail and lesson blocks", async () => {
    const hskCourses = await repository.getCourses("zh", undefined, "hsk_3_0");
    expect(hskCourses.map((course) => course.levelCode).sort()).toEqual(["1", "2"]);

    const course = await repository.getCourseById(catalog.courses.find((item) => item.levelCode === "1" && item.frameworkId === "hsk_3_0")!.id);
    expect(course?.units).toHaveLength(2);
    expect(course?.units.flatMap((unit) => unit.lessons || [])).toHaveLength(2);
    expect(course?.units.flatMap((unit) => unit.lessons || []).every((lesson) => lesson.frameworkId === "hsk_3_0" && lesson.blocks?.length)).toBe(true);
  });

  it("filters vocabulary and grammar by Chinese framework and level", async () => {
    const tocflLevel2 = await repository.getVocabulary({ language: "zh", frameworkId: "tocfl", levelCode: "2" });
    expect(tocflLevel2).toHaveLength(10);
    expect(tocflLevel2.every((item) => item.frameworkId === "tocfl" && item.levelCode === "2")).toBe(true);

    const hskLevel1Grammar = await repository.getGrammarTopics("zh", "1", "hsk_3_0");
    expect(hskLevel1Grammar).toHaveLength(2);
    expect(hskLevel1Grammar.every((item) => item.frameworkId === "hsk_3_0")).toBe(true);
  });

  it("makes lesson questions available to framework-filtered practice without publishing them", async () => {
    const questions = await repository.getQuestions({ language: "zh", frameworkId: "hsk_3_0", level: "1" });
    const lessonQuestions = questions.filter((question) => Boolean(question.lessonId));
    expect(lessonQuestions).toHaveLength(7);
    expect(lessonQuestions.every((question) => question.lessonId && question.frameworkId === "hsk_3_0" && !question.isPublished)).toBe(true);
  });

  it("limits the SRS queue to the selected framework and level", async () => {
    const queue = await repository.getSrsQueue("wave1-test-user", "zh", "tocfl", "2");
    expect(queue.length).toBeGreaterThan(0);
    expect(queue.every((review) => review.vocabulary?.frameworkId === "tocfl" && review.vocabulary.levelCode === "2")).toBe(true);
  });
});
