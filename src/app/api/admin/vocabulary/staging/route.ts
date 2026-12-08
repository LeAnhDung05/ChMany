import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { z } from "zod";
import { metric } from "@vercel/functions";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import { toCatalogUuid } from "@/lib/db/slug-uuid";
import { evaluateStagingPublishGate } from "@/lib/vocabulary/open-staging-governance";
import type { VocabularyItem, VocabularyStagingItem, VocabularyVerificationStatus } from "@/types";

export const dynamic = "force-dynamic";

const STAGING_ROLES = ["admin", "super_admin", "content_editor"] as const;

const PatchStagingReviewSchema = z
  .object({
    id: z.string().trim().min(1).max(160),
    translationVi: z.string().trim().max(400).optional(),
    levelCode: z.string().trim().max(40).optional(),
    partOfSpeech: z.string().trim().max(60).optional(),
    topic: z.string().trim().max(120).optional(),
    deArticle: z.enum(["der", "die", "das", ""]).optional(),
    dePlural: z.string().trim().max(120).optional(),
    zhTraditional: z.string().trim().max(120).optional(),
    zhPinyin: z.string().trim().max(160).optional(),
    exampleSentence: z.string().trim().max(500).optional(),
    exampleSentenceVi: z.string().trim().max(500).optional(),
    zhExamplePinyin: z.string().trim().max(500).optional(),
    verificationStatus: z.enum(["needs_review", "verified", "rejected"]).optional(),
    translationStatus: z
      .enum(["pending", "machine_translated", "human_reviewed", "approved", "rejected"])
      .optional(),
    reviewNotes: z.string().trim().max(600).optional(),
  })
  .strict();

const BatchPublishStagingSchema = z
  .object({
    action: z.enum(["publish_items"]),
    items: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(160),
          translationVi: z.string().trim().max(400).optional(),
          levelCode: z.string().trim().max(40).optional(),
          partOfSpeech: z.string().trim().max(60).optional(),
          topic: z.string().trim().max(120).optional(),
          deArticle: z.enum(["der", "die", "das", ""]).optional(),
          dePlural: z.string().trim().max(120).optional(),
          zhTraditional: z.string().trim().max(120).optional(),
          zhPinyin: z.string().trim().max(160).optional(),
          exampleSentence: z.string().trim().max(500).optional(),
          exampleSentenceVi: z.string().trim().max(500).optional(),
          zhExamplePinyin: z.string().trim().max(500).optional(),
          acknowledgeShareAlike: z.boolean().optional(),
        })
      )
      .min(1)
      .max(100),
  })
  .strict();

interface RawOpenRecord {
  id: string;
  sourceRecordId?: string;
  externalSourceKey?: string;
  languageCode: "de" | "zh";
  frameworkId: string;
  levelCode: string;
  word: string;
  lemma?: string;
  translationVi?: string | null;
  translationEn?: string | null;
  additionalMeaningsVi?: string[];
  partOfSpeech?: string | null;
  topic?: string | null;
  deArticle?: "der" | "die" | "das" | null;
  dePlural?: string | null;
  pronunciationIpa?: string | null;
  zhSimplified?: string | null;
  zhTraditional?: string | null;
  zhPinyin?: string | null;
  zhPinyinNumbered?: string | null;
  zhHskBand?: string | null;
  zhHskSequence?: number | null;
  zhHskOrder?: number | null;
  zhHsk2Level?: string | null;
  exampleSentence?: string | null;
  exampleTranslationVi?: string | null;
  zhExamplePinyin?: string | null;
  sourceGlossEn?: string | null;
  sourceExampleEn?: string | null;
  frequencyRank?: number | null;
  frequencyPerMillion?: number | null;
  sourceDocId?: string;
  sourceUrl?: string;
  sourceLicenseCategory?: string;
  licenseName?: string;
  licenseUrl?: string;
  attributionText?: string;
  commercialUseAllowed?: boolean;
  shareAlikeRequired?: boolean;
  translationStatus?: VocabularyStagingItem["translationStatus"];
  translationModel?: string | null;
  verificationStatus?: VocabularyVerificationStatus;
}

interface ReviewOverlay {
  translationVi?: string;
  levelCode?: string;
  partOfSpeech?: string;
  topic?: string;
  deArticle?: "der" | "die" | "das";
  dePlural?: string;
  zhTraditional?: string;
  zhPinyin?: string;
  exampleSentence?: string;
  exampleSentenceVi?: string;
  zhExamplePinyin?: string;
  verificationStatus?: VocabularyVerificationStatus;
  translationStatus?: VocabularyStagingItem["translationStatus"];
  reviewNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

interface OpenSourceManifestEntry {
  id: string;
  languageCode?: "de" | "zh";
  name: string;
  homepage: string;
  downloadUrl: string;
  license: string;
  licenseVersion: string;
  licenseUrl: string;
  licenseCategory: string;
  commercialUseAllowed: boolean;
  shareAlikeRequired: boolean;
  attribution: string;
  framework: string;
  levelPolicy: string;
}

const OPEN_BASE = path.resolve(process.cwd(), "content/data/open-vocabulary");
const OVERLAY_PATH = path.join(OPEN_BASE, "reports/editorial-reviews.json");

let cachedLegacyRecords: VocabularyStagingItem[] | null = null;
let cachedLegacyMtimeMs = 0;

let cachedOpenRecords: VocabularyStagingItem[] | null = null;
let cachedOpenFingerprint = "";

function safeMtime(filePath: string): number {
  try {
    return fs.statSync(filePath).mtimeMs;
  } catch {
    return 0;
  }
}

function loadReviewOverlays(): Record<string, ReviewOverlay> {
  try {
    if (!fs.existsSync(OVERLAY_PATH)) return {};
    const parsed = JSON.parse(fs.readFileSync(OVERLAY_PATH, "utf-8"));
    return parsed && typeof parsed === "object" ? (parsed as Record<string, ReviewOverlay>) : {};
  } catch {
    return {};
  }
}

function saveReviewOverlay(id: string, patch: ReviewOverlay): void {
  try {
    fs.mkdirSync(path.dirname(OVERLAY_PATH), { recursive: true });
    const current = loadReviewOverlays();
    current[id] = { ...(current[id] || {}), ...patch };
    fs.writeFileSync(OVERLAY_PATH, JSON.stringify(current, null, 2) + "\n", "utf-8");
    // Invalidate open cache so subsequent GET reflects review immediately
    cachedOpenFingerprint = "";
  } catch {
    // Read-only filesystem in serverless prod; Supabase persistence handles state there.
  }
}

function loadJsonlMap(filePath: string): Map<string, Partial<RawOpenRecord>> {
  const map = new Map<string, Partial<RawOpenRecord>>();
  try {
    if (!fs.existsSync(filePath)) return map;
    const lines = fs.readFileSync(filePath, "utf-8").split(/\r?\n/);
    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const parsed = JSON.parse(line) as Partial<RawOpenRecord>;
        if (parsed.id) map.set(parsed.id, parsed);
      } catch {
        // Ignore truncated trailing line
      }
    }
  } catch {
    // Optional translation file
  }
  return map;
}

function loadLegacyStagingRecords(): VocabularyStagingItem[] {
  const stagingPath = path.resolve(process.cwd(), "content/data/staging_vocabulary_records.json");
  if (!fs.existsSync(stagingPath)) return [];
  const stat = fs.statSync(stagingPath);
  if (cachedLegacyRecords && stat.mtimeMs === cachedLegacyMtimeMs) {
    return cachedLegacyRecords;
  }
  const parsed = JSON.parse(fs.readFileSync(stagingPath, "utf-8")) as VocabularyStagingItem[];
  cachedLegacyRecords = Array.isArray(parsed)
    ? parsed.map((item) => ({
        ...item,
        stagingPool: "legacy_staging",
        sourceLicenseCategory: item.sourceLicenseCategory || "educational_reference",
        commercialUseAllowed: item.commercialUseAllowed ?? false,
        shareAlikeRequired: item.shareAlikeRequired ?? false,
        translationStatus:
          item.translationStatus || (item.translationVi?.trim() ? "human_reviewed" : "pending"),
      }))
    : [];
  cachedLegacyMtimeMs = stat.mtimeMs;
  return cachedLegacyRecords;
}

function loadOpenVocabularyRecords(): VocabularyStagingItem[] {
  const dePath = path.join(OPEN_BASE, ".generated/de.normalized.json");
  const zhPath = path.join(OPEN_BASE, ".generated/zh.normalized.json");
  const deTransPath = path.join(OPEN_BASE, "translations/de.jsonl");
  const zhTransPath = path.join(OPEN_BASE, "translations/zh.jsonl");

  const fp = [dePath, zhPath, deTransPath, zhTransPath, OVERLAY_PATH]
    .map(safeMtime)
    .join("|");
  if (cachedOpenRecords && fp === cachedOpenFingerprint) {
    return cachedOpenRecords;
  }

  const deTranslations = loadJsonlMap(deTransPath);
  const zhTranslations = loadJsonlMap(zhTransPath);
  const overlays = loadReviewOverlays();
  const result: VocabularyStagingItem[] = [];

  const ingestFile = (filePath: string, transMap: Map<string, Partial<RawOpenRecord>>) => {
    if (!fs.existsSync(filePath)) return;
    try {
      const payload = JSON.parse(fs.readFileSync(filePath, "utf-8")) as {
        records?: RawOpenRecord[];
      };
      const rows = Array.isArray(payload.records) ? payload.records : [];
      for (const raw of rows) {
        const tr = transMap.get(raw.id);
        const ov = overlays[raw.id];
        const translationVi = (
          ov?.translationVi ??
          tr?.translationVi ??
          raw.translationVi ??
          ""
        ).trim();
        const translationStatus =
          ov?.translationStatus ??
          (tr?.translationVi ? "machine_translated" : raw.translationStatus ?? "pending");

        result.push({
          id: raw.id,
          stagingPool: "open_vocabulary",
          sourceDocId: raw.sourceDocId,
          externalSourceKey: raw.externalSourceKey,
          sourceRecordId: raw.sourceRecordId,
          languageCode: raw.languageCode,
          frameworkId: raw.frameworkId,
          levelCode: ov?.levelCode ?? raw.levelCode,
          word: raw.word,
          lemma: raw.lemma ?? raw.word,
          translationVi,
          additionalMeanings: raw.additionalMeaningsVi ?? [],
          partOfSpeech: ov?.partOfSpeech ?? tr?.partOfSpeech ?? raw.partOfSpeech ?? undefined,
          topic: ov?.topic ?? tr?.topic ?? raw.topic ?? undefined,
          deArticle: ov?.deArticle ?? tr?.deArticle ?? raw.deArticle ?? undefined,
          dePlural: ov?.dePlural ?? tr?.dePlural ?? raw.dePlural ?? undefined,
          pronunciationIpa: tr?.pronunciationIpa ?? raw.pronunciationIpa ?? undefined,
          zhSimplified: raw.zhSimplified ?? undefined,
          zhTraditional: ov?.zhTraditional ?? raw.zhTraditional ?? undefined,
          zhPinyin: ov?.zhPinyin ?? raw.zhPinyin ?? undefined,
          zhPinyinNumbered: raw.zhPinyinNumbered ?? undefined,
          zhHskBand: raw.zhHskBand ?? undefined,
          zhHskSequence: raw.zhHskSequence ?? undefined,
          zhHskOrder: raw.zhHskOrder ?? undefined,
          zhHsk2Level: raw.zhHsk2Level ?? undefined,
          exampleSentence: ov?.exampleSentence ?? tr?.exampleSentence ?? raw.exampleSentence ?? undefined,
          exampleSentenceVi:
            ov?.exampleSentenceVi ??
            tr?.exampleTranslationVi ??
            raw.exampleTranslationVi ??
            undefined,
          zhExamplePinyin:
            ov?.zhExamplePinyin ?? tr?.zhExamplePinyin ?? raw.zhExamplePinyin ?? undefined,
          sourceGlossEn: raw.sourceGlossEn ?? raw.translationEn ?? undefined,
          sourceExampleEn: raw.sourceExampleEn ?? undefined,
          sourceLicenseCategory: raw.sourceLicenseCategory,
          licenseName: raw.licenseName,
          sourceUrl: raw.sourceUrl,
          licenseUrl: raw.licenseUrl,
          attributionText: raw.attributionText,
          commercialUseAllowed: raw.commercialUseAllowed ?? true,
          shareAlikeRequired: raw.shareAlikeRequired ?? false,
          translationStatus,
          translationModel: tr?.translationModel ?? raw.translationModel ?? undefined,
          frequencyRank: raw.frequencyRank ?? undefined,
          frequencyPerMillion: raw.frequencyPerMillion ?? undefined,
          ocrConfidence: 1,
          verificationStatus: ov?.verificationStatus ?? raw.verificationStatus ?? "needs_review",
          reviewNotes: ov?.reviewNotes,
          reviewedBy: ov?.reviewedBy,
          reviewedAt: ov?.reviewedAt,
        });
      }
    } catch {
      // Ignore malformed generated file
    }
  };

  // Load Chinese (CC BY 4.0) first so commercially safe HSK 3.0 entries surface cleanly at the top
  ingestFile(zhPath, zhTranslations);
  ingestFile(dePath, deTranslations);

  cachedOpenRecords = result;
  cachedOpenFingerprint = fp;
  return result;
}

function loadOpenSourceSummary(openRecords: VocabularyStagingItem[]) {
  const manifestPath = path.join(OPEN_BASE, "source-manifest.json");
  const lockPath = path.join(OPEN_BASE, "source-lock.json");
  let sources: Record<string, OpenSourceManifestEntry> = {};
  let lockHashes: Record<string, string> = {};

  try {
    if (fs.existsSync(manifestPath)) {
      const m = JSON.parse(fs.readFileSync(manifestPath, "utf-8")) as {
        sources?: Record<string, OpenSourceManifestEntry>;
      };
      if (m.sources) sources = m.sources;
    }
    if (fs.existsSync(lockPath)) {
      const l = JSON.parse(fs.readFileSync(lockPath, "utf-8")) as {
        sourceHashes?: Record<string, string>;
      };
      if (l.sourceHashes) lockHashes = l.sourceHashes;
    }
  } catch {
    // Ignore
  }

  return (["zh", "de"] as const)
    .map((lang) => {
      const src = sources[lang];
      if (!src) return null;
      const subset = openRecords.filter((r) => r.sourceDocId === src.id);
      const translatedCount = subset.filter((r) => Boolean(r.translationVi?.trim())).length;
      const verifiedCount = subset.filter(
        (r) => r.verificationStatus === "verified" || r.verificationStatus === "published"
      ).length;
      return {
        id: src.id,
        languageCode: lang,
        title: src.name,
        homepage: src.homepage,
        licenseName: src.license,
        licenseCategory: src.licenseCategory,
        licenseUrl: src.licenseUrl,
        commercialUseAllowed: src.commercialUseAllowed,
        shareAlikeRequired: src.shareAlikeRequired,
        attributionText: src.attribution,
        levelPolicy: src.levelPolicy,
        sha256: lockHashes[lang] || null,
        downloadedCount: subset.length,
        translatedCount,
        verifiedCount,
      };
    })
    .filter(Boolean);
}

function applyOverlayToLegacy(records: VocabularyStagingItem[]): VocabularyStagingItem[] {
  const overlays = loadReviewOverlays();
  return records.map((item) => {
    const ov = overlays[item.id];
    if (!ov) return item;
    return {
      ...item,
      ...ov,
      translationVi: ov.translationVi ?? item.translationVi,
      levelCode: ov.levelCode ?? item.levelCode,
      verificationStatus: ov.verificationStatus ?? item.verificationStatus,
    };
  });
}

function loadAllStagingRecords(pool: string): {
  records: VocabularyStagingItem[];
  openRecords: VocabularyStagingItem[];
  legacyRecords: VocabularyStagingItem[];
} {
  const openRecords = loadOpenVocabularyRecords();
  const legacyRecords = applyOverlayToLegacy(loadLegacyStagingRecords());
  if (pool === "open_vocabulary") {
    return { records: openRecords, openRecords, legacyRecords };
  }
  if (pool === "legacy_staging") {
    return { records: legacyRecords, openRecords, legacyRecords };
  }
  return {
    records: [...openRecords, ...legacyRecords],
    openRecords,
    legacyRecords,
  };
}

export async function GET(req: NextRequest) {
  const auth = await authorizeRoute(req, [...STAGING_ROLES]);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const sourcePool = searchParams.get("sourcePool") || "all";
    const lang = searchParams.get("lang");
    const status = searchParams.get("status");
    const translationStatus = searchParams.get("translationStatus");
    const license = searchParams.get("license");
    const level = searchParams.get("level");
    const search = searchParams.get("search")?.toLowerCase().trim();

    const parsedPage = Number.parseInt(searchParams.get("page") || "1", 10);
    const parsedPageSize = Number.parseInt(searchParams.get("pageSize") || "25", 10);
    const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const pageSize =
      Number.isFinite(parsedPageSize) && parsedPageSize >= 10
        ? Math.min(100, parsedPageSize)
        : 25;

    const { records, openRecords, legacyRecords } = loadAllStagingRecords(sourcePool);

    let filtered = records;
    if (lang && lang !== "all") {
      filtered = filtered.filter((r) => r.languageCode === lang);
    }
    if (status && status !== "all") {
      filtered = filtered.filter((r) => r.verificationStatus === status);
    }
    if (translationStatus && translationStatus !== "all") {
      filtered = filtered.filter((r) => (r.translationStatus || "pending") === translationStatus);
    }
    if (license && license !== "all") {
      filtered = filtered.filter((r) => r.sourceLicenseCategory === license);
    }
    if (level && level !== "all") {
      filtered = filtered.filter((r) => r.levelCode === level);
    }
    if (search) {
      filtered = filtered.filter(
        (r) =>
          r.word.toLowerCase().includes(search) ||
          (r.translationVi && r.translationVi.toLowerCase().includes(search)) ||
          (r.sourceGlossEn && r.sourceGlossEn.toLowerCase().includes(search)) ||
          (r.zhPinyin && r.zhPinyin.toLowerCase().includes(search)) ||
          (r.zhTraditional && r.zhTraditional.toLowerCase().includes(search))
      );
    }

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const startIdx = (page - 1) * pageSize;
    const items = filtered.slice(startIdx, startIdx + pageSize);

    const openZhCount = openRecords.filter((r) => r.languageCode === "zh").length;
    const openDeCount = openRecords.filter((r) => r.languageCode === "de").length;
    const reviewedCount = openRecords.filter(
      (r) =>
        r.verificationStatus === "verified" ||
        r.verificationStatus === "published" ||
        r.translationStatus === "human_reviewed" ||
        r.translationStatus === "approved"
    ).length;

    return NextResponse.json({
      items,
      total,
      page,
      pageSize,
      totalPages,
      summary: {
        openTotal: openRecords.length,
        openZhCount,
        openDeCount,
        legacyTotal: legacyRecords.length,
        reviewedCount,
      },
      openSources: loadOpenSourceSummary(openRecords),
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to query staging vocabulary" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await authorizeRoute(req, [...STAGING_ROLES]);
  if (auth.response) return auth.response;

  const parsed = PatchStagingReviewSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dữ liệu cập nhật kiểm duyệt không hợp lệ.", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const { records } = loadAllStagingRecords("all");
  const existing = records.find((item) => item.id === data.id);
  if (!existing) {
    return NextResponse.json(
      { error: "Không tìm thấy mục từ trong kho Staging." },
      { status: 404 }
    );
  }

  const now = new Date().toISOString();
  const overlayPatch: ReviewOverlay = {
    ...(data.translationVi !== undefined ? { translationVi: data.translationVi } : {}),
    ...(data.levelCode !== undefined ? { levelCode: data.levelCode } : {}),
    ...(data.partOfSpeech !== undefined ? { partOfSpeech: data.partOfSpeech } : {}),
    ...(data.topic !== undefined ? { topic: data.topic } : {}),
    ...(data.deArticle !== undefined
      ? { deArticle: data.deArticle === "" ? undefined : data.deArticle }
      : {}),
    ...(data.dePlural !== undefined ? { dePlural: data.dePlural } : {}),
    ...(data.zhTraditional !== undefined ? { zhTraditional: data.zhTraditional } : {}),
    ...(data.zhPinyin !== undefined ? { zhPinyin: data.zhPinyin } : {}),
    ...(data.exampleSentence !== undefined ? { exampleSentence: data.exampleSentence } : {}),
    ...(data.exampleSentenceVi !== undefined
      ? { exampleSentenceVi: data.exampleSentenceVi }
      : {}),
    ...(data.zhExamplePinyin !== undefined ? { zhExamplePinyin: data.zhExamplePinyin } : {}),
    ...(data.verificationStatus !== undefined
      ? { verificationStatus: data.verificationStatus }
      : {}),
    ...(data.translationStatus !== undefined
      ? { translationStatus: data.translationStatus }
      : data.translationVi?.trim()
        ? { translationStatus: "human_reviewed" }
        : {}),
    ...(data.reviewNotes !== undefined ? { reviewNotes: data.reviewNotes } : {}),
    reviewedBy: auth.user.email || auth.user.id,
    reviewedAt: now,
  };

  saveReviewOverlay(data.id, overlayPatch);

  // Best-effort sync to Supabase vocabulary_staging_items when configured
  if (!shouldUseInMemoryRepository() && hasAdminSecretConfigured() && existing.externalSourceKey) {
    try {
      const admin = createAdminClient();
      await admin
        .from("vocabulary_staging_items")
        .update({
          translation_vi: overlayPatch.translationVi ?? existing.translationVi,
          level_code: overlayPatch.levelCode ?? existing.levelCode,
          part_of_speech: overlayPatch.partOfSpeech ?? existing.partOfSpeech ?? null,
          de_article: overlayPatch.deArticle ?? existing.deArticle ?? null,
          de_plural: overlayPatch.dePlural ?? existing.dePlural ?? null,
          zh_traditional: overlayPatch.zhTraditional ?? existing.zhTraditional ?? null,
          zh_pinyin: overlayPatch.zhPinyin ?? existing.zhPinyin ?? null,
          example_sentence: overlayPatch.exampleSentence ?? existing.exampleSentence ?? null,
          example_sentence_vi: overlayPatch.exampleSentenceVi ?? existing.exampleSentenceVi ?? null,
          zh_example_pinyin: overlayPatch.zhExamplePinyin ?? existing.zhExamplePinyin ?? null,
          verification_status: overlayPatch.verificationStatus ?? existing.verificationStatus,
          translation_status: overlayPatch.translationStatus ?? existing.translationStatus ?? "pending",
          review_notes: overlayPatch.reviewNotes ?? existing.reviewNotes ?? null,
          reviewed_by: overlayPatch.reviewedBy,
          reviewed_at: now,
          updated_at: now,
        })
        .eq("source_doc_id", existing.sourceDocId || "")
        .eq("external_source_key", existing.externalSourceKey);
    } catch {
      // Migration 032 may not be applied yet; local overlay already saved cleanly
    }
  }

  try {
    metric("admin.vocabulary_staging.review", 1, {
      language: existing.languageCode,
      status: overlayPatch.verificationStatus || existing.verificationStatus,
    });
  } catch {
    // Non-fatal outside Vercel runtime
  }

  const updatedItem: VocabularyStagingItem = {
    ...existing,
    ...overlayPatch,
    translationVi: overlayPatch.translationVi ?? existing.translationVi,
    levelCode: overlayPatch.levelCode ?? existing.levelCode,
    verificationStatus: overlayPatch.verificationStatus ?? existing.verificationStatus,
  };

  return NextResponse.json({
    success: true,
    item: updatedItem,
    message: "Đã lưu kiểm duyệt cho mục từ trong kho Staging.",
  });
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

  const { records } = loadAllStagingRecords("all");
  const byId = new Map(records.map((item) => [item.id, item]));
  const publishable: Array<{ src: VocabularyStagingItem; item: VocabularyItem }> = [];
  const skipped: Array<{ id: string; reason: string }> = [];

  for (const entry of parsed.data.items) {
    const src = byId.get(entry.id);
    if (!src) {
      skipped.push({ id: entry.id, reason: "Không tìm thấy mục từ trong kho Staging." });
      continue;
    }

    const gate = evaluateStagingPublishGate(src, {
      translationVi: entry.translationVi,
      levelCode: entry.levelCode,
      partOfSpeech: entry.partOfSpeech,
      topic: entry.topic,
      deArticle: entry.deArticle,
      dePlural: entry.dePlural,
      zhTraditional: entry.zhTraditional,
      zhPinyin: entry.zhPinyin,
      exampleSentence: entry.exampleSentence,
      exampleSentenceVi: entry.exampleSentenceVi,
      zhExamplePinyin: entry.zhExamplePinyin,
      acknowledgeShareAlike: entry.acknowledgeShareAlike,
    });

    if (!gate.allowed || !gate.mergedItem) {
      skipped.push({ id: entry.id, reason: gate.reason || "Không đạt điều kiện xuất bản." });
      continue;
    }

    publishable.push({ src, item: gate.mergedItem });
  }

  if (publishable.length === 0) {
    return NextResponse.json(
      { error: "Không có mục từ nào đủ điều kiện xuất bản.", skipped },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();

  if (shouldUseInMemoryRepository()) {
    for (const { src, item } of publishable) {
      await repository.addVocabularyItem(item);
      saveReviewOverlay(src.id, {
        translationVi: item.translationVi,
        levelCode: item.levelCode,
        zhTraditional: item.zhTraditional,
        verificationStatus: "published",
        translationStatus: "approved",
        reviewedBy: auth.user.email || auth.user.id,
        reviewedAt: now,
      });
    }
    try {
      metric("admin.vocabulary_staging.publish", publishable.length, {
        mode: "in_memory",
      });
    } catch {
      // Non-fatal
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
    const rows = publishable.map(({ src, item }) => ({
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
      source_doc_id: src.sourceDocId ?? null,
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

    for (const { src, item } of publishable) {
      saveReviewOverlay(src.id, {
        translationVi: item.translationVi,
        levelCode: item.levelCode,
        zhTraditional: item.zhTraditional,
        verificationStatus: "published",
        translationStatus: "approved",
        reviewedBy: auth.user.email || auth.user.id,
        reviewedAt: now,
      });
    }

    try {
      metric("admin.vocabulary_staging.publish", rows.length, {
        mode: "supabase",
      });
    } catch {
      // Non-fatal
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
