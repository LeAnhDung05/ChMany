import { z } from "zod";
import type { VocabularyStagingItem } from "@/types";
import { PLACEHOLDER_MEANING_RE } from "./open-staging-governance";

export const reviewLabels = {
  duplicate: "Đã có mục tương ứng trong kho",
  compare: "Đối chiếu từ cùng dạng hoặc khác nghĩa",
  source: "Kiểm tra trang gốc",
  reading: "Kiểm tra cách đọc hoặc chữ viết",
  level: "Đối chiếu cấp độ",
  draft: "Soát nghĩa và bổ sung ví dụ",
  rewrite: "Soát bản sửa và ví dụ",
  repeated: "Đối chiếu dòng lặp trong hàng chờ",
};

const suggestionSchema = z.object({
  id: z.string(), word: z.string(),
  group: z.enum(["duplicate","compare","source","reading","level","draft","rewrite","repeated"]),
  vi: z.string().optional(), origin: z.enum(["direct","checkpoint","catalog","suggestion"]).optional(),
  gloss: z.string().optional(), related: z.string().optional(), ref: z.string().optional(),
  pinyin: z.string().optional(), traditional: z.string().optional(), level: z.string().optional(),
  pos: z.string().optional(), proposal: z.string().optional(), note: z.string().optional(),
  example: z.string().optional(), exampleVi: z.string().optional(),
}).strict();
export type ReviewSuggestion = z.infer<typeof suggestionSchema>;

export function parseReviewQueue(text: string) {
  const result = new Map<string, ReviewSuggestion>();
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const item = suggestionSchema.parse(JSON.parse(line));
    if (result.has(item.id)) throw new Error("Trùng mã đối soát " + item.id);
    result.set(item.id, item);
  }
  return result;
}

export function withLegacyReview(item: VocabularyStagingItem, suggestion?: ReviewSuggestion): VocabularyStagingItem {
  const pending = item.verificationStatus === "extracted" || item.verificationStatus === "needs_review";
  const placeholder = PLACEHOLDER_MEANING_RE.test(item.translationVi?.trim() ?? "");
  return {
    ...item,
    stagingPool: "legacy_staging",
    enrichment: pending && item.enrichment?.id === item.id && item.enrichment.word === item.word &&
      item.enrichment.language === item.languageCode ? item.enrichment : undefined,
    sourceLicenseCategory: item.sourceLicenseCategory || "educational_reference",
    commercialUseAllowed: item.commercialUseAllowed ?? false,
    shareAlikeRequired: item.shareAlikeRequired ?? false,
    reviewSuggestion: pending && suggestion?.id === item.id && suggestion.word === item.word ? suggestion : undefined,
    translationVi: placeholder ? "" : item.translationVi,
    translationStatus: placeholder ? "pending" : item.translationStatus ?? "pending",
  };
}

export function explicitReview(input: Partial<Pick<VocabularyStagingItem, "translationVi" | "translationStatus" | "verificationStatus">>) {
  const confirms = input.translationStatus === "human_reviewed" || input.translationStatus === "approved";
  if (input.verificationStatus !== "verified" && !confirms) return true;
  const meaning = input.translationVi?.trim();
  return Boolean(confirms && meaning && !PLACEHOLDER_MEANING_RE.test(meaning));
}

const glossSchema = z.object({
  id: z.string(), word: z.string(), original: z.string(), suggested: z.string().optional(),
});
export function readGlossReviews(jsonl: string) {
  const map = new Map<string, z.infer<typeof glossSchema>>();
  for (const line of jsonl.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const review = glossSchema.parse(JSON.parse(line));
    map.set(review.id, review);
  }
  return map;
}
