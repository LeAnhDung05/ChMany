import type {
  VocabularyImportBatch,
  VocabularyItem,
  VocabularySourceDocument,
} from "@/types";
import { inferVocabularyDifficultyTier } from "@/lib/vocabulary/vocab-quality-validator";
import openZhCcByBundle from "../../../content/data/open_vocabulary_zh_ccby.json";
import openDeCcBySaBundle from "../../../content/data/open_vocabulary_de_ccbysa.json";

interface OpenVocabularyPublishedBundle {
  schemaVersion: string;
  source: {
    id: string;
    name: string;
    homepage: string;
    license: string;
    licenseUrl: string;
    commercialUseAllowed: boolean;
    shareAlikeRequired: boolean;
    attribution: string;
  };
  count: number;
  items: VocabularyItem[];
}

const zhBundle = openZhCcByBundle as unknown as OpenVocabularyPublishedBundle;
const deBundle = openDeCcBySaBundle as unknown as OpenVocabularyPublishedBundle;

function withDifficulty(items: VocabularyItem[]): VocabularyItem[] {
  return items.map((item) => ({
    ...item,
    difficultyTier: inferVocabularyDifficultyTier(item),
  }));
}

/**
 * Separately attributed Open Vocabulary dataset layers approved by the project owner:
 * - Chinese HSK 3.0 Levels 1-2 (245 deduplicated entries) — HearMandarin CC BY 4.0
 * - German CEFR A1-B1 core lexicon (182 deduplicated entries) — Shiberu CC BY-SA 4.0
 *   (kept strictly isolated in its own file & provenance record to preserve ShareAlike terms).
 */
export const OPEN_VOCABULARY_ZH_CCBY: VocabularyItem[] = withDifficulty(zhBundle.items);
export const OPEN_VOCABULARY_DE_CCBYSA: VocabularyItem[] = withDifficulty(deBundle.items);

export const OPEN_VOCABULARY_PUBLISHED_ITEMS: VocabularyItem[] = [
  ...OPEN_VOCABULARY_ZH_CCBY,
  ...OPEN_VOCABULARY_DE_CCBYSA,
];

export const OPEN_VOCABULARY_SOURCE_DOCUMENTS: VocabularySourceDocument[] = [
  {
    id: zhBundle.source.id,
    title: "ChMany Kho Từ Vựng Mở Tiếng Trung HSK 3.0 Cấp 1–2 (HearMandarin · CC BY 4.0)",
    fileName: "open_vocabulary_zh_ccby.json",
    fileHash: "open_zh_hsk1_2_245_ccby_v2_1",
    languageCode: "zh",
    program: "hsk_3_0",
    totalPages: 1,
    extractedCount: 500,
    verifiedCount: zhBundle.items.length,
    publishedCount: zhBundle.items.length,
    licenseCategory: "cc_by",
    sourceUrl: zhBundle.source.homepage,
    licenseUrl: zhBundle.source.licenseUrl,
    licenseVersion: "4.0",
    commercialUseAllowed: true,
    shareAlikeRequired: false,
    rightsVerified: true,
    attributionRequired: true,
    attributionText: zhBundle.source.attribution,
    notes:
      "Bổ sung 245 mục từ HSK 3.0 mới (123 Cấp 1 + 122 Cấp 2) đã lọc trùng với kho hiện có, chuẩn hóa 11 dị thể Phồn thể cổ, áp dụng 23 hiệu đính nghĩa tiếng Việt và bổ sung chú âm Bopomofo Zhuyin đầy đủ.",
  },
  {
    id: deBundle.source.id,
    title: "ChMany Lớp Từ Vựng Mở Tiếng Đức CEFR A1–B1 (Shiberu · CC BY-SA 4.0)",
    fileName: "open_vocabulary_de_ccbysa.json",
    fileHash: "open_de_cefr_182_ccbysa_v2_1",
    languageCode: "de",
    program: "cefr",
    totalPages: 1,
    extractedCount: 200,
    verifiedCount: deBundle.items.length,
    publishedCount: deBundle.items.length,
    licenseCategory: "cc_by_sa",
    sourceUrl: deBundle.source.homepage,
    licenseUrl: deBundle.source.licenseUrl,
    licenseVersion: "4.0",
    commercialUseAllowed: true,
    shareAlikeRequired: true,
    rightsVerified: true,
    attributionRequired: true,
    attributionText: deBundle.source.attribution,
    notes:
      "Lớp dữ liệu tách biệt tuân thủ điều khoản CC BY-SA 4.0 ShareAlike: bổ sung 182 từ chức năng & từ cốt lõi tiếng Đức (148 A1, 25 A2, 9 B1) đã phân cấp CEFR, bổ sung đủ 32 bảng chia động từ (Präsens/Präteritum/Partizip II), quán từ/số nhiều Duden, IPA và 14 hiệu đính nghĩa tiếng Việt.",
  },
];

export const OPEN_VOCABULARY_IMPORT_BATCHES: VocabularyImportBatch[] = [
  {
    id: "batch_open_zh_hsk1_2_ccby_001",
    sourceDocId: zhBundle.source.id,
    batchName: "Đợt xuất bản nguồn mở Tiếng Trung HSK 3.0 Cấp 1–2 (245 từ · CC BY 4.0)",
    importMode: "publish",
    languageCode: "zh",
    frameworkId: "hsk_3_0",
    totalRecords: 500,
    validRecords: zhBundle.items.length,
    duplicateRecords: 500 - zhBundle.items.length,
    rejectedRecords: 0,
    publishedRecords: zhBundle.items.length,
    metadata: {
      license: "CC BY 4.0",
      hsk1Count: 123,
      hsk2Count: 122,
      archaicTraditionalFixed: 11,
      glossRefinementsApplied: 23,
      contentVersion: "v2.1.0-open",
    },
    importedBy: "ChMany Editorial Approval",
    createdAt: "2026-12-15T19:05:00.000Z",
  },
  {
    id: "batch_open_de_cefr_ccbysa_001",
    sourceDocId: deBundle.source.id,
    batchName: "Đợt xuất bản nguồn mở Tiếng Đức CEFR A1–B1 (182 từ · CC BY-SA 4.0 tách lớp)",
    importMode: "publish",
    languageCode: "de",
    frameworkId: "cefr",
    totalRecords: 200,
    validRecords: deBundle.items.length,
    duplicateRecords: 200 - deBundle.items.length,
    rejectedRecords: 0,
    publishedRecords: deBundle.items.length,
    metadata: {
      license: "CC BY-SA 4.0",
      shareAlikeLayerIsolated: true,
      cefrA1Count: 148,
      cefrA2Count: 25,
      cefrB1Count: 9,
      verbsWithForms: 32,
      glossRefinementsApplied: 14,
      contentVersion: "v2.1.0-open",
    },
    importedBy: "ChMany Editorial Approval",
    createdAt: "2026-12-15T19:05:00.000Z",
  },
];
