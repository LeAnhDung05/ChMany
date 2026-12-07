import { describe, it, expect, vi, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { isPublicGuestLearningPath } from "@/lib/auth/public-learning-routes";
import { getLevelAvailability } from "@/lib/curriculum/availability";
import sitemap from "@/app/sitemap";
import { SEED_COURSES, SEED_LESSONS, SEED_UNITS } from "@/lib/db/seed-data";
import type { Profile } from "@/types";

describe("Phase 2 UX, Guest Trial, SEO, Availability & P1 API Hardening", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("allows guest access ONLY to advertised trial lessons and public catalog browsing paths", () => {
    // Publicly browsable / trial routes
    expect(isPublicGuestLearningPath("/learn")).toBe(true);
    expect(isPublicGuestLearningPath("/learn/german")).toBe(true);
    expect(isPublicGuestLearningPath("/learn/chinese")).toBe(true);
    expect(isPublicGuestLearningPath("/courses")).toBe(true);
    expect(isPublicGuestLearningPath("/courses/course_de_a1_intro")).toBe(true);
    expect(isPublicGuestLearningPath("/lessons/lesson_de_hello")).toBe(true);
    expect(isPublicGuestLearningPath("/lessons/lesson_zh_pinyin")).toBe(true);

    // Strictly auth-gated student routes
    expect(isPublicGuestLearningPath("/dashboard")).toBe(false);
    expect(isPublicGuestLearningPath("/learning-loop")).toBe(false);
    expect(isPublicGuestLearningPath("/exams")).toBe(false);
    expect(isPublicGuestLearningPath("/vocabulary")).toBe(false);
    expect(isPublicGuestLearningPath("/practice")).toBe(false);
    expect(isPublicGuestLearningPath("/lessons/lesson_de_numbers")).toBe(false);
    expect(isPublicGuestLearningPath("/admin/dashboard")).toBe(false);
  });

  it("sitemap contains only public HTTP 200 URLs and no auth-gated redirect routes", () => {
    const entries = sitemap();
    const paths = entries.map((e) => new URL(e.url).pathname);

    expect(paths).toContain("/courses");
    expect(paths).toContain("/lessons/lesson_de_hello");
    expect(paths).toContain("/lessons/lesson_zh_pinyin");
    expect(paths).toContain("/learning-resources");

    for (const authGated of [
      "/dashboard",
      "/exams",
      "/vocabulary",
      "/grammar",
      "/listening",
      "/writing",
      "/speaking",
      "/shadowing",
      "/gamezone",
    ]) {
      expect(paths, `sitemap should not list auth-gated route ${authGated}`).not.toContain(
        authGated
      );
    }
  });

  it("getLevelAvailability marks published approved levels as AVAILABLE instead of stuck LIMITED", () => {
    const a1Availability = getLevelAvailability("de_a1", SEED_COURSES, SEED_UNITS, SEED_LESSONS);
    expect(a1Availability).toBe("AVAILABLE");

    const c2Availability = getLevelAvailability("de_c2", SEED_COURSES, SEED_UNITS, SEED_LESSONS);
    expect(c2Availability).toBe("COMING_SOON");
  });

  it("GET /api/catalog/lessons/[lessonId] allows free trial lessons for guests, requires auth for non-trial, and enforces Pro paywall", async () => {
    const authMod = await import("@/lib/auth/server-auth");
    const { GET } = await import("@/app/api/catalog/lessons/[lessonId]/route");

    // 1. Guest accessing trial lesson -> 200 OK
    vi.spyOn(authMod, "getAuthenticatedUser").mockResolvedValueOnce(null);
    const trialRes = await GET(
      new NextRequest("http://localhost:3000/api/catalog/lessons/lesson_de_hello"),
      { params: { lessonId: "lesson_de_hello" } }
    );
    expect(trialRes.status).toBe(200);

    // 2. Guest accessing non-trial lesson -> 401
    vi.spyOn(authMod, "getAuthenticatedUser").mockResolvedValueOnce(null);
    const nonTrialLesson = SEED_LESSONS.find((l) => l.id !== "lesson_de_hello" && l.id !== "lesson_zh_pinyin")!;
    const unauthRes = await GET(
      new NextRequest(`http://localhost:3000/api/catalog/lessons/${nonTrialLesson.id}`),
      { params: { lessonId: nonTrialLesson.id } }
    );
    expect(unauthRes.status).toBe(401);

    // 3. Free authenticated user accessing a Pro course lesson -> 403 PRO_REQUIRED
    const proCourse = SEED_COURSES.find((c) => c.isPro && c.isPublished);
    expect(proCourse).toBeDefined();
    const proUnit = SEED_UNITS.find((u) => u.courseId === proCourse!.id);
    const proLesson = SEED_LESSONS.find((l) => l.unitId === proUnit?.id);
    expect(proLesson).toBeDefined();

    const freeStudent: Profile = {
      id: "free_student_paywall_test",
      email: "free@example.com",
      fullName: "Free Student",
      preferredLocale: "vi-VN",
      preferredChineseScript: "simplified",
      timezone: "Asia/Ho_Chi_Minh",
      roles: ["student"],
      isPremium: false,
      subscriptionTier: "free",
      createdAt: new Date().toISOString(),
    };
    vi.spyOn(authMod, "getAuthenticatedUser").mockResolvedValueOnce(freeStudent);
    const proRes = await GET(
      new NextRequest(`http://localhost:3000/api/catalog/lessons/${proLesson!.id}`),
      { params: { lessonId: proLesson!.id } }
    );
    expect(proRes.status).toBe(403);
    const proBody = (await proRes.json()) as { code?: string };
    expect(proBody.code).toBe("PRO_REQUIRED");
  });

  it("GET /api/catalog/courses blocks anonymous includeUnpublished and strips lesson blocks in syllabus", async () => {
    const authMod = await import("@/lib/auth/server-auth");
    vi.spyOn(authMod, "getAuthenticatedUser").mockResolvedValue(null);

    const { GET } = await import("@/app/api/catalog/courses/route");
    const res = await GET(
      new NextRequest(
        "http://localhost:3000/api/catalog/courses?withStructure=true&includeUnpublished=true"
      )
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      courses: Array<{ isPublished?: boolean }>;
      lessons: Array<{ blocks?: unknown[] }>;
    };
    expect(body.courses.every((c) => c.isPublished !== false)).toBe(true);
    expect(body.lessons.every((l) => !l.blocks || l.blocks.length === 0)).toBe(true);
  });

  it("GET /api/leaderboard requires authentication (401 for anonymous callers)", async () => {
    const authMod = await import("@/lib/auth/server-auth");
    vi.spyOn(authMod, "getAuthenticatedUser").mockResolvedValue(null);

    const { GET } = await import("@/app/api/leaderboard/route");
    const res = await GET(new NextRequest("http://localhost:3000/api/leaderboard"));
    expect(res.status).toBe(401);
  });
});
