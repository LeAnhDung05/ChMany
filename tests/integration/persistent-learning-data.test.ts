// @vitest-environment node
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { NextRequest } from "next/server";
import { SupabaseLearningAdapter } from "@/lib/db/supabase-learning-adapter";
import {
  ConflictError,
  EntityNotFoundError,
  ForbiddenError,
  PersistenceUnavailableError,
  SessionExpiredError,
} from "@/lib/db/persistence-errors";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import { isUuid, toCatalogUuid } from "@/lib/db/slug-uuid";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { SEED_EXAMINATIONS, SEED_LESSONS, SEED_VOCABULARY } from "@/lib/db/seed-data";
import { CENTRAL_PUBLISHED_VOCABULARY } from "@/lib/db/central-vocabulary-data";
import { getWave1Catalog } from "@/lib/curriculum/wave1-curriculum";

// ============================================================================
// RLS-ENFORCING STATEFUL POSTGRES / POSTGREST TEST SIMULATOR
// Models PostgreSQL schema + constraints + RLS policies from migrations 001..014
// ============================================================================

interface SimDatabaseState {
  profiles: Map<string, Record<string, unknown>>;
  lessons: Map<string, Record<string, unknown>>;
  vocabulary_items: Map<string, Record<string, unknown>>;
  examinations: Map<string, Record<string, unknown>>;
  lesson_progress: Map<string, Record<string, unknown>>;
  vocabulary_reviews: Map<string, Record<string, unknown>>;
  vocabulary_review_history: Record<string, unknown>[];
  user_vocabulary_bookmarks: Map<string, Record<string, unknown>>;
  examination_attempts: Map<string, Record<string, unknown>>;
  examination_answers: Map<string, Record<string, unknown>>;
  examination_results: Map<string, Record<string, unknown>>;
  xp_transactions: Record<string, unknown>[];
  user_streaks: Map<string, Record<string, unknown>>;
  simulateOutage: boolean;
  nowOffsetMs: number;
}

function createSimDb(): SimDatabaseState {
  const wave1 = getWave1Catalog();
  const state: SimDatabaseState = {
    profiles: new Map([
      ["user-a-uuid-1111", { id: "user-a-uuid-1111", timezone: "Asia/Ho_Chi_Minh" }],
      ["user-b-uuid-2222", { id: "user-b-uuid-2222", timezone: "Europe/Berlin" }],
    ]),
    lessons: new Map(),
    vocabulary_items: new Map(),
    examinations: new Map(),
    lesson_progress: new Map(),
    vocabulary_reviews: new Map(),
    vocabulary_review_history: [],
    user_vocabulary_bookmarks: new Map(),
    examination_attempts: new Map(),
    examination_answers: new Map(),
    examination_results: new Map(),
    xp_transactions: [],
    user_streaks: new Map(),
    simulateOutage: false,
    nowOffsetMs: 0,
  };

  for (const l of [...SEED_LESSONS, ...wave1.lessons]) {
    const id = toCatalogUuid("lesson", l.id);
    state.lessons.set(id, {
      id,
      slug: isUuid(l.id) ? null : l.id,
      course_id: toCatalogUuid("course", "course_de_a1"),
      title_vi: l.titleVi,
    });
  }

  for (const v of [...CENTRAL_PUBLISHED_VOCABULARY, ...SEED_VOCABULARY, ...wave1.vocabulary]) {
    const id = toCatalogUuid("vocab", v.id);
    if (!state.vocabulary_items.has(id)) {
      state.vocabulary_items.set(id, {
        id,
        slug: isUuid(v.id) ? null : v.id,
        language_code: v.languageCode,
        framework_id: v.frameworkId ?? null,
        level_code: v.levelCode,
        word: v.word,
      });
    }
  }

  for (const e of SEED_EXAMINATIONS) {
    const id = toCatalogUuid("exam", e.id);
    state.examinations.set(id, {
      id,
      slug: isUuid(e.id) ? null : e.id,
      language_code: e.languageCode,
      exam_framework: e.examFramework,
      level_code: e.levelCode,
      title: e.title,
      duration_minutes: e.durationMinutes,
      passing_score: e.passingScore,
      total_score: e.totalScore,
    });
  }

  return state;
}

function getLocalDateIso(nowMs: number, tz: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(nowMs));
  } catch {
    return new Date(nowMs).toISOString().slice(0, 10);
  }
}

function createRlsSimClient(
  sessionUserId: string | null,
  db: SimDatabaseState
): SupabaseClient {
  const buildQuery = (table: string) => {
    const filters: Array<(row: Record<string, unknown>) => boolean> = [];
    let orderCol: string | null = null;
    let orderAsc = true;
    let limitCount: number | null = null;
    let op: "select" | "insert" | "update" | "upsert" = "select";
    let payload: unknown = null;
    let onConflictCol: string | undefined;

    const rlsCanSelect = (row: Record<string, unknown>): boolean => {
      if (["lessons", "vocabulary_items", "examinations"].includes(table)) return true;
      if (!sessionUserId) return false;
      if (table === "profiles") return row.id === sessionUserId;
      if (table === "examination_answers") {
        const attempt = db.examination_attempts.get(String(row.attempt_id));
        return Boolean(attempt && attempt.user_id === sessionUserId);
      }
      return row.user_id === sessionUserId;
    };

    const getRows = (): Record<string, unknown>[] => {
      switch (table) {
        case "profiles":
          return Array.from(db.profiles.values());
        case "lessons":
          return Array.from(db.lessons.values());
        case "vocabulary_items":
          return Array.from(db.vocabulary_items.values());
        case "examinations":
          return Array.from(db.examinations.values());
        case "lesson_progress":
          return Array.from(db.lesson_progress.values());
        case "vocabulary_reviews":
          return Array.from(db.vocabulary_reviews.values());
        case "vocabulary_review_history":
          return [...db.vocabulary_review_history];
        case "user_vocabulary_bookmarks":
          return Array.from(db.user_vocabulary_bookmarks.values());
        case "examination_attempts":
          return Array.from(db.examination_attempts.values());
        case "examination_answers":
          return Array.from(db.examination_answers.values());
        case "examination_results":
          return Array.from(db.examination_results.values());
        case "xp_transactions":
          return [...db.xp_transactions];
        case "user_streaks":
          return Array.from(db.user_streaks.values());
        default:
          return [];
      }
    };

    const execute = async (): Promise<{
      data: unknown;
      error: { code?: string; message: string } | null;
    }> => {
      if (db.simulateOutage) {
        return { data: null, error: { code: "ECONNREFUSED", message: "Connection refused" } };
      }

      if (op === "select") {
        let rows = getRows().filter(rlsCanSelect).filter((r) => filters.every((f) => f(r)));
        if (orderCol) {
          const c = orderCol;
          rows = rows.sort((a, b) => {
            const va = String(a[c] ?? "");
            const vb = String(b[c] ?? "");
            return orderAsc ? va.localeCompare(vb) : vb.localeCompare(va);
          });
        }
        if (limitCount !== null) {
          rows = rows.slice(0, limitCount);
        }
        return { data: rows.map((r) => structuredClone(r)), error: null };
      }

      if (!sessionUserId) {
        return { data: null, error: { code: "42501", message: "UNAUTHORIZED: new row violates RLS" } };
      }

      const nowIso = new Date(Date.now() + db.nowOffsetMs).toISOString();

      if (op === "insert" || op === "upsert") {
        const rowsIn = (Array.isArray(payload) ? payload : [payload]) as Record<string, unknown>[];
        const inserted: Record<string, unknown>[] = [];

        for (const raw of rowsIn) {
          const item = { ...raw };

          if (table === "examination_attempts") {
            if (item.user_id !== sessionUserId) {
              return { data: null, error: { code: "42501", message: "RLS WITH CHECK failed" } };
            }
            if (!db.examinations.has(String(item.examination_id))) {
              return { data: null, error: { code: "23503", message: "FK examination missing" } };
            }
            // Partial unique index check: active in_progress per (user_id, examination_id)
            const hasActive = Array.from(db.examination_attempts.values()).some(
              (a) =>
                a.user_id === item.user_id &&
                a.examination_id === item.examination_id &&
                a.status === "in_progress"
            );
            if (item.status === "in_progress" && hasActive) {
              return { data: null, error: { code: "23505", message: "Active attempt already exists" } };
            }
            const id = String(item.id || crypto.randomUUID());
            const full = { ...item, id, created_at: nowIso };
            db.examination_attempts.set(id, full);
            inserted.push(full);
          } else if (table === "examination_answers") {
            const attempt = db.examination_attempts.get(String(item.attempt_id));
            if (!attempt || attempt.user_id !== sessionUserId || attempt.status !== "in_progress") {
              return { data: null, error: { code: "42501", message: "RLS examination_answers failed" } };
            }
            const expiresMs = new Date(String(attempt.expires_at)).getTime();
            if (Date.now() + db.nowOffsetMs > expiresMs + 60_000) {
              return { data: null, error: { code: "42501", message: "RLS attempt deadline passed" } };
            }
            const key = `${item.attempt_id}:${item.question_id}`;
            const full = { ...item, id: db.examination_answers.get(key)?.id ?? crypto.randomUUID() };
            db.examination_answers.set(key, full);
            inserted.push(full);
          } else if (table === "examination_results") {
            const attempt = db.examination_attempts.get(String(item.attempt_id));
            if (
              item.user_id !== sessionUserId ||
              !attempt ||
              attempt.user_id !== sessionUserId ||
              !["in_progress", "submitted"].includes(String(attempt.status))
            ) {
              return { data: null, error: { code: "42501", message: "RLS examination_results failed" } };
            }
            if (db.examination_results.has(String(item.attempt_id))) {
              return { data: null, error: { code: "23505", message: "Duplicate attempt_id result" } };
            }
            const full = { ...item, id: String(item.id || crypto.randomUUID()) };
            db.examination_results.set(String(item.attempt_id), full);
            inserted.push(full);
          } else if (table === "vocabulary_reviews") {
            if (item.user_id !== sessionUserId) {
              return { data: null, error: { code: "42501", message: "RLS vocabulary_reviews failed" } };
            }
            if (!db.vocabulary_items.has(String(item.vocabulary_id))) {
              return { data: null, error: { code: "23503", message: "FK vocabulary_id missing" } };
            }
            const key = `${item.user_id}:${item.vocabulary_id}`;
            const existing = db.vocabulary_reviews.get(key);
            if (existing && !onConflictCol) {
              return { data: null, error: { code: "23505", message: "Unique review conflict" } };
            }
            const full = { ...existing, ...item, id: String(existing?.id ?? crypto.randomUUID()) };
            db.vocabulary_reviews.set(key, full);
            inserted.push(full);
          } else if (table === "vocabulary_review_history") {
            if (item.user_id !== sessionUserId) {
              return { data: null, error: { code: "42501", message: "RLS history failed" } };
            }
            if (
              item.idempotency_key &&
              db.vocabulary_review_history.some(
                (h) => h.user_id === item.user_id && h.idempotency_key === item.idempotency_key
              )
            ) {
              return { data: null, error: { code: "23505", message: "Duplicate history idempotency" } };
            }
            const full = { ...item, id: crypto.randomUUID() };
            db.vocabulary_review_history.push(full);
            inserted.push(full);
          } else if (table === "user_vocabulary_bookmarks") {
            if (item.user_id !== sessionUserId) {
              return { data: null, error: { code: "42501", message: "RLS bookmarks failed" } };
            }
            if (!db.vocabulary_items.has(String(item.vocabulary_id))) {
              return { data: null, error: { code: "23503", message: "FK vocabulary_id missing" } };
            }
            const key = `${item.user_id}:${item.vocabulary_id}`;
            const existing = db.user_vocabulary_bookmarks.get(key);
            const full = {
              ...existing,
              ...item,
              id: String(existing?.id ?? crypto.randomUUID()),
              created_at: existing?.created_at ?? nowIso,
            };
            db.user_vocabulary_bookmarks.set(key, full);
            inserted.push(full);
          }
        }
        return { data: inserted.map((r) => structuredClone(r)), error: null };
      }

      if (op === "update") {
        const patch = payload as Record<string, unknown>;
        const targetMap =
          table === "examination_attempts"
            ? db.examination_attempts
            : table === "profiles"
              ? db.profiles
              : null;
        if (!targetMap) {
          return { data: null, error: { code: "42501", message: "UPDATE denied by RLS" } };
        }
        const updatedRows: Record<string, unknown>[] = [];
        for (const [k, row] of targetMap.entries()) {
          if (!filters.every((f) => f(row))) continue;
          if (table === "examination_attempts") {
            if (
              row.user_id !== sessionUserId ||
              !["in_progress", "submitted"].includes(String(row.status))
            ) {
              continue;
            }
          } else if (table === "profiles" && row.id !== sessionUserId) {
            continue;
          }
          const updated = { ...row, ...patch };
          targetMap.set(k, updated);
          updatedRows.push(structuredClone(updated));
        }
        if (updatedRows.length === 0) {
          return { data: [], error: { code: "42501", message: "No rows updated under RLS" } };
        }
        return { data: updatedRows, error: null };
      }

      return { data: [], error: null };
    };

    const builder: Record<string, unknown> = {
      select: () => builder,
      eq: (col: string, val: unknown) => {
        filters.push((r) => r[col] === val);
        return builder;
      },
      order: (col: string, opts?: { ascending?: boolean }) => {
        orderCol = col;
        orderAsc = opts?.ascending !== false;
        return builder;
      },
      limit: (n: number) => {
        limitCount = n;
        return builder;
      },
      insert: (rows: unknown) => {
        op = "insert";
        payload = rows;
        return builder;
      },
      upsert: (rows: unknown, opts?: { onConflict?: string }) => {
        op = "upsert";
        payload = rows;
        onConflictCol = opts?.onConflict;
        return builder;
      },
      update: (patch: unknown) => {
        op = "update";
        payload = patch;
        return builder;
      },
      maybeSingle: async () => {
        const res = await execute();
        if (res.error) return { data: null, error: res.error };
        const arr = res.data as Record<string, unknown>[];
        return { data: arr[0] ?? null, error: null };
      },
      single: async () => {
        const res = await execute();
        if (res.error) return { data: null, error: res.error };
        const arr = res.data as Record<string, unknown>[];
        if (!arr[0]) {
          return { data: null, error: { code: "PGRST116", message: "0 rows returned" } };
        }
        return { data: arr[0], error: null };
      },
      then: (
        onFulfilled: (val: { data: unknown; error: { code?: string; message: string } | null }) => unknown,
        onRejected?: (err: unknown) => unknown
      ) => execute().then(onFulfilled, onRejected),
    };

    return builder;
  };

  const awardXpRpc = (params: Record<string, unknown>) => {
    if (!sessionUserId) {
      return { data: null, error: { message: "UNAUTHORIZED" } };
    }
    const amount = Number(params.p_amount);
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1000) {
      return { data: null, error: { message: "INVALID_XP_AMOUNT" } };
    }
    const idempotencyKey = (params.p_idempotency_key as string | null) ?? null;
    const nowMs = Date.now() + db.nowOffsetMs;
    const prof = db.profiles.get(sessionUserId);
    const tz = String(prof?.timezone || "Asia/Ho_Chi_Minh");
    const localDate = getLocalDateIso(nowMs, tz);

    let awarded = false;
    const alreadyExists =
      idempotencyKey &&
      db.xp_transactions.some(
        (t) => t.user_id === sessionUserId && t.idempotency_key === idempotencyKey
      );

    if (!alreadyExists) {
      awarded = true;
      db.xp_transactions.push({
        id: crypto.randomUUID(),
        user_id: sessionUserId,
        amount,
        source: String(params.p_source || "activity"),
        description_vi: String(params.p_description_vi || ""),
        idempotency_key: idempotencyKey,
        metadata: params.p_metadata ?? {},
        created_at: new Date(nowMs).toISOString(),
      });

      const prevStreak = db.user_streaks.get(sessionUserId);
      const prevDate = prevStreak?.last_active_date ? String(prevStreak.last_active_date) : null;
      const yesterdayMs = nowMs - 86_400_000;
      const yesterdayLocal = getLocalDateIso(yesterdayMs, tz);

      let current = 1;
      if (prevDate === localDate) {
        current = Math.max(1, Number(prevStreak?.current_streak ?? 1));
      } else if (prevDate === yesterdayLocal) {
        current = Number(prevStreak?.current_streak ?? 0) + 1;
      }
      const longest = Math.max(Number(prevStreak?.longest_streak ?? 0), current);
      db.user_streaks.set(sessionUserId, {
        user_id: sessionUserId,
        current_streak: current,
        longest_streak: longest,
        last_active_date: localDate,
        updated_at: new Date(nowMs).toISOString(),
      });
    }

    const totalXp = db.xp_transactions
      .filter((t) => t.user_id === sessionUserId)
      .reduce((s, t) => s + Number(t.amount), 0);
    const streakRow = db.user_streaks.get(sessionUserId);

    return {
      data: {
        awarded,
        total_xp: totalXp,
        current_streak: Number(streakRow?.current_streak ?? 0),
        longest_streak: Number(streakRow?.longest_streak ?? 0),
        last_active_date: streakRow?.last_active_date ?? localDate,
        idempotency_key: idempotencyKey,
      },
      error: null,
    };
  };

  return {
    auth: {
      getUser: async () => {
        if (!sessionUserId) {
          return { data: { user: null }, error: { message: "No active session" } };
        }
        return {
          data: {
            user: {
              id: sessionUserId,
              email: `${sessionUserId}@chmany.test`,
            },
          },
          error: null,
        };
      },
    },
    from: (table: string) => buildQuery(table),
    rpc: async (fnName: string, params: Record<string, unknown>) => {
      if (db.simulateOutage) {
        return { data: null, error: { code: "ECONNREFUSED", message: "Connection refused" } };
      }
      if (!sessionUserId) {
        return { data: null, error: { message: "UNAUTHORIZED" } };
      }

      if (fnName === "award_xp_and_update_streak") {
        return awardXpRpc(params);
      }

      if (fnName === "complete_lesson_progress") {
        const idOrSlug = String(params.p_lesson_slug_or_id);
        const lesson = Array.from(db.lessons.values()).find(
          (l) => l.id === idOrSlug || l.slug === idOrSlug
        );
        if (!lesson) {
          return { data: null, error: { message: "LESSON_NOT_FOUND" } };
        }
        const key = `${sessionUserId}:${lesson.id}`;
        const prev = db.lesson_progress.get(key);
        const wasCompleted = Boolean(prev?.is_completed);
        const reqCompleted = Boolean(params.p_is_completed);
        const effectiveCompleted = wasCompleted || reqCompleted;
        const nowIso = new Date(Date.now() + db.nowOffsetMs).toISOString();
        const percent = effectiveCompleted
          ? 100
          : Math.max(Number(prev?.completion_percent ?? 0), Number(params.p_completion_percent ?? 10));

        db.lesson_progress.set(key, {
          id: prev?.id ?? crypto.randomUUID(),
          user_id: sessionUserId,
          lesson_id: lesson.id,
          lesson_slug: lesson.slug,
          course_id: lesson.course_id,
          is_completed: effectiveCompleted,
          status: effectiveCompleted ? "completed" : "in_progress",
          completion_percent: percent,
          last_block_index: Math.max(Number(prev?.last_block_index ?? 0), Number(params.p_last_block_index ?? 0)),
          notes_text: params.p_notes_text ?? prev?.notes_text ?? null,
          completed_at: effectiveCompleted ? (prev?.completed_at ?? nowIso) : null,
          last_accessed_at: nowIso,
          updated_at: nowIso,
        });

        let xpResult = null;
        if (effectiveCompleted && !wasCompleted) {
          const xpRes = awardXpRpc({
            p_amount: 30,
            p_source: "lesson_complete",
            p_description_vi: `Hoàn thành bài học ${String(lesson.title_vi)}`,
            p_idempotency_key: `lesson_complete:${String(lesson.id)}`,
            p_metadata: { lesson_id: lesson.id, lesson_slug: lesson.slug },
          });
          xpResult = xpRes.data;
        }

        return {
          data: {
            lesson_id: lesson.id,
            lesson_slug: lesson.slug,
            is_completed: effectiveCompleted,
            status: effectiveCompleted ? "completed" : "in_progress",
            completion_percent: percent,
            xp_result: xpResult,
          },
          error: null,
        };
      }

      return { data: null, error: { message: `Unknown RPC ${fnName}` } };
    },
  } as unknown as SupabaseClient;
}

// ============================================================================
// MANDATORY TESTS A-E & ARCHITECTURE AUDIT
// ============================================================================

describe("Phase 01A: Persistent Learning Data & RLS Integration Tests (TEST A-E)", () => {
  const USER_A = "user-a-uuid-1111";
  const USER_B = "user-b-uuid-2222";
  let db: SimDatabaseState;

  const createAdapterFor = (userId: string | null) =>
    new SupabaseLearningAdapter(createRlsSimClient(userId, db), {
      vocabulary: repository.getCatalogVocabularySnapshot(),
      examinations: repository.getCatalogExaminationsSnapshot(),
    });

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-12T03:00:00.000Z"));
    db = createSimDb();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  // --------------------------------------------------------------------------
  // ARCHITECTURE GUARDS
  // --------------------------------------------------------------------------
  describe("Architecture & Environment Guarantees", () => {
    it("strictly disables in-memory fallback when NODE_ENV === production", () => {
      expect(shouldUseInMemoryRepository()).toBe(true); // NODE_ENV === 'test'
      vi.stubEnv("NODE_ENV", "production");
      vi.stubEnv("CHMANY_ALLOW_IN_MEMORY_LEARNING", "true");
      expect(shouldUseInMemoryRepository()).toBe(false);
    });

    it("throws explicit error in createAdminClient when SUPABASE_SECRET_KEY is absent and blocks browser execution", () => {
      vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
      vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test_anon_key_payload");
      vi.stubEnv("SUPABASE_SECRET_KEY", "");
      vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
      expect(hasAdminSecretConfigured()).toBe(false);
      expect(() => createAdminClient()).toThrow(/SUPABASE_SECRET_KEY/i);

      vi.stubGlobal("window", {});
      expect(() => createAdminClient()).toThrow(/browser contexts/i);
    });

    it("validates generated migrations 013 and 014 exist and enforce RLS + idempotency", () => {
      const m13 = fs.readFileSync(
        path.join(process.cwd(), "supabase/migrations/013_persistent_learning_data.sql"),
        "utf8"
      );
      const m14 = fs.readFileSync(
        path.join(process.cwd(), "supabase/migrations/014_seed_learning_catalog.sql"),
        "utf8"
      );

      expect(m13).toContain("CREATE UNIQUE INDEX uq_lessons_slug");
      expect(m13).toContain("CREATE TABLE IF NOT EXISTS public.vocabulary_review_history");
      expect(m13).toContain("CREATE TABLE IF NOT EXISTS public.user_vocabulary_bookmarks");
      expect(m13).toContain("Users can update own attempts");
      expect(m13).toContain("Users can insert own result for active attempt");
      expect(m13).toContain("award_xp_and_update_streak");
      expect(m13).toContain("complete_lesson_progress");
      expect(m13).not.toContain("p_user_id"); // Must derive auth.uid(), never caller param

      expect(m14).toContain("lesson_de_hello");
      expect(m14).toContain(toCatalogUuid("lesson", "lesson_de_hello"));
      expect(m14).toContain("exam_goethe_a1_mock");
      expect(m14).toContain(toCatalogUuid("exam", "exam_goethe_a1_mock"));
    });
  });

  // --------------------------------------------------------------------------
  // TEST A: LESSON PROGRESS PERSISTENCE & SLUG RESOLUTION
  // --------------------------------------------------------------------------
  describe("TEST A – Lesson Progress Persistence Across Reload / Device", () => {
    it("resolves lesson slug to deterministic UUID, saves completion & notes, and survives fresh client instantiation", async () => {
      const device1 = createAdapterFor(USER_A);

      const saved = await device1.updateLessonProgress(USER_A, "lesson_de_hello", {
        isCompleted: true,
        lastBlockIndex: 3,
        completionPercent: 100,
        notesText: "Hallo = Xin chào (nhớ phân biệt với Guten Tag)",
      });

      expect(saved.lessonId).toBe(toCatalogUuid("lesson", "lesson_de_hello"));
      expect(saved.lessonSlug).toBe("lesson_de_hello");
      expect(saved.isCompleted).toBe(true);
      expect(saved.xpResult?.awarded).toBe(true);
      expect(saved.xpResult?.totalXp).toBe(30);

      // Fresh client instance simulating full browser reload / second device login
      const device2 = createAdapterFor(USER_A);
      const completed = await device2.getLessonProgress(USER_A, "lesson_de_hello");
      const detail = await device2.getLessonProgressDetail(USER_A, "lesson_de_hello");
      const map = await device2.getUserLessonProgress(USER_A);

      expect(completed).toBe(true);
      expect(detail?.notesText).toBe("Hallo = Xin chào (nhớ phân biệt với Guten Tag)");
      expect(detail?.completionPercent).toBe(100);
      expect(map["lesson_de_hello"]).toBe(true);
      expect(map[toCatalogUuid("lesson", "lesson_de_hello")]).toBe(true);
    });

    it("rejects non-existent lesson slug with EntityNotFoundError and records zero progress or XP", async () => {
      const adapter = createAdapterFor(USER_A);
      await expect(
        adapter.saveLessonProgress(USER_A, "lesson_does_not_exist_999", true)
      ).rejects.toThrow(EntityNotFoundError);

      expect(db.lesson_progress.size).toBe(0);
      expect(await adapter.getUserTotalXp(USER_A)).toBe(0);
    });

    it("refuses fake save when session is missing or DB is unreachable", async () => {
      const unauth = createAdapterFor(null);
      await expect(unauth.saveLessonProgress(USER_A, "lesson_de_hello", true)).rejects.toThrow(
        SessionExpiredError
      );

      const device = createAdapterFor(USER_A);
      db.simulateOutage = true;
      await expect(device.saveLessonProgress(USER_A, "lesson_de_hello", true)).rejects.toThrow(
        PersistenceUnavailableError
      );
      expect(db.lesson_progress.size).toBe(0);
    });
  });

  // --------------------------------------------------------------------------
  // TEST B: SRS QUEUE, REVIEW HISTORY & BOOKMARKS
  // --------------------------------------------------------------------------
  describe("TEST B – SRS Queue, SM-2 History & Idempotent Reviews", () => {
    it("persists SM-2 intervals, append-only review history, bookmarks, and idempotency retries across sessions", async () => {
      const device1 = createAdapterFor(USER_A);
      const queueBefore = await device1.getSrsQueue(USER_A, "de");
      expect(queueBefore.length).toBeGreaterThan(0);

      const firstVocabId = queueBefore[0].vocabularyId;

      // 1. Record review with explicit idempotency key
      const rev1 = await device1.recordSrsReview(USER_A, firstVocabId, "good", {
        idempotencyKey: "client-click-001",
      });
      expect(rev1.repetitionCount).toBe(1);
      expect(rev1.intervalDays).toBe(1);

      // Duplicate network retry with same idempotencyKey must NOT re-increment SM-2 or award extra XP
      const revRetry = await device1.recordSrsReview(USER_A, firstVocabId, "good", {
        idempotencyKey: "client-click-001",
      });
      expect(revRetry.repetitionCount).toBe(1);
      expect(revRetry.intervalDays).toBe(1);

      // 2. Toggle bookmark & mastered state
      await device1.toggleVocabularyBookmark(USER_A, firstVocabId, {
        isBookmarked: true,
        isMastered: false,
      });

      // 3. Re-read from fresh session (device 2)
      const device2 = createAdapterFor(USER_A);
      const history = await device2.getSrsReviewHistory(USER_A, 20);
      const bookmarks = await device2.getVocabularyBookmarks(USER_A, "de");
      const totalXp = await device2.getUserTotalXp(USER_A);

      expect(history).toHaveLength(1);
      expect(history[0].rating).toBe(4); // good
      expect(history[0].newIntervalDays).toBe(1);
      expect(bookmarks).toHaveLength(1);
      expect(bookmarks[0].isBookmarked).toBe(true);
      expect(totalXp).toBe(5); // Exactly 5 XP once!
    });
  });

  // --------------------------------------------------------------------------
  // TEST C: EXAM ATTEMPT START, AUTOSAVE, RESUME, SUBMIT & EXPIRATION
  // --------------------------------------------------------------------------
  describe("TEST C – Exam Attempt Autosave, Resume Recovery & Server-Authoritative Grading", () => {
    const EXAM_ID = "exam_goethe_a1_mock";

    it("starts exam, autosaves answers, resumes across reload, grades on server once, and blocks duplicate submit", async () => {
      const examDef = SEED_EXAMINATIONS.find((e) => e.id === EXAM_ID)!;
      const firstQuestion = examDef.sections![0].questions![0];

      // 1. Start attempt
      const session1 = createAdapterFor(USER_A);
      const started = await session1.getOrResumeExamAttempt(USER_A, EXAM_ID);
      expect(started.isResumed).toBe(false);
      expect(started.remainingSeconds).toBe(examDef.durationMinutes * 60);

      // 2. Autosave answer + flag
      await session1.saveExamAnswers(USER_A, started.attempt.id, {
        [firstQuestion.id]: {
          studentAnswer: firstQuestion.correctAnswer,
          isFlagged: true,
        },
      });

      // 3. Advance time 30s and simulate full browser refresh / new device session
      vi.advanceTimersByTime(30_000);
      const session2 = createAdapterFor(USER_A);
      const resumed = await session2.getOrResumeExamAttempt(USER_A, EXAM_ID);
      expect(resumed.isResumed).toBe(true);
      expect(resumed.attempt.id).toBe(started.attempt.id);
      expect(resumed.remainingSeconds).toBe(examDef.durationMinutes * 60 - 30);
      expect(resumed.attempt.answers?.[firstQuestion.id]?.studentAnswer).toEqual(
        firstQuestion.correctAnswer
      );
      expect(resumed.attempt.answers?.[firstQuestion.id]?.isFlagged).toBe(true);

      // 4. Submit deterministically on server
      const submitted1 = await session2.submitExamAttempt(USER_A, started.attempt.id);
      expect(submitted1.attempt.status).toBe("graded");
      expect(submitted1.result.totalScore).toBeGreaterThanOrEqual(firstQuestion.points);

      // 5. Duplicate submit must return stored result without re-awarding XP
      const xpAfterFirstSubmit = await session2.getUserTotalXp(USER_A);
      const submitted2 = await session2.submitExamAttempt(USER_A, started.attempt.id);
      expect(submitted2.result.id).toBe(submitted1.result.id);
      expect(await session2.getUserTotalXp(USER_A)).toBe(xpAfterFirstSubmit);
    });

    it("rejects autosave and submit past expiration + 60s server grace window", async () => {
      const adapter = createAdapterFor(USER_A);
      const started = await adapter.getOrResumeExamAttempt(USER_A, EXAM_ID);
      const examDef = SEED_EXAMINATIONS.find((e) => e.id === EXAM_ID)!;

      // Jump past duration + 2 minutes (> 60s grace)
      vi.advanceTimersByTime((examDef.durationMinutes + 2) * 60_000);

      await expect(
        adapter.saveExamAnswers(USER_A, started.attempt.id, {
          q_any: { studentAnswer: "A", isFlagged: false },
        })
      ).rejects.toThrow(ConflictError);

      await expect(adapter.submitExamAttempt(USER_A, started.attempt.id)).rejects.toThrow(
        ConflictError
      );
    });
  });

  // --------------------------------------------------------------------------
  // TEST D: XP & TIMEZONE-AWARE STREAK IDEMPOTENCY
  // --------------------------------------------------------------------------
  describe("TEST D – XP Idempotency & Timezone-Aware Streak Calculation", () => {
    it("starts at 0 XP / 0 streak, awards XP atomically across consecutive days per user timezone, and resets after gap", async () => {
      const adapter = createAdapterFor(USER_A);
      expect(await adapter.getUserTotalXp(USER_A)).toBe(0);
      expect((await adapter.getUserStreak(USER_A)).currentStreak).toBe(0);

      // Day 1 completion
      const d1 = await adapter.updateLessonProgress(USER_A, "lesson_de_hello", {
        isCompleted: true,
      });
      expect(d1.xpResult?.totalXp).toBe(30);
      expect(d1.xpResult?.currentStreak).toBe(1);

      // Repeating same lesson completion must NEVER grant another 30 XP
      const d1Repeat = await adapter.updateLessonProgress(USER_A, "lesson_de_hello", {
        isCompleted: true,
      });
      expect(d1Repeat.xpResult).toBeNull();
      expect(await adapter.getUserTotalXp(USER_A)).toBe(30);

      // Advance exactly +1 calendar day -> streak increments to 2
      vi.advanceTimersByTime(86_400_000);
      const d2 = await adapter.awardXp(USER_A, 15, "Hoàn thành luyện tập ngày 2", {
        idempotencyKey: "day2-practice",
      });
      expect(d2.awarded).toBe(true);
      expect(d2.currentStreak).toBe(2);
      expect(d2.longestStreak).toBe(2);
      expect(d2.totalXp).toBe(45);

      // Skip 3 days -> streak resets to 1, longest stays 2
      vi.advanceTimersByTime(3 * 86_400_000);
      expect((await adapter.getUserStreak(USER_A)).currentStreak).toBe(0);
      const d5 = await adapter.awardXp(USER_A, 10, "Quay lại học", {
        idempotencyKey: "day5-return",
      });
      expect(d5.currentStreak).toBe(1);
      expect(d5.longestStreak).toBe(2);
      expect(d5.totalXp).toBe(55);
    });

    it("enforces idempotency in repository.awardXp for practice activities (SpeedQuiz / Shadowing)", async () => {
      const practiceUser = "practice-xp-user-1";
      const firstAward = await repository.awardXp(
        practiceUser,
        25,
        "Hoàn thành Phản Xạ 60s (5 câu đúng)",
        { source: "speed_quiz", idempotencyKey: "speed_quiz:session_01" }
      );
      expect(firstAward.awarded).toBe(true);
      expect(firstAward.totalXp).toBe(25);

      const duplicateAward = await repository.awardXp(
        practiceUser,
        25,
        "Hoàn thành Phản Xạ 60s (5 câu đúng)",
        { source: "speed_quiz", idempotencyKey: "speed_quiz:session_01" }
      );
      expect(duplicateAward.awarded).toBe(false);
      expect(duplicateAward.totalXp).toBe(25);
    });
  });

  // --------------------------------------------------------------------------
  // TEST E: CROSS-USER ISOLATION (RLS & IDOR PROTECTION)
  // --------------------------------------------------------------------------
  describe("TEST E – Cross-Account RLS & Authorization Isolation", () => {
    it("completely isolates User A data from User B across PostgreSQL RLS", async () => {
      const clientA = createRlsSimClient(USER_A, db);
      const clientB = createRlsSimClient(USER_B, db);
      const adapterA = new SupabaseLearningAdapter(clientA, {
        vocabulary: repository.getCatalogVocabularySnapshot(),
        examinations: repository.getCatalogExaminationsSnapshot(),
      });
      const adapterB = new SupabaseLearningAdapter(clientB, {
        vocabulary: repository.getCatalogVocabularySnapshot(),
        examinations: repository.getCatalogExaminationsSnapshot(),
      });

      // User A completes a lesson and starts + saves an exam attempt
      await adapterA.saveLessonProgress(USER_A, "lesson_de_hello", true);
      const attemptA = await adapterA.getOrResumeExamAttempt(USER_A, "exam_goethe_a1_mock");
      await adapterA.saveExamAnswers(USER_A, attemptA.attempt.id, {
        q1: { studentAnswer: "Hallo", isFlagged: false },
      });

      // User B sees 0 of User A's progress, XP, streaks, or exam attempts
      expect(await adapterB.getUserTotalXp(USER_B)).toBe(0);
      expect(await adapterB.getUserLessonProgress(USER_B)).toEqual({});
      expect(await adapterB.getExamAttemptsByUserId(USER_B)).toHaveLength(0);
      expect(await adapterB.getExamAttemptById(USER_B, attemptA.attempt.id)).toBeNull();

      // User B attempting to modify or submit User A's attempt is blocked
      await expect(
        adapterB.saveExamAnswers(USER_B, attemptA.attempt.id, {
          q1: { studentAnswer: "HACKED", isFlagged: false },
        })
      ).rejects.toThrow(EntityNotFoundError);

      await expect(
        adapterB.submitExamAttempt(USER_B, attemptA.attempt.id)
      ).rejects.toThrow(EntityNotFoundError);

      // User B attempting to forge expectedUserId = USER_A via Adapter throws ForbiddenError
      await expect(adapterB.getUserTotalXp(USER_A)).rejects.toThrow(ForbiddenError);

      // Direct PostgREST table spoof: User B trying to INSERT into examination_attempts with user_id = USER_A fails RLS
      const spoofRes = await clientB.from("examination_attempts").insert({
        user_id: USER_A,
        examination_id: toCatalogUuid("exam", "exam_goethe_a1_mock"),
        status: "in_progress",
        started_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 600_000).toISOString(),
      });
      expect(spoofRes.error?.code).toBe("42501");

      // Direct PostgREST table spoof: User B trying to INSERT fake result for User A fails RLS
      const resultSpoof = await clientB.from("examination_results").insert({
        attempt_id: attemptA.attempt.id,
        user_id: USER_A,
        examination_id: toCatalogUuid("exam", "exam_goethe_a1_mock"),
        total_score: 100,
        max_score: 100,
        percentage: 100,
        is_passed: true,
        section_scores: {},
        correct_count: 10,
        incorrect_count: 0,
        unanswered_count: 0,
      });
      expect(resultSpoof.error?.code).toBe("42501");
    });

    it("enforces HTTP 401 across all new/updated learning API routes when unauthenticated", async () => {
      const progressRoute = await import("@/app/api/progress/lessons/route");
      const summaryRoute = await import("@/app/api/progress/summary/route");
      const xpRoute = await import("@/app/api/progress/xp/route");
      const srsHistoryRoute = await import("@/app/api/srs/history/route");
      const bookmarksRoute = await import("@/app/api/srs/bookmarks/route");
      const attemptsRoute = await import("@/app/api/exams/attempts/route");
      const exportDataRoute = await import("@/app/api/user/export-data/route");

      const reqGetProgress = new NextRequest("http://localhost:3000/api/progress/lessons");
      const reqPostProgress = new NextRequest("http://localhost:3000/api/progress/lessons", {
        method: "POST",
        body: JSON.stringify({ lessonId: "lesson_de_hello", isCompleted: true }),
      });
      const reqPostXp = new NextRequest("http://localhost:3000/api/progress/xp", {
        method: "POST",
        body: JSON.stringify({
          amount: 15,
          source: "shadowing",
          descriptionVi: "Luyện phát âm Shadowing",
          idempotencyKey: "shadowing:sh_de_1:2026-11-12",
        }),
      });

      const res1 = await progressRoute.GET(reqGetProgress);
      const res2 = await progressRoute.POST(reqPostProgress);
      const res3 = await summaryRoute.GET(new NextRequest("http://localhost:3000/api/progress/summary"));
      const res4 = await srsHistoryRoute.GET(new NextRequest("http://localhost:3000/api/srs/history"));
      const res5 = await bookmarksRoute.GET(new NextRequest("http://localhost:3000/api/srs/bookmarks"));
      const res6 = await attemptsRoute.GET(new NextRequest("http://localhost:3000/api/exams/attempts"));
      const res7 = await xpRoute.POST(reqPostXp);
      const res8 = await exportDataRoute.GET(new NextRequest("http://localhost:3000/api/user/export-data"));

      expect(res1.status).toBe(401);
      expect(res2.status).toBe(401);
      expect(res3.status).toBe(401);
      expect(res4.status).toBe(401);
      expect(res5.status).toBe(401);
      expect(res6.status).toBe(401);
      expect(res7.status).toBe(401);
      expect(res8.status).toBe(401);
    });
  });
});