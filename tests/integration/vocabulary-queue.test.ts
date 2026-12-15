import { it, expect, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET, PATCH } from "@/app/api/admin/vocabulary/staging/route";

vi.mock("@/lib/auth/server-auth", () => ({
  authorizeRoute: async () => ({ user: { id: "editor-test" } }),
}));
it("shows only matching DE duplicates and keeps proposed ZH translations out of the reviewed field", async () => {
  const endpoint = "http://localhost/api/admin/vocabulary/staging?sourcePool=legacy_staging";
  const response = await GET(new NextRequest(endpoint + "&lang=de&reviewGroup=duplicate"));
  expect(response.status).toBe(200);
  const de = await response.json();
  expect(de.total).toBe(199);
  expect(de.items[0].reviewSuggestion.related).toMatch(/^voc_de_/);
  const zh = await (await GET(new NextRequest(endpoint + "&lang=zh&reviewGroup=draft"))).json();
  expect(zh.total).toBeGreaterThan(1000);
  expect(zh.items[0].reviewSuggestion.vi).toBeTruthy();
  expect(zh.items[0]).toMatchObject({languageCode:"zh",translationVi:"",translationStatus:"pending",commercialUseAllowed:false});
  const invalid = await PATCH(new NextRequest(endpoint,{method:"PATCH",body:JSON.stringify({
    id:zh.items[0].id, translationVi:"Chờ biên tập nghĩa tiếng Việt", verificationStatus:"verified", translationStatus:"human_reviewed",
  })}));
  expect(invalid.status).toBe(422);
});

it("reports a failed local review write instead of confirming it", async () => {
  const fs = (await import("node:fs")).default;
  const write = vi.spyOn(fs, "writeFileSync").mockImplementation(() => { throw new Error("read only"); });
  try {
    const response = await PATCH(new NextRequest("http://localhost/api/admin/vocabulary/staging", {
      method: "PATCH",
      body: JSON.stringify({ id: "stg_de_00001", reviewNotes: "Thử lưu khi chỉ có quyền đọc" }),
    }));
    expect(write).toHaveBeenCalled();
    expect(response.status).toBe(503);
  } finally {
    write.mockRestore();
  }
});

it("filters the enriched queue and separates proposals from editorial decisions", async () => {
  const url = "http://localhost/api/admin/vocabulary/staging?sourcePool=legacy_staging&";
  const load = async (params: string) => (await GET(new NextRequest(url + params))).json();
  const linked = await load("lang=de&enrichment=catalog_linked");
  expect(linked.total).toBe(198);
  expect(linked.items[0].enrichment.ipa).toBeTruthy();
  const held = await load("enrichment=unresolved");
  expect(held.total).toBe(41);
  const found = await load("lang=zh&enrichment=check_source&search=" + encodeURIComponent("安眠药"));
  const item = found.items.find((r: {word:string}) => r.word === "安眠约");
  expect(item).toMatchObject({translationVi:"",translationStatus:"pending",commercialUseAllowed:false});
  expect(item.enrichment.example).toContain("安眠药");
  expect(item.enrichment.examplePinyin).toBeTruthy();
});
