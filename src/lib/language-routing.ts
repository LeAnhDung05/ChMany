import type { LanguageCode } from "@/types";

export function resolveRouteLanguage(
  queryLanguage: string | null,
  selectedLanguage: LanguageCode
): LanguageCode {
  return queryLanguage === "de" || queryLanguage === "zh"
    ? queryLanguage
    : selectedLanguage;
}
