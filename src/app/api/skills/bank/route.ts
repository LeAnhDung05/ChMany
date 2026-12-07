import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { getFourSkillBank } from "@/lib/skills/four-skills-bank";
import type { FourSkillType, PublicFourSkillTask } from "@/lib/skills/four-skills-types";
import type { LanguageCode } from "@/types";

export const dynamic = "force-dynamic";

const SkillSchema = z.enum(["reading", "listening", "writing", "speaking"]);
const LanguageSchema = z.enum(["de", "zh"]);

const CheckAnswerSchema = z
  .object({
    language: LanguageSchema,
    skill: SkillSchema,
    taskId: z.string().trim().min(1).max(160),
    answer: z.string().trim().min(1).max(4000),
  })
  .strict();

export async function GET(request: NextRequest) {
  const authUser = await getAuthenticatedUser(request);
  if (!authUser) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập để truy cập ngân hàng luyện 4 kỹ năng." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const langParsed = LanguageSchema.safeParse(searchParams.get("lang") || "de");
  const skillParsed = SkillSchema.safeParse(searchParams.get("skill") || "reading");
  if (!langParsed.success || !skillParsed.success) {
    return NextResponse.json(
      { error: "Tham số ngôn ngữ hoặc kỹ năng không hợp lệ." },
      { status: 400 }
    );
  }

  const level = searchParams.get("level") || "all";
  const rawLimit = Number(searchParams.get("limit") || "10");
  const limit = Number.isFinite(rawLimit) ? Math.min(20, Math.max(1, Math.round(rawLimit))) : 10;

  const allTasks = getFourSkillBank(
    langParsed.data as LanguageCode,
    skillParsed.data as FourSkillType,
    level
  );

  // Never send correctAnswer or explanationVi before the learner submits an answer.
  const tasks: PublicFourSkillTask[] = allTasks.slice(0, limit).map((task) => {
    const { correctAnswer: _ca, explanationVi: _ex, ...publicTask } = task;
    void _ca;
    void _ex;
    return publicTask;
  });

  return NextResponse.json(
    {
      tasks,
      total: allTasks.length,
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function POST(request: NextRequest) {
  const authUser = await getAuthenticatedUser(request);
  if (!authUser) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập để kiểm tra đáp án." },
      { status: 401 }
    );
  }

  const rawBody = await request.json().catch(() => null);
  const parsed = CheckAnswerSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dữ liệu kiểm tra không hợp lệ.", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const { language, skill, taskId, answer } = parsed.data;
  const allTasks = getFourSkillBank(language, skill);
  const task = allTasks.find((t) => t.id === taskId);
  if (!task) {
    return NextResponse.json({ error: "Không tìm thấy nhiệm vụ luyện tập." }, { status: 404 });
  }

  const isCorrect =
    task.taskKind === "mcq" ? answer === task.correctAnswer : answer.trim().length >= 8;

  return NextResponse.json(
    {
      taskId: task.id,
      isCorrect,
      correctAnswer: task.correctAnswer,
      explanationVi: task.explanationVi,
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
