import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { parseEnrichments } from "@/lib/vocabulary/enrichment";
import type { VocabularyStagingItem } from "@/types";

const raw: VocabularyStagingItem[] = JSON.parse(readFileSync("content/data/staging_vocabulary_records.json", "utf8"));
const open = raw.filter(item => ["extracted","needs_review"].includes(item.verificationStatus));

it("accounts for every original ID, including unreadable OCR, and keeps reviewed catalog links separate", () => {
  const records = parseEnrichments(["de", "zh"].map(l => readFileSync("content/data/legacy-enrichment/" + l + ".jsonl", "utf8")).join("\n"));
  expect(records.size).toEqual(open.length);
  const invalid = open.filter(item => {
    const d = records.get(item.id);
    if (!d || d.word !== item.word || d.language !== item.languageCode) return true;
    if (d.stage === "unresolved") return !!d.vi || !!d.example || !d.flags.length;
    if (!d.vi || !d.example || !d.exampleVi || !d.proposal) return true;
    if (item.languageCode === "zh") return !d.pinyin || !d.examplePinyin || !d.traditional || !!d.ipa || !d.example.includes(d.proposal);
    return !d.ipa || !!d.pinyin || !!d.examplePinyin;
  });
  expect(invalid.map(r => r.id)).toEqual([]);
  const links = Array.from(records.values()).filter(r => r.stage === "catalog_linked");
  expect(links).toHaveLength(198);
  expect([...records.values()].filter(d => d.stage === "unresolved")).toHaveLength(41);
  expect([...records.values()].filter(d => d.stage === "check_source")).toHaveLength(937);
  const sample = records.get("stg_zh_00002");
  expect(() => parseEnrichments(JSON.stringify({...sample, exampleVi:"Ký tự ⁇ hỏng"}))).toThrow();
  expect(() => parseEnrichments(JSON.stringify({...sample, verificationStatus:"verified"}))).toThrow();
  expect(links.every(r => r.catalogId?.startsWith("voc_de_") && r.language === "de")).toBe(true);
  expect(records.get("stg_zh_00035")).toMatchObject({word:"安眠约", proposal:"安眠药",stage:"check_source"});
  expect(records.get("stg_de_00100")?.stage).toBe("unresolved");
});

it("rejects partial or mislabelled proposals and attempts to confer human approval", () => {
  for (const data of [{stage:"verified"}, {stage:"draft",vi:"x"}, {stage:"unresolved",language:"zh",id:"stg_de_00100",word:"Das",flags:["OCR"]}]) {
    expect(() => parseEnrichments(JSON.stringify(data))).toThrow();
  }
});
