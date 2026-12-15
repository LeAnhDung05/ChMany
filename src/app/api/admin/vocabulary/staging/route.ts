import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { z } from "zod";
import { metric } from "@vercel/functions";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import { toCatalogUuid } from "@/lib/db/slug-uuid";
import { parseEnrichments } from "@/lib/vocabulary/enrichment";
import { explicitReview, parseReviewQueue, withLegacyReview, readGlossReviews } from "@/lib/vocabulary/review-queue";
import { evaluateStagingPublishGate } from "@/lib/vocabulary/open-staging-governance";
import type { VocabularyItem, VocabularyStagingItem, VocabularyVerificationStatus } from "@/types";

export const dynamic = "force-dynamic";

const STAGING_ROLES = ["admin", "super_admin", "content_editor"] as const;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PatchStagingReviewSchema = z
  .object({
    id: z.string().trim().min(1).max(160),
    pronunciationIpa: z.string().trim().max(160).optional(),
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
  pronunciationIpa?: string;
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

interface SupabaseStagingRow {
  id: string;
  batch_id: string | null;
  source_doc_id: string | null;
  source_page: number | null;
  source_row_index: number | null;
  language_code: "de" | "zh";
  framework_id: string;
  level_code: string;
  word: string;
  lemma: string | null;
  raw_ocr_text: string | null;
  translation_vi: string | null;
  additional_meanings: string[] | null;
  part_of_speech: string | null;
  topic: string | null;
  topic_id: string | null;
  de_article: "der" | "die" | "das" | null;
  de_plural: string | null;
  de_collocation: string | null;
  pronunciation_ipa: string | null;
  zh_simplified: string | null;
  zh_traditional: string | null;
  zh_pinyin: string | null;
  zh_example_pinyin: string | null;
  zh_classifier: string | null;
  zh_hsk_order: number | null;
  zh_level_tag: string | null;
  zh_stage: "elementary" | "intermediate" | "advanced" | null;
  example_sentence: string | null;
  example_sentence_vi: string | null;
  audio_url: string | null;
  ocr_confidence: number | null;
  verification_status: VocabularyVerificationStatus;
  review_notes: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  published_vocabulary_id: string | null;
  external_source_key: string | null;
  source_record_id: string | null;
  source_gloss_en: string | null;
  source_example_en: string | null;
  source_license_category: string | null;
  source_url: string | null;
  attribution_text: string | null;
  translation_status: VocabularyStagingItem["translationStatus"] | null;
  translation_model: string | null;
  frequency_rank: number | null;
  frequency_per_million: number | null;
  zh_pinyin_numbered: string | null;
  zh_hsk_band: string | null;
  zh_hsk_sequence: number | null;
  zh_hsk2_level: string | null;
  created_at: string;
  updated_at: string;
}

const OPEN_BASE = path.resolve(process.cwd(), "content/data/open-vocabulary");
const OVERLAY_PATH = path.join(OPEN_BASE, "reports/editorial-reviews.json");

let cachedLegacyRecords: VocabularyStagingItem[] | null = null;
let cachedLegacyFingerprint = "";

let cachedOpenRecords: VocabularyStagingItem[] | null = null;
let cachedOpenFingerprint = "";

function safeMtime(filePath: string): number {
  try {
    return fs.statSync(filePath).mtimeMs;
  } catch {
    return 0;
  }
}

function mapSupabaseStagingRow(row: SupabaseStagingRow): VocabularyStagingItem {
  const lic = row.source_license_category || undefined;
  const isShareAlike = lic === "cc_by_sa";
  const isOpenCommercial = lic === "cc_by" || lic === "cc_by_sa";
  return {
    id: row.id,
    stagingPool: "supabase",
    batchId: row.batch_id ?? undefined,
    sourceDocId: row.source_doc_id ?? undefined,
    sourcePage: row.source_page ?? undefined,
    sourceRowIndex: row.source_row_index ?? undefined,
    languageCode: row.language_code,
    frameworkId: row.framework_id,
    levelCode: row.level_code,
    word: row.word,
    lemma: row.lemma ?? row.word,
    rawOcrText: row.raw_ocr_text ?? undefined,
    translationVi: row.translation_vi ?? "",
    additionalMeanings: row.additional_meanings ?? [],
    partOfSpeech: row.part_of_speech ?? undefined,
    topic: row.topic ?? undefined,
    topicId: row.topic_id ?? undefined,
    deArticle: row.de_article ?? undefined,
    dePlural: row.de_plural ?? undefined,
    deCollocation: row.de_collocation ?? undefined,
    pronunciationIpa: row.pronunciation_ipa ?? undefined,
    zhSimplified: row.zh_simplified ?? undefined,
    zhTraditional: row.zh_traditional ?? undefined,
    zhPinyin: row.zh_pinyin ?? undefined,
    zhExamplePinyin: row.zh_example_pinyin ?? undefined,
    zhClassifier: row.zh_classifier ?? undefined,
    zhHskOrder: row.zh_hsk_order ?? undefined,
    zhLevelTag: row.zh_level_tag ?? undefined,
    zhStage: row.zh_stage ?? undefined,
    exampleSentence: row.example_sentence ?? undefined,
    exampleSentenceVi: row.example_sentence_vi ?? undefined,
    audioUrl: row.audio_url ?? undefined,
    ocrConfidence: row.ocr_confidence ?? 1,
    verificationStatus: row.verification_status,
    reviewNotes: row.review_notes ?? undefined,
    reviewedBy: row.reviewed_by ?? undefined,
    reviewedAt: row.reviewed_at ?? undefined,
    publishedVocabularyId: row.published_vocabulary_id ?? undefined,
    externalSourceKey: row.external_source_key ?? undefined,
    sourceRecordId: row.source_record_id ?? undefined,
    sourceGlossEn: row.source_gloss_en ?? undefined,
    sourceExampleEn: row.source_example_en ?? undefined,
    sourceLicenseCategory: lic,
    licenseName:
      lic === "cc_by" ? "CC BY 4.0" : lic === "cc_by_sa" ? "CC BY-SA 4.0" : undefined,
    sourceUrl: row.source_url ?? undefined,
    attributionText: row.attribution_text ?? undefined,
    commercialUseAllowed: isOpenCommercial,
    shareAlikeRequired: isShareAlike,
    translationStatus: row.translation_status ?? "pending",
    translationModel: row.translation_model ?? undefined,
    frequencyRank: row.frequency_rank ?? undefined,
    frequencyPerMillion:
      row.frequency_per_million != null ? Number(row.frequency_per_million) : undefined,
    zhPinyinNumbered: row.zh_pinyin_numbered ?? undefined,
    zhHskBand: row.zh_hsk_band ?? undefined,
    zhHskSequence: row.zh_hsk_sequence ?? undefined,
    zhHsk2Level: row.zh_hsk2_level ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function loadReviewOverlays(strict = false): Record<string, ReviewOverlay> {
  try {
    if (!fs.existsSync(OVERLAY_PATH)) return {};
    const parsed = JSON.parse(fs.readFileSync(OVERLAY_PATH, "utf-8"));
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
    if (strict) throw new Error("Dữ liệu kiểm duyệt không hợp lệ.");
    return {};
  } catch (error) {
    if (strict) throw error;
    return {};
  }
}

function saveReviewOverlay(id: string, patch: ReviewOverlay): boolean {
  const temporary = OVERLAY_PATH + "." + process.pid + ".tmp";
  try {
    fs.mkdirSync(path.dirname(OVERLAY_PATH), { recursive: true });
    const current = loadReviewOverlays(true);
    current[id] = { ...(current[id] || {}), ...patch };
    fs.writeFileSync(temporary, JSON.stringify(current, null, 2) + "\n", "utf-8");
    fs.renameSync(temporary, OVERLAY_PATH);
    cachedOpenFingerprint = "";
    return true;
  } catch {
    return false;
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
  const queuePath = path.resolve(process.cwd(), "content/data/vocabulary_review_queue.jsonl");
  const enrichmentPaths = [
    path.resolve(process.cwd(), "content/data/legacy-enrichment/de.jsonl"),
    path.resolve(process.cwd(), "content/data/legacy-enrichment/zh.jsonl"),
  ];
  const fingerprint = [stagingPath, queuePath, ...enrichmentPaths].map(safeMtime).join("|");
  if (cachedLegacyRecords && fingerprint === cachedLegacyFingerprint) return cachedLegacyRecords;
  const drafts = parseEnrichments(enrichmentPaths.map(file => fs.readFileSync(file, "utf-8")).join("\n"));
  const suggestions = parseReviewQueue(fs.existsSync(queuePath) ? fs.readFileSync(queuePath, "utf-8") : "");
  const parsed = JSON.parse(fs.readFileSync(stagingPath, "utf-8")) as VocabularyStagingItem[];
  cachedLegacyRecords = Array.isArray(parsed)
    ? parsed.map(item => withLegacyReview({ ...item, enrichment: drafts.get(item.id) }, suggestions.get(item.id)))
    : [];
  cachedLegacyFingerprint = fingerprint;
  return cachedLegacyRecords;
}

function loadOpenVocabularyRecords(): VocabularyStagingItem[] {
  const dePath = path.join(OPEN_BASE, ".generated/de.normalized.json");
  const zhPath = path.join(OPEN_BASE, ".generated/zh.normalized.json");
  const deTransPath = path.join(OPEN_BASE, "translations/de.jsonl");
  const zhTransPath = path.join(OPEN_BASE, "translations/zh.jsonl");

  const glossPath = path.join(OPEN_BASE, "gloss-review.jsonl");
  const fp = [glossPath, dePath, zhPath, deTransPath, zhTransPath, OVERLAY_PATH]
    .map(safeMtime)
    .join("|");
  if (cachedOpenRecords && fp === cachedOpenFingerprint) {
    return cachedOpenRecords;
  }

  const glosses = readGlossReviews(fs.existsSync(glossPath) ? fs.readFileSync(glossPath, "utf-8") : "");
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

        const gloss = glosses.get(raw.id);
        result.push({
          id: raw.id,
          glossReview: gloss && gloss.word === raw.word && gloss.original === translationVi && translationStatus === "machine_translated"
            ? { suggested: gloss.suggested } : undefined,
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
          pronunciationIpa: ov?.pronunciationIpa ?? tr?.pronunciationIpa ?? raw.pronunciationIpa ?? undefined,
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

  ingestFile(zhPath, zhTranslations);
  ingestFile(dePath, deTranslations);

  cachedOpenRecords = result;
  cachedOpenFingerprint = fp;
  return result;
}

function loadManifestEntries(): {
  sources: Record<string, OpenSourceManifestEntry>;
  lockHashes: Record<string, string>;
} {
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
  return { sources, lockHashes };
}

function loadOpenSourceSummary(openRecords: VocabularyStagingItem[]) {
  const { sources, lockHashes } = loadManifestEntries();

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
    return withLegacyReview({ ...item, ...ov }, item.reviewSuggestion);
  });
}

function loadAllLocalStagingRecords(pool: string): {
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

async function querySupabaseOpenStaging(params: {
  lang: string | null;
  status: string | null;
  translationStatus: string | null;
  license: string | null;
  level: string | null;
  search: string | null;
  page: number;
  pageSize: number;
}) {
  const admin = createAdminClient();

  // Check if Supabase staging table has open-vocabulary rows
  const { count: totalOpenDbCount, error: countErr } = await admin
    .from("vocabulary_staging_items")
    .select("id", { count: "exact", head: true });

  if (countErr || !totalOpenDbCount || totalOpenDbCount === 0) {
    return null;
  }

  let query = admin
    .from("vocabulary_staging_items")
    .select("*", { count: "exact" });

  if (params.lang && params.lang !== "all") {
    query = query.eq("language_code", params.lang);
  }
  if (params.status && params.status !== "all") {
    query = query.eq("verification_status", params.status);
  }
  if (params.translationStatus && params.translationStatus !== "all") {
    query = query.eq("translation_status", params.translationStatus);
  }
  if (params.license && params.license !== "all") {
    query = query.eq("source_license_category", params.license);
  }
  if (params.level && params.level !== "all") {
    query = query.eq("level_code", params.level);
  }
  if (params.search) {
    const safe = params.search.replace(/[%_,()]/g, " ").trim();
    if (safe) {
      query = query.or(
        `word.ilike.%${safe}%,translation_vi.ilike.%${safe}%,source_gloss_en.ilike.%${safe}%,zh_pinyin.ilike.%${safe}%,zh_traditional.ilike.%${safe}%`
      );
    }
  }

  const startIdx = (params.page - 1) * params.pageSize;
  const { data: rows, count: filteredTotal, error } = await query
    .order("language_code", { ascending: false })
    .order("zh_hsk_sequence", { ascending: true, nullsFirst: false })
    .order("frequency_rank", { ascending: true, nullsFirst: false })
    .range(startIdx, startIdx + params.pageSize - 1);

  if (error) {
    return null;
  }

  // Parallel lightweight counts for KPI strip & source cards
  const [zhRes, deRes, reviewedRes, zhTransRes, deTransRes, zhVerRes, deVerRes, srcDocsRes] =
    await Promise.all([
      admin
        .from("vocabulary_staging_items")
        .select("id", { count: "exact", head: true })
        .eq("language_code", "zh"),
      admin
        .from("vocabulary_staging_items")
        .select("id", { count: "exact", head: true })
        .eq("language_code", "de"),
      admin
        .from("vocabulary_staging_items")
        .select("id", { count: "exact", head: true })
        .in("verification_status", ["verified", "published"]),
      admin
        .from("vocabulary_staging_items")
        .select("id", { count: "exact", head: true })
        .eq("language_code", "zh")
        .not("translation_vi", "is", null)
        .neq("translation_vi", ""),
      admin
        .from("vocabulary_staging_items")
        .select("id", { count: "exact", head: true })
        .eq("language_code", "de")
        .not("translation_vi", "is", null)
        .neq("translation_vi", ""),
      admin
        .from("vocabulary_staging_items")
        .select("id", { count: "exact", head: true })
        .eq("language_code", "zh")
        .in("verification_status", ["verified", "published"]),
      admin
        .from("vocabulary_staging_items")
        .select("id", { count: "exact", head: true })
        .eq("language_code", "de")
        .in("verification_status", ["verified", "published"]),
      admin
        .from("vocabulary_source_documents")
        .select(
          "id,title,file_hash,language_code,license_category,attribution_text,notes,source_url,license_url,license_version,commercial_use_allowed,share_alike_required"
        )
        .in("id", ["src_open_hearmandarin_hsk30", "src_open_shiberu_de_frequency_2026"]),
    ]);

  const { sources, lockHashes } = loadManifestEntries();
  const dbDocByLang = new Map<
    string,
    {
      id: string;
      title?: string | null;
      file_hash?: string | null;
      language_code?: string | null;
      license_category?: string | null;
      attribution_text?: string | null;
      notes?: string | null;
      source_url?: string | null;
      license_url?: string | null;
      license_version?: string | null;
      commercial_use_allowed?: boolean | null;
      share_alike_required?: boolean | null;
    }
  >(
    (srcDocsRes.data || []).map((d) => [
      String(d.language_code || (d.id === "src_open_hearmandarin_hsk30" ? "zh" : "de")),
      d as {
        id: string;
        title?: string | null;
        file_hash?: string | null;
        language_code?: string | null;
        license_category?: string | null;
        attribution_text?: string | null;
        notes?: string | null;
        source_url?: string | null;
        license_url?: string | null;
        license_version?: string | null;
        commercial_use_allowed?: boolean | null;
        share_alike_required?: boolean | null;
      },
    ])
  );

  const openSources = (["zh", "de"] as const)
    .map((lang) => {
      const dbDoc = dbDocByLang.get(lang);
      const src = sources[lang];
      if (!dbDoc && !src) return null;
      const licCat = dbDoc?.license_category || src?.licenseCategory || (lang === "zh" ? "cc_by" : "cc_by_sa");
      const licName =
        src?.license ||
        (licCat === "cc_by"
          ? `CC BY ${dbDoc?.license_version || "4.0"}`
          : `CC BY-SA ${dbDoc?.license_version || "4.0"}`);
      return {
        id: dbDoc?.id || src?.id || (lang === "zh" ? "src_open_hearmandarin_hsk30" : "src_open_shiberu_de_frequency_2026"),
        languageCode: lang,
        title: dbDoc?.title || src?.name || "",
        homepage: dbDoc?.source_url || src?.homepage || "",
        licenseName: licName,
        licenseCategory: licCat,
        licenseUrl: dbDoc?.license_url || src?.licenseUrl || "",
        commercialUseAllowed: dbDoc?.commercial_use_allowed ?? src?.commercialUseAllowed ?? true,
        shareAlikeRequired: dbDoc?.share_alike_required ?? src?.shareAlikeRequired ?? (lang === "de"),
        attributionText: dbDoc?.attribution_text || src?.attribution || "",
        levelPolicy: dbDoc?.notes || src?.levelPolicy || "",
        sha256: dbDoc?.file_hash || lockHashes[lang] || null,
        downloadedCount: lang === "zh" ? zhRes.count || 0 : deRes.count || 0,
        translatedCount: lang === "zh" ? zhTransRes.count || 0 : deTransRes.count || 0,
        verifiedCount: lang === "zh" ? zhVerRes.count || 0 : deVerRes.count || 0,
      };
    })
    .filter(Boolean);

  return {
    items: ((rows || []) as SupabaseStagingRow[]).map(mapSupabaseStagingRow),
    total: filteredTotal || 0,
    openTotal: totalOpenDbCount,
    openZhCount: zhRes.count || 0,
    openDeCount: deRes.count || 0,
    reviewedCount: reviewedRes.count || 0,
    openSources,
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
    const search = searchParams.get("search")?.toLowerCase().trim() || null;

    const parsedPage = Number.parseInt(searchParams.get("page") || "1", 10);
    const parsedPageSize = Number.parseInt(searchParams.get("pageSize") || "25", 10);
    const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const pageSize =
      Number.isFinite(parsedPageSize) && parsedPageSize >= 10
        ? Math.min(100, parsedPageSize)
        : 25;

    const legacyRecords = applyOverlayToLegacy(loadLegacyStagingRecords());

    // Prefer live Supabase vocabulary_staging_items on production when populated
    if (
      sourcePool !== "legacy_staging" &&
      !shouldUseInMemoryRepository() &&
      hasAdminSecretConfigured()
    ) {
      const dbResult = await querySupabaseOpenStaging({
        lang,
        status,
        translationStatus,
        license,
        level,
        search,
        page,
        pageSize,
      });
      if (dbResult) {
        return NextResponse.json({
          items: dbResult.items,
          total: dbResult.total,
          page,
          pageSize,
          totalPages: Math.max(1, Math.ceil(dbResult.total / pageSize)),
          summary: {
            openTotal: dbResult.openTotal,
            openZhCount: dbResult.openZhCount,
            openDeCount: dbResult.openDeCount,
            legacyTotal: legacyRecords.length,
            reviewedCount: dbResult.reviewedCount,
          },
          openSources: dbResult.openSources,
        });
      }
    }

    const { records, openRecords } = loadAllLocalStagingRecords(sourcePool);

    const group = searchParams.get("reviewGroup");
    let filtered = records;
    const stage = searchParams.get("enrichment");
    if (sourcePool === "legacy_staging" && stage && stage !== "all") {
      filtered = filtered.filter(r => r.enrichment?.stage === stage);
    }
    if (sourcePool === "legacy_staging" && group && group !== "all") {
      filtered = filtered.filter(r => r.reviewSuggestion?.group === group);
    }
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
          r.enrichment?.proposal?.toLowerCase().includes(search) ||
          r.enrichment?.pinyin?.toLowerCase().includes(search) ||
          r.enrichment?.vi?.toLowerCase().includes(search) ||
          r.enrichment?.traditional?.includes(search) ||
          r.reviewSuggestion?.vi?.toLowerCase().includes(search) ||
          r.reviewSuggestion?.pinyin?.toLowerCase().includes(search) ||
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
  const now = new Date().toISOString();
  const reviewer = auth.user.email || auth.user.id;
  if (!explicitReview(data)) {
    return NextResponse.json({ error: "Cần nhập nghĩa tiếng Việt và xác nhận đã soát bản dịch." }, { status: 422 });
  }

  // 1. Direct Supabase staging row update when UUID matches live DB
  if (!shouldUseInMemoryRepository() && hasAdminSecretConfigured() && UUID_RE.test(data.id)) {
    const admin = createAdminClient();
    const { data: existingRow } = await admin
      .from("vocabulary_staging_items")
      .select("*")
      .eq("id", data.id)
      .maybeSingle();

    if (existingRow) {
      const existing = mapSupabaseStagingRow(existingRow as SupabaseStagingRow);
      const nextTranslationStatus =
        data.translationStatus ??
        (data.translationVi !== undefined ? "pending" : existing.translationStatus ?? "pending");
      const updatePayload = {
        ...(existing.languageCode === "de" && data.pronunciationIpa !== undefined
          ? { pronunciation_ipa: data.pronunciationIpa || null } : {}),
        ...(data.translationVi !== undefined ? { translation_vi: data.translationVi } : {}),
        ...(data.levelCode !== undefined ? { level_code: data.levelCode } : {}),
        ...(data.partOfSpeech !== undefined ? { part_of_speech: data.partOfSpeech || null } : {}),
        ...(data.topic !== undefined ? { topic: data.topic || null } : {}),
        ...(data.deArticle !== undefined ? { de_article: data.deArticle || null } : {}),
        ...(data.dePlural !== undefined ? { de_plural: data.dePlural || null } : {}),
        ...(data.zhTraditional !== undefined ? { zh_traditional: data.zhTraditional || null } : {}),
        ...(data.zhPinyin !== undefined ? { zh_pinyin: data.zhPinyin || null } : {}),
        ...(data.exampleSentence !== undefined
          ? { example_sentence: data.exampleSentence || null }
          : {}),
        ...(data.exampleSentenceVi !== undefined
          ? { example_sentence_vi: data.exampleSentenceVi || null }
          : {}),
        ...(data.zhExamplePinyin !== undefined
          ? { zh_example_pinyin: data.zhExamplePinyin || null }
          : {}),
        ...(data.verificationStatus !== undefined
          ? { verification_status: data.verificationStatus }
          : {}),
        translation_status: nextTranslationStatus,
        ...(data.reviewNotes !== undefined ? { review_notes: data.reviewNotes || null } : {}),
        reviewed_by: reviewer,
        reviewed_at: now,
        updated_at: now,
      };

      const { data: updatedRow, error: updateErr } = await admin
        .from("vocabulary_staging_items")
        .update(updatePayload)
        .eq("id", data.id)
        .select("*")
        .single();

      if (updateErr) {
        return NextResponse.json(
          { error: updateErr.message || "Không thể lưu cập nhật lên Supabase." },
          { status: 500 }
        );
      }

      try {
        metric("admin.vocabulary_staging.review", 1, {
          language: existing.languageCode,
          status: data.verificationStatus || existing.verificationStatus,
        });
      } catch {
        // Non-fatal
      }

      return NextResponse.json({
        success: true,
        item: mapSupabaseStagingRow(updatedRow as SupabaseStagingRow),
        message: "Đã lưu kiểm duyệt trực tiếp vào Supabase Staging.",
      });
    }
  }

  // 2. Local / in-memory fallback
  const { records } = loadAllLocalStagingRecords("all");
  const existing = records.find((item) => item.id === data.id);
  if (!existing) {
    return NextResponse.json(
      { error: "Không tìm thấy mục từ trong kho Staging." },
      { status: 404 }
    );
  }

  const overlayPatch: ReviewOverlay = {
    ...(existing.languageCode === "de" && data.pronunciationIpa !== undefined
      ? { pronunciationIpa: data.pronunciationIpa } : {}),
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
      : data.translationVi !== undefined
        ? { translationStatus: "pending" }
        : {}),
    ...(data.reviewNotes !== undefined ? { reviewNotes: data.reviewNotes } : {}),
    reviewedBy: reviewer,
    reviewedAt: now,
  };

  if (!saveReviewOverlay(data.id, overlayPatch)) {
    return NextResponse.json({
      error: "Chưa lưu được bản duyệt. Hãy giữ nội dung đang sửa và kiểm tra quyền ghi kho dữ liệu.",
    }, { status: 503 });
  }

  try {
    metric("admin.vocabulary_staging.review", 1, {
      language: existing.languageCode,
      status: overlayPatch.verificationStatus || existing.verificationStatus,
    });
  } catch {
    // Non-fatal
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
    item: existing.stagingPool === "legacy_staging"
      ? withLegacyReview(updatedItem, existing.reviewSuggestion)
      : updatedItem,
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

  const { records: localRecords } = loadAllLocalStagingRecords("all");
  const byId = new Map<string, VocabularyStagingItem>(localRecords.map((item) => [item.id, item]));

  // Also fetch matching UUID records from Supabase vocabulary_staging_items when configured
  const uuidIds = parsed.data.items.map((i) => i.id).filter((id) => UUID_RE.test(id));
  if (!shouldUseInMemoryRepository() && hasAdminSecretConfigured() && uuidIds.length > 0) {
    try {
      const admin = createAdminClient();
      const { data: dbRows } = await admin
        .from("vocabulary_staging_items")
        .select("*")
        .in("id", uuidIds);
      for (const row of (dbRows || []) as SupabaseStagingRow[]) {
        byId.set(row.id, mapSupabaseStagingRow(row));
      }
    } catch {
      // Fall back to local staging map
    }
  }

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
  const reviewer = auth.user.email || auth.user.id;
  if (shouldUseInMemoryRepository()) {
    for (const { src, item } of publishable) {
      await repository.addVocabularyItem(item);
      saveReviewOverlay(src.id, {
        translationVi: item.translationVi,
        levelCode: item.levelCode,
        zhTraditional: item.zhTraditional,
        verificationStatus: "published",
        translationStatus: "approved",
        reviewedBy: reviewer,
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
      source_license_category: src.sourceLicenseCategory ?? null,
      source_url: src.sourceUrl ?? null,
      attribution_text: src.attributionText ?? null,
      translation_status: "approved",
      translation_model: src.translationModel ?? null,
      frequency_rank: src.frequencyRank ?? null,
      frequency_per_million: src.frequencyPerMillion ?? null,
      zh_pinyin_numbered: src.zhPinyinNumbered ?? null,
      zh_hsk_band: src.zhHskBand ?? null,
      zh_hsk_sequence: src.zhHskSequence ?? null,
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

    // Mark staging rows as published in Supabase & local overlay
    for (let idx = 0; idx < publishable.length; idx++) {
      const { src, item } = publishable[idx];
      const publishedUuid = rows[idx].id;
      if (UUID_RE.test(src.id)) {
        await admin
          .from("vocabulary_staging_items")
          .update({
            translation_vi: item.translationVi,
            level_code: item.levelCode,
            zh_traditional: item.zhTraditional ?? src.zhTraditional ?? null,
            verification_status: "published",
            translation_status: "approved",
            published_vocabulary_id: publishedUuid,
            reviewed_by: reviewer,
            reviewed_at: now,
            updated_at: now,
          })
          .eq("id", src.id);
      } else {
        saveReviewOverlay(src.id, {
          translationVi: item.translationVi,
          levelCode: item.levelCode,
          zhTraditional: item.zhTraditional,
          verificationStatus: "published",
          translationStatus: "approved",
          reviewedBy: reviewer,
          reviewedAt: now,
        });
      }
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
