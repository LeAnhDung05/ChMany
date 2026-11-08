import { describe, it, expect } from "vitest";
import { formatDuration, normalizeGermanString, normalizeChineseString } from "@/lib/utils";

describe("Utility Functions", () => {
  it("formats seconds to MM:SS string", () => {
    expect(formatDuration(0)).toBe("00:00");
    expect(formatDuration(59)).toBe("00:59");
    expect(formatDuration(60)).toBe("01:00");
    expect(formatDuration(150)).toBe("02:30");
    expect(formatDuration(3600)).toBe("60:00");
  });

  it("normalizes German string by trimming and lowering case", () => {
    expect(normalizeGermanString("  Guten   Tag ")).toBe("guten tag");
    expect(normalizeGermanString("Äpfel")).toBe("äpfel");
  });

  it("normalizes Chinese string by removing whitespace", () => {
    expect(normalizeChineseString(" 你 好  ")).toBe("你好");
  });
});

