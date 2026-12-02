// Auto-generated Central Vocabulary Bank Seed & Provenance
import { VocabularyItem, VocabularySourceDocument, VocabularyImportBatch } from "@/types";
import publishedVocabularySeed from "../../../content/data/published_vocabulary_seed.json";
import vocabularyAuditSummary from "../../../content/data/vocabulary_audit_summary.json";

export const CENTRAL_SOURCE_DOCUMENTS: VocabularySourceDocument[] = [
  {
    id: "src_doc_german_5555_a1_b1",
    title: "Tự Luyện 5555+ Từ Vựng Tiếng Đức Thông Dụng (Cấp A1-B1)",
    fileName: "[studocu.com] - TU' LUYÊN 5555+ TỪ VỰNG TIẾNG ĐỨC THÔNG DỤNG - CẤP A1-B1.pdf",
    fileHash: "de_pdf_61p_a1_topic_70",
    languageCode: "de",
    program: "cefr",
    totalPages: 61,
    extractedCount: 1378,
    verifiedCount: 791,
    publishedCount: 791,
    licenseCategory: "educational_reference",
    attributionText: "Studocu reference document - curated & verified German CEFR A1-B1 vocabulary (Duden standard).",
    notes: "Đã kiểm định 791 mục từ Đức chuẩn Duden (A1, A2, B1) kèm mạo từ, số nhiều, phiên âm IPA và ví dụ Đức–Việt.",
  },
  {
    id: "src_doc_chinese_ctihsk_1_9",
    title: "Từ Vựng HSK 1-9 - Tiếng Trung CTI HSK (Chinh Phục Từ Vựng HSK 9 Cấp)",
    fileName: "TU' VỰNG HSK1-9 - TIẾNG TRUNG CTIHSK",
    fileHash: "zh_ctihsk_288p_11092_items",
    languageCode: "zh",
    program: "hsk_3_0",
    totalPages: 288,
    extractedCount: 9115,
    verifiedCount: 509,
    publishedCount: 509,
    licenseCategory: "educational_reference",
    attributionText: "CTI HSK 3.0 Chinese Test International Syllabus (288 unique page scans, index 1 to 11092).",
    notes: "Bộ scan 288 trang (từ trang 18 đến 305). Đã kiểm định 509 mục HSK 3.0 Cấp 1–2 (Giản thể, Phồn thể, Pinyin dấu thanh, Chú âm Zhuyin và ví dụ) cùng 100 mục TOCFL Band A.",
  },
];

export const CENTRAL_IMPORT_BATCHES: VocabularyImportBatch[] = [
  {
    id: "batch_de_a1_pdf_001",
    sourceDocId: "src_doc_german_5555_a1_b1",
    batchName: "Đợt nhập dữ liệu Tiếng Đức A1-B1 (5555 Từ Thông Dụng)",
    importMode: "publish",
    languageCode: "de",
    frameworkId: "cefr",
    totalRecords: 1378,
    validRecords: 1341,
    duplicateRecords: 78,
    rejectedRecords: 37,
    publishedRecords: 791,
    metadata: {
      topicsCount: 70,
      sourcePages: "9-61",
      extractedAt: "2026-11-11T18:29:27.928Z",
    },
    importedBy: "Antigravity Data Engine",
    createdAt: "2026-11-11T18:29:27.928Z",
  },
  {
    id: "batch_zh_hsk_book_001",
    sourceDocId: "src_doc_chinese_ctihsk_1_9",
    batchName: "Đợt nhập từ vựng CTI HSK 1-9 Chuẩn Mới (3.0)",
    importMode: "staging",
    languageCode: "zh",
    frameworkId: "hsk_3_0",
    totalRecords: 9115,
    validRecords: 9068,
    duplicateRecords: 1,
    rejectedRecords: 47,
    publishedRecords: 509,
    metadata: {
      totalImages: 291,
      uniquePages: 288,
      sourceRange: "Page 18 - 305",
      extractedAt: "2026-11-11T18:29:27.928Z",
    },
    importedBy: "Antigravity Data Engine",
    createdAt: "2026-11-11T18:29:27.928Z",
  },
];

export const CENTRAL_VOCABULARY_AUDIT_SUMMARY = vocabularyAuditSummary;

export const CENTRAL_PUBLISHED_VOCABULARY: VocabularyItem[] =
  publishedVocabularySeed as VocabularyItem[];
