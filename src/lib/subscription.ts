import { Course, Examination, Profile, SubscriptionPlan } from "@/types";

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "plan_free",
    tier: "free",
    name: "Gói Cơ Bản (Khởi Động)",
    tagline: "Làm quen phương pháp học và lộ trình ngữ pháp cơ bản",
    priceVnd: 0,
    billingPeriod: "month",
    features: [
      "Học toàn bộ bài học nhập môn (Tiếng Đức A1.1 & HSK 1)",
      "Ôn tập từ vựng ngắt quãng SRS tối đa 30 từ/ngày",
      "01 đề thi thử tiêu chuẩn quốc tế miễn phí (Goethe A1, HSK 1)",
      "Báo cáo kết quả và phân tích điểm tổng quát",
      "Hỗ trợ phát âm chuẩn bản xứ (Web Speech API)",
    ],
  },
  {
    id: "plan_pro_monthly",
    tier: "pro",
    name: "Gói Chuyên Sâu Pro (Tháng)",
    tagline: "Mở khóa toàn bộ bài học nâng cao và kho đề thi 4 kỹ năng",
    priceVnd: 199000,
    originalPriceVnd: 299000,
    billingPeriod: "month",
    discountBadge: "Giảm 33%",
    isPopular: false,
    features: [
      "Mở khóa toàn bộ lộ trình: Đức A1-C2, HSK 1-9 & TOCFL Band A-C",
      "Không giới hạn số lượt thi thử Goethe, telc, TestDaF, HSK, TOCFL",
      "Hệ thống ôn tập từ vựng SRS thông minh KHÔNG GIỚI HẠN",
      "Chế độ học độc quyền: Thử Thách Phản Xạ 60s & Audio Shadowing Lab",
      "Chấm điểm bài viết & bài nói chi tiết với trợ lý thông minh",
      "Tải tài liệu PDF và audio mẫu giọng đọc bản ngữ",
    ],
  },
  {
    id: "plan_pro_yearly",
    tier: "pro",
    name: "Gói Chuyên Sâu Pro (Năm)",
    tagline: "Tiết kiệm tối đa - Cam kết đồng hành đến khi đỗ chứng chỉ",
    priceVnd: 1490000,
    originalPriceVnd: 2388000,
    billingPeriod: "year",
    discountBadge: "Tiết kiệm 38% 🔥",
    isPopular: true,
    features: [
      "Bao gồm TOÀN BỘ đặc quyền của Gói Pro (12 tháng sử dụng)",
      "Mở khóa toàn bộ đề thi thử mới cập nhật định kỳ hàng tuần",
      "Ưu tiên kết nối Trợ lý AI chữa bài viết và nhận xét phát âm",
      "Truy cập kho ngữ pháp chuyên sâu & cấu trúc câu điểm cao",
      "Huy hiệu 👑 Học Viên VIP nổi bật trên hệ thống",
      "Tặng cẩm nang mẹo làm bài thi Goethe B1/B2 & HSK 3/4/TOCFL",
    ],
  },
];

/**
 * Check whether a user has active Pro / VIP privileges
 * Super admins, admins, and teachers automatically receive Pro privileges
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
  if (user.isPremium === true) return true;
  if (user.subscriptionTier === "pro" || user.subscriptionTier === "vip") {
    // Check expiration date if specified
    if (user.subscriptionExpiresAt) {
      return new Date(user.subscriptionExpiresAt).getTime() > Date.now();
    }
    return true;
  }
  return false;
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

