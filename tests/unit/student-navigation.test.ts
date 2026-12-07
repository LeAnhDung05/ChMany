import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";
import { isStudentNavItemActive, STUDENT_NAV_GROUPS } from "@/components/layout/StudentSidebarNav";

describe("ChMany 2.0 student navigation", () => {
  it("keeps every configured student route reachable from a navigation group", () => {
    const groupedRoutes = STUDENT_NAV_GROUPS.flatMap((group) => [...group.hrefs]);
    const configuredRoutes = siteConfig.nav.student.map((item) => item.href);
    expect(new Set(groupedRoutes)).toEqual(new Set(configuredRoutes));
  });

  it("marks nested lesson and exam routes as active in their parent navigation item", () => {
    expect(isStudentNavItemActive("/lessons/lesson_de_a1_01", "/courses")).toBe(true);
    expect(isStudentNavItemActive("/exam-attempts/attempt-123", "/exams")).toBe(true);
  });

  it("does not mark Dashboard active on unrelated student routes", () => {
    expect(isStudentNavItemActive("/courses", "/dashboard")).toBe(false);
    expect(isStudentNavItemActive("/dashboard", "/dashboard")).toBe(true);
  });
});