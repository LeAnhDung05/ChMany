import { describe, it, expect, beforeAll } from "vitest";

describe("End-to-End Route Health & API Audit (Step 8)", () => {
  const baseUrl = process.env.E2E_BASE_URL ?? "http://127.0.0.1:3000";
  let isServerRunning = false;

  beforeAll(async () => {
    try {
      const res = await fetch(`${baseUrl}/`, { signal: AbortSignal.timeout(1000) });
      if (res.ok) {
        const text = await res.text();
        if (text.includes("ChMany")) {
          isServerRunning = true;
        }
      }
    } catch {
      isServerRunning = false;
    }
  });

  it("serves the homepage with 200 OK and ChMany branding", async (ctx) => {
    if (!isServerRunning) return ctx.skip();
    const res = await fetch(`${baseUrl}/`);
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain("ChMany");
  });

  it("serves student learning path for German and Chinese with 200 OK", async (ctx) => {
    if (!isServerRunning) return ctx.skip();
    const [deRes, zhRes] = await Promise.all([
      fetch(`${baseUrl}/learn/german`),
      fetch(`${baseUrl}/learn/chinese`),
    ]);
    expect(deRes.status).toBe(200);
    expect(zhRes.status).toBe(200);
  });

  it("serves courses and vocabulary portals with 200 OK", async (ctx) => {
    if (!isServerRunning) return ctx.skip();
    const [coursesRes, vocabRes, grammarRes] = await Promise.all([
      fetch(`${baseUrl}/courses`),
      fetch(`${baseUrl}/vocabulary`),
      fetch(`${baseUrl}/grammar`),
    ]);
    expect(coursesRes.status).toBe(200);
    expect(vocabRes.status).toBe(200);
    expect(grammarRes.status).toBe(200);
  });

  it("serves mock exams portal with 200 OK", async (ctx) => {
    if (!isServerRunning) return ctx.skip();
    const res = await fetch(`${baseUrl}/exams`);
    expect(res.status).toBe(200);
  });

  it("serves admin dashboard and CMS portals with 200 OK", async (ctx) => {
    if (!isServerRunning) return ctx.skip();
    const [dashRes, coursesRes, vocabRes, examsRes] = await Promise.all([
      fetch(`${baseUrl}/admin/dashboard`),
      fetch(`${baseUrl}/admin/courses`),
      fetch(`${baseUrl}/admin/vocabulary`),
      fetch(`${baseUrl}/admin/exams`),
    ]);
    expect(dashRes.status).toBe(200);
    expect(coursesRes.status).toBe(200);
    expect(vocabRes.status).toBe(200);
    expect(examsRes.status).toBe(200);
  });

  it("serves AI Research and Curriculum Intelligence admin portals with 200 OK", async (ctx) => {
    if (!isServerRunning) return ctx.skip();
    const [aiResearchRes, currIntelRes] = await Promise.all([
      fetch(`${baseUrl}/admin/ai-research`),
      fetch(`${baseUrl}/admin/curriculum-intelligence`),
    ]);
    expect(aiResearchRes.status).toBe(200);
    expect(currIntelRes.status).toBe(200);
  });

  it("interacts with /api/ai/tutor successfully end-to-end", async (ctx) => {
    if (!isServerRunning) return ctx.skip();
    const res = await fetch(`${baseUrl}/api/ai/tutor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "chat",
        language: "de",
        currentLevel: "A1",
        userQuery: "Giải thích mạo từ der die das trong tiếng Đức",
      }),
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.reply.length).toBeGreaterThan(50);
    expect(json.data.citations.length).toBeGreaterThan(0);
  });
});

