import { describe, expect, it } from "vitest";
import { resolveRouteLanguage } from "@/lib/language-routing";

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
