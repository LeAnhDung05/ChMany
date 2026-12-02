export interface LanguageMeta {
  code: "de" | "zh";
  nameVi: string;
  nameNative: string;
  flag: string;
  badgeColor: string;
  frameworks: {
    id: string;
    name: string;
    levels: string[];
    descriptionVi: string;
  }[];
  examTracks: {
    id: string;
    name: string;
    descriptionVi: string;
    levels: string[];
  }[];
}

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL;
  if (explicit?.trim()) {
    return explicit.trim().replace(/\/+$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim().replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }
  if (process.env.VERCEL_URL?.trim()) {
    return `https://${process.env.VERCEL_URL.trim().replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }
  return process.env.NODE_ENV === "production"
    ? "https://chmany.vercel.app"
    : "http://localhost:3000";
}

export const siteConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME || "ChMany",
  title: "ChMany - Học tiếng Đức và tiếng Trung",
  description:
    "Nền tảng học và luyện tập tiếng Đức, tiếng Trung với nội dung hiện có theo từng khóa và cấp độ.",
  logo: "/images/logo.png",
  logoIcon: "/images/logo-icon.png",
  url: resolveSiteUrl(),
  defaultLocale: "vi",
  languages: [
    {
      code: "de" as const,
      nameVi: "Tiếng Đức",
      nameNative: "Deutsch",
      flag: "🇩🇪",
      badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
      frameworks: [
        {
          id: "cefr",
          name: "Khung Tham Chiếu Châu Âu (CEFR)",
          levels: ["A1", "A2", "B1", "B2", "C1", "C2"],
          descriptionVi: "Chuẩn trình độ ngôn ngữ phổ biến nhất tại Đức, Áo và Thụy Sĩ.",
        },
      ],
      examTracks: [
        {
          id: "goethe",
          name: "Goethe-Zertifikat",
          descriptionVi: "Chứng chỉ tiếng Đức chính thức của Viện Goethe.",
          levels: ["A1", "A2", "B1", "B2", "C1", "C2"],
        },
        {
          id: "telc",
          name: "telc Deutsch",
          descriptionVi: "Chứng chỉ chuẩn hoá của tổ chức The European Language Certificates.",
          levels: ["A1", "A2", "B1", "B2", "C1", "C2"],
        },
        {
          id: "osd",
          name: "ÖSD",
          descriptionVi: "Chứng chỉ tiếng Đức của Áo (Österreichisches Sprachdiplom Deutsch).",
          levels: ["A1", "A2", "B1", "B2", "C1"],
        },
        {
          id: "testdaf",
          name: "TestDaF",
          descriptionVi: "Kỳ thi tiếng Đức dành cho du học sinh đại học tại Đức (TDN 3, 4, 5).",
          levels: ["B2", "C1"],
        },
      ],
    },
    {
      code: "zh" as const,
      nameVi: "Tiếng Trung",
      nameNative: "中文",
      flag: "🇨🇳",
      badgeColor: "bg-red-100 text-red-800 border-red-300",
      frameworks: [
        {
          id: "hsk_legacy",
          name: "Kỳ Thi Năng Lực Hán Ngữ (HSK truyền thống 2.0)",
          levels: ["HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5", "HSK 6"],
          descriptionVi:
            "Khung HSK 2.0 truyền thống với khóa học & bài luyện đã xuất bản cho HSK 1–4.",
        },
        {
          id: "hsk_3_0",
          name: "HSK 3.0 Chuẩn Mới (Từ vựng đã xuất bản · Bài học xem trước)",
          levels: ["1", "2", "3", "4", "5", "6", "7-9"],
          descriptionVi:
            "Kho từ vựng chuẩn HSK 3.0 đã chuẩn hóa thanh điệu (cấp 1–2) cùng bản xem trước bài học đang thẩm định.",
        },
        {
          id: "tocfl",
          name: "Kỳ Thi Năng Lực Hoa Ngữ (TOCFL)",
          levels: ["Band A (1-2)", "Band B (3-4)", "Band C (5-6)"],
          descriptionVi:
            "Kỳ thi chuẩn hóa tiếng Hoa của Đài Loan, hỗ trợ cả Phồn thể và Giản thể.",
        },
      ],
      examTracks: [
        {
          id: "hsk_standard",
          name: "Đề Thi Mô Phỏng HSK",
          descriptionVi: "Đề thi thử định dạng HSK 1 - 6 với đầy đủ Nghe, Đọc, Viết.",
          levels: ["HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5", "HSK 6"],
        },
        {
          id: "tocfl_standard",
          name: "Đề Thi Mô Phỏng TOCFL",
          descriptionVi: "Đề thi thử chứng chỉ TOCFL theo chuẩn Đài Loan (Band A, B, C).",
          levels: ["Band A", "Band B", "Band C"],
        },
      ],
    },
  ],
  nav: {
    main: [
      { title: "Trang chủ", href: "/" },
      { title: "Lộ trình học", href: "/learn" },
      { title: "Đề thi thử", href: "/exams" },
      { title: "Từ vựng (SRS)", href: "/vocabulary" },
      { title: "Phản xạ 60s", href: "/speed-quiz" },
      { title: "Shadowing", href: "/shadowing" },
      { title: "Bảng giá", href: "/pricing" },
    ],
    student: [
      { title: "Bàn học tổng quan", href: "/dashboard", icon: "LayoutDashboard" },
      { title: "Học hôm nay (20p)", href: "/learning-loop", icon: "Sparkles" },
      { title: "Nhập môn từ số 0", href: "/beginner", icon: "Compass" },
      { title: "Lộ trình học", href: "/learn", icon: "GraduationCap" },
      { title: "Khóa học & Bài học", href: "/courses", icon: "BookOpen" },
      { title: "Từ vựng thông minh (SRS)", href: "/vocabulary", icon: "Sparkles" },
      { title: "Trung tâm Luyện tập", href: "/practice", icon: "ListChecks" },
      { title: "Truyện song ngữ", href: "/stories", icon: "BookMarked" },
      { title: "Ngữ pháp chuyên sâu", href: "/grammar", icon: "FileText" },
      { title: "Công cụ tra cứu", href: "/tools", icon: "Wrench" },
      { title: "Luyện Nghe", href: "/listening", icon: "Headphones" },
      { title: "Luyện Đọc", href: "/reading", icon: "BookMarked" },
      { title: "Luyện Viết", href: "/writing", icon: "PenTool" },
      { title: "Luyện Nói", href: "/speaking", icon: "Mic" },
      { title: "Phòng luyện Shadowing", href: "/shadowing", icon: "Volume2" },
      { title: "Phản xạ từ vựng 60s", href: "/speed-quiz", icon: "Zap" },
      { title: "Thi thử Mock Exam", href: "/exams", icon: "Award" },
      { title: "Kế hoạch học tập", href: "/study-plan", icon: "Target" },
      { title: "Bảng xếp hạng", href: "/leaderboard", icon: "Trophy" },
      { title: "Lịch sử thi", href: "/exam-history", icon: "History" },
      { title: "Phân tích & Tiến độ", href: "/analytics", icon: "BarChart3" },
      { title: "Thành tích & Streak", href: "/progress", icon: "Flame" },
      { title: "Cài đặt tài khoản", href: "/profile", icon: "User" },
    ],
    admin: [
      { title: "Bảng điều khiển", href: "/admin/dashboard", icon: "LayoutDashboard" },
      { title: "Quản lý khoá học", href: "/admin/courses", icon: "BookOpen" },
      { title: "Kho từ vựng", href: "/admin/vocabulary", icon: "Layers" },
      { title: "Chuyên đề ngữ pháp", href: "/admin/grammar", icon: "FileText" },
      { title: "Ngân hàng câu hỏi", href: "/admin/exercises", icon: "HelpCircle" },
      { title: "Quản lý đề thi", href: "/admin/exams", icon: "Award" },
      { title: "Quản lý học viên", href: "/admin/users", icon: "Users" },
      { title: "Kho media", href: "/admin/media", icon: "Image" },
      { title: "Nhật ký hệ thống", href: "/admin/audit-logs", icon: "ShieldCheck" },
    ],
  },
};

