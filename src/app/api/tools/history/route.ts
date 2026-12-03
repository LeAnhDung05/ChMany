import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { toCatalogUuid } from "@/lib/db/slug-uuid";

export const dynamic = "force-dynamic";

const createHistorySchema = z.object({
  languageCode: z.enum(["de", "zh"]),
  queryText: z.string().trim().min(1).max(120),
  matchedVocabularyId: z.string().trim().max(120).optional(),
  matchedWord: z.string().trim().max(120).optional(),
});

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ history: [], persisted: false });
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ history: [], persisted: false });
  }

  const lang = request.nextUrl.searchParams.get("lang");
  let query = supabase
    .from("user_dictionary_history")
    .select("id, language_code, query_text, matched_vocabulary_id, matched_word, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  if (lang === "de" || lang === "zh") {
    query = query.eq("language_code", lang);
  }

  const { data, error } = await query;
  if (error) {
    // Graceful fallback if Migration 023 hasn't been rolled out yet on target env
    return NextResponse.json({ history: [], persisted: false });
  }

  return NextResponse.json({
    persisted: true,
    history: (data || []).map((row) => ({
      id: String(row.id),
      languageCode: row.language_code as "de" | "zh",
      queryText: String(row.query_text),
      matchedVocabularyId: row.matched_vocabulary_id ? String(row.matched_vocabulary_id) : undefined,
      matchedWord: row.matched_word ? String(row.matched_word) : undefined,
      createdAt: String(row.created_at),
    })),
  });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const parsed = createHistorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Thông tin lịch sử tra cứu không hợp lệ.", details: parsed.error.flatten() },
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
    return NextResponse.json({ saved: false, persisted: false });
  }

  const { languageCode, queryText, matchedVocabularyId, matchedWord } = parsed.data;
  const resolvedVocabUuid = matchedVocabularyId
    ? toCatalogUuid("vocab", matchedVocabularyId)
    : null;

  const { error } = await supabase.from("user_dictionary_history").insert({
    user_id: user.id,
    language_code: languageCode,
    query_text: queryText,
    matched_vocabulary_id: resolvedVocabUuid,
    matched_word: matchedWord || null,
  });

  if (error) {
    return NextResponse.json({ saved: false, persisted: false });
  }

  return NextResponse.json({ saved: true, persisted: true }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ cleared: true, persisted: false });
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Cần đăng nhập." }, { status: 401 });
  }

  const lang = request.nextUrl.searchParams.get("lang");
  let query = supabase.from("user_dictionary_history").delete().eq("user_id", user.id);
  if (lang === "de" || lang === "zh") {
    query = query.eq("language_code", lang);
  }
  await query;

  return NextResponse.json({ cleared: true, persisted: true });
}
