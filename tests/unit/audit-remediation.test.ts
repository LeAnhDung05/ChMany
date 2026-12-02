import { describe, it, expect, vi } from "vitest";
import fs from "fs";
import path from "path";
import {
  CENTRAL_PUBLISHED_VOCABULARY,
  CENTRAL_SOURCE_DOCUMENTS,
  CENTRAL_VOCABULARY_AUDIT_SUMMARY,
} from "@/lib/db/central-vocabulary-data";

describe("Audit Remediation Verification (CM-004, CM-005, CM-006, CM-008)", () => {
  it("CM-004: reconciles vocabulary_audit_summary.json counts with 100% arithmetic accuracy", () => {
    const summary = CENTRAL_VOCABULARY_AUDIT_SUMMARY;

    // German staging reconciliation
    expect(
      summary.germanPdf.stagingMappedToPublished +
        summary.germanPdf.needsReviewCount +
        summary.germanPdf.rejectedCount
    ).toBe(summary.germanPdf.totalExtracted);

    // Chinese HSK 3.0 staging reconciliation
    expect(
      summary.chineseHsk.stagingMappedToPublished +
        summary.chineseHsk.needsReviewCount +
        summary.chineseHsk.rejectedCount
    ).toBe(summary.chineseHsk.totalExtracted);

    // TOCFL is strictly separated from HSK 3.0
    expect(summary.chineseHsk.publishedCount).toBe(509);
    expect(summary.chineseTocfl.publishedCount).toBe(100);
    expect(
      summary.germanPdf.publishedCount +
        summary.chineseHsk.publishedCount +
        summary.chineseTocfl.publishedCount
    ).toBe(summary.totals.totalPublishedCentral);

    // Central seed matches live file length
    expect(CENTRAL_PUBLISHED_VOCABULARY.length).toBe(summary.totals.totalPublishedCentral);

    // Live catalog total = central + 42 baseline seed items
    expect(summary.totals.totalPublishedCentral + summary.baselineSeed.totalBaseline).toBe(
      summary.totals.totalPublished
    );
  });

  it("CM-005: enriches high-frequency Chinese polyphonic characters (多音字) with contextual readings", () => {
    const byId = new Map(CENTRAL_PUBLISHED_VOCABULARY.map((item) => [item.id, item]));
    const criticalPolyphones = [
      "voc_zh_hsk3_00069", // 地 (de / dì)
      "voc_zh_hsk3_01679", // 得 (de / dé / děi)
      "voc_zh_hsk3_03138", // 还 (hái / huán)
      "voc_zh_hsk3_08693", // 重 (zhòng / chóng)
      "voc_zh_hsk3_08377", // 着 (zhe / zháo / zhuó)
    ];

    for (const id of criticalPolyphones) {
      const entry = byId.get(id);
      expect(entry, `Missing polyphone entry ${id}`).toBeDefined();
      expect(entry?.additionalMeanings?.length ?? 0).toBeGreaterThan(0);
    }

    const totalEnrichedPolyphones = CENTRAL_PUBLISHED_VOCABULARY.filter(
      (item) => item.languageCode === "zh" && (item.additionalMeanings?.length ?? 0) > 0
    ).length;
    expect(totalEnrichedPolyphones).toBeGreaterThanOrEqual(40);
  });

  it("CM-006: sanitizes third-party raw download filenames from provenance metadata", () => {
    const serializedDocs = JSON.stringify(CENTRAL_SOURCE_DOCUMENTS);
    const serializedSummary = JSON.stringify(CENTRAL_VOCABULARY_AUDIT_SUMMARY);
    expect(serializedDocs.toLowerCase()).not.toContain("studocu");
    expect(serializedSummary.toLowerCase()).not.toContain("studocu");
    expect(CENTRAL_SOURCE_DOCUMENTS.some((d) => d.id === "src_doc_chinese_tocfl_band_a")).toBe(true);
  });

  it("CM-008: omits unsafe-eval from production Content-Security-Policy in next.config.js", async () => {
    const configPath = path.resolve(process.cwd(), "next.config.js");
    const originalEnv = process.env.NODE_ENV;
    vi.stubEnv("NODE_ENV", "production");
    try {
      delete require.cache[configPath];
      const prodConfig = require(configPath);
      const headerSets = await prodConfig.headers();
      const csp = headerSets[0].headers.find(
        (h: { key: string; value: string }) => h.key === "Content-Security-Policy"
      )?.value;
      expect(csp).toBeTruthy();
      expect(csp).not.toContain("unsafe-eval");
      expect(csp).toContain("upgrade-insecure-requests");
    } finally {
      vi.stubEnv("NODE_ENV", originalEnv ?? "test");
      delete require.cache[configPath];
    }

    const rawConfig = fs.readFileSync(configPath, "utf8");
    expect(rawConfig).toContain("process.env.VERCEL");
    expect(rawConfig).toContain("upgrade-insecure-requests");

    const middlewareSrc = fs.readFileSync(
      path.resolve(process.cwd(), "src/middleware.ts"),
      "utf8"
    );
    expect(middlewareSrc).toContain('process.env.NODE_ENV === "development" && !process.env.VERCEL');
    expect(middlewareSrc).toContain("upgrade-insecure-requests");
  });
});
