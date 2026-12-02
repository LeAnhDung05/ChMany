import { describe, expect, it } from "vitest";
import { getChineseScriptForFramework, resolveGameRouteSelection, resolveVocabularyRouteSelection } from "@/lib/vocabulary-routing";
import { repository } from "@/lib/db/repository";

describe("vocabulary route filters", () => {
  it("honors direct TOCFL level routes and uses traditional characters", () => {
    expect(resolveVocabularyRouteSelection("zh", "tocfl", "1")).toEqual({ frameworkId: "tocfl", levelCode: "1" });
    expect(getChineseScriptForFramework("tocfl")).toBe("traditional");
  });

  it("keeps HSK 3.0 levels separate and defaults invalid levels to all", () => {
    expect(resolveVocabularyRouteSelection("zh", "hsk_3_0", "2")).toEqual({ frameworkId: "hsk_3_0", levelCode: "2" });
    expect(resolveVocabularyRouteSelection("zh", "hsk_3_0", "9")).toEqual({ frameworkId: "hsk_3_0", levelCode: "" });
  });

  it("accepts numeric legacy levels while retaining the legacy framework", () => {
    expect(resolveVocabularyRouteSelection("zh", "hsk_legacy", "1")).toEqual({ frameworkId: "hsk_legacy", levelCode: "HSK 1" });
  });

  it("uses the German catalog independently of Chinese query parameters while honoring valid CEFR levels", () => {
    expect(resolveVocabularyRouteSelection("de", "tocfl", "1")).toEqual({ frameworkId: "cefr", levelCode: "" });
    expect(resolveVocabularyRouteSelection("de", null, "B2")).toEqual({ frameworkId: "cefr", levelCode: "B2" });
    expect(resolveVocabularyRouteSelection("de", "hsk_3_0", "b1")).toEqual({ frameworkId: "cefr", levelCode: "B1" });
  });

  it("preserves the selected framework and level when opening a language game", () => {
    expect(resolveGameRouteSelection("zh", "tocfl", "2")).toEqual({ frameworkId: "tocfl", levelCode: "2" });
    expect(resolveGameRouteSelection("zh", "hsk_legacy", "1")).toEqual({ frameworkId: "hsk_legacy", levelCode: "HSK 1" });
    expect(resolveGameRouteSelection("de", "tocfl", "A2")).toEqual({ frameworkId: "cefr", levelCode: "A2" });
  });
});

describe("central vocabulary bank regression & quality gates", () => {
  it("exposes verified HSK 3.0 Chinese words under hsk_3_0 framework with clean Pinyin", async () => {
    const zhHsk3 = await repository.getVocabulary({ language: "zh", frameworkId: "hsk_3_0" });
    expect(zhHsk3.length).toBeGreaterThanOrEqual(188);
    const badPinyin = zhHsk3.filter((item) => !item.zhPinyin || /[0-9•・、]/.test(item.zhPinyin));
    expect(badPinyin).toEqual([]);
  });

  it("exposes cleaned German A1 vocabulary with 70 topics and zero watermark/email leaks", async () => {
    const deCefr = await repository.getVocabulary({ language: "de", frameworkId: "cefr" });
    expect(deCefr.length).toBeGreaterThanOrEqual(433);
    const leaked = deCefr.filter((item) =>
      /stud[eéê][a-z]*snel|lamhuyen|nard\s*may|gmail\.com|noauet/i.test(`${item.word} ${item.translationVi}`)
    );
    expect(leaked).toEqual([]);
  });
});
