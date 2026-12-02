import type { LanguageCode } from "@/types";

export type ChineseVocabularyFramework = "hsk_3_0" | "hsk_legacy" | "tocfl";

const CHINESE_FRAMEWORKS: ChineseVocabularyFramework[] = ["hsk_3_0", "hsk_legacy", "tocfl"];

const GERMAN_CEFR_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

export function resolveVocabularyRouteSelection(
  language: LanguageCode,
  track: string | null,
  level: string | null,
): { frameworkId: "cefr" | ChineseVocabularyFramework; levelCode: string } {
  if (language === "de") {
    const normalizedDe = level?.trim().toUpperCase() || "";
    return {
      frameworkId: "cefr",
      levelCode: GERMAN_CEFR_LEVELS.includes(normalizedDe) ? normalizedDe : "",
    };
  }

  const frameworkId: ChineseVocabularyFramework = CHINESE_FRAMEWORKS.includes(track as ChineseVocabularyFramework)
    ? track as ChineseVocabularyFramework
    : "hsk_3_0";
  const levels = frameworkId === "hsk_legacy"
    ? ["HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5", "HSK 6"]
    : frameworkId === "tocfl"
      ? ["1", "2", "Band A (Level 1-2)", "Band B (Level 3-4)", "Band C (Level 5-6)"]
      : ["1", "2", "3", "4", "5", "6", "7-9"];
  const normalizedLevel = frameworkId === "hsk_legacy" && level && /^\d$/.test(level) ? `HSK ${level}` : level;

  return {
    frameworkId,
    levelCode: normalizedLevel && levels.includes(normalizedLevel) ? normalizedLevel : "",
  };
}

export function getChineseScriptForFramework(frameworkId: ChineseVocabularyFramework): "simplified" | "traditional" {
  return frameworkId === "tocfl" ? "traditional" : "simplified";
}

export function resolveGameRouteSelection(
  language: LanguageCode,
  track: string | null,
  level: string | null,
): { frameworkId: "cefr" | ChineseVocabularyFramework; levelCode: string } {
  if (language === "de") {
    return { frameworkId: "cefr", levelCode: level === "A2" ? "A2" : "A1" };
  }

  const selection = resolveVocabularyRouteSelection(language, track, level);
  return {
    frameworkId: selection.frameworkId,
    levelCode: selection.levelCode || (selection.frameworkId === "hsk_legacy" ? "HSK 1" : "1"),
  };
}
