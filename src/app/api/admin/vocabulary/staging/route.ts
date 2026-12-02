import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { z } from "zod";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import { toCatalogUuid } from "@/lib/db/slug-uuid";
import { VocabularyItem, VocabularyStagingItem } from "@/types";

const BatchPublishStagingSchema = z
  .object({
    action: z.enum(["publish_items"]),
    items: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(160),
          translationVi: z.string().trim().min(1).max(400).optional(),
        })
      )
      .min(1)
      .max(100),
  })
  .strict();

export const dynamic = "force-dynamic";

const STAGING_ROLES = ["admin", "super_admin", "content_editor"] as const;

let cachedStagingRecords: VocabularyStagingItem[] | null = null;
let cachedStagingMtimeMs = 0;

function loadStagingRecords(): VocabularyStagingItem[] {
  const stagingPath = path.resolve(process.cwd(), "content/data/staging_vocabulary_records.json");
  if (!fs.existsSync(stagingPath)) return [];
  const stat = fs.statSync(stagingPath);
  if (cachedStagingRecords && stat.mtimeMs === cachedStagingMtimeMs) {
    return cachedStagingRecords;
  }
  const parsed = JSON.parse(fs.readFileSync(stagingPath, "utf-8")) as VocabularyStagingItem[];
  cachedStagingRecords = Array.isArray(parsed) ? parsed : [];
  cachedStagingMtimeMs = stat.mtimeMs;
  return cachedStagingRecords;
}

export async function GET(req: NextRequest) {
  const auth = await authorizeRoute(req, [...STAGING_ROLES]);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const lang = searchParams.get("lang");
    const status = searchParams.get("status");
    const level = searchParams.get("level");
    const search = searchParams.get("search")?.toLowerCase().trim();

    const parsedPage = Number.parseInt(searchParams.get("page") || "1", 10);
    const parsedPageSize = Number.parseInt(searchParams.get("pageSize") || "50", 10);
    const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const pageSize =
      Number.isFinite(parsedPageSize) && parsedPageSize >= 10
        ? Math.min(100, parsedPageSize)
        : 50;

    const allRecords = loadStagingRecords();

    let filtered = allRecords;
    if (lang && lang !== "all") {
      filtered = filtered.filter((r) => r.languageCode === lang);
    }
    if (status && status !== "all") {
      filtered = filtered.filter((r) => r.verificationStatus === status);
    }
    if (level && level !== "all") {
      filtered = filtered.filter((r) => r.levelCode === level);
    }
    if (search) {
      filtered = filtered.filter(
        (r) =>
          r.word.toLowerCase().includes(search) ||
          r.translationVi.toLowerCase().includes(search) ||
          (r.zhPinyin && r.zhPinyin.toLowerCase().includes(search))
      );
    }

    const total = filtered.length;
    const totalPages = Math.ceil(total / pageSize);
    const startIdx = (page - 1) * pageSize;
    const items = filtered.slice(startIdx, startIdx + pageSize);

    return NextResponse.json({
      items,
      total,
      page,
      pageSize,
      totalPages,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to query staging vocabulary" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await authorizeRoute(req, [...STAGING_ROLES]);
  if (auth.response) return auth.response;

  const parsed = BatchPublishStagingSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Danh sách từ vựng cần xuất bản không hợp lệ.", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const allRecords = loadStagingRecords();
  const byId = new Map(allRecords.map((item) => [item.id, item]));
  const publishable: VocabularyItem[] = [];
  const skipped: Array<{ id: string; reason: string }> = [];

  for (const entry of parsed.data.items) {
    const src = byId.get(entry.id);
    if (!src) {
      skipped.push({ id: entry.id, reason: "Không tìm thấy mục từ trong kho Staging." });
      continue;
    }

    if (
      src.verificationStatus === "rejected" ||
      src.word.includes("[watermark_filtered]") ||
      (src.languageCode === "de" && /^(der|die|das)$/i.test(src.word.trim())) ||
      (src.languageCode === "zh" && /[A-Za-z0-9]/.test(src.word))
    ) {
      skipped.push({
        id: entry.id,
        reason: "Mục từ đã bị đánh dấu từ chối hoặc lỗi OCR — không thể xuất bản.",
      });
      continue;
    }

    const meaningVi = (entry.translationVi ?? src.translationVi ?? "").trim();
    const lowerMeaning = meaningVi.toLowerCase();
    if (
      !meaningVi ||
      lowerMeaning.includes("chưa có nghĩa") ||
      lowerMeaning.includes("chờ biên tập") ||
      lowerMeaning.includes("chưa dịch") ||
      meaningVi.startsWith("[")
    ) {
      skipped.push({ id: entry.id, reason: "Thiếu nghĩa tiếng Việt đã kiểm duyệt." });
      continue;
    }

    if (src.languageCode === "zh" && !src.zhPinyin?.trim()) {
      skipped.push({ id: entry.id, reason: "Từ tiếng Trung thiếu Pinyin chuẩn." });
      continue;
    }

    const slug = `vocab_${src.languageCode}_${src.id}`;
    publishable.push({
      id: slug,
      languageCode: src.languageCode,
      levelCode: src.levelCode,
      frameworkId: src.frameworkId,
      word: src.word,
      lemma: src.lemma,
      translationVi: meaningVi,
      pronunciation: src.languageCode === "zh" ? src.zhPinyin : src.pronunciationIpa,
      pronunciationIpa: src.pronunciationIpa,
      partOfSpeech: src.partOfSpeech,
      topic: src.topic,
      deArticle: src.languageCode === "de" ? src.deArticle : undefined,
      dePlural: src.languageCode === "de" ? src.dePlural : undefined,
      zhSimplified: src.languageCode === "zh" ? src.zhSimplified || src.word : undefined,
      zhTraditional: src.languageCode === "zh" ? src.zhTraditional : undefined,
      zhPinyin: src.languageCode === "zh" ? src.zhPinyin : undefined,
      exampleSentence: src.exampleSentence,
      exampleTranslationVi: src.exampleSentenceVi,
    });
  }

  if (publishable.length === 0) {
    return NextResponse.json(
      { error: "Không có mục từ nào đủ điều kiện xuất bản.", skipped },
      { status: 400 }
    );
  }

  if (shouldUseInMemoryRepository()) {
    for (const item of publishable) {
      await repository.addVocabularyItem(item);
    }
    return NextResponse.json({
      success: true,
      publishedCount: publishable.length,
      skipped,
    });
  }

  if (!hasAdminSecretConfigured()) {
    return NextResponse.json(
      { error: "Cần cấu hình SUPABASE_SECRET_KEY trên máy chủ để xuất bản từ vựng vào Supabase." },
      { status: 503 }
    );
  }

  try {
    const admin = createAdminClient();
    const rows = publishable.map((item) => ({
      id: toCatalogUuid("vocab", item.id),
      slug: item.id,
      language_code: item.languageCode,
      level_code: item.levelCode,
      framework_id: item.frameworkId ?? (item.languageCode === "de" ? "cefr" : "hsk_3_0"),
      word: item.word,
      translation_vi: item.translationVi,
      pronunciation: item.pronunciation ?? null,
      part_of_speech: item.partOfSpeech ?? null,
      topic: item.topic ?? null,
      de_article: item.deArticle ?? null,
      de_plural: item.dePlural ?? null,
      zh_simplified: item.zhSimplified ?? null,
      zh_traditional: item.zhTraditional ?? null,
      zh_pinyin: item.zhPinyin ?? null,
      example_sentence: item.exampleSentence ?? null,
      example_translation_vi: item.exampleTranslationVi ?? null,
      editorial_status: "published",
    }));

    const { error } = await admin
      .from("vocabulary_items")
      .upsert(rows, { onConflict: "slug" });

    if (error) {
      return NextResponse.json(
        { error: error.message || "Không thể ghi từ vựng xuất bản lên Supabase." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      publishedCount: rows.length,
      skipped,
      message: `Đã xuất bản ${rows.length} từ vựng đã kiểm duyệt lên cơ sở dữ liệu Supabase.`,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lỗi máy chủ khi xuất bản từ vựng Staging." },
      { status: 500 }
    );
  }
}
