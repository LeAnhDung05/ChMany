import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { completedActivities } from "@/lib/learning-loop/completed-content";
import { getBeginnerSteps } from "@/lib/curriculum/beginner-path";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import {
  createRequestLearningAdapter,
  handlePersistenceRouteError,
} from "@/lib/db/server-learning-adapter";

const BeginnerStepPostSchema = z.object({
  languageCode: z.enum(["de", "zh"]),
  stepId: z.string().trim().min(3).max(80),
  answers: z.record(z.string().min(1).max(120), z.string().min(1).max(1000)),
});

export interface BeginnerStepProgressItem {
  stepId: string;
  languageCode: "de" | "zh";
  status: "not_started" | "in_progress" | "completed";
  quizScore: number | null;
  completedAt: string | null;
}

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để tải tiến độ lộ trình người mới.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const language = searchParams.get("language") === "zh" ? "zh" : "de";

    if (shouldUseInMemoryRepository() || !isSupabaseConfigured()) {
      const txs = await repository.getXpTransactions(authUser.id, 100);
      const progress: BeginnerStepProgressItem[] = [];
      for (const tx of txs) {
        if (tx.source === "beginner_step" && tx.descriptionVi.includes(`[${language}:`)) {
          const match = tx.descriptionVi.match(/\[(?:de|zh):([^\]]+)\]/);
          if (match?.[1]) {
            progress.push({
              stepId: match[1],
              languageCode: language,
              status: "completed",
              quizScore: 100,
              completedAt: tx.createdAt,
            });
          }
        }
      }
      return NextResponse.json({ progress });
    }

    const supabase = createClient();

    const history = await completedActivities(supabase, authUser.id);
    const withGuided = (progress: BeginnerStepProgressItem[]) => {
      const combined = new Map(progress.map(item => [item.stepId, item]));
      for (const item of history[language].values()) {
        if (item.kind === "beginner_step" && combined.get(item.ref)?.status !== "completed") {
          combined.set(item.ref, { stepId: item.ref, status: "completed", languageCode: language,
            quizScore: item.score, completedAt: item.completedAt });
        }
      }
      return [...combined.values()];
    };

    // 1. Primary table: beginner_step_progress (Migration 016)
    const { data: rows, error } = await supabase
      .from("beginner_step_progress")
      .select("step_id, language_code, status, quiz_score, completed_at")
      .eq("user_id", authUser.id)
      .eq("language_code", language);

    if (!error && Array.isArray(rows) && rows.length > 0) {
      const progress: BeginnerStepProgressItem[] = rows.map((row) => ({
        stepId: String(row.step_id),
        languageCode: row.language_code === "zh" ? "zh" : "de",
        status: (row.status as BeginnerStepProgressItem["status"]) || "completed",
        quizScore: Number(row.quiz_score) || 0,
        completedAt: row.completed_at || null,
      }));
      return NextResponse.json({ progress: withGuided(progress) });
    }

    // 2. Fallback read from durable xp_transactions (Migration 001/013)
    const { data: xpRows } = await supabase
      .from("xp_transactions")
      .select("source, description_vi, idempotency_key, metadata, created_at")
      .eq("user_id", authUser.id)
      .eq("source", "beginner_step")
      .order("created_at", { ascending: false })
      .limit(100);

    const seen = new Set<string>();
    const progress: BeginnerStepProgressItem[] = [];
    for (const row of xpRows || []) {
      const meta = (row.metadata || {}) as Record<string, unknown>;
      const stepId = typeof meta.stepId === "string" ? meta.stepId : null;
      const lang = meta.languageCode === "zh" ? "zh" : meta.languageCode === "de" ? "de" : null;
      if (stepId && lang === language && !seen.has(stepId)) {
        seen.add(stepId);
        progress.push({
          stepId,
          languageCode: language,
          status: "completed",
          quizScore: typeof meta.quizScore === "number" ? meta.quizScore : 100,
          completedAt: row.created_at || null,
        });
      }
    }

    return NextResponse.json({ progress: withGuided(progress) });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể tải tiến độ bước nền tảng.");
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để lưu tiến độ lộ trình người mới.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = BeginnerStepPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu tiến độ không hợp lệ.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { languageCode, stepId, answers } = parsed.data;
    const step = getBeginnerSteps(languageCode).find((item) => item.id === stepId);
    if (!step || !step.quiz.length || !step.quiz.every((q) => answers[q.id] === q.correctAnswer)) {
      return NextResponse.json({ error: "Hãy làm lại các câu chưa đúng trước khi hoàn thành." }, { status: 422 });
    }
    const stepTitleVi = step.titleVi;
    const status = "completed";
    const quizScore = 100;
    const nowIso = new Date().toISOString();

    // Save to beginner_step_progress when Migration 016 is present
    if (!shouldUseInMemoryRepository() && isSupabaseConfigured()) {
      const supabase = createClient();
      const { error } = await supabase.from("beginner_step_progress").upsert(
        {
          user_id: authUser.id,
          language_code: languageCode,
          step_id: stepId,
          status,
          quiz_score: quizScore,
          completed_at: status === "completed" ? nowIso : null,
          updated_at: nowIso,
        },
        { onConflict: "user_id,step_id" }
      );
      if (error) throw error;
    }

    // Award idempotent XP on completion (also serves as durable fallback ledger)
    let xpResult = null;
    if (status === "completed") {
      const idempotencyKey = `beginner_step:${authUser.id}:${stepId}`;
      const description = `Hoàn thành bước nền tảng [${languageCode}:${stepId}]: ${stepTitleVi}`;
      xpResult = shouldUseInMemoryRepository()
        ? await repository.awardXp(authUser.id, 20, description, {
            source: "beginner_step",
            idempotencyKey,
          })
        : await createRequestLearningAdapter().awardXp(authUser.id, 20, description, {
            source: "beginner_step",
            idempotencyKey,
            metadata: { languageCode, stepId, quizScore, stepTitleVi },
          });
    }

    return NextResponse.json({
      success: true,
      progress: {
        stepId,
        languageCode,
        status,
        quizScore,
        completedAt: status === "completed" ? nowIso : null,
      },
      xpResult,
    });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể lưu tiến độ bước học nền tảng.");
  }
}
