import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";
import {
  isStudentNavItemActive,
  ROUTE_ALIASES,
  STUDENT_NAV_GROUPS,
} from "@/components/layout/StudentSidebarNav";

describe("ChMany 2.0 five-group student navigation", () => {
  it("organizes student navigation into the 5 PRD groups synchronized with siteConfig", () => {
    expect(STUDENT_NAV_GROUPS.map((g) => g.title)).toEqual([
      "HÔM NAY",
      "LỘ TRÌNH",
      "LUYỆN TẬP",
      "ĐÁNH GIÁ",
      "TÀI KHOẢN",
    ]);

    const groupedRoutes = STUDENT_NAV_GROUPS.flatMap((group) => [...group.hrefs]);
    const configuredRoutes = siteConfig.nav.student.map((item) => item.href);
    expect(groupedRoutes.length).toBeLessThanOrEqual(12);
    expect(new Set(groupedRoutes)).toEqual(new Set(configuredRoutes));
    expect(groupedRoutes).toContain("/dashboard");
    expect(groupedRoutes).toContain("/learning-loop");
    expect(groupedRoutes).toContain("/courses");
    expect(groupedRoutes).toContain("/beginner");
    expect(groupedRoutes).toContain("/roleplay");
    expect(groupedRoutes).toContain("/profile");
  });

  it("maps nested and consolidated routes cleanly to their parent hub item", () => {
    expect(isStudentNavItemActive("/lessons/lesson_de_a1_01", "/courses")).toBe(true);
    expect(isStudentNavItemActive("/study-plan", "/courses")).toBe(true);
    expect(isStudentNavItemActive("/beginner", "/beginner")).toBe(true);
    expect(isStudentNavItemActive("/tools", "/vocabulary")).toBe(true);
    expect(isStudentNavItemActive("/speaking", "/practice")).toBe(true);
    expect(isStudentNavItemActive("/stories", "/practice")).toBe(true);
    expect(isStudentNavItemActive("/exam-attempts/attempt-123", "/exams")).toBe(true);
    expect(isStudentNavItemActive("/exam-history", "/exams")).toBe(true);
    expect(isStudentNavItemActive("/progress", "/analytics")).toBe(true);
    expect(isStudentNavItemActive("/leaderboard", "/analytics")).toBe(true);
    expect(ROUTE_ALIASES["/courses"]).toContain("/lessons");
  });

  it("does not mark Dashboard active on unrelated student routes", () => {
    expect(isStudentNavItemActive("/courses", "/dashboard")).toBe(false);
    expect(isStudentNavItemActive("/roleplay", "/dashboard")).toBe(false);
    expect(isStudentNavItemActive("/dashboard", "/dashboard")).toBe(true);
  });
});
