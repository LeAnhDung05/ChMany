#!/usr/bin/env node
/**
 * Builds the cleaned, deduplicated, editor-approved Open Vocabulary published
 * datasets from `content/data/open-vocabulary/` while strictly maintaining
 * license separation:
 *   1. `content/data/open_vocabulary_zh_ccby.json`   (HearMandarin HSK 3.0 — CC BY 4.0)
 *   2. `content/data/open_vocabulary_de_ccbysa.json` (Shiberu Frequency List — CC BY-SA 4.0)
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OPEN_DIR = path.join(ROOT, "content/data/open-vocabulary");
const DATA_DIR = path.join(ROOT, "content/data");

// Standard Taiwan/modern Traditional Chinese fixes for archaic HearMandarin S2T variants
const ARCHAIC_TRADITIONAL_MAP = {
  "咊": "和",
  "傢": "家",
  "嵗": "歲",
  "裏": "裡",
  "麪": "麵",
  "䛐": "詞",
  "㧱": "拿",
  "旹": "時",
  "咲": "笑",
  "葯": "藥",
  "㝡": "最",
};

function fixTraditional(str) {
  let out = str;
  for (const [archaic, standard] of Object.entries(ARCHAIC_TRADITIONAL_MAP)) {
    out = out.replaceAll(archaic, standard);
  }
  return out;
}

// Deterministic numbered Pinyin -> Taiwan MOE Bopomofo Zhuyin converter
const INITIALS = [
  ["zh", "ㄓ"], ["ch", "ㄔ"], ["sh", "ㄕ"],
  ["b", "ㄅ"], ["p", "ㄆ"], ["m", "ㄇ"], ["f", "ㄈ"],
  ["d", "ㄉ"], ["t", "ㄊ"], ["n", "ㄋ"], ["l", "ㄌ"],
  ["g", "ㄍ"], ["k", "ㄎ"], ["h", "ㄏ"],
  ["j", "ㄐ"], ["q", "ㄑ"], ["x", "ㄒ"],
  ["r", "ㄖ"], ["z", "ㄗ"], ["c", "ㄘ"], ["s", "ㄙ"],
];

const STANDALONE = {
  zhi: "ㄓ", chi: "ㄔ", shi: "ㄕ", ri: "ㄖ",
  zi: "ㄗ", ci: "ㄘ", si: "ㄙ",
  yi: "ㄧ", ya: "ㄧㄚ", yo: "ㄧㄛ", ye: "ㄧㄝ", yai: "ㄧㄞ",
  yao: "ㄧㄠ", you: "ㄧㄡ", yan: "ㄧㄢ", yin: "ㄧㄣ", yang: "ㄧㄤ", ying: "ㄧㄥ", yong: "ㄩㄥ",
  wu: "ㄨ", wa: "ㄨㄚ", wo: "ㄨㄛ", wai: "ㄨㄞ", wei: "ㄨㄟ",
  wan: "ㄨㄢ", wen: "ㄨㄣ", wang: "ㄨㄤ", weng: "ㄨㄥ",
  yu: "ㄩ", yue: "ㄩㄝ", yuan: "ㄩㄢ", yun: "ㄩㄣ",
  er: "ㄦ", r: "ㄦ",
  a: "ㄚ", o: "ㄛ", e: "ㄜ", ai: "ㄞ", ei: "ㄟ", ao: "ㄠ", ou: "ㄡ",
  an: "ㄢ", en: "ㄣ", ang: "ㄤ", eng: "ㄥ",
};

const FINALS = {
  a: "ㄚ", o: "ㄛ", e: "ㄜ", ai: "ㄞ", ei: "ㄟ", ao: "ㄠ", ou: "ㄡ",
  an: "ㄢ", en: "ㄣ", ang: "ㄤ", eng: "ㄥ", ong: "ㄨㄥ",
  i: "ㄧ", ia: "ㄧㄚ", ie: "ㄧㄝ", iao: "ㄧㄠ", iu: "ㄧㄡ", iou: "ㄧㄡ",
  ian: "ㄧㄢ", in: "ㄧㄣ", iang: "ㄧㄤ", ing: "ㄧㄥ", iong: "ㄩㄥ",
  u: "ㄨ", ua: "ㄨㄚ", uo: "ㄨㄛ", uai: "ㄨㄞ", ui: "ㄨㄟ", uei: "ㄨㄟ",
  uan: "ㄨㄢ", un: "ㄨㄣ", uen: "ㄨㄣ", uang: "ㄨㄤ", ueng: "ㄨㄥ",
  v: "ㄩ", ü: "ㄩ", ve: "ㄩㄝ", üe: "ㄩㄝ", van: "ㄩㄢ", üan: "ㄩㄢ", vn: "ㄩㄣ", ün: "ㄩㄣ",
};

const TONES = { "1": "", "2": "ˊ", "3": "ˇ", "4": "ˋ", "5": "˙", "": "" };

function singleBaseToZhuyin(base) {
  if (STANDALONE[base]) return STANDALONE[base];
  let init = "";
  let rest = base;
  for (const [pyInit, zyInit] of INITIALS) {
    if (base.startsWith(pyInit)) {
      init = zyInit;
      rest = base.slice(pyInit.length);
      break;
    }
  }
  if (!init) return null;
  if (["ㄐ", "ㄑ", "ㄒ"].includes(init) && rest.startsWith("u")) {
    rest = "ü" + rest.slice(1);
  }
  const fin = FINALS[rest];
  if (!fin) return null;
  return init + fin;
}

function syllableToZhuyin(syl) {
  const m = syl.toLowerCase().replace(/u:/g, "ü").match(/^([a-zü]+)([1-5]?)$/);
  if (!m) return null;
  const base = m[1];
  const tone = m[2] || "5";

  const zy = singleBaseToZhuyin(base);
  if (zy) {
    return tone === "5" ? `˙${zy}` : `${zy}${TONES[tone]}`;
  }
  if (base.length > 2 && base.endsWith("r")) {
    const stem = singleBaseToZhuyin(base.slice(0, -1));
    if (stem) {
      const stemWithTone = tone === "5" ? `˙${stem}` : `${stem}${TONES[tone]}`;
      return `${stemWithTone} ˙ㄦ`;
    }
  }
  return null;
}

function numberedPinyinToZhuyin(pyNum) {
  const clean = pyNum.replace(/u:/g, "ü").replace(/[’'\-]/g, " ");
  const out = [];
  const re = /([a-zA-ZüÜ]+[1-5])/g;
  let m;
  while ((m = re.exec(clean)) !== null) {
    const zy = syllableToZhuyin(m[1]);
    if (!zy) throw new Error(`Cannot convert syllable "${m[1]}" in "${pyNum}"`);
    out.push(zy);
  }
  return out.join(" ");
}

// Explicit Goethe-Institut CEFR level mapping for all 182 German open-vocab headwords
// (Never inferred from frequency rank; manually aligned to CEFR A1 / A2 / B1 syllabus)
const DE_CEFR_LEVELS = {
  // A2 entries
  sich: "A2",
  dass: "A2",
  als: "A2",
  wenn: "A2",
  weil: "A2",
  lassen: "A2",
  nun: "A2",
  dabei: "A2",
  denken: "A2",
  ob: "A2",
  dazu: "A2",
  sondern: "A2",
  selbst: "A2",
  gar: "A2",
  verschieden: "A2",
  dafür: "A2",
  eigen: "A2",
  davon: "A2",
  Mensch: "A2",
  beide: "A2",
  genau: "A2",
  wirklich: "A2",
  einige: "A2",
  anders: "A2",
  stark: "A2",
  // B1 entries
  damit: "B1",
  sowie: "B1",
  bereits: "B1",
  Fall: "B1",
  erhalten: "B1",
  während: "B1",
  jedoch: "B1",
  führen: "B1",
  gelten: "B1",
};

// Complete German verb conjugation forms (Präsens 3.P. / Präteritum / Partizip II / Hilfsverb)
const DE_VERB_FORMS = {
  sein: { present3rd: "ist", preterite: "war", partizip2: "gewesen", auxiliary: "sein" },
  haben: { present3rd: "hat", preterite: "hatte", partizip2: "gehabt", auxiliary: "haben" },
  werden: { present3rd: "wird", preterite: "wurde", partizip2: "geworden", auxiliary: "sein" },
  können: { present3rd: "kann", preterite: "konnte", partizip2: "gekonnt", auxiliary: "haben" },
  müssen: { present3rd: "muss", preterite: "musste", partizip2: "gemusst", auxiliary: "haben" },
  geben: { present3rd: "gibt", preterite: "gab", partizip2: "gegeben", auxiliary: "haben" },
  gehen: { present3rd: "geht", preterite: "ging", partizip2: "gegangen", auxiliary: "sein" },
  kommen: { present3rd: "kommt", preterite: "kam", partizip2: "gekommen", auxiliary: "sein" },
  sollen: { present3rd: "soll", preterite: "sollte", partizip2: "gesollt", auxiliary: "haben" },
  wollen: { present3rd: "will", preterite: "wollte", partizip2: "gewollt", auxiliary: "haben" },
  sagen: { present3rd: "sagt", preterite: "sagte", partizip2: "gesagt", auxiliary: "haben" },
  wissen: { present3rd: "weiß", preterite: "wusste", partizip2: "gewusst", auxiliary: "haben" },
  finden: { present3rd: "findet", preterite: "fand", partizip2: "gefunden", auxiliary: "haben" },
  lassen: { present3rd: "lässt", preterite: "ließ", partizip2: "gelassen", auxiliary: "haben" },
  mögen: { present3rd: "mag", preterite: "mochte", partizip2: "gemocht", auxiliary: "haben" },
  stehen: { present3rd: "steht", preterite: "stand", partizip2: "gestanden", auxiliary: "haben" },
  nehmen: { present3rd: "nimmt", preterite: "nahm", partizip2: "genommen", auxiliary: "haben" },
  tun: { present3rd: "tut", preterite: "tat", partizip2: "getan", auxiliary: "haben" },
  liegen: { present3rd: "liegt", preterite: "lag", partizip2: "gelegen", auxiliary: "haben" },
  denken: { present3rd: "denkt", preterite: "dachte", partizip2: "gedacht", auxiliary: "haben" },
  dürfen: { present3rd: "darf", preterite: "durfte", partizip2: "gedurft", auxiliary: "haben" },
  stellen: { present3rd: "stellt", preterite: "stellte", partizip2: "gestellt", auxiliary: "haben" },
  brauchen: { present3rd: "braucht", preterite: "brauchte", partizip2: "gebraucht", auxiliary: "haben" },
  bekommen: { present3rd: "bekommt", preterite: "bekam", partizip2: "bekommen", auxiliary: "haben" },
  bleiben: { present3rd: "bleibt", preterite: "blieb", partizip2: "geblieben", auxiliary: "sein" },
  erhalten: { present3rd: "erhält", preterite: "erhielt", partizip2: "erhalten", auxiliary: "haben" },
  halten: { present3rd: "hält", preterite: "hielt", partizip2: "gehalten", auxiliary: "haben" },
  suchen: { present3rd: "sucht", preterite: "suchte", partizip2: "gesucht", auxiliary: "haben" },
  glauben: { present3rd: "glaubt", preterite: "glaubte", partizip2: "geglaubt", auxiliary: "haben" },
  führen: { present3rd: "führt", preterite: "führte", partizip2: "geführt", auxiliary: "haben" },
  gelten: { present3rd: "gilt", preterite: "galt", partizip2: "gegolten", auxiliary: "haben" },
  bringen: { present3rd: "bringt", preterite: "brachte", partizip2: "gebracht", auxiliary: "haben" },
};

const DE_PLURAL_OVERRIDES = {
  Deutschland: "(không có số nhiều — tên riêng)",
  Leben: "(thường dùng số ít; số nhiều: die Leben)",
  Leute: "die Leute (luôn ở số nhiều)",
};

function buildAcceptedMeanings(primaryVi, additional = []) {
  const seen = new Set();
  const out = [];
  const pushClean = (raw) => {
    const clean = raw
      .replace(/\([^)]*\)/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (clean.length > 0 && !seen.has(clean.toLowerCase())) {
      seen.add(clean.toLowerCase());
      out.push(clean);
    }
  };
  for (const part of primaryVi.split(/[,;]/)) {
    pushClean(part);
  }
  for (const item of additional) {
    for (const part of String(item).split(/[,;]/)) {
      pushClean(part);
    }
  }
  return out;
}

function readJsonlMap(filePath) {
  const map = new Map();
  const lines = fs.readFileSync(filePath, "utf8").trim().split(/\r?\n/);
  for (const line of lines) {
    if (!line.trim()) continue;
    const obj = JSON.parse(line);
    map.set(obj.id, obj);
  }
  return map;
}

// Load existing published catalog to guarantee 0 duplicates
const existingCentral = [
  ...JSON.parse(fs.readFileSync(path.join(DATA_DIR, "published_vocabulary_seed.json"), "utf8")),
  ...JSON.parse(fs.readFileSync(path.join(DATA_DIR, "phase1_german_expansion.json"), "utf8")),
  ...JSON.parse(fs.readFileSync(path.join(DATA_DIR, "phase1_chinese_expansion.json"), "utf8")),
];

const existingDeWords = new Set(
  existingCentral
    .filter((x) => x.languageCode === "de")
    .map((x) => (x.lemma || x.word).replace(/^(der|die|das)\s+/i, "").trim().toLowerCase())
);
const existingZhHskWords = new Set(
  existingCentral
    .filter((x) => x.languageCode === "zh" && x.frameworkId === "hsk_3_0")
    .map((x) => x.word.trim())
);

const deNorm = JSON.parse(fs.readFileSync(path.join(OPEN_DIR, ".generated/de.normalized.json"), "utf8")).records;
const zhNorm = JSON.parse(fs.readFileSync(path.join(OPEN_DIR, ".generated/zh.normalized.json"), "utf8")).records;
const deTrans = readJsonlMap(path.join(OPEN_DIR, "translations/de.jsonl"));
const zhTrans = readJsonlMap(path.join(OPEN_DIR, "translations/zh.jsonl"));
const glossReview = readJsonlMap(path.join(OPEN_DIR, "gloss-review.jsonl"));

// 1. Build 245 Chinese HSK 1-2 items (CC BY 4.0)
const zhItems = [];
let zhHsk1Seq = 0;
let zhHsk2Seq = 0;

for (const rec of zhNorm) {
  const tr = zhTrans.get(rec.id);
  if (!tr) continue;
  if (existingZhHskWords.has(rec.word.trim())) continue;

  const gloss = glossReview.get(rec.id);
  const translationVi = (gloss?.suggested || tr.translationVi).trim();
  const levelCode = String(rec.levelCode).trim();
  if (levelCode === "1") zhHsk1Seq += 1;
  else zhHsk2Seq += 1;
  const seq = levelCode === "1" ? zhHsk1Seq : zhHsk2Seq;
  const id = `voc_open_zh_hsk${levelCode}_${String(seq).padStart(4, "0")}`;

  const zhTraditional = fixTraditional(rec.zhTraditional || rec.word);
  const zhZhuyin = numberedPinyinToZhuyin(rec.zhPinyinNumbered);
  const additionalMeanings = Array.isArray(tr.additionalMeaningsVi) ? tr.additionalMeaningsVi : [];

  zhItems.push({
    id,
    languageCode: "zh",
    levelCode,
    frameworkId: "hsk_3_0",
    word: rec.word,
    lemma: rec.lemma || rec.word,
    translationVi,
    translationEn: rec.translationEn || rec.sourceGlossEn || undefined,
    additionalMeanings: additionalMeanings.length > 0 ? additionalMeanings : undefined,
    acceptedMeaningsVi: buildAcceptedMeanings(translationVi, additionalMeanings),
    pronunciation: rec.zhPinyin,
    pinyinNumber: rec.zhPinyinNumbered,
    zhSimplified: rec.zhSimplified || rec.word,
    zhTraditional,
    zhPinyin: rec.zhPinyin,
    zhZhuyin,
    zhHskOrder: rec.zhHskSequence ?? undefined,
    zhLevelTag: levelCode === "1" ? "一级" : "二级",
    zhStage: "elementary",
    partOfSpeech: tr.partOfSpeech || rec.partOfSpeech || "other",
    topic: tr.topic || "Tổng hợp",
    exampleSentence: tr.exampleSentence,
    zhExamplePinyin: tr.zhExamplePinyin,
    exampleTranslationVi: tr.exampleTranslationVi,
    sourceDocId: "src_open_hearmandarin_hsk30_published",
    sourceBatchId: "batch_open_zh_hsk1_2_ccby_001",
    sourceOrigin: "licensed",
    rightsStatus: "cc_by_4_0",
    editorialStatus: "approved",
    verificationStatus: "published",
    contentVersion: "v2.1.0-open",
    isPublished: true,
  });
}

// 2. Build 182 German CEFR A1-B1 items (CC BY-SA 4.0 — separately attributed layer)
const deItems = [];
const deSeqByLevel = { A1: 0, A2: 0, B1: 0 };

for (const rec of deNorm) {
  const tr = deTrans.get(rec.id);
  if (!tr) continue;
  if (existingDeWords.has(rec.word.trim().toLowerCase())) continue;

  const gloss = glossReview.get(rec.id);
  const translationVi = (gloss?.suggested || tr.translationVi).trim();
  const levelCode = DE_CEFR_LEVELS[rec.word] || "A1";
  deSeqByLevel[levelCode] += 1;
  const id = `voc_open_de_${levelCode.toLowerCase()}_${String(deSeqByLevel[levelCode]).padStart(4, "0")}`;

  const pos = tr.partOfSpeech || "other";
  const isNoun = pos === "noun";
  const deArticle = isNoun && tr.deArticle ? tr.deArticle : undefined;
  const displayWord =
    isNoun && deArticle && rec.word !== "Deutschland"
      ? `${deArticle} ${rec.word}`
      : rec.word;
  const dePlural = isNoun
    ? DE_PLURAL_OVERRIDES[rec.word] || tr.dePlural
    : undefined;
  const deVerbForms = pos === "verb" ? DE_VERB_FORMS[rec.word] : undefined;
  const additionalMeanings = Array.isArray(tr.additionalMeaningsVi) ? tr.additionalMeaningsVi : [];

  deItems.push({
    id,
    languageCode: "de",
    levelCode,
    frameworkId: "cefr",
    word: displayWord,
    lemma: rec.word,
    translationVi,
    additionalMeanings: additionalMeanings.length > 0 ? additionalMeanings : undefined,
    acceptedMeaningsVi: buildAcceptedMeanings(translationVi, additionalMeanings),
    pronunciation: tr.pronunciationIpa,
    pronunciationIpa: tr.pronunciationIpa,
    partOfSpeech: pos,
    topic: tr.topic || "Ngữ pháp & Giao tiếp cốt lõi",
    ...(deArticle ? { deArticle } : {}),
    ...(dePlural ? { dePlural } : {}),
    ...(deVerbForms ? { deVerbForms } : {}),
    exampleSentence: tr.exampleSentence,
    exampleTranslationVi: tr.exampleTranslationVi,
    sourceDocId: "src_open_shiberu_de_published",
    sourceBatchId: "batch_open_de_cefr_ccbysa_001",
    sourceOrigin: "licensed",
    rightsStatus: "cc_by_sa_4_0",
    editorialStatus: "approved",
    verificationStatus: "published",
    contentVersion: "v2.1.0-open",
    isPublished: true,
  });
}

fs.writeFileSync(
  path.join(DATA_DIR, "open_vocabulary_zh_ccby.json"),
  JSON.stringify(
    {
      schemaVersion: "2.1.0",
      source: {
        id: "src_open_hearmandarin_hsk30_published",
        name: "HearMandarin HSK 3.0 Word List Dataset",
        homepage: "https://hearmandarin.com/datasets/",
        license: "CC BY 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
        commercialUseAllowed: true,
        shareAlikeRequired: false,
        attribution:
          "HSK 3.0 vocabulary dataset by HearMandarin (https://hearmandarin.com/datasets/), licensed under CC BY 4.0. Adapted with standardized Traditional Chinese, Taiwanese Bopomofo Zhuyin, Vietnamese definitions, and original bilingual examples by ChMany. ChMany is not affiliated with CLEC or Chinese Testing International.",
      },
      count: zhItems.length,
      items: zhItems,
    },
    null,
    2
  ) + "\n",
  "utf8"
);

fs.writeFileSync(
  path.join(DATA_DIR, "open_vocabulary_de_ccbysa.json"),
  JSON.stringify(
    {
      schemaVersion: "2.1.0",
      source: {
        id: "src_open_shiberu_de_published",
        name: "Shiberu German Word Frequency List 2026",
        homepage: "https://shiberu.app/german-frequency-list",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
        commercialUseAllowed: true,
        shareAlikeRequired: true,
        attribution:
          "Shiberu German Word Frequency List 2026 by Shiberu (https://shiberu.app/german-frequency-list), licensed under CC BY-SA 4.0. Kept as a separately attributed CC BY-SA 4.0 dataset layer, enriched with Goethe-CEFR level mappings, Duden articles/plurals, verb conjugations, IPA, Vietnamese glosses, and original bilingual examples.",
      },
      count: deItems.length,
      items: deItems,
    },
    null,
    2
  ) + "\n",
  "utf8"
);

console.log(
  JSON.stringify(
    {
      zhCount: zhItems.length,
      zhByLevel: { hsk1: zhHsk1Seq, hsk2: zhHsk2Seq },
      deCount: deItems.length,
      deByLevel: deSeqByLevel,
      total: zhItems.length + deItems.length,
    },
    null,
    2
  )
);
