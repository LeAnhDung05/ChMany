import { Course, Examination, Profile, SubscriptionPlan } from "@/types";

export const LIFETIME_PRO_PRICE_VND = 259_000;

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "plan_free",
    tier: "free",
    name: "Gói Miễn Phí",
    tagline: "Bắt đầu học tiếng Đức & tiếng Trung với lộ trình nền tảng",
    priceVnd: 0,
    billingPeriod: "lifetime",
    features: [
      "Truy cập các khóa học nền tảng Tiếng Đức A1–A2 và Tiếng Trung HSK 1–2.",
      "Luyện từ vựng SRS, ngữ pháp, nghe, đọc và công cụ tra cứu cơ bản.",
      "Làm đề thi thử nền tảng có chấm trắc nghiệm tự động & giải thích đáp án.",
      "Lưu tiến độ học tập và chuỗi ngày học đồng bộ theo tài khoản.",
    ],
  },
  {
    id: "plan_pro_lifetime",
    tier: "pro",
    name: "Nâng Cấp Vĩnh Viễn",
    tagline: "Thanh toán một lần duy nhất — mở khóa toàn bộ nội dung Pro trọn đời",
    priceVnd: LIFETIME_PRO_PRICE_VND,
    billingPeriod: "lifetime",
    billingCycle: "lifetime",
    discountBadge: "Trả 1 lần · Dùng mãi mãi",
    isPopular: true,
    features: [
      "Mở khóa toàn bộ khóa học nâng cao Tiếng Đức B1–B2 (Ausbildung & Chuyên nghiệp).",
      "Mở khóa toàn bộ khóa học Tiếng Trung HSK 3–4 và TOCFL Band B (Giản thể & Phồn thể).",
      "Mở khóa toàn bộ đề thi thử nâng cao Goethe B1, telc B2, HSK 3–4 và TOCFL Band B.",
      "Dùng trọn đời không gia hạn, không phí ẩn — áp dụng cho cả 2 hệ Tiếng Đức & Tiếng Trung.",
      "Ưu tiên nhận các khóa học và đề thi nâng cao mới cập nhật trong tương lai.",
    ],
  },
];

export function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(amount)}đ`;
}

/**
 * Check whether a user has active Pro / VIP privileges.
 * Super admins, admins, and teachers automatically receive Pro privileges.
 * Timed plans (monthly / yearly) MUST satisfy `subscriptionExpiresAt > now`,
 * even if the legacy `isPremium` flag is still `true` in the database.
 */
export function isUserPro(user?: Profile | null): boolean {
  if (!user) return false;
  if (
    user.roles?.includes("super_admin") ||
    user.roles?.includes("admin") ||
    user.roles?.includes("teacher")
  ) {
    return true;
  }

  // Enforce expiration authoritatively for all non-lifetime accounts before trusting isPremium
  if (user.billingCycle !== "lifetime" && user.subscriptionExpiresAt) {
    const expiresMs = new Date(user.subscriptionExpiresAt).getTime();
    if (!Number.isFinite(expiresMs) || expiresMs <= Date.now()) {
      return false;
    }
  }

  if (user.subscriptionTier === "pro" || user.subscriptionTier === "vip") {
    if (user.billingCycle === "lifetime") {
      return user.isPremium !== false;
    }
    if (user.billingCycle === "monthly" || user.billingCycle === "yearly") {
      // Timed billing cycles require an explicit valid future expiration timestamp
      if (!user.subscriptionExpiresAt) {
        return false;
      }
      const expiresMs = new Date(user.subscriptionExpiresAt).getTime();
      return Number.isFinite(expiresMs) && expiresMs > Date.now();
    }
    return user.isPremium !== false;
  }

  if (user.subscriptionTier === "free") {
    return false;
  }

  // Legacy profile mock without subscriptionTier (expiry already checked above)
  return user.isPremium === true;
}

/**
 * Check whether a user holds a permanent (lifetime) Pro subscription
 */
export function isUserLifetimePro(user?: Profile | null): boolean {
  if (!user) return false;
  return (
    (user.subscriptionTier === "pro" || user.subscriptionTier === "vip") &&
    user.billingCycle === "lifetime" &&
    user.isPremium !== false
  );
}

/**
 * Check if user can access a specific course
 */
export function canAccessCourse(course: Course, user?: Profile | null): boolean {
  if (!course.isPro) return true;
  return isUserPro(user);
}

/**
 * Check if user can access a specific examination
 */
export function canAccessExam(exam: Examination, user?: Profile | null): boolean {
  if (!exam.isPro) return true;
  return isUserPro(user);
}

