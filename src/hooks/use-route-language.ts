"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { buildLanguageSwitchQuery, resolveRouteLanguage } from "@/lib/language-routing";
import { useAuthStore } from "@/stores/auth-store";
import type { LanguageCode } from "@/types";

export function useRouteLanguage() {
  const searchParams = useSearchParams();
  const queryLanguage = searchParams.get("lang");
  const pathname = usePathname();
  const router = useRouter();
  const { activeLanguage: selectedLanguage, setActiveLanguage: updateStoreLanguage } = useAuthStore();
  const [manualSelection, setManualSelection] = useState<{
    language: LanguageCode;
    queryLanguage: string | null;
  } | null>(null);

  const activeLanguage =
    manualSelection?.queryLanguage === queryLanguage
      ? manualSelection.language
      : resolveRouteLanguage(queryLanguage, selectedLanguage);

  useEffect(() => {
    if (queryLanguage === "de" || queryLanguage === "zh") {
      setManualSelection(null);
      updateStoreLanguage(queryLanguage);
    }
  }, [queryLanguage, updateStoreLanguage]);

  const setActiveLanguage = useCallback(
    (language: LanguageCode) => {
      setManualSelection({ language, queryLanguage });
      updateStoreLanguage(language);
      const query = buildLanguageSwitchQuery(searchParams.toString(), language, activeLanguage);
      if (query !== searchParams.toString()) {
        router.push(`${pathname}?${query}`, { scroll: false });
      }
    },
    [activeLanguage, pathname, queryLanguage, router, searchParams, updateStoreLanguage]
  );

  return { activeLanguage, setActiveLanguage };
}
