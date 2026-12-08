#!/usr/bin/env node
/**
 * Export the normalized open vocabulary data and checkpointed Vietnamese
 * translations as an idempotent Supabase staging SQL file.
 * This script does not connect to Supabase and never publishes vocabulary.
 */
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const BASE = path.join(ROOT, "content/data/open-vocabulary");
const OUT = path.join(BASE, ".generated");
const REPORTS = path.join(BASE, "reports");
const MANIFEST = JSON.parse(await fs.readFile(path.join(BASE, "source-manifest.json"), "utf8"));

function clean(value) {
  return value == null ? "" : String(value).normalize("NFC").replace(/\u0000/g, "").trim();
}
function sql(value) {
  if (value == null || value === "") return "NULL";
  return "'" + String(value).replace(/\u0000/g, "").replace(/'/g, "''") + "'";
}
function sqlInt(value) {
  if (value == null || value === "" || !Number.isFinite(Number(value))) return "NULL::int";
  return String(Math.trunc(Number(value))) + "::int";
}
function sqlNumeric(value) {
  if (value == null || value === "" || !Number.isFinite(Number(value))) return "NULL::numeric";
  return String(Number(value)) + "::numeric";
}
function sqlArray(values) {
  if (!Array.isArray(values) || values.length === 0) return "'{}'::text[]";
  return "ARRAY[" + values.map(sql).join(",") + "]::text[]";
}
function uuid(value) {
  const hex = crypto.createHash("sha1").update("chmany-open-vocabulary:" + value).digest("hex").slice(0, 32).split("");
  hex[12] = "5";
  hex[16] = ((parseInt(hex[16], 16) & 3) | 8).toString(16);
  const raw = hex.join("");
  return raw.slice(0, 8) + "-" + raw.slice(8, 12) + "-" + raw.slice(12, 16) + "-" + raw.slice(16, 20) + "-" + raw.slice(20);
}
async function readJson(file) {
  return JSON.parse(await fs.readFile(file, "utf8"));
}
async function readJsonl(file) {
  const rows = new Map();
  try {
    const text = await fs.readFile(file, "utf8");
    for (const line of text.split(/\r?\n/).filter(Boolean)) {
      try {
        const row = JSON.parse(line);
        if (row && row.id) rows.set(row.id, row);
      } catch {
        // An incomplete trailing line can be safely re-created by the translator.
      }
    }
  } catch {
    // Translation is optional; rows remain without translations.
  }
  return rows;
}
function applyTranslations(records, translations) {
  return records.map(function (record) {
    const translated = translations.get(record.id);
    if (!translated) return record;
    return Object.assign({}, record, {
      translationVi: clean(translated.translationVi) || null,
      additionalMeaningsVi: Array.isArray(translated.additionalMeaningsVi)
        ? translated.additionalMeaningsVi.map(clean).filter(Boolean)
        : [],
      partOfSpeech: clean(translated.partOfSpeech) || record.partOfSpeech,
      deArticle: clean(translated.deArticle) || record.deArticle,
      dePlural: clean(translated.dePlural) || record.dePlural,
      pronunciationIpa: clean(translated.pronunciationIpa) || record.pronunciationIpa,
      exampleSentence: clean(translated.exampleSentence) || record.exampleSentence,
      exampleTranslationVi: clean(translated.exampleTranslationVi) || record.exampleTranslationVi,
      zhExamplePinyin: clean(translated.zhExamplePinyin) || record.zhExamplePinyin,
      topic: clean(translated.topic) || record.topic,
      translationStatus: translated.translationVi ? "machine_translated" : "pending",
      translationModel: clean(translated.translationModel) || null,
      translationConfidence: clean(translated.confidence) || null,
      translationNotes: clean(translated.notes) || null
    });
  });
}
function validate(records) {
  const errors = [];
  const warnings = [];
  const ids = new Set();
  const unique = new Set();
  let vi = 0;
  let completeExamples = 0;
  const toneMarks = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/u;
  const placeholder = /^(?:chưa\s+(?:có\s+nghĩa|dịch)|chờ\s+biên\s+tập|todo|tbd|\[)/i;
  for (const item of records) {
    if (!item.id || !item.word) errors.push({ id: item.id || null, code: "MISSING_ID_OR_WORD" });
    if (ids.has(item.id)) errors.push({ id: item.id, code: "DUPLICATE_ID" });
    ids.add(item.id);
    const key = [
      item.languageCode,
      item.frameworkId,
      item.levelCode,
      item.word,
      item.languageCode === "zh" ? item.zhPinyin : "",
      item.partOfSpeech || "",
      item.languageCode === "zh" ? (item.sourceGlossEn || "").toLowerCase() : ""
    ].join("|");
    if (unique.has(key)) errors.push({ id: item.id, code: "DUPLICATE_CANONICAL_KEY" });
    unique.add(key);
    if (!item.sourceDocId || !item.sourceUrl || !item.licenseUrl || !item.attributionText) {
      errors.push({ id: item.id, code: "MISSING_SOURCE_OR_LICENSE" });
    }
    if (item.commercialUseAllowed !== true) {
      errors.push({ id: item.id, code: "COMMERCIAL_REUSE_NOT_CLEARED" });
    }
    if (!item.translationVi || placeholder.test(clean(item.translationVi))) {
      errors.push({ id: item.id, code: "MISSING_OR_PLACEHOLDER_VIETNAMESE_MEANING" });
    } else {
      vi++;
    }
    if (!item.exampleSentence || !item.exampleTranslationVi) {
      errors.push({ id: item.id, code: "MISSING_OR_UNTRANSLATED_EXAMPLE" });
    } else {
      completeExamples++;
    }
    if (item.languageCode === "de") {
      if (item.levelCode === "UNASSIGNED") warnings.push({ id: item.id, code: "CEFR_REVIEW_REQUIRED" });
      if (!item.partOfSpeech) warnings.push({ id: item.id, code: "GERMAN_PART_OF_SPEECH_REVIEW" });
      if (item.partOfSpeech === "noun" && (!item.deArticle || !item.dePlural)) {
        errors.push({ id: item.id, code: "GERMAN_NOUN_REQUIRES_ARTICLE_AND_PLURAL" });
      }
      if (item.translationStatus === "machine_translated") {
        warnings.push({ id: item.id, code: "MACHINE_TRANSLATION_HUMAN_REVIEW_REQUIRED" });
      }
    } else if (item.languageCode === "zh") {
      if (!item.zhSimplified || !item.zhTraditional || !item.zhPinyin) {
        errors.push({ id: item.id, code: "CHINESE_SCRIPT_OR_PINYIN_MISSING" });
      }
      if (!item.zhPinyinNumbered && !toneMarks.test(item.zhPinyin || "")) {
        errors.push({ id: item.id, code: "CHINESE_PINYIN_TONE_MISSING" });
      }
      if (!item.zhHskBand && !item.zhHsk2Level) {
        errors.push({ id: item.id, code: "CHINESE_HSK_MEMBERSHIP_MISSING" });
      }
      if (!item.zhExamplePinyin) {
        errors.push({ id: item.id, code: "CHINESE_EXAMPLE_PINYIN_MISSING" });
      }
      if (item.translationStatus === "machine_translated") {
        warnings.push({ id: item.id, code: "MACHINE_TRANSLATION_HUMAN_REVIEW_REQUIRED" });
      }
    }
  }
  return {
    generatedAt: new Date().toISOString(),
    totalRecords: records.length,
    byLanguage: {
      de: records.filter(function (r) { return r.languageCode === "de"; }).length,
      zh: records.filter(function (r) { return r.languageCode === "zh"; }).length
    },
    translatedVi: vi,
    vietnameseCoveragePercent: records.length ? Number((vi / records.length * 100).toFixed(2)) : 0,
    examplesWithVietnamese: completeExamples,
    technicalErrors: errors.length,
    warningCount: warnings.length,
    canStage: errors.length === 0,
    canPublish: false,
    duplicatePolicy: "Before insertion, skip matching learner vocabulary and other-source staging rows by language, headword, Pinyin (Chinese) and part of speech when present.",
    errors,
    warningsSample: warnings.slice(0, 500)
  };
}
function makeSql(records, hashes, report) {
  const lines = [];
  const groups = new Map();
  const sourceCount = new Map();
  lines.push("-- Generated by scripts/data-engine/export-open-vocabulary-staging.mjs");
  lines.push("-- Target: public.vocabulary_staging_items. Never inserts into vocabulary_items.");
  lines.push("-- All rows are needs_review; no automatic publication is performed.");
  lines.push("BEGIN;");
  for (const language of ["de", "zh"]) {
    const source = MANIFEST.sources[language];
    const subset = records.filter(function (record) { return record.sourceDocId === source.id; });
    if (!subset.length) continue;
    sourceCount.set(source.id, subset.length);
    lines.push("INSERT INTO public.vocabulary_source_documents (id,title,file_name,file_hash,language_code,program,extracted_count,verified_count,published_count,license_category,attribution_text,notes,source_url,license_url,license_version,commercial_use_allowed,share_alike_required,rights_verified,attribution_required)");
    lines.push("VALUES (" + [
      sql(source.id), sql(source.name), sql(language === "de" ? "de-frequency-latest.tsv" : "hsk-3-0-words.json"),
      sql(hashes[language]), sql(source.languageCode || language), sql(source.framework), String(subset.length), "0", "0",
      sql(source.licenseCategory), sql(source.attribution), sql(source.levelPolicy), sql(source.homepage),
      sql(source.licenseUrl), sql(source.licenseVersion), "TRUE", source.shareAlikeRequired ? "TRUE" : "FALSE", "TRUE", "TRUE"
    ].join(",") + ")");
    lines.push("ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title,file_hash=EXCLUDED.file_hash,extracted_count=EXCLUDED.extracted_count,license_category=EXCLUDED.license_category,attribution_text=EXCLUDED.attribution_text,notes=EXCLUDED.notes,source_url=EXCLUDED.source_url,license_url=EXCLUDED.license_url,license_version=EXCLUDED.license_version,commercial_use_allowed=EXCLUDED.commercial_use_allowed,share_alike_required=EXCLUDED.share_alike_required,rights_verified=EXCLUDED.rights_verified,attribution_required=EXCLUDED.attribution_required,updated_at=timezone('utc'::text,now());");
  }
  for (const record of records) {
    const key = record.sourceDocId + "|" + record.frameworkId;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(record);
  }
  const batchManifest = [];
  for (const entry of groups.entries()) {
    const groupKey = entry[0];
    const group = entry[1];
    const first = group[0];
    const batchId = uuid(groupKey + "|open-vocabulary-v1");
    const batchName = first.languageCode.toUpperCase() + " open vocabulary " + first.frameworkId + " staging";
    batchManifest.push({ id: batchId, sourceDocId: first.sourceDocId, batchName, languageCode: first.languageCode, frameworkId: first.frameworkId, records: group.length });
    lines.push("INSERT INTO public.vocabulary_import_batches (id,source_doc_id,batch_name,import_mode,language_code,framework_id,total_records,valid_records,duplicate_records,rejected_records,published_records,metadata)");
    lines.push("VALUES (" + [
      sql(batchId) + "::uuid", sql(first.sourceDocId), sql(batchName), "'staging'", sql(first.languageCode),
      sql(first.frameworkId), String(group.length), String(group.length), "0", "0", "0",
      sql(JSON.stringify({ pipelineVersion: "1.0.0", rights: first.licenseName, importMode: "staging", translationCoveragePercent: report.vietnameseCoveragePercent })) + "::jsonb"
    ].join(",") + ") ON CONFLICT (id) DO NOTHING;");
    const rows = group.map(function (item, index) {
      const levelTag = item.languageCode === "zh" && item.zhHskBand ? "HSK " + item.zhHskBand : null;
      const fields = [
        sql(batchId) + "::uuid",
        sql(item.sourceDocId),
        "NULL::int",
        String(index + 1) + "::int",
        sql(item.languageCode),
        sql(item.frameworkId),
        sql(item.levelCode),
        sql(item.word),
        sql(item.lemma),
        sql(item.translationVi),
        sqlArray(item.additionalMeaningsVi),
        sql(item.partOfSpeech),
        sql(item.topic),
        sql(item.deArticle),
        sql(item.dePlural),
        sql(item.deCollocation),
        sql(item.pronunciationIpa),
        sql(item.zhSimplified),
        sql(item.zhTraditional),
        sql(item.zhPinyin),
        sql(item.zhExamplePinyin),
        sql(item.zhClassifier),
        sqlInt(item.zhHskOrder),
        sql(levelTag),
        sql(item.zhStage),
        sql(item.exampleSentence),
        sql(item.exampleTranslationVi),
        "'needs_review'",
        sql(item.externalSourceKey),
        sql(item.sourceRecordId),
        sql(item.sourceGlossEn),
        sql(item.sourceExampleEn),
        sql(item.sourceLicenseCategory),
        sql(item.sourceUrl),
        sql(item.attributionText),
        sql(item.translationStatus),
        sql(item.translationModel),
        sqlInt(item.frequencyRank),
        sqlNumeric(item.frequencyPerMillion),
        sql(item.zhPinyinNumbered),
        sql(item.zhHskBand),
        sqlInt(item.zhHskSequence),
        sql(item.zhHsk2Level)
      ];
      return "(" + fields.join(",") + ")";
    });
    const chunkSize = 200;
    for (let start = 0; start < rows.length; start += chunkSize) {
      const chunk = rows.slice(start, start + chunkSize);
      const columns = "batch_id,source_doc_id,source_page,source_row_index,language_code,framework_id,level_code,word,lemma,translation_vi,additional_meanings,part_of_speech,topic,de_article,de_plural,de_collocation,pronunciation_ipa,zh_simplified,zh_traditional,zh_pinyin,zh_example_pinyin,zh_classifier,zh_hsk_order,zh_level_tag,zh_stage,example_sentence,example_sentence_vi,verification_status,external_source_key,source_record_id,source_gloss_en,source_example_en,source_license_category,source_url,attribution_text,translation_status,translation_model,frequency_rank,frequency_per_million,zh_pinyin_numbered,zh_hsk_band,zh_hsk_sequence,zh_hsk2_level";
      lines.push("INSERT INTO public.vocabulary_staging_items (" + columns + ")");
      lines.push("SELECT incoming.* FROM (VALUES\n" + chunk.join(",\n") + "\n) AS incoming (" + columns + ")");
      lines.push("WHERE NOT EXISTS (");
      lines.push("  SELECT 1 FROM public.vocabulary_items v");
      lines.push("  WHERE v.language_code = incoming.language_code AND v.word = incoming.word");
      lines.push("    AND (incoming.language_code <> 'zh' OR v.zh_pinyin IS NULL OR v.zh_pinyin = incoming.zh_pinyin)");
      lines.push("    AND (incoming.part_of_speech IS NULL OR v.part_of_speech IS NULL OR v.part_of_speech = incoming.part_of_speech)");
      lines.push(")");
      lines.push("AND NOT EXISTS (");
      lines.push("  SELECT 1 FROM public.vocabulary_staging_items s");
      lines.push("  WHERE s.language_code = incoming.language_code AND s.word = incoming.word");
      lines.push("    AND (incoming.language_code <> 'zh' OR s.zh_pinyin IS NULL OR s.zh_pinyin = incoming.zh_pinyin)");
      lines.push("    AND (incoming.part_of_speech IS NULL OR s.part_of_speech IS NULL OR s.part_of_speech = incoming.part_of_speech)");
      lines.push("    AND NOT (COALESCE(s.source_doc_id,'') = incoming.source_doc_id AND COALESCE(s.external_source_key,'') = incoming.external_source_key)");
      lines.push(")");
      lines.push("ON CONFLICT (source_doc_id,external_source_key) WHERE external_source_key IS NOT NULL DO UPDATE SET");
      lines.push("translation_vi=COALESCE(NULLIF(public.vocabulary_staging_items.translation_vi,''),EXCLUDED.translation_vi),");
      lines.push("additional_meanings=CASE WHEN cardinality(public.vocabulary_staging_items.additional_meanings)=0 THEN EXCLUDED.additional_meanings ELSE public.vocabulary_staging_items.additional_meanings END,");
      lines.push("part_of_speech=COALESCE(public.vocabulary_staging_items.part_of_speech,EXCLUDED.part_of_speech),");
      lines.push("de_article=COALESCE(public.vocabulary_staging_items.de_article,EXCLUDED.de_article),de_plural=COALESCE(public.vocabulary_staging_items.de_plural,EXCLUDED.de_plural),");
      lines.push("example_sentence=COALESCE(public.vocabulary_staging_items.example_sentence,EXCLUDED.example_sentence),example_sentence_vi=COALESCE(public.vocabulary_staging_items.example_sentence_vi,EXCLUDED.example_sentence_vi),");
      lines.push("translation_status=CASE WHEN public.vocabulary_staging_items.translation_status='pending' THEN EXCLUDED.translation_status ELSE public.vocabulary_staging_items.translation_status END,");
      lines.push("updated_at=timezone('utc'::text,now())");
      lines.push("WHERE public.vocabulary_staging_items.reviewed_at IS NULL AND public.vocabulary_staging_items.verification_status IN ('extracted','needs_review');");
    }
  }
  lines.push("NOTIFY pgrst, 'reload schema';");
  lines.push("COMMIT;");
  return { sql: lines.join("\n\n") + "\n", batches: batchManifest };
}
async function main() {
  await fs.mkdir(OUT, { recursive: true });
  await fs.mkdir(REPORTS, { recursive: true });
  const onlyTranslated = process.argv.includes("--only-translated");
  const langArg = process.argv.find(function (arg) { return arg.startsWith("--language="); });
  const langFilter = langArg ? langArg.split("=")[1] : "both";
  if (!["both", "de", "zh"].includes(langFilter)) {
    throw new Error("--language must be both, de, or zh");
  }

  const deData = await readJson(path.join(OUT, "de.normalized.json"));
  const zhData = await readJson(path.join(OUT, "zh.normalized.json"));
  const deTranslations = await readJsonl(path.join(BASE, "translations/de.jsonl"));
  const zhTranslations = await readJsonl(path.join(BASE, "translations/zh.jsonl"));
  const rawPool = (langFilter === "zh" ? [] : deData.records).concat(
    langFilter === "de" ? [] : zhData.records
  );
  let records = applyTranslations(
    rawPool,
    new Map([...deTranslations.entries(), ...zhTranslations.entries()])
  );
  if (onlyTranslated) {
    records = records.filter(function (item) {
      return Boolean(item.translationVi && clean(item.translationVi));
    });
    if (records.length === 0) {
      throw new Error("--only-translated found 0 translated records. Run translation first.");
    }
  }
  const report = validate(records);
  await fs.writeFile(path.join(REPORTS, "validation-report.json"), JSON.stringify(report, null, 2) + "\n", "utf8");
  if (report.technicalErrors > 0) {
    throw new Error("Export blocked by " + report.technicalErrors + " technical validation error(s). See reports/validation-report.json");
  }
  const lock = await readJson(path.join(BASE, "source-lock.json"));
  const hashes = {
    de: lock.sourceHashes.de,
    zh: lock.sourceHashes.zh
  };
  const result = makeSql(records, hashes, report);
  const sqlFile = path.join(OUT, "supabase-open-vocabulary-staging.sql");
  await fs.writeFile(sqlFile, result.sql, "utf8");
  await fs.writeFile(path.join(REPORTS, "import-manifest.json"), JSON.stringify({
    generatedAt: new Date().toISOString(),
    target: "public.vocabulary_staging_items",
    importMode: "staging",
    pipelineVersion: "1.0.0",
    batches: result.batches,
    sourceHashes: hashes,
    report: "validation-report.json",
    sql: "../.generated/supabase-open-vocabulary-staging.sql",
    totalRecords: report.totalRecords,
    byLanguage: report.byLanguage,
    vietnameseCoveragePercent: report.vietnameseCoveragePercent,
    canPublish: false
  }, null, 2) + "\n", "utf8");
  console.log("SQL ready: " + sqlFile);
  console.log("Records: " + report.totalRecords + "; VI coverage: " + report.vietnameseCoveragePercent + "%; publishable=false.");
}
main().catch(function (error) {
  console.error(error && error.stack ? error.stack : error);
  process.exitCode = 1;
});
