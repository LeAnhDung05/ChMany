import { describe, it, expect } from "vitest";
import { repository } from "@/lib/db/repository";
import { getWave1Catalog } from "@/lib/curriculum/wave1-curriculum";

describe("Course Catalog & Wave 1 Production Content Verification", () => {
  const wave1 = getWave1Catalog();

  it("1. Sáu khóa học chuẩn hóa Wave 1 nằm đầy đủ trong canonical repository", async () => {
    const courses = await repository.getCourses();
    const wave1Ids = [
      "22000000-0000-4000-8000-000000000001", // German A1
      "22000000-0000-4000-8000-000000000002", // German A2
      "22000000-0000-4000-8000-000000000003", // HSK 3.0 Level 1
      "22000000-0000-4000-8000-000000000004", // HSK 3.0 Level 2
      "22000000-0000-4000-8000-000000000005", // TOCFL Level 1
      "22000000-0000-4000-8000-000000000006", // TOCFL Level 2
    ];

    for (const cid of wave1Ids) {
      const found = courses.find((c) => c.id === cid);
      expect(found).toBeDefined();
      expect(found?.titleVi).toBeTruthy();
    }
  });

  it("2. Phân biệt độc lập giữa HSK 3.0, HSK Legacy và TOCFL Level 1 vs Level 2", async () => {
    const hsk3Courses = await repository.getCourses("zh", undefined, "hsk_3_0");
    const hskLegacyCourses = await repository.getCourses("zh", undefined, "hsk_legacy");
    const tocflCourses = await repository.getCourses("zh", undefined, "tocfl");

    expect(hsk3Courses.length).toBeGreaterThanOrEqual(2);
    expect(hskLegacyCourses.length).toBeGreaterThanOrEqual(2);
    expect(tocflCourses.length).toBeGreaterThanOrEqual(2);

    // HSK 3.0 is not merged into HSK Legacy
    hsk3Courses.forEach((c) => {
      expect(c.frameworkId).toBe("hsk_3_0");
    });
    hskLegacyCourses.forEach((c) => {
      expect(c.frameworkId).toBe("hsk_legacy");
    });

    // TOCFL Level 1 and Level 2 are distinct courses
    const tocfl1 = tocflCourses.find((c) => c.id === "22000000-0000-4000-8000-000000000005");
    const tocfl2 = tocflCourses.find((c) => c.id === "22000000-0000-4000-8000-000000000006");
    expect(tocfl1).toBeDefined();
    expect(tocfl2).toBeDefined();
    expect(tocfl1?.levelCode).toBe("1");
    expect(tocfl2?.levelCode).toBe("2");
    expect(tocfl1?.id).not.toBe(tocfl2?.id);
  });

  it("3. Các khóa học có module và bài học thực tế hợp lệ", async () => {
    const allUnits = repository.getAllUnits();
    const allLessons = repository.getAllLessons();

    const deA1 = await repository.getCourseById("22000000-0000-4000-8000-000000000001");
    expect(deA1?.units.length).toBe(4);
    const deA1Lessons = deA1?.units.flatMap((u) => u.lessons || []) || [];
    expect(deA1Lessons.length).toBe(5);

    const deA2 = await repository.getCourseById("22000000-0000-4000-8000-000000000002");
    expect(deA2?.units.length).toBe(2);

    const hsk3L1 = await repository.getCourseById("22000000-0000-4000-8000-000000000003");
    expect(hsk3L1?.units.length).toBe(2);

    const hsk3L2 = await repository.getCourseById("22000000-0000-4000-8000-000000000004");
    expect(hsk3L2?.units.length).toBe(2);

    const tocflL1 = await repository.getCourseById("22000000-0000-4000-8000-000000000005");
    expect(tocflL1?.units.length).toBe(2);

    const tocflL2 = await repository.getCourseById("22000000-0000-4000-8000-000000000006");
    expect(tocflL2?.units.length).toBe(2);
  });

  it("4. Bản xem trước không tự ý chuyển thành published khi chưa được duyệt", () => {
    wave1.courses.forEach((c) => {
      expect(c.isPublished).toBe(false);
      expect(c.editorialStatus).toBe("needs_human_review");
    });
    wave1.lessons.forEach((l) => {
      expect(l.isPublished).toBe(false);
      expect(l.editorialStatus).toBe("needs_human_review");
    });
  });

  it("5. Mỗi bài học Wave 1 có đầy đủ các khối kiến thức (từ vựng, ngữ pháp, hội thoại, bài đọc, bài tập)", async () => {
    const wave1LessonIds = wave1.lessons.map((l) => l.id);
    expect(wave1LessonIds.length).toBe(15);

    for (const lid of wave1LessonIds) {
      const lesson = await repository.getLessonById(lid);
      expect(lesson).toBeDefined();
      expect(lesson?.blocks?.length).toBeGreaterThanOrEqual(6);

      const blockTypes = lesson?.blocks?.map((b) => b.blockType) || [];
      expect(blockTypes).toContain("rich_text");
      expect(blockTypes).toContain("vocabulary_spotlight");
      expect(blockTypes).toContain("grammar_breakdown");
      expect(blockTypes).toContain("exercise_embed");
      expect(blockTypes).toContain("dialogue");
      expect(blockTypes).toContain("tip");
    }
  });

  it("6. Phân lập từ vựng và ngữ pháp tuyệt đối giữa tiếng Đức và tiếng Trung, HSK và TOCFL", async () => {
    // German
    const deVocab = await repository.getVocabulary({ language: "de" });
    deVocab.forEach((v) => {
      expect(v.languageCode).toBe("de");
      expect(v.frameworkId).toBe("cefr");
    });

    // HSK 3.0
    const hsk3Vocab = await repository.getVocabulary({ language: "zh", frameworkId: "hsk_3_0" });
    hsk3Vocab.forEach((v) => {
      expect(v.languageCode).toBe("zh");
      expect(v.frameworkId).toBe("hsk_3_0");
    });

    // TOCFL
    const tocflVocab = await repository.getVocabulary({ language: "zh", frameworkId: "tocfl" });
    tocflVocab.forEach((v) => {
      expect(v.languageCode).toBe("zh");
      expect(v.frameworkId).toBe("tocfl");
    });

    // No cross contamination
    const deInZh = deVocab.some((v) => v.languageCode === "zh");
    expect(deInZh).toBe(false);

    const hskInTocfl = hsk3Vocab.some((v) => v.frameworkId === "tocfl");
    expect(hskInTocfl).toBe(false);
  });
});
