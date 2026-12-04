import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

const createSkillLogSchema = z.object({
  languageCode: z.enum(["de", "zh"]),
  skill: z.enum(["reading", "listening", "writing", "speaking"]),
  levelCode: z.string().trim().min(1).max(40),
  topicLabel: z.string().trim().max(120).optional(),
  taskId: z.string().trim().min(1).max(120),
  scoreEarned: z.number().min(0).max(1000),
  maxScore: z.number().positive().max(1000),
  durationSeconds: z.number().int().min(0).max(14400).optional().default(0),
  isAiReference: z.boolean().optional().default(false),
  metadata: z.record(z.unknown()).optional().default({}),
});

export interface SkillPracticeLogRecord {
  id: string;
  languageCode: "de" | "zh";
  skill: "reading" | "listening" | "writing" | "speaking";
  levelCode: string;
  topicLabel?: string;
  taskId: string;
  scoreEarned: number;
  maxScore: number;
  percentage: number;
  durationSeconds: number;
  isAiReference: boolean;
  createdAt: string;
}

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ logs: [], persisted: false });
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ logs: [], persisted: false });
  }

  const lang = request.nextUrl.searchParams.get("lang");
  const skill = request.nextUrl.searchParams.get("skill");

  let query = supabase
    .from("user_skill_practice_logs")
    .select(
      "id, language_code, skill, level_code, topic_label, task_id, score_earned, max_score, percentage, duration_seconds, is_ai_reference, created_at"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(60);

  if (lang === "de" || lang === "zh") {
    query = query.eq("language_code", lang);
  }
  if (skill === "reading" || skill === "listening" || skill === "writing" || skill === "speaking") {
    query = query.eq("skill", skill);
  }

  const { data, error } = await query;
  if (error) {
    // Graceful fallback if Migration 025 hasn't been rolled out yet on target environment
    return NextResponse.json({ logs: [], persisted: false });
  }

  const logs: SkillPracticeLogRecord[] = (data || []).map((row) => ({
    id: String(row.id),
    languageCode: row.language_code as "de" | "zh",
    skill: row.skill as "reading" | "listening" | "writing" | "speaking",
    levelCode: String(row.level_code),
    topicLabel: row.topic_label ? String(row.topic_label) : undefined,
    taskId: String(row.task_id),
    scoreEarned: Number(row.score_earned ?? 0),
    maxScore: Number(row.max_score ?? 100),
    percentage: Number(row.percentage ?? 0),
    durationSeconds: Number(row.duration_seconds ?? 0),
    isAiReference: Boolean(row.is_ai_reference),
    createdAt: String(row.created_at),
  }));

  return NextResponse.json({ logs, persisted: true });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const parsed = createSkillLogSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Thông tin bài luyện kỹ năng không hợp lệ.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ saved: false, persisted: false });
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ saved: false, persisted: false }, { status: 401 });
  }

  const payload = parsed.data;
  const clampedScore = Math.min(payload.scoreEarned, payload.maxScore);
  const percentage = Math.min(
    100,
    Math.max(0, Number(((clampedScore / payload.maxScore) * 100).toFixed(2)))
  );

  const { data, error } = await supabase
    .from("user_skill_practice_logs")
    .insert({
      user_id: user.id,
      language_code: payload.languageCode,
      skill: payload.skill,
      level_code: payload.levelCode,
      topic_label: payload.topicLabel || null,
      task_id: payload.taskId,
      score_earned: clampedScore,
      max_score: payload.maxScore,
      percentage,
      duration_seconds: payload.durationSeconds,
      is_ai_reference: payload.isAiReference,
      metadata: payload.metadata,
    })
    .select("id, created_at")
    .single();

  if (error) {
    return NextResponse.json({ saved: false, persisted: false });
  }

  return NextResponse.json(
    {
      saved: true,
      persisted: true,
      id: data?.id,
      percentage,
      createdAt: data?.created_at,
    },
    { status: 201 }
  );
}

