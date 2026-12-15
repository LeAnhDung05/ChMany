import { expect, it } from "vitest";
import { getBeginnerSteps } from "@/lib/curriculum/beginner-path";
import { buildPayloadFromBeginnerStep, buildPayloadFromLesson } from "@/lib/learning-loop/step-content-builder";
import { repository } from "@/lib/db/repository";
import { buildQuickStartOnboardingSubmission } from "@/lib/onboarding/quick-start";

it.each(["de","zh"] as const)("uses fresh practice prompts in %s",async lang=>{
  const steps=getBeginnerSteps(lang).map(buildPayloadFromBeginnerStep);
  const lessons=await repository.getCourses(lang);
  for (const course of lessons.filter(c=>c.isPublished)) {
    const detail=await repository.getCourseById(course.id);
    for(const lesson of detail?.units.flatMap(u=>u.lessons??[])??[]){
      if(lesson.isPublished) steps.push(buildPayloadFromLesson(lesson,lang));
    }
  }
  for(const unit of steps){
    expect(unit.practice.questions.map(q=>q.promptVi),unit.contentRef).not.toContain(unit.understand.checkQuestion?.promptVi);
    expect(unit.practice.questions.length,unit.contentRef).toBeGreaterThan(0);
  }
});
it("quick start does not invent a vocational study goal",()=>{
  const entry=buildQuickStartOnboardingSubmission({userId:"new",scope:"de"}).enrollments[0];
  expect(entry.learningGoal).not.toMatch(/Du học nghề/);
});
