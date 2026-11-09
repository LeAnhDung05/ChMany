import { describe, expect, it } from "vitest";
import { getChineseScriptForFramework, resolveGameRouteSelection, resolveVocabularyRouteSelection } from "@/lib/vocabulary-routing";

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

  it("uses the German catalog independently of Chinese query parameters", () => {
    expect(resolveVocabularyRouteSelection("de", "tocfl", "1")).toEqual({ frameworkId: "cefr", levelCode: "" });
  });

  it("preserves the selected framework and level when opening a language game", () => {
    expect(resolveGameRouteSelection("zh", "tocfl", "2")).toEqual({ frameworkId: "tocfl", levelCode: "2" });
    expect(resolveGameRouteSelection("zh", "hsk_legacy", "1")).toEqual({ frameworkId: "hsk_legacy", levelCode: "HSK 1" });
    expect(resolveGameRouteSelection("de", "tocfl", "A2")).toEqual({ frameworkId: "cefr", levelCode: "A2" });
  });
});
