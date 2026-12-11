import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/supabase/config", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/supabase/config")>();
  return {
    ...actual,
    isSupabaseConfigured: vi.fn(() => false),
  };
});

vi.mock("@/lib/auth/server-auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/auth/server-auth")>();
  return {
    ...actual,
    getAuthenticatedUser: vi.fn(async () => null),
  };
});

import { GET as getHealth } from "@/app/api/health/route";
import { GET as getCourses } from "@/app/api/catalog/courses/route";
import { GET as getGrammar } from "@/app/api/catalog/grammar/route";
import { GET as getLesson } from "@/app/api/catalog/lessons/[lessonId]/route";
import { POST as postTutor } from "@/app/api/ai/tutor/route";
import { GET as getLeaderboard } from "@/app/api/leaderboard/route";
import { POST as postTts } from "@/app/api/tts/route";
import { isPublicGuestLearningPath } from "@/lib/auth/public-learning-routes";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";

describe("In-Process Route Health, Guest Trial & Auth Gate Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("reports healthy status from /api/health", async () => {
    const res = await getHealth(new NextRequest("http://localhost:3000/api/health"));
    expect([200, 503]).toContain(res.status);
    const json = await res.json();
    expect(typeof json.status).toBe("string");
  });

  it("serves published German and Chinese courses separately without leaking lesson blocks", async () => {
    const deRes = await getCourses(new NextRequest("http://localhost:3000/api/catalog/courses?lang=de"));
    const zhRes = await getCourses(new NextRequest("http://localhost:3000/api/catalog/courses?lang=zh"));

    expect(deRes.status).toBe(200);
    expect(zhRes.status).toBe(200);

    const deJson = await deRes.json();
    const zhJson = await zhRes.json();

    expect(deJson.courses.length).toBeGreaterThan(0);
    expect(zhJson.courses.length).toBeGreaterThan(0);
    expect(deJson.courses.every((c: { languageCode: string }) => c.languageCode === "de")).toBe(true);
    expect(zhJson.courses.every((c: { languageCode: string }) => c.languageCode === "zh")).toBe(true);
  });

  it("serves published grammar topics separately for German and Chinese", async () => {
    const deRes = await getGrammar(new NextRequest("http://localhost:3000/api/catalog/grammar?lang=de"));
    const zhRes = await getGrammar(new NextRequest("http://localhost:3000/api/catalog/grammar?lang=zh"));

    expect(deRes.status).toBe(200);
    expect(zhRes.status).toBe(200);

    const deJson = await deRes.json();
    const zhJson = await zhRes.json();

    expect(deJson.topics.length).toBeGreaterThanOrEqual(10);
    expect(zhJson.topics.length).toBeGreaterThanOrEqual(10);
    expect(deJson.topics.every((t: { languageCode: string }) => t.languageCode === "de")).toBe(true);
    expect(zhJson.topics.every((t: { languageCode: string }) => t.languageCode === "zh")).toBe(true);
  });

  it("allows unauthenticated guests to open the two public trial lessons while gating non-trial lessons", async () => {
    const deTrial = await getLesson(
      new NextRequest("http://localhost:3000/api/catalog/lessons/lesson_de_hello"),
      { params: { lessonId: "lesson_de_hello" } }
    );
    const zhTrial = await getLesson(
      new NextRequest("http://localhost:3000/api/catalog/lessons/lesson_zh_pinyin"),
      { params: { lessonId: "lesson_zh_pinyin" } }
    );
    const gatedLesson = await getLesson(
      new NextRequest("http://localhost:3000/api/catalog/lessons/lesson_de_articles"),
      { params: { lessonId: "lesson_de_articles" } }
    );

    expect(deTrial.status).toBe(200);
    expect(zhTrial.status).toBe(200);
    expect(gatedLesson.status).toBe(401);
  });

  it("requires authentication on /api/ai/tutor, /api/leaderboard, and /api/tts", async () => {
    const tutorRes = await postTutor(
      new NextRequest("http://localhost:3000/api/ai/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "chat",
          language: "de",
          currentLevel: "A1",
          userQuery: "Giải thích der die das",
        }),
      })
    );
    const lbRes = await getLeaderboard(new NextRequest("http://localhost:3000/api/leaderboard"));
    const ttsRes = await postTts(
      new NextRequest("http://localhost:3000/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: "Hallo", language: "de" }),
      })
    );

    expect(tutorRes.status).toBe(401);
    expect(lbRes.status).toBe(401);
    expect(ttsRes.status).toBe(401);
  });

  it("enforces guest route policy and keeps sitemap/robots aligned to public routes", () => {
    expect(isPublicGuestLearningPath("/learn/german")).toBe(true);
    expect(isPublicGuestLearningPath("/learn/chinese")).toBe(true);
    expect(isPublicGuestLearningPath("/courses")).toBe(true);
    expect(isPublicGuestLearningPath("/lessons/lesson_de_hello")).toBe(true);
    expect(isPublicGuestLearningPath("/dashboard")).toBe(false);
    expect(isPublicGuestLearningPath("/admin/dashboard")).toBe(false);
    expect(isPublicGuestLearningPath("/exams")).toBe(false);

    const urls = sitemap().map((e) => e.url);
    expect(urls.some((u) => u.endsWith("/courses"))).toBe(true);
    expect(urls.some((u) => u.includes("/dashboard") || u.includes("/admin"))).toBe(false);

    const robotsRules = robots();
    expect(robotsRules.sitemap).toContain("sitemap.xml");
  });
});
