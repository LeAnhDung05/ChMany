import type { Course, ProficiencyLevel } from "@/types";

// ==========================================
// 1. PROFICIENCY LEVELS
// ==========================================
export const SEED_LEVELS: ProficiencyLevel[] = [
  // German CEFR
  {
    id: "de_a1",
    frameworkId: "cefr",
    levelCode: "A1",
    titleVi: "Cấp độ A1 - Mới bắt đầu (Start Deutsch 1)",
    descriptionVi: "Hiểu và sử dụng các cấu trúc quen thuộc hàng ngày, chào hỏi, giới thiệu bản thân, hỏi đường và mua sắm cơ bản.",
    orderIndex: 1,
    estimatedStudyHours: 80,
  },
  {
    id: "de_a2",
    frameworkId: "cefr",
    levelCode: "A2",
    titleVi: "Cấp độ A2 - Sơ cấp (Start Deutsch 2 / telc A2)",
    descriptionVi: "Giao tiếp trong các tình huống thường nhật: công việc, nhà ở, khám bệnh, quá khứ (Perfekt) và mệnh đề phụ.",
    orderIndex: 2,
    estimatedStudyHours: 120,
  },
  {
    id: "de_b1",
    frameworkId: "cefr",
    levelCode: "B1",
    titleVi: "Cấp độ B1 - Trung cấp (Zertifikat B1)",
    descriptionVi: "Diễn đạt các chủ đề quen thuộc, kinh nghiệm, ước mơ, chuẩn bị du học nghề (Ausbildung) tại CHLB Đức.",
    orderIndex: 3,
    estimatedStudyHours: 180,
  },
  {
    id: "de_b2",
    frameworkId: "cefr",
    levelCode: "B2",
    titleVi: "Cấp độ B2 - Trung cao cấp (Zertifikat B2)",
    descriptionVi: "Hiểu nội dung chính của các văn bản phức tạp, trao đổi trôi chảy tự nhiên với người bản xứ trong công việc.",
    orderIndex: 4,
    estimatedStudyHours: 240,
  },
  {
    id: "de_c1",
    frameworkId: "cefr",
    levelCode: "C1",
    titleVi: "Cấp độ C1 - Cao cấp",
    descriptionVi: "Sử dụng tiếng Đức linh hoạt trong học thuật, đại học Đức và nghiên cứu chuyên sâu.",
    orderIndex: 5,
    estimatedStudyHours: 300,
  },
  {
    id: "de_c2",
    frameworkId: "cefr",
    levelCode: "C2",
    titleVi: "Cấp độ C2 - Thành thạo",
    descriptionVi: "Thấu hiểu mọi thứ nghe và đọc một cách dễ dàng, diễn đạt chuẩn xác như người bản xứ.",
    orderIndex: 6,
    estimatedStudyHours: 350,
  },

  // Chinese HSK legacy 2.0 course framework. HSK 3.0 content is not published here.
  {
    id: "zh_hsk1",
    frameworkId: "hsk_legacy",
    levelCode: "HSK 1",
    titleVi: "Cấp độ HSK truyền thống 1 - Nhập môn",
    descriptionVi: "Nắm vững Pinyin, 150 từ vựng thông dụng theo khung HSK truyền thống, chào hỏi, chữ số, hỏi giờ và mua sắm cơ bản.",
    orderIndex: 1,
    estimatedStudyHours: 60,
  },
  {
    id: "zh_hsk2",
    frameworkId: "hsk_legacy",
    levelCode: "HSK 2",
    titleVi: "Cấp độ HSK 2 - Sơ cấp",
    descriptionVi: "Nắm vững 300 từ vựng và ngữ pháp câu chữ 比, liên từ 因为...所以, giao tiếp đời sống và đi lại thuận tiện.",
    orderIndex: 2,
    estimatedStudyHours: 100,
  },
  {
    id: "zh_hsk3",
    frameworkId: "hsk_legacy",
    levelCode: "HSK 3",
    titleVi: "Cấp độ HSK 3 - Trung cấp",
    descriptionVi: "Hoàn thành các nhiệm vụ giao tiếp cơ bản trong học tập, công việc và du lịch tại Trung Quốc.",
    orderIndex: 3,
    estimatedStudyHours: 150,
  },
  {
    id: "zh_hsk4",
    frameworkId: "hsk_legacy",
    levelCode: "HSK 4",
    titleVi: "Cấp độ HSK 4 - Trung cao cấp",
    descriptionVi: "Thảo luận về các chủ đề tương đối rộng, giao tiếp lưu loát với người bản ngữ.",
    orderIndex: 4,
    estimatedStudyHours: 220,
  },
  {
    id: "zh_hsk5",
    frameworkId: "hsk_legacy",
    levelCode: "HSK 5",
    titleVi: "Cấp độ HSK 5 - Nâng cao",
    descriptionVi: "Đọc báo chí, tạp chí tiếng Trung, thưởng thức phim ảnh và phát biểu trôi chảy.",
    orderIndex: 5,
    estimatedStudyHours: 300,
  },
  {
    id: "zh_hsk6",
    frameworkId: "hsk_legacy",
    levelCode: "HSK 6",
    titleVi: "Cấp độ HSK 6 - Tinh thông",
    descriptionVi: "Dễ dàng hiểu và biểu đạt ý kiến bằng văn bản hoặc lời nói trong môi trường học thuật chuyên nghiệp.",
    orderIndex: 6,
    estimatedStudyHours: 400,
  },

  // Chinese TOCFL
  {
    id: "zh_tocfl1",
    frameworkId: "tocfl",
    levelCode: "Band A (Level 1-2)",
    titleVi: "TOCFL Band A - Cơ bản (Level 1 & 2)",
    descriptionVi: "Chứng chỉ tiếng Hoa Đài Loan cấp độ nhập môn, giao tiếp đời thường, hệ thống chữ Phồn thể và từ ngữ địa phương Đài Loan.",
    orderIndex: 1,
    estimatedStudyHours: 0,
  },
  {
    id: "zh_tocfl2",
    frameworkId: "tocfl",
    levelCode: "Band B (Level 3-4)",
    titleVi: "TOCFL Band B - Độc lập (Level 3 & 4)",
    descriptionVi: "Đủ điều kiện xin học bổng và visa du học đại học tại các trường Đại học Đài Loan.",
    orderIndex: 2,
    estimatedStudyHours: 250,
  },
  {
    id: "zh_tocfl3",
    frameworkId: "tocfl",
    levelCode: "Band C (Level 5-6)",
    titleVi: "TOCFL Band C - Lưu loát (Level 5 & 6)",
    descriptionVi: "Năng lực ngôn ngữ cao nhất, làm việc chuyên nghiệp và học sau đại học tại Đài Loan.",
    orderIndex: 3,
    estimatedStudyHours: 450,
  },
];

// ==========================================
// 2. COURSES
// ==========================================
export const SEED_COURSES: Course[] = [
  // German A1
  {
    id: "course_de_a1_intro",
    levelId: "de_a1",
    languageCode: "de",
    titleVi: "Tiếng Đức A1.1: Bắt Đầu Chinh Phục Ngôn Ngữ Đức",
    descriptionVi: "Học phát âm chuẩn bảng chữ cái, quy tắc danh từ der/die/das, số đếm, gia đình, sở thích và động từ tách.",
    orderIndex: 1,
    isPublished: true,
    totalLessons: 6,
    completedLessons: 0,
  },
  {
    id: "course_de_a1_life",
    levelId: "de_a1",
    languageCode: "de",
    titleVi: "Tiếng Đức A1.2: Đời Sống Hàng Ngày & Mua Sắm",
    descriptionVi: "Giao dịch tại siêu thị, mua sắm quần áo (Dativ), gọi món tại nhà hàng Đức, hỏi giờ, lịch hẹn và mua vé tàu DB.",
    orderIndex: 2,
    isPublished: true,
    totalLessons: 6,
    completedLessons: 0,
  },
  // German A2
  {
    id: "course_de_a2_daily",
    levelId: "de_a2",
    languageCode: "de",
    titleVi: "Tiếng Đức A2.1: Nhà Ở, Giới Từ 2 Cách & Sức Khỏe",
    descriptionVi: "Khám phá từ vựng nội thất, làm chủ Wechselpräpositionen (Akkusativ/Dativ), động từ phản thân, khám bệnh và lời khuyên với Modalverben.",
    orderIndex: 3,
    isPublished: true,
    totalLessons: 5,
    completedLessons: 0,
  },
  {
    id: "course_de_a2_career",
    levelId: "de_a2",
    languageCode: "de",
    titleVi: "Tiếng Đức A2.2: Công Việc, Thì Quá Khứ & Kỷ Niệm",
    descriptionVi: "Sử dụng thành thạo thì quá khứ hoàn thành Perfekt, mệnh đề nguyên nhân với weil, nhượng bộ với obwohl và giao tiếp công sở.",
    orderIndex: 4,
    isPublished: true,
    totalLessons: 5,
    completedLessons: 0,
  },

  // Chinese HSK 1
  {
    id: "course_zh_hsk1_basics",
    levelId: "zh_hsk1",
    languageCode: "zh",
    titleVi: "Hán Ngữ HSK 1: Nhập Môn Phát Âm, Pinyin & 150 Từ Vựng Cốt Lõi",
    descriptionVi: "Pinyin, 4 thanh điệu chuẩn Bắc Kinh, nét bút, chào hỏi, chữ số, giờ giấc, động từ năng nguyện 会/能 và lượng từ cơ bản.",
    orderIndex: 1,
    isPublished: true,
    totalLessons: 5,
    completedLessons: 0,
  },
  // Chinese HSK 2
  {
    id: "course_zh_hsk2_elementary",
    levelId: "zh_hsk2",
    languageCode: "zh",
    titleVi: "Hán Ngữ HSK 2: Giao Tiếp Đời Sống, Thời Tiết & Đi Lại",
    descriptionVi: "Cấu trúc câu so sánh chữ 比, liên từ 因为...所以, khám bệnh, trợ từ động thái 过 và 300 từ vựng thực tế.",
    orderIndex: 2,
    isPublished: true,
    totalLessons: 5,
    completedLessons: 0,
  },

  // Chinese TOCFL Band A
  {
    id: "course_zh_tocfl_band_a",
    levelId: "zh_tocfl1",
    languageCode: "zh",
    titleVi: "TOCFL Band A (Level 1): Tiếng Hoa Đời Sống & Du Học Đài Loan",
    descriptionVi: "Luyện nghe đọc chuẩn giọng Đài Loan, hệ thống chữ Phồn thể, xe điện ngầm MRT (捷運), thẻ EasyCard (悠遊卡), chợ đêm và thuê nhà.",
    orderIndex: 1,
    isPublished: true,
    totalLessons: 5,
    completedLessons: 0,
  },

  // ==========================================
  // ADVANCED PRO COURSES (GERMAN B1, B2 & CHINESE HSK 3, 4, TOCFL BAND B)
  // ==========================================
  // German B1 (Pro)
  {
    id: "course_de_b1_ausbildung",
    levelId: "de_b1",
    languageCode: "de",
    titleVi: "Tiếng Đức B1: Du Học Nghề (Ausbildung) & Giao Tiếp Độc Lập",
    descriptionVi: "Học viết CV Lebenslauf, phỏng vấn xin học nghề, làm chủ thể bị động Passiv và giả định cách Konjunktiv II.",
    orderIndex: 5,
    isPublished: true,
    isPro: true,
    totalLessons: 3,
    completedLessons: 0,
  },
  // German B2 (Pro)
  {
    id: "course_de_b2_professional",
    levelId: "de_b2",
    languageCode: "de",
    titleVi: "Tiếng Đức B2: Thuyết Trình Công Sở & Phân Tích Chuyên Sâu",
    descriptionVi: "Diễn đạt quan điểm học thuật, liên từ kép hai vế, viết email đàm phán thương mại và đọc hiểu báo chí Đức.",
    orderIndex: 6,
    isPublished: true,
    isPro: true,
    totalLessons: 2,
    completedLessons: 0,
  },
  // Chinese HSK 3 (Pro)
  {
    id: "course_zh_hsk3_intermediate",
    levelId: "zh_hsk3",
    languageCode: "zh",
    titleVi: "Hán Ngữ HSK 3: Giao Tiếp Trung Cấp, Lịch Trình & Đi Lại",
    descriptionVi: "Nắm vững 600 từ vựng cốt lõi, thành thạo câu chữ 把 (把字句), trợ từ động thái 过/着 và tự tin du lịch.",
    orderIndex: 3,
    isPublished: true,
    isPro: true,
    totalLessons: 2,
    completedLessons: 0,
  },
  // Chinese HSK 4 (Pro)
  {
    id: "course_zh_hsk4_upper",
    levelId: "zh_hsk4",
    languageCode: "zh",
    titleVi: "Hán Ngữ HSK 4: Đọc Hiểu Báo Chí & Đời Sống Xã Hội",
    descriptionVi: "Làm chủ 1200 từ vựng nâng cao, câu chữ 被 (被字句), cấu trúc 不仅...而且... và kỹ năng thảo luận chuyên đề.",
    orderIndex: 4,
    isPublished: true,
    isPro: true,
    totalLessons: 1,
    completedLessons: 0,
  },
  // Chinese TOCFL Band B (Pro)
  {
    id: "course_zh_tocfl_band_b",
    levelId: "zh_tocfl2",
    languageCode: "zh",
    titleVi: "TOCFL Band B (Level 3-4): Học Thuật & Du Học Đại Học Đài Loan",
    descriptionVi: "Chữ Hán Phồn thể học thuật, đăng ký môn học (選課), phỏng vấn học bổng (獎學金) và giao tiếp đại học Đài Loan.",
    orderIndex: 2,
    isPublished: true,
    isPro: true,
    totalLessons: 1,
    completedLessons: 0,
  },
];

