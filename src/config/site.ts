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

export const siteConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME || "ChMany",
  title: "ChMany - Nền Tảng Học & Luyện Thi Tiếng Đức & Tiếng Trung Hàng Đầu",
  description:
    "Hệ thống học tiếng Đức (A1-C2, Goethe, telc) và tiếng Trung (HSK 1-9, TOCFL 1-6) chuẩn quốc tế. Lộ trình khoa học, từ vựng thông minh SRS, phản xạ 60s, shadowing bản xứ và luyện thi 4 kỹ năng.",
  logo: "/images/logo.png",
  logoIcon: "/images/logo-icon.png",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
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
          id: "hsk",
          name: "Kỳ Thi Năng Lực Hán Ngữ (HSK 3.0)",
          levels: ["HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5", "HSK 6", "HSK 7-9"],
          descriptionVi: "Kỳ thi tiêu chuẩn hóa đánh giá năng lực tiếng Hán của Trung Quốc.",
        },
        {
          id: "tocfl",
          name: "Kỳ Thi Năng Lực Hoa Ngữ (TOCFL)",
          levels: ["Band A (1-2)", "Band B (3-4)", "Band C (5-6)"],
          descriptionVi: "Kỳ thi chuẩn hóa tiếng Hoa của Đài Loan, hỗ trợ cả Phồn thể và Giản thể.",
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
      { title: "Tổng quan", href: "/dashboard", icon: "LayoutDashboard" },
      { title: "Lộ trình học", href: "/learn", icon: "GraduationCap" },
      { title: "Khoá học & Bài học", href: "/courses", icon: "BookOpen" },
      { title: "Từ vựng thông minh", href: "/vocabulary", icon: "Sparkles" },
      { title: "Thử Thách Phản Xạ 60s", href: "/speed-quiz", icon: "Zap" },
      { title: "Phòng Luyện Shadowing", href: "/shadowing", icon: "Volume2" },
      { title: "Ngữ pháp chuyên sâu", href: "/grammar", icon: "FileText" },
      { title: "Luyện Nghe", href: "/listening", icon: "Headphones" },
      { title: "Luyện Đọc", href: "/reading", icon: "BookMarked" },
      { title: "Luyện Viết", href: "/writing", icon: "PenTool" },
      { title: "Luyện Nói", href: "/speaking", icon: "Mic" },
      { title: "Thi thử Mock Exam", href: "/exams", icon: "Award" },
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

