import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import {
  extractWordOrderTokens,
  prepareScrambledWordBank,
  validateSentenceOrderAnswer,
} from "@/lib/grammar/german-word-order";
import {
  gradeExaminationAttempt,
  gradeSingleQuestion,
  resolveExamPassingThreshold,
} from "@/services/scoring/scoring-engine";
import { evaluatePracticeAnswer } from "@/services/practice/practice-generator";
import { isGuidedSessionsSchemaMissingError } from "@/lib/learning-loop/supabase-errors";
import { SEED_EXAMINATIONS, SEED_QUESTIONS } from "@/lib/db/seed-data";
import { SupabaseLearningAdapter } from "@/lib/db/supabase-learning-adapter";
import type { Examination, QuestionBankItem } from "@/types";

const mockAuthUser = vi.hoisted(() => ({
  value: { id: "11111111-1111-4111-8111-111111111111", email: "p0-tester@chmany.edu.vn" } as {
    id: string;
    email: string;
  } | null,
}));

const mockSupabaseClient = vi.hoisted(() => ({
  client: null as unknown,
}));

vi.mock("@/lib/auth/server-auth", () => ({
  getAuthenticatedUser: vi.fn(async () => mockAuthUser.value),
}));

vi.mock("@/lib/supabase/config", () => ({
  isSupabaseConfigured: vi.fn(() => true),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(() => mockSupabaseClient.client),
}));

import { POST as createGuidedSession } from "@/app/api/learning-loop/sessions/route";
import { PATCH as patchGuidedSession } from "@/app/api/learning-loop/sessions/[id]/route";
import { POST as completeGuidedSession } from "@/app/api/learning-loop/sessions/[id]/complete/route";

describe("P0-1: guided_learning_sessions schema-cache resilience & Migration 020", () => {
  beforeEach(() => {
    mockAuthUser.value = {
      id: "11111111-1111-4111-8111-111111111111",
      email: "p0-tester@chmany.edu.vn",
    };
  });

  it("classifies PGRST205 / 42P01 missing guided_learning_sessions errors accurately", () => {
    expect(
      isGuidedSessionsSchemaMissingError({
        code: "PGRST205",
        message: "Could not find the table 'public.guided_learning_sessions' in the schema cache",
      })
    ).toBe(true);

    expect(
      isGuidedSessionsSchemaMissingError({
        code: "42P01",
        message: 'relation "public.guided_learning_sessions" does not exist',
      })
    ).toBe(true);

    expect(
      isGuidedSessionsSchemaMissingError({
        code: "23505",
        message: "duplicate key value violates unique constraint",
      })
    ).toBe(false);
  });

  it("returns 503 MIGRATION_020_REQUIRED instead of raw 500 when POST /sessions hits PGRST205", async () => {
    const schemaErr = {
      code: "PGRST205",
      message: "Could not find the table 'public.guided_learning_sessions' in the schema cache",
    };

    const makeChain = (table: string) => {
      const chain: Record<string, unknown> = {
        select: () => chain,
        eq: () => chain,
        lte: () => chain,
        lt: () => chain,
        order: () => chain,
        limit: () => chain,
        insert: () => chain,
        maybeSingle: async () =>
          table === "guided_learning_sessions"
            ? { data: null, error: schemaErr }
            : { data: null, error: null },
        single: async () =>
          table === "guided_learning_sessions"
            ? { data: null, error: schemaErr }
            : { data: null, error: null },
        then: (resolve: (val: unknown) => void) =>
          resolve({ data: [], error: table === "guided_learning_sessions" ? schemaErr : null }),
      };
      return chain;
    };

    mockSupabaseClient.client = {
      from: (table: string) => makeChain(table),
    };

    const req = new NextRequest("http://localhost:3000/api/learning-loop/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ languageCode: "de" }),
    });

    const res = await createGuidedSession(req);
    const json = await res.json();

    expect(res.status).toBe(503);
    expect(json.code).toBe("MIGRATION_020_REQUIRED");
    expect(json.migrationFile).toBe("supabase/migrations/020_guided_learning_loop.sql");
  });

  it("returns 503 MIGRATION_020_REQUIRED when PATCH /sessions/[id] hits schema cache error", async () => {
    const schemaErr = {
      code: "PGRST205",
      message: "Could not find the table 'public.guided_learning_sessions' in the schema cache",
    };

    const chain: Record<string, unknown> = {
      select: () => chain,
      eq: () => chain,
      maybeSingle: async () => ({ data: null, error: schemaErr }),
    };
    mockSupabaseClient.client = { from: () => chain };

    const req = new NextRequest(
      "http://localhost:3000/api/learning-loop/sessions/22222222-2222-4222-8222-222222222222",
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ elapsedSeconds: 30 }),
      }
    );

    const res = await patchGuidedSession(req, {
      params: { id: "22222222-2222-4222-8222-222222222222" },
    });
    const json = await res.json();

    expect(res.status).toBe(503);
    expect(json.code).toBe("MIGRATION_020_REQUIRED");
  });

  it("removes non-atomic XP fallback: returns 503 MIGRATION_020_REQUIRED without touching XP or session table when RPC is missing", async () => {
    const calledRpcs: string[] = [];
    const calledTables: string[] = [];

    mockSupabaseClient.client = {
      rpc: async (fn: string) => {
        calledRpcs.push(fn);
        return {
          data: null,
          error: {
            code: "PGRST202",
            message:
              "Could not find the function public.complete_guided_learning_session(p_elapsed_seconds, p_session_id) in the schema cache",
          },
        };
      },
      from: (table: string) => {
        calledTables.push(table);
        throw new Error(`Non-atomic fallback should NEVER query table ${table}`);
      },
    };

    const req = new NextRequest(
      "http://localhost:3000/api/learning-loop/sessions/22222222-2222-4222-8222-222222222222/complete",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ elapsedSeconds: 900 }),
      }
    );

    const res = await completeGuidedSession(req, {
      params: { id: "22222222-2222-4222-8222-222222222222" },
    });
    const json = await res.json();

    expect(res.status).toBe(503);
    expect(json.code).toBe("MIGRATION_020_REQUIRED");
    expect(calledRpcs).toEqual(["complete_guided_learning_session"]);
    expect(calledTables).toEqual([]);
  });

  it("verifies Migration 020 includes PostgREST reload, hardened SECURITY DEFINER, 6-arg XP call, column grants, and rollback docs", () => {
    const sqlPath = path.join(
      process.cwd(),
      "supabase/migrations/020_guided_learning_loop.sql"
    );
    const sql = fs.readFileSync(sqlPath, "utf8");

    expect(sql).toContain("CREATE TABLE IF NOT EXISTS public.guided_learning_sessions");
    expect(sql).toContain("uq_guided_sessions_user_local_date");
    expect(sql).toContain("complete_guided_learning_session");
    expect(sql).toContain("SET search_path = ''");
    expect(sql).toContain("OWNER TO postgres");
    expect(sql).toContain("daily_goal_migrated_from");
    expect(sql).toContain("GRANT INSERT (");
    expect(sql).toContain("GRANT UPDATE (");
    expect(sql).toContain("ENABLE ROW LEVEL SECURITY");
    expect(sql).toContain("NOTIFY pgrst, 'reload schema';");
    expect(sql).toContain("ROLLBACK GUIDE");
  });
});

describe("P0-2: examination_results.is_passed NOT NULL & deterministic pass/fail", () => {
  const goetheA1 = SEED_EXAMINATIONS.find((e) => e.id === "exam_goethe_a1_mock")!;

  it("computes strict boolean isPassed=true when confirmed score >= passingScore even with pending essay", () => {
    const answers: Record<string, { studentAnswer: unknown; isFlagged?: boolean }> = {};
    for (const sec of goetheA1.sections || []) {
      for (const q of sec.questions || []) {
        if (q.questionType === "short_response") {
          answers[q.id] = {
            studentAnswer: "Sehr geehrte Damen und Herren, ich möchte einen A1-Kurs buchen.",
          };
        } else if (q.id === "q_de_6") {
          answers[q.id] = { studentAnswer: "Ich lerne heute Deutsch" }; // German V2 inversion!
        } else {
          answers[q.id] = { studentAnswer: q.correctAnswer };
        }
      }
    }

    const { result } = gradeExaminationAttempt(
      goetheA1,
      answers,
      "att_goethe_pass",
      "user_1"
    );

    expect(result.totalScore).toBe(75);
    expect(result.maxScore).toBe(100);
    expect(result.gradingStatus).toBe("pending_review");
    expect(result.pendingReviewCount).toBe(1);
    expect(result.isPassed).toBe(true);
    expect(typeof result.isPassed).toBe("boolean");
  });

  it("computes strict boolean isPassed=false when confirmed score < passingScore with pending essay", () => {
    const { result } = gradeExaminationAttempt(
      goetheA1,
      {
        q_de_writing_1: {
          studentAnswer: "Hallo, ich möchte Deutsch lernen.",
        },
      },
      "att_goethe_fail",
      "user_1"
    );

    expect(result.totalScore).toBe(0);
    expect(result.gradingStatus).toBe("pending_review");
    expect(result.pendingReviewCount).toBe(1);
    expect(result.isPassed).toBe(false);
    expect(typeof result.isPassed).toBe("boolean");
  });

  it("derives framework + level passing threshold when exam.passingScore is invalid or omitted", () => {
    expect(
      resolveExamPassingThreshold(
        { passingScore: 0, totalScore: 200, examFramework: "hsk", levelCode: "HSK 1" },
        200
      )
    ).toBe(120);

    expect(
      resolveExamPassingThreshold(
        { passingScore: 180, totalScore: 300, examFramework: "hsk", levelCode: "HSK 4" },
        300
      )
    ).toBe(180);

    expect(
      resolveExamPassingThreshold(
        { passingScore: Number.NaN, totalScore: 100, examFramework: "goethe", levelCode: "B2" },
        100
      )
    ).toBe(60);

    expect(
      resolveExamPassingThreshold(
        { passingScore: 0, totalScore: 100, examFramework: "testdaf", levelCode: "TDN4" },
        100
      )
    ).toBe(70);

    expect(
      resolveExamPassingThreshold(
        { passingScore: 0, totalScore: 80, examFramework: "tocfl", levelCode: "Band B" },
        80
      )
    ).toBe(50);

    expect(
      resolveExamPassingThreshold(
        { passingScore: 0, totalScore: 100, examFramework: "hsk3", levelCode: "HSK 7-9" },
        100
      )
    ).toBe(65);
  });

  it("rejects missing/invalid exam structure cleanly", () => {
    expect(() =>
      gradeExaminationAttempt(
        { id: "" } as Examination,
        {},
        "att_invalid",
        "user_1"
      )
    ).toThrow(/INVALID_EXAM_DATA/);
  });

  it("persists non-null boolean is_passed and full metadata via SupabaseLearningAdapter and reads history cleanly", async () => {
    const userId = "33333333-3333-4333-8333-333333333333";
    const attemptId = "44444444-4444-4444-8444-444444444444";
    const examUuid = "55555555-5555-4555-8555-555555555555";
    const insertedResults: Record<string, unknown>[] = [];

    const attemptRow = {
      id: attemptId,
      user_id: userId,
      examination_id: examUuid,
      status: "in_progress",
      started_at: new Date(Date.now() - 120_000).toISOString(),
      expires_at: new Date(Date.now() + 600_000).toISOString(),
      submitted_at: null,
      answers_json: {
        q_de_writing_1: {
          studentAnswer: "Ich möchte einen Deutschkurs besuchen.",
          isFlagged: false,
        },
      },
    };

    const makeMockClient = () => ({
      auth: {
        getUser: async () => ({ data: { user: { id: userId } }, error: null }),
      },
      rpc: async () => ({
        data: { awarded: true, total_xp: 40, current_streak: 1, longest_streak: 1 },
        error: null,
      }),
      from: (table: string) => {
        const state: { action: string; payload?: Record<string, unknown> } = {
          action: "select",
        };
        const chain: Record<string, unknown> = {
          select: () => chain,
          eq: () => chain,
          order: () => chain,
          limit: () => chain,
          upsert: async () => ({ data: null, error: null }),
          update: (payload: Record<string, unknown>) => {
            state.action = "update";
            state.payload = payload;
            return chain;
          },
          insert: (payload: Record<string, unknown>) => {
            state.action = "insert";
            state.payload = payload;
            if (table === "examination_results") {
              if (typeof payload.is_passed !== "boolean") {
                return Promise.resolve({
                  data: null,
                  error: {
                    code: "23502",
                    message:
                      'null value in column "is_passed" of relation "examination_results" violates not-null constraint',
                  },
                });
              }
              insertedResults.push({
                id: "66666666-6666-4666-8666-666666666666",
                ...payload,
              });
            }
            return Promise.resolve({ data: payload, error: null });
          },
          maybeSingle: async () => {
            if (table === "examination_attempts") return { data: attemptRow, error: null };
            if (table === "examinations") {
              return {
                data: { id: examUuid, slug: goetheA1.id, title: goetheA1.title },
                error: null,
              };
            }
            if (table === "examination_results") {
              return { data: insertedResults[0] ?? null, error: null };
            }
            return { data: null, error: null };
          },
          single: async () => {
            if (table === "examination_attempts" && state.action === "update") {
              return {
                data: { ...attemptRow, ...(state.payload ?? {}), status: "graded" },
                error: null,
              };
            }
            return { data: null, error: null };
          },
          then: (resolve: (val: unknown) => void) => {
            if (table === "examination_results") {
              return resolve({ data: insertedResults, error: null });
            }
            return resolve({ data: [], error: null });
          },
        };
        return chain;
      },
    });

    const adapter = new SupabaseLearningAdapter(makeMockClient() as never, {
      vocabulary: [],
      examinations: [goetheA1],
    });

    const { result } = await adapter.submitExamAttempt(userId, attemptId);

    expect(insertedResults).toHaveLength(1);
    expect(typeof insertedResults[0].is_passed).toBe("boolean");
    expect(insertedResults[0].is_passed).toBe(false);
    expect(insertedResults[0].grading_status).toBe("pending_review");
    expect(insertedResults[0].pending_review_count).toBe(1);
    expect(insertedResults[0].level_code).toBe("A1");
    expect(insertedResults[0].language_code).toBe("de");
    expect(Number(insertedResults[0].duration_seconds)).toBeGreaterThanOrEqual(110);

    const history = await adapter.getExamResultsByUserId(userId);
    expect(history).toHaveLength(1);
    expect(history[0].isPassed).toBe(false);
    expect(history[0].gradingStatus).toBe("pending_review");
    expect(history[0].levelCode).toBe("A1");
  });
});

describe("P0-3: Word-ordering extraction & German grammatical word-order validation", () => {
  it("extracts word tiles reliably from options, bracketed promptVi, or canonical answer (never blank)", () => {
    expect(
      extractWordOrderTokens({
        options: ["lerne", "Deutsch", "Heute", "ich"],
        languageCode: "de",
      })
    ).toEqual(["lerne", "Deutsch", "Heute", "ich"]);

    expect(
      extractWordOrderTokens({
        options: undefined,
        promptVi:
          "Sắp xếp các từ sau thành câu trần thuật hoàn chỉnh đúng vị trí động từ V2: [lerne / Deutsch / Heute / ich]",
        languageCode: "de",
      })
    ).toEqual(["lerne", "Deutsch", "Heute", "ich"]);

    expect(
      extractWordOrderTokens({
        options: undefined,
        promptVi: "Sắp xếp câu",
        correctAnswer: "Heute lerne ich Deutsch",
        languageCode: "de",
      })
    ).toEqual(["Heute", "lerne", "ich", "Deutsch"]);

    const scrambled = prepareScrambledWordBank(
      ["Heute", "lerne", "ich", "Deutsch"],
      "Heute lerne ich Deutsch",
      "q_de_6",
      "de"
    );
    expect(scrambled).toHaveLength(4);
    expect(scrambled.join(" ")).not.toBe("Heute lerne ich Deutsch");
  });

  it("accepts all grammatically valid German V2 inversions and rejects V1/V3 errors", () => {
    // Valid German V2 declarative sentences
    expect(
      validateSentenceOrderAnswer({
        studentAnswer: "Heute lerne ich Deutsch",
        correctAnswer: "Heute lerne ich Deutsch",
        languageCode: "de",
      }).isCorrect
    ).toBe(true);

    const svo = validateSentenceOrderAnswer({
      studentAnswer: "Ich lerne heute Deutsch.",
      correctAnswer: "Heute lerne ich Deutsch",
      languageCode: "de",
    });
    expect(svo.isCorrect).toBe(true);
    expect(svo.matchedRule).toBe("german_v2_inversion");

    const objFronted = validateSentenceOrderAnswer({
      studentAnswer: "Deutsch lerne ich heute",
      correctAnswer: "Heute lerne ich Deutsch",
      languageCode: "de",
    });
    expect(objFronted.isCorrect).toBe(true);
    expect(objFronted.matchedRule).toBe("german_v2_inversion");

    // Ungrammatical German orders must be rejected
    expect(
      validateSentenceOrderAnswer({
        studentAnswer: "Heute ich lerne Deutsch", // V3 violation
        correctAnswer: "Heute lerne ich Deutsch",
        languageCode: "de",
      }).isCorrect
    ).toBe(false);

    expect(
      validateSentenceOrderAnswer({
        studentAnswer: "Ich heute lerne Deutsch", // V3 violation
        correctAnswer: "Heute lerne ich Deutsch",
        languageCode: "de",
      }).isCorrect
    ).toBe(false);

    expect(
      validateSentenceOrderAnswer({
        studentAnswer: "Lerne ich heute Deutsch", // V1 declarative violation
        correctAnswer: "Heute lerne ich Deutsch",
        languageCode: "de",
      }).isCorrect
    ).toBe(false);

    expect(
      validateSentenceOrderAnswer({
        studentAnswer: "Heute lerne Deutsch ich", // Subject detached from finite verb
        correctAnswer: "Heute lerne ich Deutsch",
        languageCode: "de",
      }).isCorrect
    ).toBe(false);
  });

  it("enforces German multi-word constituents, Satzklammer, and Nebensatz verb-final rules", () => {
    // Multi-word PP constituents
    expect(
      validateSentenceOrderAnswer({
        studentAnswer: "Ich fahre am Montag nach Berlin",
        correctAnswer: "Am Montag fahre ich nach Berlin",
        languageCode: "de",
      }).isCorrect
    ).toBe(true);

    expect(
      validateSentenceOrderAnswer({
        studentAnswer: "Montag am fahre ich nach Berlin", // broken PP
        correctAnswer: "Am Montag fahre ich nach Berlin",
        languageCode: "de",
      }).isCorrect
    ).toBe(false);

    // Satzklammer (modal + infinitive at end)
    expect(
      validateSentenceOrderAnswer({
        studentAnswer: "Heute möchte ich Deutsch lernen",
        correctAnswer: "Ich möchte heute Deutsch lernen",
        languageCode: "de",
      }).isCorrect
    ).toBe(true);

    expect(
      validateSentenceOrderAnswer({
        studentAnswer: "Heute möchte ich lernen Deutsch", // broken Satzklammer
        correctAnswer: "Ich möchte heute Deutsch lernen",
        languageCode: "de",
      }).isCorrect
    ).toBe(false);

    // Nebensatz verb-final
    expect(
      validateSentenceOrderAnswer({
        studentAnswer: "Weil ich krank bin, bleibe ich zu Hause",
        correctAnswer: "Ich bleibe zu Hause, weil ich krank bin",
        languageCode: "de",
      }).isCorrect
    ).toBe(true);

    expect(
      validateSentenceOrderAnswer({
        studentAnswer: "Ich bleibe zu Hause, weil ich bin krank", // Nebensatz verb NOT final
        correctAnswer: "Ich bleibe zu Hause, weil ich krank bin",
        languageCode: "de",
      }).isCorrect
    ).toBe(false);

    expect(
      validateSentenceOrderAnswer({
        studentAnswer: "Weil ich krank bin, ich bleibe zu Hause", // V3 after fronted Nebensatz
        correctAnswer: "Ich bleibe zu Hause, weil ich krank bin",
        languageCode: "de",
      }).isCorrect
    ).toBe(false);
  });

  it("keeps German and Chinese validation rules strictly separated", () => {
    expect(
      validateSentenceOrderAnswer({
        studentAnswer: "我今天学习汉语",
        correctAnswer: "我今天学习汉语",
        languageCode: "zh",
      }).isCorrect
    ).toBe(true);

    expect(
      validateSentenceOrderAnswer({
        studentAnswer: "汉语学习今天我",
        correctAnswer: "我今天学习汉语",
        languageCode: "zh",
      }).isCorrect
    ).toBe(false);
  });

  it("grades q_de_6 via scoring-engine and practice-generator using German V2 rules", () => {
    const qDe6 = SEED_QUESTIONS.find((q) => q.id === "q_de_6") as QuestionBankItem;
    expect(qDe6).toBeDefined();
    expect(qDe6.options).toEqual(["lerne", "Deutsch", "Heute", "ich"]);

    expect(
      gradeSingleQuestion({
        question: qDe6,
        studentAnswer: "Ich lerne heute Deutsch",
        points: 10,
      }).isCorrect
    ).toBe(true);

    expect(
      gradeSingleQuestion({
        question: qDe6,
        studentAnswer: "Heute ich lerne Deutsch",
        points: 10,
      }).isCorrect
    ).toBe(false);

    expect(
      evaluatePracticeAnswer(
        {
          id: "prac_de_v2",
          languageCode: "de",
          mode: "sentence_order",
          skill: "grammar",
          topicLabel: "V2",
          promptVi: "Sắp xếp câu",
          inputType: "tiles",
          tiles: ["lerne", "Deutsch", "Heute", "ich"],
          correctAnswer: "Heute lerne ich Deutsch",
          explanationVi: "V2",
        },
        "Ich lerne heute Deutsch"
      )
    ).toBe(true);
  });
});
