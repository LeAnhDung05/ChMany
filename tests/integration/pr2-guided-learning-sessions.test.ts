import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { NextRequest } from "next/server";
import {
  recommendDailyLanguage,
  resolveLocalDateAndWeekday,
} from "@/lib/learning-loop/language-rotation";
import { resolveTodayLearningContent } from "@/lib/learning-loop/content-resolver";
import { repository } from "@/lib/db/repository";

const USER_A = "11111111-1111-4111-8111-111111111111";
const USER_B = "22222222-2222-4222-8222-222222222222";

let activeAuthUserId: string | null = USER_A;

interface SessionDbRow {
  id: string;
  user_id: string;
  local_date: string;
  timezone: string;
  language_code: "de" | "zh";
  content_type: "beginner_step" | "lesson";
  content_ref: string;
  status: "in_progress" | "completed" | "abandoned";
  target_minutes: number;
  elapsed_seconds: number;
  steps_json: Record<string, unknown>;
  idempotency_key: string;
  started_at: string;
  last_active_at: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

const sessionsTable: SessionDbRow[] = [];
const rpcCalls: Array<{ fn: string; args: Record<string, unknown> }> = [];
const awardedIdempotencyKeys = new Set<string>();

vi.mock("@/lib/supabase/config", () => ({
  isSupabaseConfigured: () => true,
}));

vi.mock("@/lib/auth/server-auth", () => ({
  getAuthenticatedUser: vi.fn(async () => {
    if (!activeAuthUserId) return null;
    return {
      id: activeAuthUserId,
      email: activeAuthUserId === USER_A ? "usera@chmany.edu.vn" : "userb@chmany.edu.vn",
      fullName: activeAuthUserId === USER_A ? "User A" : "User B",
    };
  }),
}));

function buildStatefulSupabaseMock() {
  return {
    rpc: async (fn: string, args: Record<string, unknown>) => {
      rpcCalls.push({ fn, args });
      if (fn === "award_xp_and_update_streak") {
        const key = `${activeAuthUserId}:${String(args.p_idempotency_key)}`;
        if (awardedIdempotencyKeys.has(key)) {
          return { data: [{ xp_awarded: 0, awarded: false }], error: null };
        }
        awardedIdempotencyKeys.add(key);
        return {
          data: [{ xp_awarded: Number(args.p_amount) || 0, awarded: true }],
          error: null,
        };
      }
      return { data: null, error: null };
    },
    from: (table: string) => {
      if (table === "guided_learning_sessions") {
        return {
          select: () => {
            const filters: Record<string, unknown> = {};
            const chain = {
              eq: (col: string, val: unknown) => {
                filters[col] = val;
                return chain;
              },
              maybeSingle: async () => {
                // Enforce simulated RLS: row must belong to activeAuthUserId
                const found = sessionsTable.find((row) => {
                  if (row.user_id !== activeAuthUserId) return false;
                  return Object.entries(filters).every(
                    ([k, v]) => (row as unknown as Record<string, unknown>)[k] === v
                  );
                });
                return { data: found ? { ...found } : null, error: null };
              },
            };
            return chain;
          },
          insert: (payload: Omit<SessionDbRow, "id" | "created_at" | "completed_at">) => ({
            select: () => ({
              single: async () => {
                if (payload.user_id !== activeAuthUserId) {
                  return { data: null, error: { code: "42501", message: "RLS violation" } };
                }
                const dup = sessionsTable.find(
                  (r) =>
                    r.user_id === payload.user_id &&
                    ((r.local_date === payload.local_date &&
                      r.language_code === payload.language_code) ||
                      r.idempotency_key === payload.idempotency_key)
                );
                if (dup) {
                  return { data: null, error: { code: "23505", message: "Duplicate session" } };
                }
                const nowIso = new Date().toISOString();
                const row: SessionDbRow = {
                  ...payload,
                  id: crypto.randomUUID(),
                  completed_at: null,
                  created_at: nowIso,
                };
                sessionsTable.push(row);
                return { data: { ...row }, error: null };
              },
            }),
          }),
          update: (patch: Partial<SessionDbRow>) => {
            const filters: Record<string, unknown> = {};
            const chain = {
              eq: (col: string, val: unknown) => {
                filters[col] = val;
                return chain;
              },
              select: () => ({
                single: async () => {
                  const idx = sessionsTable.findIndex((row) => {
                    if (row.user_id !== activeAuthUserId) return false;
                    return Object.entries(filters).every(
                      ([k, v]) => (row as unknown as Record<string, unknown>)[k] === v
                    );
                  });
                  if (idx === -1) {
                    return { data: null, error: { code: "PGRST116", message: "Not found" } };
                  }
                  sessionsTable[idx] = { ...sessionsTable[idx], ...patch };
                  return { data: { ...sessionsTable[idx] }, error: null };
                },
              }),
            };
            return chain;
          },
        };
      }

      // Default read mocks for supporting tables
      const resolveTableData = () => {
        if (table === "profiles") {
          return { data: { timezone: "Asia/Ho_Chi_Minh" }, error: null };
        }
        if (table === "user_settings") {
          return { data: { daily_goal_minutes: 20 }, error: null };
        }
        if (table === "user_language_enrollments") {
          return {
            data: [
              { language_code: "de", target_level: "A1", is_active: true },
              { language_code: "zh", target_level: "HSK 1", is_active: true },
            ],
            error: null,
          };
        }
        if (table === "study_plans") {
          return {
            data: [
              { language_code: "de", current_level: "Số 0 (Mới bắt đầu)", daily_minutes: 20 },
              { language_code: "zh", current_level: "HSK 1", daily_minutes: 20 },
            ],
            error: null,
          };
        }
        if (table === "vocabulary_reviews") {
          return {
            data: [{ language_code: "de" }, { language_code: "de" }, { language_code: "zh" }],
            error: null,
          };
        }
        return { data: [], error: null };
      };

      const makeChain = () => {
        const chain: Record<string, unknown> = {
          eq: () => chain,
          lte: () => Promise.resolve(resolveTableData()),
          maybeSingle: () => Promise.resolve(resolveTableData()),
          then: (resolve: (v: unknown) => void) => resolve(resolveTableData()),
        };
        return chain;
      };

      return {
        select: () => makeChain(),
      };
    },
  };
}

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => buildStatefulSupabaseMock(),
}));

describe("PR-2: Guided Learning Loop Persistence, Rotation, Resolver & RLS", () => {
  beforeEach(() => {
    sessionsTable.length = 0;
    rpcCalls.length = 0;
    awardedIdempotencyKeys.clear();
    activeAuthUserId = USER_A;
  });

  it("rotates German (Mon/Wed/Fri) and Chinese (Tue/Thu/Sat), respects timezones, and chooses smart Sunday", () => {
    // 2026-12-02 is Wednesday in Asia/Ho_Chi_Minh -> German
    const wed = new Date("2026-12-02T03:00:00Z");
    const recWed = recommendDailyLanguage({
      enrolledLanguages: ["de", "zh"],
      now: wed,
      timezone: "Asia/Ho_Chi_Minh",
    });
    expect(recWed.localDate).toBe("2026-12-02");
    expect(recWed.recommendedLanguage).toBe("de");
    expect(recWed.isSundayChoice).toBe(false);

    // Same UTC instant in America/Los_Angeles is still Tuesday 2026-12-01 -> Chinese!
    const la = resolveLocalDateAndWeekday(wed, "America/Los_Angeles");
    expect(la.localDate).toBe("2026-12-01");
    const recLa = recommendDailyLanguage({
      enrolledLanguages: ["de", "zh"],
      now: wed,
      timezone: "America/Los_Angeles",
    });
    expect(recLa.recommendedLanguage).toBe("zh");

    // Sunday 2026-12-06: higher ZH SRS due -> recommends ZH
    const sun = new Date("2026-12-06T05:00:00Z");
    const recSun = recommendDailyLanguage({
      enrolledLanguages: ["de", "zh"],
      now: sun,
      timezone: "Asia/Ho_Chi_Minh",
      srsDueByLanguage: { de: 2, zh: 7 },
    });
    expect(recSun.isSundayChoice).toBe(true);
    expect(recSun.recommendedLanguage).toBe("zh");

    // Single-language user always gets their enrolled language
    const singleZh = recommendDailyLanguage({
      enrolledLanguages: ["zh"],
      now: wed,
      timezone: "Asia/Ho_Chi_Minh",
    });
    expect(singleZh.recommendedLanguage).toBe("zh");
  });

  it("resolves Beginner Path for zero-level learners and resumes in-progress lessons for experienced learners", async () => {
    const deCourses = await repository.getCourses("de");
    const deDetail = await repository.getCourseById(deCourses[0].id);
    const deLessons = deDetail?.units.flatMap((u) => u.lessons ?? []) ?? [];

    const zeroContent = resolveTodayLearningContent({
      languageCode: "de",
      currentLevel: "Số 0 (Mới bắt đầu)",
      completedBeginnerStepIds: [],
      completedLessonIds: new Set(),
      lessonProgressDetails: [],
      courses: deCourses,
      courseLessons: deLessons,
    });
    expect(zeroContent.contentType).toBe("beginner_step");
    expect(zeroContent.contentRef).toBe("de_b01_alphabet");

    const resumedLessonId = deLessons[1]?.id ?? deLessons[0].id;
    const experiencedContent = resolveTodayLearningContent({
      languageCode: "de",
      currentLevel: "A1",
      completedBeginnerStepIds: [],
      completedLessonIds: new Set([deLessons[0].id]),
      lessonProgressDetails: [
        {
          lessonId: resumedLessonId,
          lessonSlug: resumedLessonId,
          isCompleted: false,
          completionPercent: 45,
        },
      ],
      courses: deCourses,
      courseLessons: deLessons,
    });
    expect(experiencedContent.contentType).toBe("lesson");
    expect(experiencedContent.contentRef).toBe(resumedLessonId);
    expect(experiencedContent.isResumed).toBe(true);
  });

  it("enforces HTTP 401 when unauthenticated across all 4 learning-loop routes", async () => {
    activeAuthUserId = null;
    const { GET: getToday } = await import("@/app/api/learning-loop/today/route");
    const { POST: postSession } = await import("@/app/api/learning-loop/sessions/route");
    const { PATCH: patchSession } = await import("@/app/api/learning-loop/sessions/[id]/route");
    const { POST: completeSession } = await import(
      "@/app/api/learning-loop/sessions/[id]/complete/route"
    );

    const fakeId = "33333333-3333-4333-8333-333333333333";
    expect((await getToday(new NextRequest("http://localhost/api/learning-loop/today"))).status).toBe(
      401
    );
    expect(
      (
        await postSession(
          new NextRequest("http://localhost/api/learning-loop/sessions", {
            method: "POST",
            body: JSON.stringify({ languageCode: "de" }),
          })
        )
      ).status
    ).toBe(401);
    expect(
      (
        await patchSession(
          new NextRequest(`http://localhost/api/learning-loop/sessions/${fakeId}`, {
            method: "PATCH",
            body: JSON.stringify({ stepKey: "learn", stepStatus: "completed" }),
          }),
          { params: { id: fakeId } }
        )
      ).status
    ).toBe(401);
    expect(
      (
        await completeSession(
          new NextRequest(`http://localhost/api/learning-loop/sessions/${fakeId}/complete`, {
            method: "POST",
            body: JSON.stringify({}),
          }),
          { params: { id: fakeId } }
        )
      ).status
    ).toBe(401);
  });

  it("supports full session lifecycle: idempotent create, step resume, complete guard, XP idempotency, and User A/B RLS isolation", async () => {
    const { GET: getToday } = await import("@/app/api/learning-loop/today/route");
    const { POST: postSession } = await import("@/app/api/learning-loop/sessions/route");
    const { PATCH: patchSession } = await import("@/app/api/learning-loop/sessions/[id]/route");
    const { POST: completeSession } = await import(
      "@/app/api/learning-loop/sessions/[id]/complete/route"
    );

    // 1. User A loads today plan (no session yet)
    const todayRes1 = await getToday(
      new NextRequest("http://localhost/api/learning-loop/today?language=de")
    );
    expect(todayRes1.status).toBe(200);
    const today1 = await todayRes1.json();
    expect(today1.targetMinutes).toBe(20);
    expect(today1.selectedLanguage).toBe("de");
    expect(today1.srsDueCount).toBe(2);
    expect(today1.session).toBeNull();

    // 2. Create session (201) + idempotent second call returns exact same session (200, created: false)
    const createRes1 = await postSession(
      new NextRequest("http://localhost/api/learning-loop/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ languageCode: "de" }),
      })
    );
    expect(createRes1.status).toBe(201);
    const created1 = await createRes1.json();
    expect(created1.created).toBe(true);
    const sessionId = created1.session.id as string;

    const createRes2 = await postSession(
      new NextRequest("http://localhost/api/learning-loop/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ languageCode: "de" }),
      })
    );
    expect(createRes2.status).toBe(200);
    const created2 = await createRes2.json();
    expect(created2.created).toBe(false);
    expect(created2.session.id).toBe(sessionId);

    // 3. Patch step 1 & step 2, then reload via GET /today -> resumed with progress intact
    const patchLearn = await patchSession(
      new NextRequest(`http://localhost/api/learning-loop/sessions/${sessionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stepKey: "learn",
          stepStatus: "completed",
          stepDurationSeconds: 210,
          elapsedSeconds: 210,
        }),
      }),
      { params: { id: sessionId } }
    );
    expect(patchLearn.status).toBe(200);

    const todayRes2 = await getToday(
      new NextRequest("http://localhost/api/learning-loop/today?language=de")
    );
    const today2 = await todayRes2.json();
    expect(today2.session?.id).toBe(sessionId);
    expect(today2.session?.steps.learn.status).toBe("completed");
    expect(today2.session?.elapsedSeconds).toBe(210);

    // 4. Attempting to complete before remaining steps finish -> 400 SESSION_INCOMPLETE
    const earlyComplete = await completeSession(
      new NextRequest(`http://localhost/api/learning-loop/sessions/${sessionId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      }),
      { params: { id: sessionId } }
    );
    expect(earlyComplete.status).toBe(400);
    const earlyJson = await earlyComplete.json();
    expect(earlyJson.code).toBe("SESSION_INCOMPLETE");

    // 5. Cross-user RLS isolation: User B cannot view, patch, or complete User A's session
    activeAuthUserId = USER_B;
    const todayB = await (
      await getToday(new NextRequest("http://localhost/api/learning-loop/today?language=de"))
    ).json();
    expect(todayB.session).toBeNull();

    const patchByB = await patchSession(
      new NextRequest(`http://localhost/api/learning-loop/sessions/${sessionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stepKey: "listen", stepStatus: "completed" }),
      }),
      { params: { id: sessionId } }
    );
    expect(patchByB.status).toBe(404);

    const completeByB = await completeSession(
      new NextRequest(`http://localhost/api/learning-loop/sessions/${sessionId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      }),
      { params: { id: sessionId } }
    );
    expect(completeByB.status).toBe(404);

    // 6. Switch back to User A, finish remaining 4 steps, and complete idempotently
    activeAuthUserId = USER_A;
    for (const stepKey of ["listen", "understand", "practice", "recall"] as const) {
      const res = await patchSession(
        new NextRequest(`http://localhost/api/learning-loop/sessions/${sessionId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ stepKey, stepStatus: "completed", stepDurationSeconds: 180 }),
        }),
        { params: { id: sessionId } }
      );
      expect(res.status).toBe(200);
    }

    // No XP should have been awarded on PATCH calls
    expect(rpcCalls).toHaveLength(0);

    const complete1 = await completeSession(
      new NextRequest(`http://localhost/api/learning-loop/sessions/${sessionId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ elapsedSeconds: 1120 }),
      }),
      { params: { id: sessionId } }
    );
    expect(complete1.status).toBe(200);
    const c1Json = await complete1.json();
    expect(c1Json.alreadyCompleted).toBe(false);
    expect(c1Json.completion.isFullCompletion).toBe(true);
    expect(c1Json.xpAwarded).toBe(25);
    expect(rpcCalls).toHaveLength(1);
    expect(rpcCalls[0].args.p_idempotency_key).toBe(`guided_loop:${sessionId}`);

    // Second complete call is idempotent and awards 0 extra XP
    const complete2 = await completeSession(
      new NextRequest(`http://localhost/api/learning-loop/sessions/${sessionId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      }),
      { params: { id: sessionId } }
    );
    expect(complete2.status).toBe(200);
    const c2Json = await complete2.json();
    expect(c2Json.alreadyCompleted).toBe(true);
    expect(c2Json.xpAwarded).toBe(0);

    // Patching a completed session returns 409 Conflict
    const patchAfterComplete = await patchSession(
      new NextRequest(`http://localhost/api/learning-loop/sessions/${sessionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ elapsedSeconds: 9999 }),
      }),
      { params: { id: sessionId } }
    );
    expect(patchAfterComplete.status).toBe(409);
  });

  it("verifies migration 020 enforces RLS, uniqueness constraints, and least-privilege grants", () => {
    const sql = fs.readFileSync(
      path.resolve(process.cwd(), "supabase/migrations/020_guided_learning_loop.sql"),
      "utf8"
    );
    expect(sql).toContain("CREATE TABLE IF NOT EXISTS public.guided_learning_sessions");
    expect(sql).toContain("UNIQUE(user_id, local_date, language_code)");
    expect(sql).toContain("UNIQUE(user_id, idempotency_key)");
    expect(sql).toContain("ENABLE ROW LEVEL SECURITY");
    expect(sql).toContain("USING (auth.uid() = user_id)");
    expect(sql).toContain("REVOKE ALL ON TABLE public.guided_learning_sessions FROM PUBLIC, anon");
    expect(sql).toContain("GRANT SELECT, INSERT, UPDATE ON TABLE public.guided_learning_sessions TO authenticated");
  });
});
