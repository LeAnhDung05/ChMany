#!/usr/bin/env node
/**
 * Staging Vocabulary Curation Readiness Report (D)
 * Inspects content/data/staging_vocabulary_records.json and reports how many
 * German & Chinese items are ready for batch publication via /api/admin/vocabulary/staging.
 */
import fs from "node:fs";
import path from "node:path";

const stagingPath = path.resolve(process.cwd(), "content/data/staging_vocabulary_records.json");
if (!fs.existsSync(stagingPath)) {
  console.log("Không tìm thấy content/data/staging_vocabulary_records.json");
  process.exit(0);
}

const records = JSON.parse(fs.readFileSync(stagingPath, "utf8"));
const stats = {
  de: { total: 0, readyToPublish: 0, missingMeaning: 0, rejected: 0, needsReview: 0 },
  zh: { total: 0, readyToPublish: 0, missingMeaning: 0, missingPinyin: 0, rejected: 0, needsReview: 0 },
};

for (const r of records) {
  const meaning = String(r.translationVi || "").trim();
  const lowerMeaning = meaning.toLowerCase();
  const hasCleanMeaning = Boolean(
    meaning &&
      !lowerMeaning.includes("chưa có nghĩa") &&
      !lowerMeaning.includes("chờ biên tập") &&
      !lowerMeaning.includes("chưa dịch") &&
      !meaning.startsWith("[")
  );
  const isRejected = r.verificationStatus === "rejected" || String(r.word || "").includes("[watermark_filtered]");
  const isNeedsReview = r.verificationStatus === "needs_review";
  if (r.languageCode === "de") {
    stats.de.total++;
    if (isRejected) stats.de.rejected++;
    else if (isNeedsReview) stats.de.needsReview++;
    else if (hasCleanMeaning) stats.de.readyToPublish++;
    else stats.de.missingMeaning++;
  } else if (r.languageCode === "zh") {
    stats.zh.total++;
    const hasPinyin = Boolean(String(r.zhPinyin || "").trim());
    if (!hasPinyin) stats.zh.missingPinyin++;
    if (isRejected) stats.zh.rejected++;
    else if (isNeedsReview) stats.zh.needsReview++;
    else if (hasCleanMeaning && hasPinyin) stats.zh.readyToPublish++;
    else if (!hasCleanMeaning) stats.zh.missingMeaning++;
  }
}

console.log("=== BÁO CÁO SẴN SÀNG XUẤT BẢN TỪ VỰNG STAGING ===");
console.log(`Tiếng Đức (DE): tổng ${stats.de.total} | sẵn sàng xuất bản: ${stats.de.readyToPublish} | cần rà soát lại: ${stats.de.needsReview} | đã loại (rejected): ${stats.de.rejected} | thiếu nghĩa Việt: ${stats.de.missingMeaning}`);
console.log(`Tiếng Trung (ZH): tổng ${stats.zh.total} | sẵn sàng xuất bản: ${stats.zh.readyToPublish} | cần rà soát lại: ${stats.zh.needsReview} | đã loại (rejected): ${stats.zh.rejected} | thiếu nghĩa Việt: ${stats.zh.missingMeaning} | thiếu Pinyin: ${stats.zh.missingPinyin}`);
