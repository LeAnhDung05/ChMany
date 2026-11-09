import type { LanguageCode } from "@/types";

export type ChineseFramework = "hsk_legacy" | "hsk_3_0" | "tocfl";

export function resolveRouteLanguage(
  queryLanguage: string | null,
  selectedLanguage: LanguageCode
): LanguageCode {
  return queryLanguage === "de" || queryLanguage === "zh"
    ? queryLanguage
    : selectedLanguage;
}

export function resolveChineseFramework(track: string | null): ChineseFramework | null {
  if (track === null || track === "hsk" || track === "hsk_legacy") return "hsk_legacy";
  if (track === "hsk_3_0") return "hsk_3_0";
  if (track === "tocfl") return "tocfl";
  return null;
}

export function resolveLearningRoutePath(pathname: string, language: LanguageCode): string {
  if (pathname === "/learn/chinese" || pathname === "/learn/german") {
    return language === "zh" ? "/learn/chinese" : "/learn/german";
  }
  return pathname;
}

export function resolveLearningRouteLanguage(pathname: string): LanguageCode | null {
  if (pathname === "/learn/chinese") return "zh";
  if (pathname === "/learn/german") return "de";
  return null;
}

export function buildChineseFrameworkQuery(
  query: string,
  framework: ChineseFramework,
  currentFramework: ChineseFramework | null
): string {
  const params = new URLSearchParams(query);
  if (currentFramework !== framework) params.delete("level");
  if (framework === "hsk_legacy") params.delete("track");
  else params.set("track", framework);
  return params.toString();
}

export function buildLanguageSwitchQuery(
  query: string,
  language: LanguageCode,
  currentLanguage: LanguageCode
): string {
  const params = new URLSearchParams(query);
  if (currentLanguage !== language) {
    params.delete("track");
    params.delete("level");
  }
  params.set("lang", language);
  return params.toString();
}
