import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";
import {
  isStudentNavItemActive,
  ROUTE_ALIASES,
  STUDENT_NAV_GROUPS,
} from "@/components/layout/StudentSidebarNav";

describe("ChMany 3.0 streamlined student navigation", () => {
  it("keeps the sidebar concise (8 golden destinations) and synchronized with siteConfig", () => {
    const groupedRoutes = STUDENT_NAV_GROUPS.flatMap((group) => [...group.hrefs]);
    const configuredRoutes = siteConfig.nav.student.map((item) => item.href);
    expect(groupedRoutes.length).toBeLessThanOrEqual(8);
    expect(new Set(groupedRoutes)).toEqual(new Set(configuredRoutes));
    expect(groupedRoutes).toContain("/roleplay");
  });

  it("maps nested and consolidated routes cleanly to their parent hub item", () => {
    expect(isStudentNavItemActive("/lessons/lesson_de_a1_01", "/courses")).toBe(true);
    expect(isStudentNavItemActive("/beginner", "/courses")).toBe(true);
    expect(isStudentNavItemActive("/tools", "/vocabulary")).toBe(true);
    expect(isStudentNavItemActive("/speaking", "/practice")).toBe(true);
    expect(isStudentNavItemActive("/stories", "/practice")).toBe(true);
    expect(isStudentNavItemActive("/exam-attempts/attempt-123", "/exams")).toBe(true);
    expect(isStudentNavItemActive("/exam-history", "/exams")).toBe(true);
    expect(isStudentNavItemActive("/study-plan", "/analytics")).toBe(true);
    expect(isStudentNavItemActive("/progress", "/analytics")).toBe(true);
    expect(ROUTE_ALIASES["/courses"]).toContain("/beginner");
  });

  it("does not mark Dashboard active on unrelated student routes", () => {
    expect(isStudentNavItemActive("/courses", "/dashboard")).toBe(false);
    expect(isStudentNavItemActive("/roleplay", "/dashboard")).toBe(false);
    expect(isStudentNavItemActive("/dashboard", "/dashboard")).toBe(true);
  });
});