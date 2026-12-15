import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { parseReviewQueue, withLegacyReview, explicitReview } from "@/lib/vocabulary/review-queue";
import { evaluateStagingPublishGate } from "@/lib/vocabulary/open-staging-governance";
import type { VocabularyStagingItem } from "@/types";

it("covers all pending IDs once without changing human status or licensing", () => {
  const rows: VocabularyStagingItem[] = JSON.parse(readFileSync("content/data/staging_vocabulary_records.json","utf8"));
  const open = rows.filter(r => ["extracted","needs_review"].includes(r.verificationStatus));
  const review = parseReviewQueue(readFileSync("content/data/vocabulary_review_queue.jsonl","utf8"));
  expect(review.size).toBe(open.length);
  const items = open.map(row => withLegacyReview(row, review.get(row.id)));
  expect(items.every(r => r.reviewSuggestion && r.translationStatus === "pending")).toBe(true);
  expect(items.filter(i => i.reviewSuggestion?.group === "duplicate")).toHaveLength(199);
  expect(items.some(r => evaluateStagingPublishGate(r,{}).allowed)).toBe(false);
  expect(items.filter(r => r.languageCode === "zh").every(r => !r.translationVi)).toBe(true);
  expect(items.filter(r => r.languageCode === "de").every(r => !r.reviewSuggestion?.pinyin)).toBe(true);
});
it("refuses a placeholder and never infers human approval from a draft", () => {
  expect(explicitReview({translationVi: "Chờ biên tập nghĩa tiếng Việt",verificationStatus:"verified",translationStatus:"human_reviewed"})).toBe(false);
  expect(explicitReview({translationVi:"nghỉ ngơi",verificationStatus:"verified"})).toBe(false);
  expect(explicitReview({translationVi:"nghỉ ngơi",verificationStatus:"verified",translationStatus:"human_reviewed"})).toBe(true);
  expect(explicitReview({translationVi:"nghỉ ngơi"})).toBe(true);
});
