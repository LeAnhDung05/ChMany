import type { LanguageCode } from "@/types";
import { isValidIanaTimeZone } from "./profile-enrollments";
import type { LanguageRotationRecommendation } from "./types";

const DEFAULT_TIMEZONE = "Asia/Ho_Chi_Minh";

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export function resolveLocalDateAndWeekday(
  now: Date = new Date(),
  rawTimezone?: string | null
): { localDate: string; weekday: number; timezone: string } {
  const timezone =
    rawTimezone && isValidIanaTimeZone(rawTimezone) ? rawTimezone : DEFAULT_TIMEZONE;

  const dateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const year = dateParts.find((p) => p.type === "year")?.value ?? "2026";
  const month = dateParts.find((p) => p.type === "month")?.value ?? "01";
  const day = dateParts.find((p) => p.type === "day")?.value ?? "01";

  const weekdayLabel = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: "short",
  }).format(now);

  return {
    localDate: `${year}-${month}-${day}`,
    weekday: WEEKDAY_MAP[weekdayLabel] ?? 1,
    timezone,
  };
}

/**
 * Default weekly language rotation (PRD §1):
 * - Single-language learner -> always recommends enrolled language
 * - Bilingual learner (DE + ZH):
 *     Mon / Wed / Fri -> German (de)
 *     Tue / Thu / Sat -> Chinese (zh)
 *     Sun -> language with more due SRS cards, tie-breaking to fewer completed beginner steps, else DE
 */
export function recommendDailyLanguage(params: {
  enrolledLanguages: LanguageCode[];
  now?: Date;
  timezone?: string | null;
  srsDueByLanguage?: Partial<Record<LanguageCode, number>>;
  completedBeginnerByLanguage?: Partial<Record<LanguageCode, number>>;
}): LanguageRotationRecommendation {
  const { localDate, weekday, timezone } = resolveLocalDateAndWeekday(
    params.now ?? new Date(),
    params.timezone
  );

  const uniqueLangs = Array.from(new Set(params.enrolledLanguages));

  if (uniqueLangs.length === 1) {
    const onlyLang = uniqueLangs[0];
    return {
      recommendedLanguage: onlyLang,
      localDate,
      timezone,
      weekday,
      isSundayChoice: false,
      reasonVi:
        onlyLang === "de"
          ? "Lộ trình đang đăng ký: Tiếng Đức."
          : "Lộ trình đang đăng ký: Tiếng Trung.",
    };
  }

  // Bilingual (or unset -> treat as bilingual default)
  if (weekday === 1 || weekday === 3 || weekday === 5) {
    return {
      recommendedLanguage: "de",
      localDate,
      timezone,
      weekday,
      isSundayChoice: false,
      reasonVi: "Lịch luân phiên Thứ 2 / 4 / 6: Hôm nay ưu tiên Tiếng Đức (20 phút).",
    };
  }

  if (weekday === 2 || weekday === 4 || weekday === 6) {
    return {
      recommendedLanguage: "zh",
      localDate,
      timezone,
      weekday,
      isSundayChoice: false,
      reasonVi: "Lịch luân phiên Thứ 3 / 5 / 7: Hôm nay ưu tiên Tiếng Trung (20 phút).",
    };
  }

  // Sunday (0): suggest language with higher due SRS count, else lower beginner progress
  const deDue = params.srsDueByLanguage?.de ?? 0;
  const zhDue = params.srsDueByLanguage?.zh ?? 0;
  if (zhDue > deDue) {
    return {
      recommendedLanguage: "zh",
      localDate,
      timezone,
      weekday,
      isSundayChoice: true,
      reasonVi: `Chủ nhật tự chọn: Gợi ý Tiếng Trung (${zhDue} thẻ SRS đến hạn).`,
    };
  }
  if (deDue > zhDue) {
    return {
      recommendedLanguage: "de",
      localDate,
      timezone,
      weekday,
      isSundayChoice: true,
      reasonVi: `Chủ nhật tự chọn: Gợi ý Tiếng Đức (${deDue} thẻ SRS đến hạn).`,
    };
  }

  const deBeg = params.completedBeginnerByLanguage?.de ?? 0;
  const zhBeg = params.completedBeginnerByLanguage?.zh ?? 0;
  const recommendedLanguage: LanguageCode = zhBeg < deBeg ? "zh" : "de";

  return {
    recommendedLanguage,
    localDate,
    timezone,
    weekday,
    isSundayChoice: true,
    reasonVi:
      recommendedLanguage === "zh"
        ? "Chủ nhật tự chọn: Gợi ý Tiếng Trung để cân bằng tiến độ hai ngôn ngữ."
        : "Chủ nhật tự chọn: Gợi ý Tiếng Đức để cân bằng tiến độ hai ngôn ngữ.",
  };
}
