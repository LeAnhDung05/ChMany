import { describe, expect, it } from "vitest";
import {
  buildLanguageSwitchQuery,
  buildChineseFrameworkQuery,
  resolveLearningRoutePath,
  resolveLearningRouteLanguage,
  resolveChineseFramework,
  resolveRouteLanguage,
} from "@/lib/language-routing";

describe("resolveRouteLanguage", () => {
  it("uses a valid language query as the route language", () => {
    expect(resolveRouteLanguage("zh", "de")).toBe("zh");
    expect(resolveRouteLanguage("de", "zh")).toBe("de");
  });

  it("keeps the selected language when the query is absent or invalid", () => {
    expect(resolveRouteLanguage(null, "zh")).toBe("zh");
    expect(resolveRouteLanguage("en", "de")).toBe("de");
  });
});

describe("resolveChineseFramework", () => {
  it("uses HSK as the default only when no framework is selected", () => {
    expect(resolveChineseFramework(null)).toBe("hsk_legacy");
    expect(resolveChineseFramework("hsk")).toBe("hsk_legacy");
    expect(resolveChineseFramework("hsk_legacy")).toBe("hsk_legacy");
  });

  it("preserves the TOCFL selection from a direct route", () => {
    expect(resolveChineseFramework("tocfl")).toBe("tocfl");
  });

  it("keeps legacy HSK query links on the legacy curriculum", () => {
    expect(resolveChineseFramework("hsk_legacy")).toBe("hsk_legacy");
  });

  it("resolves HSK 3.0 explicitly and does not silently fall back for unknown frameworks", () => {
    expect(resolveChineseFramework("goethe")).toBeNull();
    expect(resolveChineseFramework("hsk_3_0")).toBe("hsk_3_0");
  });
});

describe("buildLanguageSwitchQuery", () => {
  it("clears a framework and level that belong to the previous language", () => {
    const params = new URLSearchParams(buildLanguageSwitchQuery("lang=zh&track=tocfl&level=Band+A", "de", "zh"));

    expect(params.get("lang")).toBe("de");
    expect(params.has("track")).toBe(false);
    expect(params.has("level")).toBe(false);
  });

  it("preserves the selected framework while staying in the same language", () => {
    const params = new URLSearchParams(buildLanguageSwitchQuery("track=tocfl&level=Band+A", "zh", "zh"));

    expect(params.get("track")).toBe("tocfl");
    expect(params.get("level")).toBe("Band A");
  });
});

describe("buildChineseFrameworkQuery", () => {
  it("clears the previous framework level when switching between HSK and TOCFL", () => {
    const params = new URLSearchParams(buildChineseFrameworkQuery("track=tocfl&level=Band+A", "hsk_legacy", "tocfl"));

    expect(params.has("track")).toBe(false);
    expect(params.has("level")).toBe(false);
  });

  it("preserves the level when the selected framework does not change", () => {
    const params = new URLSearchParams(buildChineseFrameworkQuery("track=tocfl&level=Band+A", "tocfl", "tocfl"));

    expect(params.get("track")).toBe("tocfl");
    expect(params.get("level")).toBe("Band A");
  });

  it("keeps HSK 3.0 as an explicit, independent route", () => {
    const params = new URLSearchParams(buildChineseFrameworkQuery("track=tocfl&level=1", "hsk_3_0", "tocfl"));

    expect(params.get("track")).toBe("hsk_3_0");
    expect(params.has("level")).toBe(false);
  });
});

describe("resolveLearningRoutePath", () => {
  it("moves to the matching language-specific learning path", () => {
    expect(resolveLearningRoutePath("/learn/chinese", "de")).toBe("/learn/german");
    expect(resolveLearningRoutePath("/learn/german", "zh")).toBe("/learn/chinese");
  });

  it("keeps shared practice routes on their current path", () => {
    expect(resolveLearningRoutePath("/vocabulary", "zh")).toBe("/vocabulary");
  });
});

describe("resolveLearningRouteLanguage", () => {
  it("uses the language-specific route as the source of truth", () => {
    expect(resolveLearningRouteLanguage("/learn/chinese")).toBe("zh");
    expect(resolveLearningRouteLanguage("/learn/german")).toBe("de");
  });

  it("returns no forced language for shared routes", () => {
    expect(resolveLearningRouteLanguage("/vocabulary")).toBeNull();
  });
});
