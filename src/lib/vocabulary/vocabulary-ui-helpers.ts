import { siteConfig } from "@/config/site";
import type { VocabularyDifficultyTier, VocabularyItem } from "@/types";

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function getDisplayPronunciation(
  item?: VocabularyItem | null
): string | undefined {
  if (!item) return undefined;
  if (item.languageCode === "de") {
    return item.pronunciationIpa || item.pronunciation || undefined;
  }
  return item.zhPinyin || item.pronunciation || undefined;
}

const PART_OF_SPEECH_MAP: Record<string, string> = {
  noun: "Danh từ",
  verb: "Động từ",
  adjective: "Tính từ",
  adverb: "Trạng từ",
  phrase: "Cụm từ",
  pronoun: "Đại từ",
  preposition: "Giới từ",
  conjunction: "Liên từ",
  number: "Số từ",
  "名": "Danh từ (名)",
  "动": "Động từ (动)",
  "形": "Tính từ (形)",
  "副": "Phó từ (副)",
  "助": "Trợ từ (助)",
  "数": "Số từ (数)",
  "量": "Lượng từ (量)",
  "代": "Đại từ (代)",
  "介": "Giới từ (介)",
  "连": "Liên từ (连)",
  "叹": "Thán từ (叹)",
};

export function formatPartOfSpeechVi(pos?: string): string | null {
  if (!pos) return null;
  const raw = pos.trim();
  const lower = raw.toLowerCase();
  return PART_OF_SPEECH_MAP[lower] || PART_OF_SPEECH_MAP[raw] || raw;
}

export function maskVocabularyInSentence(
  sentence: string,
  item: VocabularyItem,
  chineseScript: "simplified" | "traditional"
): string {
  if (!sentence) return "";
  const candidates: string[] = [];

  if (item.languageCode === "zh") {
    const preferred =
      chineseScript === "traditional"
        ? [item.zhTraditional, item.zhSimplified, item.word]
        : [item.zhSimplified, item.zhTraditional, item.word];
    for (const c of preferred) {
      if (c && c.trim()) candidates.push(c.trim());
    }
  } else {
    const rawWord = item.word.trim();
    const stripped = rawWord.replace(/^(der|die|das)\s+/i, "").trim();
    if (rawWord) candidates.push(rawWord);
    if (item.lemma?.trim()) candidates.push(item.lemma.trim());
    if (stripped) candidates.push(stripped);
    if (item.dePlural && !item.dePlural.startsWith("(")) {
      const strippedPlural = item.dePlural
        .replace(/\s*\(.*\)$/, "")
        .replace(/^die\s+/i, "")
        .trim();
      if (strippedPlural) candidates.push(strippedPlural);
    }
    if (item.partOfSpeech === "verb" && stripped.length >= 4) {
      const stem = stripped.replace(/(en|n)$/i, "");
      if (stem.length >= 3) candidates.push(stem);
    }
  }

  const unique = Array.from(new Set(candidates)).sort(
    (a, b) => b.length - a.length
  );
  for (const cand of unique) {
    if (
      item.languageCode === "de" &&
      item.partOfSpeech === "verb" &&
      cand.length >= 3 &&
      !cand.includes(" ")
    ) {
      const verbRe = new RegExp(`\\b${escapeRegExp(cand)}[a-zäöüß]*\\b`, "gi");
      if (verbRe.test(sentence)) {
        return sentence.replace(verbRe, "_____");
      }
    }
    const exactRe = new RegExp(escapeRegExp(cand), "gi");
    if (exactRe.test(sentence)) {
      return sentence.replace(exactRe, "_____");
    }
  }

  return `${sentence}  [ _____ ]`;
}

export function formatSourceDocLabel(sourceDocId?: string): string {
  const labels: Record<string, string> = {
    src_doc_german_5555_a1_b1: `Kho Từ Vựng Tiếng Đức CEFR A1–B1 Chuẩn Duden (${siteConfig.name})`,
    src_doc_phase1_german_b2: `Kho Từ Vựng Tiếng Đức CEFR B2 Mở Rộng Phase 1 (${siteConfig.name})`,
    src_doc_chinese_ctihsk_1_9: `Kho Từ Vựng Tiếng Trung HSK 3.0 Cấp 1–2 (${siteConfig.name})`,
    src_doc_phase1_chinese_hsk3_4: `Kho Từ Vựng Tiếng Trung HSK 3.0 Cấp 3–4 Phase 1 (${siteConfig.name})`,
    src_doc_chinese_tocfl_band_a: `Kho Từ Vựng Tiếng Trung Phồn Thể TOCFL Band A (${siteConfig.name})`,
    src_doc_phase1_chinese_tocfl_band_b: `Kho Từ Vựng Tiếng Trung Phồn Thể TOCFL Band B Phase 1 (${siteConfig.name})`,
  };
  return (
    (sourceDocId && labels[sourceDocId]) ||
    `Ngân Hàng Học Liệu Chuẩn ${siteConfig.name}`
  );
}

export const DIFFICULTY_BADGE_STYLES: Record<VocabularyDifficultyTier, string> = {
  easy: "bg-emerald-50 text-emerald-700 border-emerald-200",
  medium: "bg-sky-50 text-sky-700 border-sky-200",
  hard: "bg-amber-50 text-amber-800 border-amber-200",
  advanced: "bg-purple-50 text-purple-800 border-purple-200",
};

export const DIFFICULTY_SHORT_VI: Record<VocabularyDifficultyTier, string> = {
  easy: "Dễ",
  medium: "Trung bình",
  hard: "Khó",
  advanced: "Nâng cao",
};
