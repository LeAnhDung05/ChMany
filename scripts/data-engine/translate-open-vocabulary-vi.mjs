#!/usr/bin/env node
/**
 * Translate normalized ChMany vocabulary into Vietnamese.
 * Requires an OpenAI-compatible Chat Completions endpoint configured by env.
 * Output is checkpointed JSONL; no credentials or translations are committed.
 */
import fs from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const BASE = path.join(ROOT, "content/data/open-vocabulary");
const GENERATED = path.join(BASE, ".generated");
const TRANSLATIONS = path.join(BASE, "translations");

async function loadJson(file) {
  return JSON.parse(await fs.readFile(file, "utf8"));
}
async function loadDone(file) {
  const done = new Map();
  try {
    const text = await fs.readFile(file, "utf8");
    for (const line of text.split(/\r?\n/).filter(Boolean)) {
      try {
        const row = JSON.parse(line);
        if (row.id && row.translationVi) done.set(row.id, row);
      } catch {
        // Ignore a partial final line and retry it next time.
      }
    }
  } catch {
    // First translation run.
  }
  return done;
}
function wait(ms) {
  return new Promise(function (resolve) { setTimeout(resolve, ms); });
}
function systemPrompt(language) {
  if (language === "de") {
    return "Bạn là biên tập viên từ điển Đức-Việt. Trả nghĩa tiếng Việt ngắn gọn, tự nhiên, đúng ngữ cảnh; thêm các nghĩa phổ biến vào additionalMeaningsVi. Xác định loại từ theo một trong các mã noun, verb, adjective, adverb, pronoun, preposition, conjunction, particle, numeral, classifier, other. Với danh từ, cung cấp deArticle là der/die/das và dePlural ở dạng có mạo từ; nếu không chắc chắn thì để chuỗi rỗng và ghi chú cần người duyệt. Tạo một câu ví dụ tiếng Đức tự nhiên do bạn tự viết và bản dịch tiếng Việt. Không tự gán CEFR. Chỉ trả JSON object có mảng translations. Mỗi phần tử gồm id, translationVi, additionalMeaningsVi, partOfSpeech, deArticle, dePlural, pronunciationIpa, exampleSentence, exampleTranslationVi, topic, confidence, notes.";
  }
  return "Bạn là biên tập viên từ điển Trung-Việt. Dịch gloss tiếng Anh thành nghĩa tiếng Việt tự nhiên, đúng nghĩa của từ Hán ngữ; chỉ thêm nghĩa phụ khi thực sự cần. Không thay đổi cấp HSK. Nếu có câu ví dụ nguồn, giữ nguyên hoàn toàn câu tiếng Trung đó; nếu không có, hãy tự viết một câu ví dụ Quan thoại ngắn, tự nhiên, đúng ngữ pháp và dùng đúng từ mục tiêu. Luôn cung cấp Pinyin có dấu thanh cho câu ví dụ (zhExamplePinyin) và bản dịch tiếng Việt. Chỉ trả JSON object có mảng translations. Mỗi phần tử gồm id, translationVi, additionalMeaningsVi, partOfSpeech, exampleSentence, zhExamplePinyin, exampleTranslationVi, topic, confidence, notes.";
}
function buildInput(language, records) {
  return {
    language,
    targetLanguage: "Vietnamese",
    instructions: "Return one translation per input id. Do not omit ids. Do not invent or alter an official HSK level. For ambiguous German lemmas, mark confidence low and explain.",
    records: records.map(function (item) {
      return {
        id: item.id,
        word: item.word,
        levelCode: item.levelCode,
        sourceEnglishGloss: item.translationEn || null,
        sourceExample: item.exampleSentence || null,
        sourceExampleEnglish: item.sourceExampleEn || null,
        pinyin: item.zhPinyin || null,
        simplified: item.zhSimplified || null,
        traditional: item.zhTraditional || null,
        hskBand: item.zhHskBand || null,
        posHint: item.partOfSpeech || null,
        frequencyRank: item.frequencyRank || null
      };
    })
  };
}
async function translateBatch(language, batch, apiKey, model, endpoint) {
  const request = {
    model,
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: systemPrompt(language) },
      { role: "user", content: JSON.stringify(buildInput(language, batch)) }
    ]
  };
  let lastError = null;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" },
        body: JSON.stringify(request)
      });
      const body = await response.text();
      if (!response.ok) throw new Error("Translation endpoint HTTP " + response.status + ": " + body.slice(0, 400));
      const data = JSON.parse(body);
      const message = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (!message) throw new Error("Translation response has no choices[0].message.content");
      const parsed = JSON.parse(String(message).replace(/^\x60{3}(?:json)?\s*/i, "").replace(/\s*\x60{3}$/, ""));
      const rows = parsed.translations || parsed.items;
      if (!Array.isArray(rows)) throw new Error("Expected translations[] in model response");
      const expected = new Set(batch.map(function (item) { return item.id; }));
      const output = rows.filter(function (row) { return expected.has(row.id); });
      const returned = new Set(output.map(function (row) { return row.id; }));
      const missing = batch.filter(function (item) { return !returned.has(item.id); });
      if (missing.length) throw new Error("Model omitted ids: " + missing.slice(0, 8).map(function (item) { return item.id; }).join(", "));
      const timestamp = new Date().toISOString();
      return output.map(function (row) {
        return Object.assign({}, row, {
          translationModel: model,
          translatedAt: timestamp,
          editorialStatus: "pending_review",
          verificationStatus: "needs_review"
        });
      });
    } catch (error) {
      lastError = error;
      await wait(Math.min(30000, 1200 * Math.pow(2, attempt)));
    }
  }
  throw lastError || new Error("Translation failed after retries");
}
async function runLanguage(language, apiKey, model, endpoint, batchSize, maxCount) {
  const data = await loadJson(path.join(GENERATED, language + ".normalized.json"));
  const file = path.join(TRANSLATIONS, language + ".jsonl");
  const done = await loadDone(file);
  const pending = data.records.filter(function (item) { return !done.has(item.id); }).slice(0, maxCount);
  let total = 0;
  for (let start = 0; start < pending.length; start += batchSize) {
    const batch = pending.slice(start, start + batchSize);
    const translated = await translateBatch(language, batch, apiKey, model, endpoint);
    let separator = "";
    try {
      const existingText = await fs.readFile(file, "utf8");
      if (existingText.length > 0 && !existingText.endsWith("\n")) separator = "\n";
    } catch {
      // The checkpoint file is created by the first successful batch.
    }
    await fs.appendFile(file, separator + translated.map(function (row) { return JSON.stringify(row); }).join("\n") + "\n", "utf8");
    translated.forEach(function (row) { done.set(row.id, row); });
    total += translated.length;
    console.log(language + ": translated " + total + "/" + pending.length);
  }
  return { language, translatedThisRun: total, translatedTotal: done.size };
}
async function main() {
  await Promise.all([GENERATED, TRANSLATIONS].map(function (dir) { return fs.mkdir(dir, { recursive: true }); }));
  const apiKey = process.env.VOCAB_TRANSLATION_API_KEY || process.env.OPENAI_API_KEY;
  const model = process.env.VOCAB_TRANSLATION_MODEL;
  const endpoint = process.env.VOCAB_TRANSLATION_ENDPOINT || "https://api.openai.com/v1/chat/completions";
  if (!apiKey || !model) throw new Error("Set VOCAB_TRANSLATION_API_KEY and VOCAB_TRANSLATION_MODEL. Never place credentials in source control.");
  const languageArg = process.argv.find(function (arg) { return arg.startsWith("--language="); });
  const language = languageArg ? languageArg.split("=")[1] : "both";
  const maxArg = process.argv.find(function (arg) { return arg.startsWith("--max="); });
  const maxCount = maxArg ? Math.max(1, Number(maxArg.split("=")[1]) || 1) : Number.MAX_SAFE_INTEGER;
  const batchArg = process.argv.find(function (arg) { return arg.startsWith("--batch-size="); });
  const batchSize = batchArg ? Math.max(1, Math.min(30, Number(batchArg.split("=")[1]) || 15)) : 15;
  const languages = language === "both" ? ["de", "zh"] : [language];
  if (languages.some(function (value) { return value !== "de" && value !== "zh"; })) {
    throw new Error("language must be de, zh, or both");
  }
  const results = [];
  for (const item of languages) results.push(await runLanguage(item, apiKey, model, endpoint, batchSize, maxCount));
  console.log(JSON.stringify(results, null, 2));
}
main().catch(function (error) {
  console.error(error && error.stack ? error.stack : error);
  process.exitCode = 1;
});
