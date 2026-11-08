"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  buildLanguageSwitchQuery,
  resolveLearningRouteLanguage,
  resolveLearningRoutePath,
  resolveRouteLanguage,
} from "@/lib/language-routing";
import { useAuthStore } from "@/stores/auth-store";
import type { LanguageCode } from "@/types";

export function useRouteLanguage() {
  const searchParams = useSearchParams();
  const queryLanguage = searchParams.get("lang");
  const pathname = usePathname();
  const router = useRouter();
  const learningRouteLanguage = resolveLearningRouteLanguage(pathname);
  const { activeLanguage: selectedLanguage, setActiveLanguage: updateStoreLanguage } = useAuthStore();
  const [manualSelection, setManualSelection] = useState<{
    language: LanguageCode;
    queryLanguage: string | null;
  } | null>(null);

  const activeLanguage = learningRouteLanguage ?? (
    manualSelection?.queryLanguage === queryLanguage
      ? manualSelection.language
      : resolveRouteLanguage(queryLanguage, selectedLanguage)
  );

  useEffect(() => {
    if (learningRouteLanguage) {
      setManualSelection(null);
      updateStoreLanguage(learningRouteLanguage);
      if (queryLanguage !== learningRouteLanguage) {
        const currentLanguage = queryLanguage === "de" || queryLanguage === "zh"
          ? queryLanguage
          : learningRouteLanguage;
        const query = buildLanguageSwitchQuery(searchParams.toString(), learningRouteLanguage, currentLanguage);
        router.replace(`${pathname}?${query}`, { scroll: false });
      }
      return;
    }

    if (queryLanguage === "de" || queryLanguage === "zh") {
      setManualSelection(null);
      updateStoreLanguage(queryLanguage);
    }
  }, [learningRouteLanguage, pathname, queryLanguage, router, searchParams, updateStoreLanguage]);

  const setActiveLanguage = useCallback(
    (language: LanguageCode) => {
      setManualSelection({ language, queryLanguage });
      updateStoreLanguage(language);
      const query = buildLanguageSwitchQuery(searchParams.toString(), language, activeLanguage);
      const destinationPath = resolveLearningRoutePath(pathname, language);
      if (query !== searchParams.toString() || destinationPath !== pathname) {
        router.push(`${destinationPath}?${query}`, { scroll: false });
      }
    },
    [activeLanguage, pathname, queryLanguage, router, searchParams, updateStoreLanguage]
  );

  return { activeLanguage, setActiveLanguage };
}
