// Auto-generated Central Vocabulary Bank Seed & Provenance
import { VocabularyItem, VocabularySourceDocument, VocabularyImportBatch } from "@/types";
import publishedVocabularySeed from "../../../content/data/published_vocabulary_seed.json";
import vocabularyAuditSummary from "../../../content/data/vocabulary_audit_summary.json";

export const CENTRAL_SOURCE_DOCUMENTS: VocabularySourceDocument[] = [
  {
    id: "src_doc_german_5555_a1_b1",
    title: "ChMany Kho Từ Vựng Tiếng Đức CEFR A1–B1 (Chuẩn Duden)",
    fileName: "chmany_de_cefr_a1_b1_curated_lexicon.json",
    fileHash: "de_cefr_a1_b1_791_verified",
    languageCode: "de",
    program: "cefr",
    totalPages: 61,
    extractedCount: 1378,
    verifiedCount: 791,
    publishedCount: 791,
    licenseCategory: "original_curated_lexicon",
    attributionText: "ChMany editorial lexicon aligned to CEFR A1-B1 wordlists with original Vietnamese definitions, Duden noun articles/plurals, IPA, and newly authored bilingual examples.",
    notes: "Đã kiểm định 791 mục từ Đức CEFR A1–B1 (363 A1, 257 A2, 171 B1). 480 mục staging chờ thẩm định và 37 dòng lỗi OCR bị cách ly, không xuất bản.",
  },
  {
    id: "src_doc_chinese_ctihsk_1_9",
    title: "ChMany Kho Từ Vựng Tiếng Trung HSK 3.0 (Cấp 1–2 Xuất Bản)",
    fileName: "chmany_zh_hsk30_curated_lexicon.json",
    fileHash: "zh_hsk30_l1_l2_509_verified",
    languageCode: "zh",
    program: "hsk_3_0",
    totalPages: 288,
    extractedCount: 9115,
    verifiedCount: 509,
    publishedCount: 509,
    licenseCategory: "original_curated_lexicon",
    attributionText: "ChMany editorial lexicon aligned to the HSK 3.0 public syllabus headword inventory (Levels 1-2), with original Vietnamese definitions, Traditional equivalents, Taiwanese Zhuyin, polyphonic notes, and original example sentences.",
    notes: "Đã kiểm định 509 mục từ HSK 3.0 (314 Cấp 1, 195 Cấp 2). 8.515 dòng staging (chủ yếu HSK 3–9) giữ trạng thái chờ thẩm định và 48 dòng nhiễu OCR bị loại bỏ.",
  },
  {
    id: "src_doc_chinese_tocfl_band_a",
    title: "ChMany Kho Từ Vựng Tiếng Trung Phồn Thể TOCFL Band A (Đài Loan)",
    fileName: "chmany_zh_tocfl_band_a_original.json",
    fileHash: "zh_tocfl_band_a_100_original",
    languageCode: "zh",
    program: "tocfl",
    totalPages: 1,
    extractedCount: 100,
    verifiedCount: 100,
    publishedCount: 100,
    licenseCategory: "original_authored",
    attributionText: "100% original Taiwanese Mandarin TOCFL Band A (Level 1-2) curriculum entries authored for ChMany with Traditional Chinese headwords, Simplified cross-references, Taiwan Pinyin, Bopomofo Zhuyin, and original examples.",
    notes: "Biên soạn độc lập 100 mục từ TOCFL Band A (không tính gộp vào 9.115 bản ghi staging HSK).",
  },
];

export const CENTRAL_IMPORT_BATCHES: VocabularyImportBatch[] = [
  {
    id: "batch_de_a1_pdf_001",
    sourceDocId: "src_doc_german_5555_a1_b1",
    batchName: "Đợt chuẩn hóa & kiểm định Tiếng Đức CEFR A1–B1",
    importMode: "publish",
    languageCode: "de",
    frameworkId: "cefr",
    totalRecords: 1378,
    validRecords: 1341,
    duplicateRecords: 70,
    rejectedRecords: 37,
    publishedRecords: 791,
    metadata: {
      topicsCount: 70,
      stagingMappedToPublished: 861,
      needsReviewCount: 480,
      verifiedAt: "2026-12-02T02:35:00.000Z",
    },
    importedBy: "ChMany Editorial Engine",
    createdAt: "2026-11-11T18:29:27.928Z",
  },
  {
    id: "batch_zh_hsk_book_001",
    sourceDocId: "src_doc_chinese_ctihsk_1_9",
    batchName: "Đợt chuẩn hóa & kiểm định Tiếng Trung HSK 3.0 (Cấp 1–2)",
    importMode: "staging",
    languageCode: "zh",
    frameworkId: "hsk_3_0",
    totalRecords: 9115,
    validRecords: 9067,
    duplicateRecords: 43,
    rejectedRecords: 48,
    publishedRecords: 509,
    metadata: {
      uniquePages: 288,
      stagingMappedToPublished: 552,
      needsReviewCount: 8515,
      verifiedAt: "2026-12-02T02:35:00.000Z",
    },
    importedBy: "ChMany Editorial Engine",
    createdAt: "2026-11-11T18:29:27.928Z",
  },
  {
    id: "batch_zh_tocfl_band_a_001",
    sourceDocId: "src_doc_chinese_tocfl_band_a",
    batchName: "Đợt biên soạn độc lập TOCFL Band A (Đài Loan)",
    importMode: "publish",
    languageCode: "zh",
    frameworkId: "tocfl",
    totalRecords: 100,
    validRecords: 100,
    duplicateRecords: 0,
    rejectedRecords: 0,
    publishedRecords: 100,
    metadata: {
      scriptStandard: "Traditional Chinese (TW) + Bopomofo Zhuyin",
      verifiedAt: "2026-12-02T02:35:00.000Z",
    },
    importedBy: "ChMany Editorial Engine",
    createdAt: "2026-12-02T01:30:00.000Z",
  },
];

export const CENTRAL_VOCABULARY_AUDIT_SUMMARY = vocabularyAuditSummary;

export const CENTRAL_PUBLISHED_VOCABULARY: VocabularyItem[] =
  publishedVocabularySeed as VocabularyItem[];
