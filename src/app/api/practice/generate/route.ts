import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import {
  generatePracticeSession,
  getAvailablePracticeTopics,
} from "@/services/practice/practice-generator";

export const dynamic = "force-dynamic";

const LanguageSchema = z.enum(["de", "zh"]);

const PracticeModeSchema = z.enum([
  "mixed",
  "sentence_order",
  "fill_in_blank",
  "listening_dictation",
  "dialogue_order",
  "reading_cloze",
  "translation",
  "vocab_recognition",
  "grammar_choice",
  "listening_comprehension",
  "sentence_construction",
  "true_false",
  "vocab_matching",
]);

const SkillFilterSchema = z.enum([
  "all",
  "vocabulary",
  "grammar",
  "listening",
  "reading",
  "writing",
]);

const DifficultySchema = z.enum(["all", "easy", "medium", "hard", "advanced"]);

const GeneratePracticeBodySchema = z
  .object({
    language: LanguageSchema,
    levelCode: z.string().trim().min(1).max(40).default("all"),
    mode: PracticeModeSchema.default("mixed"),
    count: z.number().int().min(3).max(30).default(10),
    topic: z.string().trim().max(120).optional(),
    skill: SkillFilterSchema.default("all"),
    difficulty: DifficultySchema.default("all"),
    prioritizeTopics: z.array(z.string().trim().max(120)).max(20).optional(),
  })
  .strict();

export async function GET(request: NextRequest) {
  const authUser = await getAuthenticatedUser(request);
  if (!authUser) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập để xem chủ đề luyện tập." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const langParsed = LanguageSchema.safeParse(searchParams.get("lang") || "de");
  if (!langParsed.success) {
    return NextResponse.json({ error: "Mã ngôn ngữ không hợp lệ." }, { status: 400 });
  }
  const level = searchParams.get("level") || "all";

  const topics = getAvailablePracticeTopics(langParsed.data, level);
  return NextResponse.json(
    { topics },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function POST(request: NextRequest) {
  const authUser = await getAuthenticatedUser(request);
  if (!authUser) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập để tạo phiên luyện tập." },
      { status: 401 }
    );
  }

  const rawBody = await request.json().catch(() => null);
  const parsed = GeneratePracticeBodySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Cấu hình phiên luyện tập không hợp lệ.", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const items = generatePracticeSession(parsed.data);
  return NextResponse.json(
    { items },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
