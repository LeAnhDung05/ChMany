import { describe, expect, it } from "vitest";
import { getCurriculumAvailability } from "@/lib/curriculum/availability";

describe("getCurriculumAvailability", () => {
  it("marks levels with no published course lessons as coming soon", () => {
    expect(getCurriculumAvailability({ publishedCourseCount: 0, publishedLessonCount: 0 })).toBe("COMING_SOON");
    expect(getCurriculumAvailability({ publishedCourseCount: 1, publishedLessonCount: 0 })).toBe("COMING_SOON");
  });

  it("keeps unreviewed course material limited even when lessons exist", () => {
    expect(getCurriculumAvailability({ publishedCourseCount: 1, publishedLessonCount: 4 })).toBe("LIMITED");
  });

  it("marks content available only after editorial approval", () => {
    expect(
      getCurriculumAvailability({ publishedCourseCount: 1, publishedLessonCount: 4, editoriallyApproved: true })
    ).toBe("AVAILABLE");
  });
});
