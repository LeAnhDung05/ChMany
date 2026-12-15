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

import { buildPayloadFromBeginnerStep, buildPayloadFromLesson, findBeginnerStepById } from "@/lib/learning-loop/step-content-builder";

async function practiceAnswers(session: {contentType: string; contentRef: string}) {
  const beginner = session.contentType === "beginner_step" && findBeginnerStepById("de", session.contentRef);
  const lesson = !beginner && await repository.getLessonById(session.contentRef);
  const payload = beginner ? buildPayloadFromBeginnerStep(beginner) : lesson ? buildPayloadFromLesson(lesson, "de") : null;
  if (!payload) throw new Error("Unknown session content");
  return Object.fromEntries(payload.practice.questions.map(q => [q.id, q.correctAnswer]));
}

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
  steps_json: Record<string, { status: string; completedAt: string | null; durationSeconds: number }>;
  idempotency_key: string;
  xp_awarded: number;
  xp_reward_status: "pending" | "awarded";
  started_at: string;
  last_active_at: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

const sessionsTable: SessionDbRow[] = [];
const rpcCalls: Array<{ fn: string; args: Record<string, unknown> }> = [];
const awardedIdempotencyKeys = new Set<string>();

// Fault injection hooks for P1-03 (XP RPC failure/retry) & P1-04 (concurrent PATCH vs complete race)
let failNextXpAward = false;
let simulateCompleteBeforeNextPatchUpdate: (() => Promise<void>) | null = null;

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

      // Simulate atomic PostgreSQL RPC complete_guided_learning_session (Migration 020)
      if (fn === "complete_guided_learning_session") {
        const sessionId = String(args.p_session_id);
        const idx = sessionsTable.findIndex(
          (r) => r.id === sessionId && r.user_id === activeAuthUserId
        );
        if (idx === -1) {
          return { data: null, error: { code: "P0001", message: "SESSION_NOT_FOUND" } };
        }
        const row = sessionsTable[idx];

        let completedCount = 0;
        let skippedCount = 0;
        let unresolved = 0;
        for (const k of ["learn", "listen", "understand", "practice", "recall"]) {
          const st = row.steps_json[k]?.status ?? "pending";
          if (st === "completed") completedCount++;
          else if (st === "skipped") skippedCount++;
          else unresolved++;
        }

        if (row.status === "completed" && row.xp_reward_status === "awarded") {
          return {
            data: {
              already_completed: true,
              xp_awarded: 0,
              completed_count: completedCount,
              skipped_count: skippedCount,
              is_full_completion: completedCount === 5,
              session: { ...row },
            },
            error: null,
          };
        }

        if (unresolved > 0 || completedCount === 0) {
          return { data: null, error: { code: "P0001", message: "SESSION_INCOMPLETE" } };
        }

        // P1-03: Simulate transient XP RPC failure -> full transaction rollback (session stays in_progress!)
        if (failNextXpAward) {
          failNextXpAward = false;
          return {
            data: null,
            error: { code: "XX000", message: "TRANSIENT_XP_RPC_ERROR" },
          };
        }

        const xpKey = `${activeAuthUserId}:guided_loop:${row.id}`;
        const serverXp = completedCount === 5 ? 25 : 15;
        const newlyAwarded = !awardedIdempotencyKeys.has(xpKey);
        if (newlyAwarded) awardedIdempotencyKeys.add(xpKey);
        const xpAwarded = newlyAwarded ? serverXp : 0;

        const nowIso = new Date().toISOString();
        const incomingElapsed =
          typeof args.p_elapsed_seconds === "number" ? args.p_elapsed_seconds : 0;
        sessionsTable[idx] = {
          ...row,
          status: "completed",
          elapsed_seconds: Math.max(row.elapsed_seconds, incomingElapsed),
          completed_at: row.completed_at ?? nowIso,
          xp_awarded: Math.max(row.xp_awarded, xpAwarded),
          xp_reward_status: "awarded",
          last_active_at: nowIso,
          updated_at: nowIso,
        };

        return {
          data: {
            already_completed: false,
            xp_awarded: xpAwarded,
            completed_count: completedCount,
            skipped_count: skippedCount,
            is_full_completion: completedCount === 5,
            session: { ...sessionsTable[idx] },
          },
          error: null,
        };
      }

      if (fn === "award_xp_and_update_streak") {
        if (failNextXpAward) {
          failNextXpAward = false;
          return { data: null, error: { code: "XX000", message: "TRANSIENT_XP_RPC_ERROR" } };
        }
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
            let before = "9999-12-31";
            const chain = {
              eq: (col: string, val: unknown) => {
                filters[col] = val;
                return chain;
              },
              lt: (_col: string, date: string) => { before = date; return chain; },
              order: () => chain,
              limit: async (max: number) => ({
                data: sessionsTable.filter(row => row.user_id === activeAuthUserId && row.local_date < before &&
                  Object.entries(filters).every(([k,v]) => Reflect.get(row,k) === v))
                  .sort((a,b) => b.local_date.localeCompare(a.local_date)).slice(0, max),
                error: null,
              }),
              maybeSingle: async () => {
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
                // P1-02: Enforce UNIQUE(user_id, local_date) AND UNIQUE(user_id, idempotency_key)
                const dup = sessionsTable.find(
                  (r) =>
                    r.user_id === payload.user_id &&
                    (r.local_date === payload.local_date ||
                      r.idempotency_key === payload.idempotency_key)
                );
                if (dup) {
                  return { data: null, error: { code: "23505", message: "Duplicate daily session" } };
                }
                const nowIso = new Date().toISOString();
                const row: SessionDbRow = {
                  ...payload,
                  status: payload.status ?? "in_progress",
                  id: crypto.randomUUID(),
                  xp_awarded: payload.xp_awarded ?? 0,
                  xp_reward_status: payload.xp_reward_status ?? "pending",
                  completed_at: null,
                  created_at: nowIso,
                };
                sessionsTable.push(row);
                return { data: { ...row }, error: null };
              },
            }),
          }),
          update: (patch: Partial<SessionDbRow>) => {
            const eqFilters: Record<string, unknown> = {};
            const neqFilters: Record<string, unknown> = {};
            const executeUpdate = async () => {
              if (simulateCompleteBeforeNextPatchUpdate) {
                const hook = simulateCompleteBeforeNextPatchUpdate;
                simulateCompleteBeforeNextPatchUpdate = null;
                await hook();
              }

              const idx = sessionsTable.findIndex((row) => {
                if (row.user_id !== activeAuthUserId) return false;
                const eqOk = Object.entries(eqFilters).every(
                  ([k, v]) => (row as unknown as Record<string, unknown>)[k] === v
                );
                const neqOk = Object.entries(neqFilters).every(
                  ([k, v]) => (row as unknown as Record<string, unknown>)[k] !== v
                );
                return eqOk && neqOk;
              });

              if (idx === -1) {
                return { data: null, error: null };
              }

              // Simulate trigger trg_guard_completed_guided_session
              if (
                sessionsTable[idx].status === "completed" &&
                patch.status &&
                patch.status !== "completed"
              ) {
                return {
                  data: null,
                  error: { code: "P0001", message: "SESSION_ALREADY_COMPLETED" },
                };
              }

              sessionsTable[idx] = { ...sessionsTable[idx], ...patch };
              return { data: { ...sessionsTable[idx] }, error: null };
            };

            const chain = {
              eq: (col: string, val: unknown) => {
                eqFilters[col] = val;
                return chain;
              },
              neq: (col: string, val: unknown) => {
                neqFilters[col] = val;
                return chain;
              },
              select: () => ({
                single: executeUpdate,
                maybeSingle: executeUpdate,
              }),
            };
            return chain;
          },
        };
      }

      // Supporting tables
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
        if (table === "vocabulary_review_history") {
          const key = `guided:${sessionsTable[0]?.id}:srs:de-hallo`;
          return { data: [{ idempotency_key: key }, { idempotency_key: key }, { idempotency_key: "other" }], error: null };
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
          like: () => chain,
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

describe("PR-2 & RC2 Findings (P1-01 to P2-01): Guided Learning Loop", () => {
  beforeEach(() => {
    sessionsTable.length = 0;
    rpcCalls.length = 0;
    awardedIdempotencyKeys.clear();
    activeAuthUserId = USER_A;
    failNextXpAward = false;
    simulateCompleteBeforeNextPatchUpdate = null;
  });

  it("P1-01: rotates German/Chinese by timezone and dashboard does not overwrite initial load with Zustand activeLanguage", () => {
    const wed = new Date("2026-12-02T03:00:00Z");
    const recWed = recommendDailyLanguage({
      enrolledLanguages: ["de", "zh"],
      now: wed,
      timezone: "Asia/Ho_Chi_Minh",
    });
    expect(recWed.localDate).toBe("2026-12-02");
    expect(recWed.recommendedLanguage).toBe("de");

    const la = resolveLocalDateAndWeekday(wed, "America/Los_Angeles");
    expect(la.localDate).toBe("2026-12-01");
    const recLa = recommendDailyLanguage({
      enrolledLanguages: ["de", "zh"],
      now: wed,
      timezone: "America/Los_Angeles",
    });
    expect(recLa.recommendedLanguage).toBe("zh");

    const sun = new Date("2026-12-06T05:00:00Z");
    const recSun = recommendDailyLanguage({
      enrolledLanguages: ["de", "zh"],
      now: sun,
      timezone: "Asia/Ho_Chi_Minh",
      srsDueByLanguage: { de: 2, zh: 7 },
    });
    expect(recSun.isSundayChoice).toBe(true);
    expect(recSun.recommendedLanguage).toBe("zh");

    // Static guard: dashboard must call useTodayLearningPlan() without passing Zustand activeLanguage
    const dashboardSrc = fs.readFileSync(
      path.resolve(process.cwd(), "src/app/(student)/dashboard/page.tsx"),
      "utf8"
    );
    expect(dashboardSrc).toContain("useTodayLearningPlan()");
    expect(dashboardSrc).not.toContain("useTodayLearningPlan(activeLanguage)");
  });

  it("P1-02: enforces ONE shared daily session per local_date (DE then ZH same day returns 409 lock, never creates 2 sessions)", async () => {
    const { GET: getToday } = await import("@/app/api/learning-loop/today/route");
    const { POST: postSession } = await import("@/app/api/learning-loop/sessions/route");

    // Start today's 20-minute session with German
    const createDe = await postSession(
      new NextRequest("http://localhost/api/learning-loop/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ languageCode: "de" }),
      })
    );
    expect(createDe.status).toBe(201);
    const deJson = await createDe.json();
    expect(deJson.session.languageCode).toBe("de");
    expect(sessionsTable).toHaveLength(1);

    // Attempt to create a separate Chinese session on the exact same local_date -> 409 Conflict!
    const createZhSameDay = await postSession(
      new NextRequest("http://localhost/api/learning-loop/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ languageCode: "zh" }),
      })
    );
    expect(createZhSameDay.status).toBe(409);
    const conflictJson = await createZhSameDay.json();
    expect(conflictJson.code).toBe("DAILY_SESSION_LANGUAGE_LOCKED");
    expect(conflictJson.session.id).toBe(deJson.session.id);
    expect(conflictJson.session.languageCode).toBe("de");
    expect(sessionsTable).toHaveLength(1);

    // GET /today even with ?language=zh returns today's locked German session
    const todayRes = await getToday(
      new NextRequest("http://localhost/api/learning-loop/today?language=zh")
    );
    expect(todayRes.status).toBe(200);
    const todayJson = await todayRes.json();
    expect(todayJson.languageLockedForToday).toBe(true);
    expect(todayJson.selectedLanguage).toBe("de");
    expect(todayJson.session.id).toBe(deJson.session.id);
    expect(todayJson.sessionReviewedIds).toEqual(["de-hallo"]);
  });

  it("requires corrections and keeps the original practice result after reload", async () => {
    const { POST } = await import("@/app/api/learning-loop/sessions/route");
    const { PATCH } = await import("@/app/api/learning-loop/sessions/[id]/route");
    const { GET } = await import("@/app/api/learning-loop/today/route");
    const url = "http://localhost/api/learning-loop/sessions";
    const { session } = await (await POST(new NextRequest(url, {
      method: "POST", body: JSON.stringify({ languageCode: "de" }),
    }))).json();
    const step = findBeginnerStepById("de", session.contentRef);
    if (!step) throw new Error("Expected a beginner session");
    const { questions } = buildPayloadFromBeginnerStep(step).practice;
    const first = questions[0];
    const correct = await practiceAnswers(session);
    const firstAnswers = { ...correct, [first.id]: first.options.find(o => o !== first.correctAnswer) };
    const submit = (answers: Record<string, string | undefined>) => PATCH(new NextRequest(url + "/" + session.id, {
      method: "PATCH",
      body: JSON.stringify({ stepKey: "practice", stepStatus: "completed", answers, firstAnswers }),
    }), { params: { id: session.id } });
    expect((await submit(firstAnswers)).status).toBe(422);
    expect((await submit(correct)).status).toBe(200);
    const reloaded = await (await GET(new NextRequest("http://localhost/api/learning-loop/today"))).json();
    expect(reloaded.session.steps.practice.result).toEqual({ correct: questions.length - 1, total: questions.length });
  });

  it("P1-03: handles XP RPC failure atomically (no permanent XP loss) and succeeds idempotently on retry", async () => {
    const { POST: postSession } = await import("@/app/api/learning-loop/sessions/route");
    const { PATCH: patchSession } = await import("@/app/api/learning-loop/sessions/[id]/route");
    const { POST: completeSession } = await import(
      "@/app/api/learning-loop/sessions/[id]/complete/route"
    );

    const created = await (
      await postSession(
        new NextRequest("http://localhost/api/learning-loop/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ languageCode: "de" }),
        })
      )
    ).json();
    const sessionId = created.session.id as string;

    // Complete all 5 steps
    for (const stepKey of ["learn", "listen", "understand", "practice", "recall"] as const) {
      const res = await patchSession(
        new NextRequest(`http://localhost/api/learning-loop/sessions/${sessionId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ stepKey, stepStatus: "completed", answers: stepKey === "practice" ? await practiceAnswers(created.session) : undefined, stepDurationSeconds: 180 }),
        }),
        { params: { id: sessionId } }
      );
      expect(res.status).toBe(200);
    }

    // Attempt #1: XP RPC fails transiently -> 503, session is NOT stuck as completed!
    failNextXpAward = true;
    const failedComplete = await completeSession(
      new NextRequest(`http://localhost/api/learning-loop/sessions/${sessionId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ elapsedSeconds: 950 }),
      }),
      { params: { id: sessionId } }
    );
    expect(failedComplete.status).toBe(503);
    const failedJson = await failedComplete.json();
    expect(failedJson.code).toBe("XP_REWARD_RETRY_REQUIRED");
    expect(sessionsTable[0].status).toBe("in_progress");
    expect(sessionsTable[0].xp_reward_status).toBe("pending");

    // Attempt #2 (Retry): Succeeds atomically and awards 25 XP!
    const retryComplete = await completeSession(
      new NextRequest(`http://localhost/api/learning-loop/sessions/${sessionId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ elapsedSeconds: 960 }),
      }),
      { params: { id: sessionId } }
    );
    expect(retryComplete.status).toBe(200);
    const retryJson = await retryComplete.json();
    expect(retryJson.alreadyCompleted).toBe(false);
    expect(retryJson.xpAwarded).toBe(25);
    expect(retryJson.session.status).toBe("completed");
    expect(retryJson.session.xpRewardStatus).toBe("awarded");

    // Attempt #3 (Duplicate retry): Idempotent, awards 0 extra XP
    const duplicateComplete = await completeSession(
      new NextRequest(`http://localhost/api/learning-loop/sessions/${sessionId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      }),
      { params: { id: sessionId } }
    );
    expect(duplicateComplete.status).toBe(200);
    const dupJson = await duplicateComplete.json();
    expect(dupJson.alreadyCompleted).toBe(true);
    expect(dupJson.xpAwarded).toBe(0);
  });

  it("P1-04: prevents stale/concurrent PATCH from overwriting a completed session back to in_progress", async () => {
    const { POST: postSession } = await import("@/app/api/learning-loop/sessions/route");
    const { PATCH: patchSession } = await import("@/app/api/learning-loop/sessions/[id]/route");
    const { POST: completeSession } = await import(
      "@/app/api/learning-loop/sessions/[id]/complete/route"
    );

    const created = await (
      await postSession(
        new NextRequest("http://localhost/api/learning-loop/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ languageCode: "de" }),
        })
      )
    ).json();
    const sessionId = created.session.id as string;

    for (const stepKey of ["learn", "listen", "understand", "practice", "recall"] as const) {
      await patchSession(
        new NextRequest(`http://localhost/api/learning-loop/sessions/${sessionId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ stepKey, stepStatus: "completed", answers: stepKey === "practice" ? await practiceAnswers(created.session) : undefined, stepDurationSeconds: 120 }),
        }),
        { params: { id: sessionId } }
      );
    }

    // Interleave race: PATCH reads `in_progress`, then complete finishes BEFORE PATCH's UPDATE executes
    simulateCompleteBeforeNextPatchUpdate = async () => {
      const compRes = await completeSession(
        new NextRequest(`http://localhost/api/learning-loop/sessions/${sessionId}/complete`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ elapsedSeconds: 900 }),
        }),
        { params: { id: sessionId } }
      );
      expect(compRes.status).toBe(200);
    };

    const stalePatchRes = await patchSession(
      new NextRequest(`http://localhost/api/learning-loop/sessions/${sessionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stepKey: "recall",
          stepStatus: "in_progress",
          status: "in_progress",
          elapsedSeconds: 500,
        }),
      }),
      { params: { id: sessionId } }
    );

    expect(stalePatchRes.status).toBe(409);
    const staleJson = await stalePatchRes.json();
    expect(staleJson.code).toBe("SESSION_ALREADY_COMPLETED");
    // Database state MUST remain completed with intact steps
    expect(sessionsTable[0].status).toBe("completed");
    expect(sessionsTable[0].steps_json.recall.status).toBe("completed");
  });

  it("enforces HTTP 401 when unauthenticated and isolates User A vs User B under RLS", async () => {
    const { GET: getToday } = await import("@/app/api/learning-loop/today/route");
    const { POST: postSession } = await import("@/app/api/learning-loop/sessions/route");
    const { PATCH: patchSession } = await import("@/app/api/learning-loop/sessions/[id]/route");
    const { POST: completeSession } = await import(
      "@/app/api/learning-loop/sessions/[id]/complete/route"
    );

    // Unauthenticated -> 401 on all 4 routes
    activeAuthUserId = null;
    const fakeId = "33333333-3333-4333-8333-333333333333";
    expect((await getToday(new NextRequest("http://localhost/api/learning-loop/today"))).status).toBe(401);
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

    // User A creates session, User B cannot view/patch/complete it
    activeAuthUserId = USER_A;
    const createdA = await (
      await postSession(
        new NextRequest("http://localhost/api/learning-loop/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ languageCode: "de" }),
        })
      )
    ).json();
    const sessionIdA = createdA.session.id as string;

    activeAuthUserId = USER_B;
    const todayB = await (
      await getToday(new NextRequest("http://localhost/api/learning-loop/today"))
    ).json();
    expect(todayB.session).toBeNull();

    expect(
      (
        await patchSession(
          new NextRequest(`http://localhost/api/learning-loop/sessions/${sessionIdA}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ stepKey: "learn", stepStatus: "completed" }),
          }),
          { params: { id: sessionIdA } }
        )
      ).status
    ).toBe(404);

    expect(
      (
        await completeSession(
          new NextRequest(`http://localhost/api/learning-loop/sessions/${sessionIdA}/complete`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
          }),
          { params: { id: sessionIdA } }
        )
      ).status
    ).toBe(404);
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

  it("P2-01 & Migration 020: verifies safe untouched-15m backfill, 1-session-per-day constraint, guard trigger, and atomic RPC", () => {
    const sql = fs.readFileSync(
      path.resolve(process.cwd(), "supabase/migrations/020_guided_learning_loop.sql"),
      "utf8"
    );
    // P2-01 safe & reversible backfill
    expect(sql).toContain("daily_goal_customized BOOLEAN NOT NULL DEFAULT FALSE");
    expect(sql).toContain("daily_goal_migrated_from SMALLINT");
    expect(sql).toContain("WHERE daily_goal_minutes = 15");
    expect(sql).toContain("AND daily_goal_customized = FALSE");
    expect(sql).toContain("AND created_at = updated_at");
    // P1-02 1 session per user + local_date
    expect(sql).toContain("CONSTRAINT uq_guided_sessions_user_local_date UNIQUE (user_id, local_date)");
    // Hardened write-guard trigger (blocks XP tampering + P1-04 stale PATCH)
    expect(sql).toContain("CREATE OR REPLACE FUNCTION public.guard_guided_learning_session_write()");
    expect(sql).toContain("CREATE TRIGGER trg_guard_guided_learning_session_write");
    expect(sql).toContain("SET search_path = ''");
    // P1-03 hardened atomic RPC calling explicit 6-arg Migration 015 overload
    expect(sql).toContain("CREATE OR REPLACE FUNCTION public.complete_guided_learning_session");
    expect(sql).toContain("ALTER FUNCTION public.complete_guided_learning_session(UUID, INTEGER) OWNER TO postgres");
    expect(sql).toContain("FOR UPDATE");
    expect(sql).toContain("public.award_xp_and_update_streak(");
    expect(sql).toContain("v_user_id");
    // RLS & Column-level least-privilege grants
    expect(sql).toContain("ENABLE ROW LEVEL SECURITY");
    expect(sql).toContain("USING (auth.uid() = user_id)");
    expect(sql).toContain("REVOKE ALL ON TABLE public.guided_learning_sessions FROM PUBLIC, anon, authenticated");
    expect(sql).toContain("GRANT SELECT ON TABLE public.guided_learning_sessions TO authenticated");
    expect(sql).toContain("GRANT INSERT (");
    expect(sql).toContain("GRANT UPDATE (");
  });
});
