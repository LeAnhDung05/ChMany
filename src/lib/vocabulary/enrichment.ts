import { z } from "zod";

export const enrichmentLabels = {
  catalog_linked: "Đã khớp mục đang phát hành",
  draft: "Có bản nháp để soát",
  check_source: "Cần kiểm tra chữ gốc",
  unresolved: "Chưa xác định được từ",
};

export const flagLabels = {
  unreadable: "Không đủ dữ liệu để khôi phục từ",
  ocr: "Mặt chữ đề xuất khác bản quét",
  compare_catalog: "Đối chiếu với kho hiện có",
  repeated: "Trùng dòng trong kho gốc",
  missing_reference: "Chưa khớp danh sách HSK 2021",
  multiple_entries: "Có nhiều mục cùng mặt chữ",
  polyphonic: "Có nhiều cách đọc",
  level: "Cấp gốc khác hoặc chưa rõ",
  reading: "Kiểm tra phiên âm gốc",
  dictionary_reading: "Đối chiếu cách đọc trong từ điển",
  example_reading: "Kiểm tra âm trong câu và biến điệu",
  edition: "Hai phiên bản HSK xếp cấp khác nhau",
  pos: "Cần xác định từ loại",
  semantic: "Ưu tiên soát nghĩa của câu dịch",
  check_translation: "Cần đối chiếu nghĩa trong câu",
  translation_disagrees: "Các bản dịch khác nhau đáng kể",
};

const field = z.string().trim().min(1).max(500);
const schema = z.object({
  id: field, language: z.enum(["de","zh"]), word: field,
  stage: z.enum(["catalog_linked","draft","check_source","unresolved"]),
  flags: z.array(z.string().refine(key => Object.hasOwn(flagLabels, key))),
  proposal: field.optional(), vi: field.optional(), level: field.optional(), pos: field.optional(),
  article: z.enum(["der","die","das"]).optional(), plural: field.optional(), ipa: field.optional(),
  traditional: field.optional(), pinyin: field.optional(), examplePinyin: field.optional(),
  example: field.optional(), exampleVi: field.optional(), catalogId: field.optional(),
  exampleId: field.optional(), referenceId: field.optional(),
  meaningSource: z.enum(["catalog","authored","cvdict"]).optional(),
  exampleSource: z.enum(["catalog","authored","hanzidrill_t5","hanzidrill_m2m","hanzidrill_edit"]).optional(),
}).strict().refine(d => {
  if ([d.vi, d.exampleVi, d.example, d.examplePinyin, d.ipa, d.pinyin].some(value => value && /[⁇�]/u.test(value))) return false;
  if (!d.id.startsWith("stg_" + d.language + "_")) return false;
  if (d.stage === "unresolved") return d.flags.includes("unreadable") && Object.keys(d).length === 5;
  if (!d.proposal || !d.vi || !d.example || !d.exampleVi || !d.meaningSource || !d.exampleSource) return false;
  if (d.stage === "catalog_linked" && !(d.language === "de" && d.catalogId?.startsWith("voc_de_") &&
      d.meaningSource === "catalog" && d.exampleSource === "catalog")) return false;
  if (d.stage === "check_source" && !d.flags.includes("ocr")) return false;
  return d.language === "de"
    ? Boolean(d.ipa && !d.pinyin && !d.examplePinyin && !d.traditional && !d.referenceId)
    : Boolean(d.pinyin && d.traditional && d.examplePinyin && d.example.includes(d.proposal) &&
      !d.ipa && !d.article && !d.plural && !d.catalogId);
});

export type VocabularyEnrichment = z.infer<typeof schema>;

export function parseEnrichments(text: string) {
  const result = new Map<string, VocabularyEnrichment>();
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const entry = schema.parse(JSON.parse(line));
    if (result.has(entry.id)) throw new Error("Trùng mã bản nháp " + entry.id);
    result.set(entry.id, entry);
  }
  return result;
}

export function flagLabel(key: string) {
  return Object.entries(flagLabels).find(([k]) => k === key)?.[1] ?? key;
}
