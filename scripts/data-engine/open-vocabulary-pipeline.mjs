#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const BASE = path.join(ROOT, "content/data/open-vocabulary");
const RAW = path.join(BASE, "raw");
const OUT = path.join(BASE, ".generated");
const MANIFEST = JSON.parse(await fs.readFile(path.join(BASE, "source-manifest.json"), "utf8"));

function clean(value) {
  return value == null ? "" : String(value).normalize("NFC").replace(/\u0000/g, "").trim();
}
function hash(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}
function id(prefix, value) {
  return prefix + "-" + hash(value).slice(0, 16);
}
function num(value) {
  if (value == null || value === "") return null;
  const result = Number(String(value).replace(/,/g, ""));
  return Number.isFinite(result) ? result : null;
}
async function save(file, value) {
  await fs.writeFile(file, JSON.stringify(value, null, 2) + "\n", "utf8");
}
async function fetchSource(language, force) {
  const source = MANIFEST.sources[language];
  const fileName = language === "de" ? "de-frequency-latest.tsv" : "hsk-3-0-words.json";
  const target = path.join(RAW, fileName);
  if (!force) {
    try {
      const stat = await fs.stat(target);
      if (stat.size > 0) {
        console.log("Existing raw source kept: " + target);
        return target;
      }
    } catch {
      // Download on first run.
    }
  }
  const response = await fetch(source.downloadUrl, {
    headers: { "User-Agent": "ChMany-Open-Vocabulary-Pipeline/1.0.0" }
  });
  if (!response.ok) throw new Error("Download " + language + " failed: HTTP " + response.status);
  const buffer = Buffer.from(await response.arrayBuffer());
  if (!buffer.length) throw new Error("Source " + language + " returned an empty file");
  await fs.writeFile(target, buffer);
  console.log("Downloaded " + language + ": " + buffer.length + " bytes; SHA-256 " + hash(buffer));
  return target;
}
function parseGermanTsv(text, limit) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter(Boolean);
  const headers = lines.shift().split("\t").map(clean);
  const rankIndex = headers.indexOf("rank");
  const lemmaIndex = headers.indexOf("lemma");
  const countIndex = headers.indexOf("per_million");
  if (rankIndex < 0 || lemmaIndex < 0 || countIndex < 0) {
    throw new Error("German source must contain rank, lemma, per_million columns");
  }
  const found = new Set();
  const output = [];
  for (const line of lines) {
    const cells = line.split("\t");
    const rank = num(cells[rankIndex]);
    const word = clean(cells[lemmaIndex]);
    const perMillion = num(cells[countIndex]);
    if (!rank || rank > limit || !word || /\d/.test(word) || /https?:\/\//i.test(word)) continue;
    // German case is meaningful. Keep Essen and essen as different headwords.
    if (found.has(word)) continue;
    found.add(word);
    output.push({
      id: id("de-shiberu", word),
      sourceRecordId: String(rank),
      externalSourceKey: word,
      languageCode: "de",
      frameworkId: "cefr",
      levelCode: "UNASSIGNED",
      word,
      lemma: word,
      translationVi: null,
      translationEn: null,
      additionalMeaningsVi: [],
      partOfSpeech: null,
      deArticle: null,
      dePlural: null,
      pronunciationIpa: null,
      exampleSentence: null,
      exampleTranslationVi: null,
      frequencyRank: rank,
      frequencyPerMillion: perMillion,
      sourceDocId: MANIFEST.sources.de.id,
      sourceUrl: MANIFEST.sources.de.homepage,
      sourceLicenseCategory: "cc_by_sa",
      licenseName: MANIFEST.sources.de.license,
      licenseUrl: MANIFEST.sources.de.licenseUrl,
      attributionText: MANIFEST.sources.de.attribution,
      commercialUseAllowed: true,
      shareAlikeRequired: true,
      translationStatus: "pending",
      translationModel: null,
      verificationStatus: "needs_review",
      editorialStatus: "pending_review"
    });
  }
  return output;
}
function getChineseRows(payload) {
  if (Array.isArray(payload)) return payload;
  for (const key of ["words", "items", "data", "entries"]) {
    if (payload && Array.isArray(payload[key])) return payload[key];
  }
  throw new Error("HSK JSON must contain a words/items/data/entries array");
}
function normalizeChinesePos(value) {
  const pos = clean(value).toLowerCase();
  if (pos.includes("noun")) return "noun";
  if (pos.includes("verb")) return "verb";
  if (pos.includes("adjective")) return "adjective";
  if (pos.includes("adverb")) return "adverb";
  if (pos.includes("pronoun")) return "pronoun";
  if (pos.includes("preposition")) return "preposition";
  if (pos.includes("conjunction")) return "conjunction";
  if (pos.includes("particle")) return "particle";
  if (pos.includes("numeral")) return "numeral";
  if (pos.includes("classifier") || pos.includes("measure word")) return "classifier";
  return pos ? "other" : null;
}
function normalizeChinese(rows) {
  const found = new Set();
  const output = [];
  rows.forEach(function (row, index) {
    const simplified = clean(row.simplified || row.hanzi || row.word || row.headword);
    const traditional = clean(row.traditional || row.traditional_form) || simplified;
    const pinyin = clean(row.pinyin || row.reading);
    if (!simplified || !pinyin) return;
    const rawBand = clean(row.hsk3_band || row.band || row.level || row.hsk_level);
    const digits = rawBand.replace(/[^0-9]/g, "");
    const band = rawBand === "7-9" || rawBand === "7–9" ? "7-9" : digits;
    const hsk2Level = clean(row.hsk2_level);
    const frameworkId = band ? "hsk_3_0" : "hsk_legacy";
    const levelCode = band === "7" || band === "7-9" ? "7-9" : (band || hsk2Level || "UNASSIGNED");
    const sourceRecordId = clean(row.id) || String(index + 1);
    const sequence = num(row.hsk3_seq || row.sequence || row.seq);
    // Keep the source sequence scoped to its band; do not invent a global order.
    const hskOrder = null;
    const pinyinNumbered = clean(row.pinyin_num || row.pinyin_numbered || row.pinyinNumeric);
    const normalizedPos = normalizeChinesePos(row.pos_en || row.part_of_speech || row.pos) || "";
    const glossEn = clean(row.gloss_en || row.en || row.meaning_en) || "";
    // Preserve same-word/same-pinyin homographs with distinct POS or syllabus senses (e.g. 花 verb vs 花 noun).
    const key = [frameworkId, levelCode, simplified, pinyin, normalizedPos, glossEn.toLowerCase()].join("|");
    if (found.has(key)) return;
    found.add(key);
    output.push({
      id: id("zh-hearmandarin", sourceRecordId + "|" + key),
      sourceRecordId,
      externalSourceKey: sourceRecordId + "|" + frameworkId + "|" + levelCode + "|" + simplified + "|" + pinyin,
      languageCode: "zh",
      frameworkId,
      levelCode,
      word: simplified,
      lemma: simplified,
      translationVi: null,
      translationEn: glossEn || null,
      additionalMeaningsVi: [],
      partOfSpeech: normalizedPos || null,
      zhSimplified: simplified,
      zhTraditional: traditional,
      zhPinyin: pinyin,
      zhPinyinNumbered: pinyinNumbered || null,
      zhHskBand: band || null,
      zhHskSequence: sequence,
      zhHskOrder: hskOrder,
      zhHsk2Level: hsk2Level || null,
      exampleSentence: clean(row.example_zh || row.example_sentence || row.example) || null,
      exampleTranslationVi: null,
      sourceGlossEn: clean(row.gloss_en || row.en || row.meaning_en) || null,
      sourceExampleEn: clean(row.example_en || row.example_translation_en) || null,
      frequencyRank: null,
      frequencyPerMillion: null,
      sourceDocId: MANIFEST.sources.zh.id,
      sourceUrl: MANIFEST.sources.zh.homepage,
      sourceLicenseCategory: "cc_by",
      licenseName: MANIFEST.sources.zh.license,
      licenseUrl: MANIFEST.sources.zh.licenseUrl,
      attributionText: MANIFEST.sources.zh.attribution,
      commercialUseAllowed: true,
      shareAlikeRequired: false,
      translationStatus: "pending",
      translationModel: null,
      verificationStatus: "needs_review",
      editorialStatus: "pending_review"
    });
  });
  return output;
}
function validateAndReport(records, sourceVersions) {
  const seenIds = new Set();
  const seenKeys = new Set();
  const errors = [];
  const warnings = [];
  let translated = 0;
  for (const item of records) {
    if (!item.id || !item.word) errors.push({ id: item.id || null, code: "MISSING_ID_OR_WORD" });
    if (seenIds.has(item.id)) errors.push({ id: item.id, code: "DUPLICATE_ID" });
    seenIds.add(item.id);
    const key = [
      item.languageCode,
      item.frameworkId,
      item.levelCode,
      item.word,
      item.languageCode === "zh" ? item.zhPinyin : "",
      item.partOfSpeech || "",
      item.languageCode === "zh" ? (item.sourceGlossEn || "").toLowerCase() : ""
    ].join("|");
    if (seenKeys.has(key)) errors.push({ id: item.id, code: "DUPLICATE_KEY" });
    seenKeys.add(key);
    if (!item.sourceDocId || !item.sourceUrl || !item.licenseUrl || !item.attributionText) {
      errors.push({ id: item.id, code: "MISSING_PROVENANCE" });
    }
    if (item.translationVi) translated++;
    if (!item.translationVi) warnings.push({ id: item.id, code: "MISSING_VIETNAMESE_TRANSLATION" });
    if (item.languageCode === "de" && item.levelCode === "UNASSIGNED") {
      warnings.push({ id: item.id, code: "CEFR_LEVEL_UNASSIGNED" });
    }
    if (item.languageCode === "de" && item.partOfSpeech === "noun" && (!item.deArticle || !item.dePlural)) {
      warnings.push({ id: item.id, code: "GERMAN_NOUN_NEEDS_GENDER_AND_PLURAL_REVIEW" });
    }
    if (item.languageCode === "zh" && (!item.zhSimplified || !item.zhTraditional || !item.zhPinyin)) {
      errors.push({ id: item.id, code: "CHINESE_SCRIPT_OR_PINYIN_MISSING" });
    }
    if (item.exampleSentence && !item.exampleTranslationVi) {
      warnings.push({ id: item.id, code: "EXAMPLE_TRANSLATION_MISSING" });
    }
  }
  return {
    generatedAt: new Date().toISOString(),
    pipelineVersion: "1.0.0",
    sourceVersions,
    totalRecords: records.length,
    germanRecords: records.filter(function (item) { return item.languageCode === "de"; }).length,
    chineseRecords: records.filter(function (item) { return item.languageCode === "zh"; }).length,
    vietnameseTranslations: translated,
    vietnameseCoveragePercent: records.length ? Number((translated / records.length * 100).toFixed(2)) : 0,
    technicalErrors: errors.length,
    warningCount: warnings.length,
    canStage: errors.length === 0,
    canPublish: false,
    publicationGate: "Human native-speaker/editor review and license audit are mandatory. Pipeline never publishes.",
    errors,
    warningSamples: warnings.slice(0, 500)
  };
}
async function main() {
  const step = process.argv[2] || "all";
  await Promise.all([RAW, OUT, path.join(BASE, "translations"), path.join(BASE, "reports")].map(function (dir) {
    return fs.mkdir(dir, { recursive: true });
  }));
  if (step === "download" || step === "all") {
    await fetchSource("de", process.argv.includes("--force"));
    await fetchSource("zh", process.argv.includes("--force"));
  }
  if (step === "normalize" || step === "all") {
    const limitArg = process.argv.find(function (v) { return v.startsWith("--limit-de="); });
    const limit = limitArg ? Number(limitArg.split("=")[1]) : 10000;
    const deText = await fs.readFile(path.join(RAW, "de-frequency-latest.tsv"), "utf8");
    const zhText = await fs.readFile(path.join(RAW, "hsk-3-0-words.json"), "utf8");
    const de = parseGermanTsv(deText, limit);
    const zhPayload = JSON.parse(zhText);
    const zh = normalizeChinese(getChineseRows(zhPayload));
    const versions = {
      de: { sourceId: MANIFEST.sources.de.id, sha256: hash(deText), limit: limit, upstream: "Shiberu German Word Frequency List 2026" },
      zh: { sourceId: MANIFEST.sources.zh.id, sha256: hash(zhText), version: zhPayload.version || (zhPayload.meta && zhPayload.meta.version) || "see-source-metadata", generated: zhPayload.generated || null }
    };
    await save(path.join(OUT, "de.normalized.json"), { meta: versions.de, records: de });
    await save(path.join(OUT, "zh.normalized.json"), { meta: versions.zh, records: zh });
    const queue = {
      generatedAt: new Date().toISOString(),
      translationTarget: "Vietnamese",
      modelTranslationMustRemainPendingReview: true,
      records: de.concat(zh).map(function (item) {
        return {
          id: item.id,
          languageCode: item.languageCode,
          word: item.word,
          levelCode: item.levelCode,
          englishGloss: item.translationEn || null,
          pinyin: item.zhPinyin || null,
          exampleSource: item.exampleSentence || null,
          exampleEnglish: item.sourceExampleEn || null
        };
      })
    };
    await save(path.join(OUT, "translation-queue.json"), queue);
    await save(path.join(BASE, "source-lock.json"), {
      generatedAt: new Date().toISOString(),
      sourceVersions: versions,
      sourceHashes: { de: versions.de.sha256, zh: versions.zh.sha256 },
      sourceAttributions: { de: MANIFEST.sources.de.attribution, zh: MANIFEST.sources.zh.attribution }
    });
    console.log("Normalized German=" + de.length + " Chinese=" + zh.length + "; translation queue created.");
  }
  if (step === "validate" || step === "all") {
    const deData = JSON.parse(await fs.readFile(path.join(OUT, "de.normalized.json"), "utf8"));
    const zhData = JSON.parse(await fs.readFile(path.join(OUT, "zh.normalized.json"), "utf8"));
    const records = deData.records.concat(zhData.records);
    const report = validateAndReport(records, { de: deData.meta, zh: zhData.meta });
    await save(path.join(BASE, "reports", "validation-report.json"), report);
    console.log("Validation: " + records.length + " rows; errors=" + report.technicalErrors + "; Vietnamese coverage=" + report.vietnameseCoveragePercent + "%; publishable=false.");
  }
  if (!["download", "normalize", "validate", "all"].includes(step)) {
    throw new Error("Usage: node open-vocabulary-pipeline.mjs download|normalize|validate|all");
  }
}
main().catch(function (error) {
  console.error(error && error.stack ? error.stack : error);
  process.exitCode = 1;
});
