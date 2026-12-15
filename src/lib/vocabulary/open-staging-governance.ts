import type { LanguageCode, VocabularyItem, VocabularyStagingItem } from "@/types";

export interface StagingPublishEdits {
  translationVi?: string;
  levelCode?: string;
  partOfSpeech?: string;
  topic?: string;
  deArticle?: "der" | "die" | "das" | "";
  dePlural?: string;
  zhTraditional?: string;
  zhPinyin?: string;
  exampleSentence?: string;
  exampleSentenceVi?: string;
  zhExamplePinyin?: string;
  acknowledgeShareAlike?: boolean;
}

export interface StagingPublishGateResult {
  allowed: boolean;
  reason?: string;
  mergedItem?: VocabularyItem;
}

const VALID_DE_LEVELS = new Set(["A1", "A2", "B1", "B2", "C1", "C2"]);
const VALID_ZH_LEVELS = new Set([
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7-9",
  "HSK 1",
  "HSK 2",
  "HSK 3",
  "HSK 4",
  "HSK 5",
  "HSK 6",
  "HSK 7-9",
  "Band A",
  "Band B",
  "Band C",
]);

export const PLACEHOLDER_MEANING_RE =
  /^(?:chưa\s+(?:có\s+nghĩa|dịch)|chờ\s+(?:biên\s+tập|dịch)|todo|tbd|\[)/i;

/**
 * Archaic or uncommon Traditional Chinese variants occasionally emitted by automated
 * S2T tables (e.g., HearMandarin automated mappings) mapped to standard Taiwan/TOCFL forms.
 */
export const ARCHAIC_TRADITIONAL_FIXES: Record<string, { standard: string; noteVi: string }> = {
  "咊": { standard: "和", noteVi: "Dị thể cổ '咊' — chuẩn Đài Loan/TOCFL vẫn viết là '和'." },
  "傢": { standard: "家", noteVi: "'傢' chỉ dùng trong 傢俱/傢伙; nghĩa gia đình chuẩn viết '家'." },
  "嵗": { standard: "歲", noteVi: "Dị thể '嵗' — chuẩn Phồn thể hiện đại viết '歲'." },
  "裏": { standard: "裡", noteVi: "Biến thể '裏' — chuẩn Đài Loan ưu tiên dùng '裡'." },
  "麪": { standard: "麵", noteVi: "Biến thể '麪' — chuẩn Phồn thể phổ thông viết '麵'." },
  "䛐": { standard: "詞", noteVi: "Dị thể cổ '䛐' — chuẩn Phồn thể hiện đại viết '詞'." },
  "㧱": { standard: "拿", noteVi: "Dị thể cổ '㧱' — chuẩn Phồn thể hiện đại viết '拿'." },
  "旹": { standard: "時", noteVi: "Dị thể cổ '旹' — chuẩn Phồn thể hiện đại viết '時'." },
  "咲": { standard: "笑", noteVi: "Dị thể cổ/Nhật '咲' — chuẩn Phồn thể hiện đại viết '笑'." },
  "葯": { standard: "藥", noteVi: "Biến thể ít dùng '葯' — chuẩn Phồn thể phổ thông viết '藥'." },
  "㝡": { standard: "最", noteVi: "Dị thể cổ '㝡' — chuẩn Phồn thể hiện đại viết '最'." },
};

export interface TraditionalVariantWarning {
  char: string;
  suggestedTraditional: string;
  noteVi: string;
}

export function detectChineseTraditionalVariantWarning(
  simplified?: string,
  traditional?: string
): TraditionalVariantWarning | null {
  if (!traditional) return null;
  for (const [archaic, info] of Object.entries(ARCHAIC_TRADITIONAL_FIXES)) {
    if (traditional.includes(archaic)) {
      return {
        char: archaic,
        suggestedTraditional: traditional.replaceAll(archaic, info.standard),
        noteVi: info.noteVi,
      };
    }
  }
  return null;
}

export function isValidLevelForLanguage(languageCode: LanguageCode, levelCode: string): boolean {
  const clean = levelCode.trim();
  if (!clean || clean.toUpperCase() === "UNASSIGNED") return false;
  if (languageCode === "de") {
    return VALID_DE_LEVELS.has(clean.toUpperCase());
  }
  return VALID_ZH_LEVELS.has(clean);
}

/**
 * Server-authoritative gate enforcing human editorial verification, linguistic
 * quality, level validity, language separation, and commercial/ShareAlike license
 * compliance before any staging vocabulary item can enter `vocabulary_items`.
 */
export function evaluateStagingPublishGate(
  src: VocabularyStagingItem,
  edits: StagingPublishEdits = {}
): StagingPublishGateResult {
  if (
    src.verificationStatus === "rejected" ||
    src.word.includes("[watermark_filtered]") ||
    (src.languageCode === "de" && /^(der|die|das)$/i.test(src.word.trim())) ||
    (src.languageCode === "zh" && /[A-Za-z0-9]/.test(src.word))
  ) {
    return {
      allowed: false,
      reason: "Mục từ đã bị đánh dấu từ chối hoặc lỗi OCR — không thể xuất bản.",
    };
  }

  // Enforce explicit 2-step human editorial approval before publishing
  if (src.verificationStatus !== "verified" && src.verificationStatus !== "published") {
    return {
      allowed: false,
      reason:
        "Mục từ phải được biên tập viên xác nhận Đã thẩm định (verified) trước khi xuất bản vào kho chính thức.",
    };
  }

  if (src.translationStatus !== "human_reviewed" && src.translationStatus !== "approved") {
    return {
      allowed: false,
      reason:
        "Bản dịch tiếng Việt phải được biên tập viên soát duyệt (human_reviewed hoặc approved). Không cho phép xuất bản trực tiếp bản dịch máy hoặc bản chờ dịch.",
    };
  }

  if (src.commercialUseAllowed === false || src.sourceLicenseCategory === "restricted") {
    return {
      allowed: false,
      reason: "Nguồn từ vựng này chưa được xác nhận quyền thương mại — giữ cách ly tại Staging.",
    };
  }

  const requiresShareAlike =
    src.shareAlikeRequired === true || src.sourceLicenseCategory === "cc_by_sa";
  if (requiresShareAlike && !edits.acknowledgeShareAlike) {
    return {
      allowed: false,
      reason:
        "Nguồn CC BY-SA 4.0 yêu cầu xác nhận nghĩa vụ ShareAlike & ghi công trước khi xuất bản.",
    };
  }

  const levelCode = (edits.levelCode ?? src.levelCode ?? "").trim();
  if (!isValidLevelForLanguage(src.languageCode, levelCode)) {
    return {
      allowed: false,
      reason:
        src.languageCode === "de"
          ? `Từ tiếng Đức chưa được gán cấp CEFR hợp lệ (hiện tại: "${levelCode || "UNASSIGNED"}"). Hãy chọn A1–C2 trước khi xuất bản.`
          : `Cấp độ tiếng Trung "${levelCode}" chưa hợp lệ (HSK 1–6, 7-9 hoặc TOCFL Band A–C).`,
    };
  }

  const meaningVi = (edits.translationVi ?? src.translationVi ?? "").trim();
  if (!meaningVi || PLACEHOLDER_MEANING_RE.test(meaningVi)) {
    return {
      allowed: false,
      reason: "Thiếu nghĩa tiếng Việt đã được biên tập viên kiểm duyệt.",
    };
  }

  const partOfSpeech = (edits.partOfSpeech ?? src.partOfSpeech ?? "").trim() || undefined;
  const deArticleRaw = (edits.deArticle ?? src.deArticle ?? "").trim();
  const deArticle =
    deArticleRaw === "der" || deArticleRaw === "die" || deArticleRaw === "das"
      ? deArticleRaw
      : undefined;
  const dePlural = (edits.dePlural ?? src.dePlural ?? "").trim() || undefined;

  if (src.languageCode === "de" && partOfSpeech === "noun" && !deArticle) {
    return {
      allowed: false,
      reason: "Danh từ tiếng Đức bắt buộc phải có quán từ chuẩn (der / die / das) trước khi xuất bản.",
    };
  }

  if (src.languageCode === "de" && partOfSpeech === "noun" && !dePlural) {
    return {
      allowed: false,
      reason:
        "Danh từ tiếng Đức bắt buộc phải có dạng số nhiều (hoặc ghi rõ '(không có số nhiều)') trước khi xuất bản.",
    };
  }

  const zhPinyin = (edits.zhPinyin ?? src.zhPinyin ?? "").trim() || undefined;
  const zhTraditional =
    (edits.zhTraditional ?? src.zhTraditional ?? "").trim() || undefined;

  if (src.languageCode === "zh" && !zhPinyin) {
    return {
      allowed: false,
      reason: "Từ tiếng Trung bắt buộc phải có Pinyin có dấu thanh.",
    };
  }

  if (src.languageCode === "zh" && !zhTraditional) {
    return {
      allowed: false,
      reason: "Từ tiếng Trung bắt buộc phải có dạng Chữ Phồn thể đã được kiểm tra trước khi xuất bản.",
    };
  }

  if (src.languageCode === "zh" && zhTraditional) {
    const archaicWarning = detectChineseTraditionalVariantWarning(src.word, zhTraditional);
    if (archaicWarning) {
      return {
        allowed: false,
        reason: `Chữ Phồn thể chứa dị thể cổ '${archaicWarning.char}' — hãy chuẩn hóa sang '${archaicWarning.suggestedTraditional}' trước khi xuất bản.`,
      };
    }
  }

  const exampleSentence = (edits.exampleSentence ?? src.exampleSentence ?? "").trim() || undefined;
  const exampleSentenceVi =
    (edits.exampleSentenceVi ?? src.exampleSentenceVi ?? "").trim() || undefined;

  if ((exampleSentence && !exampleSentenceVi) || (!exampleSentence && exampleSentenceVi)) {
    return {
      allowed: false,
      reason: "Câu ví dụ và bản dịch tiếng Việt phải được điền đầy đủ cả hai trường.",
    };
  }

  const slug = `vocab_${src.languageCode}_${src.id}`;
  const mergedItem: VocabularyItem = {
    id: slug,
    languageCode: src.languageCode,
    levelCode: src.languageCode === "de" ? levelCode.toUpperCase() : levelCode,
    frameworkId:
      src.frameworkId || (src.languageCode === "de" ? "cefr" : "hsk_3_0"),
    word: src.word,
    lemma: src.lemma || src.word,
    translationVi: meaningVi,
    pronunciation: src.languageCode === "zh" ? zhPinyin : src.pronunciationIpa,
    pronunciationIpa: src.pronunciationIpa,
    partOfSpeech,
    topic: (edits.topic ?? src.topic ?? "").trim() || undefined,
    deArticle: src.languageCode === "de" ? deArticle : undefined,
    dePlural: src.languageCode === "de" ? dePlural : undefined,
    zhSimplified: src.languageCode === "zh" ? src.zhSimplified || src.word : undefined,
    zhTraditional: src.languageCode === "zh" ? zhTraditional : undefined,
    zhPinyin: src.languageCode === "zh" ? zhPinyin : undefined,
    exampleSentence,
    exampleTranslationVi: exampleSentenceVi,
    editorialStatus: "published",
  };

  return {
    allowed: true,
    mergedItem,
  };
}
