import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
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
  stepTitleVi: z.string().trim().min(2).max(160),
  status: z.enum(["in_progress", "completed"]).default("completed"),
  quizScore: z.number().int().min(0).max(100).default(100),
});

export interface BeginnerStepProgressItem {
  stepId: string;
  languageCode: "de" | "zh";
  status: "not_started" | "in_progress" | "completed";
  quizScore: number;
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
      return NextResponse.json({ progress });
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

    return NextResponse.json({ progress });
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

    const { languageCode, stepId, stepTitleVi, status, quizScore } = parsed.data;
    const nowIso = new Date().toISOString();

    // Save to beginner_step_progress when Migration 016 is present
    if (!shouldUseInMemoryRepository() && isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.from("beginner_step_progress").upsert(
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
