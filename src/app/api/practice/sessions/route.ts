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

const PracticeSessionPostSchema = z.object({
  sessionId: z.string().trim().min(4).max(120),
  languageCode: z.enum(["de", "zh"]),
  frameworkId: z.string().trim().min(1).max(40).default("cefr"),
  levelCode: z.string().trim().min(1).max(30).default("A1"),
  skill: z.string().trim().min(1).max(40),
  exerciseMode: z.string().trim().min(1).max(60),
  totalQuestions: z.number().int().min(1).max(50),
  correctCount: z.number().int().min(0).max(50),
  durationSeconds: z.number().int().min(0).max(7200).default(0),
  weakTopics: z.array(z.string().max(120)).max(20).optional().default([]),
});

export interface PracticeSessionSummaryItem {
  id: string;
  languageCode: "de" | "zh";
  levelCode: string;
  skill: string;
  exerciseMode: string;
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  durationSeconds: number;
  xpAwarded: number;
  weakTopics: string[];
  createdAt: string;
}

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để xem lịch sử luyện tập.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const langFilter = searchParams.get("language");

    if (shouldUseInMemoryRepository() || !isSupabaseConfigured()) {
      const txs = await repository.getXpTransactions(authUser.id, 30);
      const sessions: PracticeSessionSummaryItem[] = txs
        .filter((tx) => tx.source === "practice_activity")
        .map((tx) => ({
          id: tx.id,
          languageCode: tx.descriptionVi.includes("Tiếng Trung") ? "zh" : "de",
          levelCode: "A1",
          skill: "mixed",
          exerciseMode: "practice",
          totalQuestions: 5,
          correctCount: 4,
          scorePercent: 80,
          durationSeconds: 120,
          xpAwarded: tx.amount,
          weakTopics: [],
          createdAt: tx.createdAt,
        }));
      return NextResponse.json({ sessions });
    }

    const supabase = createClient();
    let query = supabase
      .from("practice_sessions")
      .select("*")
      .eq("user_id", authUser.id)
      .order("created_at", { ascending: false })
      .limit(30);

    if (langFilter === "de" || langFilter === "zh") {
      query = query.eq("language_code", langFilter);
    }

    const { data: rows, error } = await query;
    if (!error && Array.isArray(rows) && rows.length > 0) {
      const sessions: PracticeSessionSummaryItem[] = rows.map((row) => ({
        id: String(row.id),
        languageCode: row.language_code === "zh" ? "zh" : "de",
        levelCode: String(row.level_code || "A1"),
        skill: String(row.skill || "mixed"),
        exerciseMode: String(row.exercise_mode || "practice"),
        totalQuestions: Number(row.total_questions) || 0,
        correctCount: Number(row.correct_count) || 0,
        scorePercent: Number(row.score_percent) || 0,
        durationSeconds: Number(row.duration_seconds) || 0,
        xpAwarded: Number(row.xp_awarded) || 0,
        weakTopics: Array.isArray(row.weak_topics) ? (row.weak_topics as string[]) : [],
        createdAt: String(row.created_at),
      }));
      return NextResponse.json({ sessions });
    }

    // Fallback: reconstruct from xp_transactions metadata
    const { data: xpRows } = await supabase
      .from("xp_transactions")
      .select("id, amount, description_vi, metadata, created_at")
      .eq("user_id", authUser.id)
      .eq("source", "practice_activity")
      .order("created_at", { ascending: false })
      .limit(30);

    const sessions: PracticeSessionSummaryItem[] = [];
    for (const row of xpRows || []) {
      const meta = (row.metadata || {}) as Record<string, unknown>;
      const lang = meta.languageCode === "zh" ? "zh" : "de";
      if (langFilter && lang !== langFilter) continue;
      sessions.push({
        id: String(row.id),
        languageCode: lang,
        levelCode: typeof meta.levelCode === "string" ? meta.levelCode : "A1",
        skill: typeof meta.skill === "string" ? meta.skill : "mixed",
        exerciseMode: typeof meta.exerciseMode === "string" ? meta.exerciseMode : "practice",
        totalQuestions: typeof meta.totalQuestions === "number" ? meta.totalQuestions : 5,
        correctCount: typeof meta.correctCount === "number" ? meta.correctCount : 0,
        scorePercent: typeof meta.scorePercent === "number" ? meta.scorePercent : 0,
        durationSeconds: typeof meta.durationSeconds === "number" ? meta.durationSeconds : 0,
        xpAwarded: Number(row.amount) || 0,
        weakTopics: Array.isArray(meta.weakTopics) ? (meta.weakTopics as string[]) : [],
        createdAt: String(row.created_at),
      });
    }

    return NextResponse.json({ sessions });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể tải lịch sử bài luyện tập.");
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để lưu kết quả luyện tập.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = PracticeSessionPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu phiên luyện tập không hợp lệ.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const safeCorrect = Math.min(data.correctCount, data.totalQuestions);
    const scorePercent = Math.round((safeCorrect / Math.max(1, data.totalQuestions)) * 100);
    // Server-authoritative XP calculation (capped at 25 XP)
    const authoritativeXp = Math.max(5, Math.min(25, Math.round((scorePercent / 100) * 20) + 5));

    if (!shouldUseInMemoryRepository() && isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.from("practice_sessions").insert({
        user_id: authUser.id,
        language_code: data.languageCode,
        framework_id: data.frameworkId,
        level_code: data.levelCode,
        skill: data.skill,
        exercise_mode: data.exerciseMode,
        total_questions: data.totalQuestions,
        correct_count: safeCorrect,
        score_percent: scorePercent,
        duration_seconds: data.durationSeconds,
        xp_awarded: authoritativeXp,
        weak_topics: data.weakTopics,
      });
    }

    const langLabel = data.languageCode === "de" ? "Tiếng Đức" : "Tiếng Trung";
    const descriptionVi = `Luyện tập ${langLabel} (${data.levelCode} · ${data.exerciseMode}): ${safeCorrect}/${data.totalQuestions} câu đúng (${scorePercent}%)`;
    const idempotencyKey = `practice_session:${authUser.id}:${data.sessionId}`;

    const xpResult = shouldUseInMemoryRepository()
      ? await repository.awardXp(authUser.id, authoritativeXp, descriptionVi, {
          source: "practice_activity",
          idempotencyKey,
        })
      : await createRequestLearningAdapter().awardXp(authUser.id, authoritativeXp, descriptionVi, {
          source: "practice_activity",
          idempotencyKey,
          metadata: {
            languageCode: data.languageCode,
            levelCode: data.levelCode,
            skill: data.skill,
            exerciseMode: data.exerciseMode,
            totalQuestions: data.totalQuestions,
            correctCount: safeCorrect,
            scorePercent,
            durationSeconds: data.durationSeconds,
            weakTopics: data.weakTopics,
          },
        });

    return NextResponse.json({
      success: true,
      session: {
        id: data.sessionId,
        languageCode: data.languageCode,
        levelCode: data.levelCode,
        skill: data.skill,
        exerciseMode: data.exerciseMode,
        totalQuestions: data.totalQuestions,
        correctCount: safeCorrect,
        scorePercent,
        durationSeconds: data.durationSeconds,
        xpAwarded: authoritativeXp,
        weakTopics: data.weakTopics,
        createdAt: new Date().toISOString(),
      },
      xpResult,
    });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể lưu kết quả phiên luyện tập.");
  }
}
