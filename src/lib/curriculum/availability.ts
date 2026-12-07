import type { Course, CourseUnit, Lesson } from "@/types";

export type CurriculumAvailability = "AVAILABLE" | "LIMITED" | "COMING_SOON";

export function getCurriculumAvailability(input: {
  publishedCourseCount: number;
  publishedLessonCount: number;
  editoriallyApproved?: boolean;
}): CurriculumAvailability {
  if (input.publishedCourseCount <= 0 || input.publishedLessonCount <= 0) return "COMING_SOON";
  return input.editoriallyApproved ? "AVAILABLE" : "LIMITED";
}

export function getLevelAvailability(
  levelId: string,
  courses: Course[],
  units: CourseUnit[],
  lessons: Lesson[]
): CurriculumAvailability {
  const publishedCourses = courses.filter((course) => course.levelId === levelId && course.isPublished);
  const publishedCourseIds = new Set(publishedCourses.map((course) => course.id));
  const publishedUnitIds = new Set(
    units.filter((unit) => publishedCourseIds.has(unit.courseId)).map((unit) => unit.id)
  );
  const publishedLessonCount = lessons.filter(
    (lesson) => lesson.isPublished && publishedUnitIds.has(lesson.unitId)
  ).length;

  const editoriallyApproved = publishedCourses.some(
    (course) =>
      course.editorialStatus === undefined ||
      course.editorialStatus === "approved" ||
      course.editorialStatus === "published"
  );

  return getCurriculumAvailability({
    publishedCourseCount: publishedCourses.length,
    publishedLessonCount,
    editoriallyApproved,
  });
}
