import type { LanguageCode, QuestionSkill } from "@/types";

export interface ExamRubricCriterion {
  key: string;
  criterionVi: string;
  maxPoints: number;
  descriptionVi: string;
}

export interface OfficialExamSectionSpec {
  skill: QuestionSkill;
  labelVi: string;
  officialDurationMinutes: number;
  officialPartsCount: number;
  officialQuestionRange: string;
  maxListenPerAudio?: number;
  notesVi: string;
}

export interface OfficialExamBlueprint {
  id: string;
  languageCode: LanguageCode;
  frameworkId: "goethe" | "telc" | "hsk_legacy" | "hsk_3_0" | "tocfl";
  frameworkDisplayVi: string;
  versionLabel: string;
  levelCode: string;
  officialNameVi: string;
  totalOfficialMinutes: number;
  officialTotalScore: number;
  officialPassingScore: number;
  passingRuleVi: string;
  isModular: boolean;
  audioSpeedLockedInExam: boolean;
  sections: OfficialExamSectionSpec[];
}

export const AI_EVALUATION_DISCLAIMER_VI =
  "Lưu ý quan trọng: Điểm số và nhận xét do AI đánh giá cho phần Viết (Schreiben / 写作) và Nói (Sprechen / 口语) chỉ mang tính tham khảo học tập, không phải kết quả chính thức của Goethe-Institut, telc, Hanban/CLEC (HSK) hay SC-TOP (TOCFL).";

export const WRITING_RUBRIC_CRITERIA: ExamRubricCriterion[] = [
  {
    key: "task_fulfillment",
    criterionVi: "Mức độ hoàn thành yêu cầu đề bài (Aufgabenbewältigung / 任务完成度)",
    maxPoints: 20,
    descriptionVi: "Trả lời đủ tất cả các ý yêu cầu, đúng mục đích giao tiếp và độ dài quy định.",
  },
  {
    key: "content_depth",
    criterionVi: "Nội dung & lập luận (Inhalt / 内容充实度)",
    maxPoints: 20,
    descriptionVi: "Lập luận rõ ràng, ví dụ thuyết phục, phù hợp ngữ cảnh và cấp độ mục tiêu.",
  },
  {
    key: "coherence",
    criterionVi: "Bố cục & tính mạch lạc (Kohärenz / 结构连贯)",
    maxPoints: 15,
    descriptionVi: "Mở bài – thân bài – kết bài rõ ràng, dùng liên từ nối mạch lạc.",
  },
  {
    key: "grammar",
    criterionVi: "Ngữ pháp & cấu trúc câu (Strukturen / 语法结构)",
    maxPoints: 20,
    descriptionVi: "Đa dạng cấu trúc câu, trật tự từ chính xác, ít lỗi chia động từ / giới từ.",
  },
  {
    key: "vocabulary",
    criterionVi: "Vốn từ vựng & sắc thái (Wortschatz / 词汇运用)",
    maxPoints: 15,
    descriptionVi: "Dùng đúng từ theo chủ đề, collocation tự nhiên, tránh lặp từ đơn điệu.",
  },
  {
    key: "orthography",
    criterionVi: "Chính tả & hình thức chữ viết (Orthografie / 书写规范)",
    maxPoints: 10,
    descriptionVi: "Đúng chữ hoa/Umlaut/ß (Đức) hoặc đúng nét/chữ Hán Giản-Phồn & dấu câu (Trung).",
  },
];

export const SPEAKING_RUBRIC_CRITERIA: ExamRubricCriterion[] = [
  {
    key: "task_completion",
    criterionVi: "Hoàn thành nhiệm vụ nói (Erfüllung / 任务完成)",
    maxPoints: 20,
    descriptionVi: "Bao quát trọn vẹn câu hỏi, tình huống đóng vai hoặc chủ đề thuyết trình.",
  },
  {
    key: "pronunciation",
    criterionVi: "Phát âm & thanh điệu (Aussprache / 语音语调)",
    maxPoints: 20,
    descriptionVi: "Phát âm rõ Umlaut/phụ âm cuối (Đức) hoặc chuẩn 4 thanh điệu + bật hơi (Trung).",
  },
  {
    key: "fluency",
    criterionVi: "Độ trôi chảy & nhịp điệu (Flüssigkeit / 流利度)",
    maxPoints: 15,
    descriptionVi: "Nói tự nhiên, ngắt nghỉ hợp lý, hạn chế ngập ngừng kéo dài.",
  },
  {
    key: "vocabulary",
    criterionVi: "Vốn từ giao tiếp (Wortschatz / 词汇丰富度)",
    maxPoints: 15,
    descriptionVi: "Dùng từ vựng và mẫu câu (Redemittel) phù hợp cấp độ.",
  },
  {
    key: "grammar",
    criterionVi: "Độ chính xác ngữ pháp (Grammatik / 语法准确度)",
    maxPoints: 15,
    descriptionVi: "Chia động từ, trật tự câu và cấu trúc ngữ pháp chuẩn xác khi nói.",
  },
  {
    key: "interaction",
    criterionVi: "Khả năng tương tác & phản hồi (Interaktion / 交际互动)",
    maxPoints: 15,
    descriptionVi: "Biết đặt câu hỏi ngược, phản hồi ý đối phương và xử lý câu hỏi mở rộng.",
  },
];

/**
 * Official per-framework and per-level examination blueprints.
 * Strictly separates German Goethe A1-C2 / telc and Chinese HSK 2.0 vs HSK 3.0 vs TOCFL.
 */
export const OFFICIAL_EXAM_BLUEPRINTS: OfficialExamBlueprint[] = [
  // === GERMAN GOETHE A1 -> C2 ===
  {
    id: "bp_goethe_a1",
    languageCode: "de",
    frameworkId: "goethe",
    frameworkDisplayVi: "Goethe-Zertifikat",
    versionLabel: "Goethe-Institut (Start Deutsch 1)",
    levelCode: "A1",
    officialNameVi: "Goethe-Zertifikat A1: Start Deutsch 1",
    totalOfficialMinutes: 80,
    officialTotalScore: 100,
    officialPassingScore: 60,
    passingRuleVi: "Đạt tổng >= 60/100 điểm trên toàn bài thi 4 kỹ năng (thi gộp, không tách mô-đun).",
    isModular: false,
    audioSpeedLockedInExam: true,
    sections: [
      { skill: "listening", labelVi: "Hören (Nghe)", officialDurationMinutes: 20, officialPartsCount: 3, officialQuestionRange: "15 câu", maxListenPerAudio: 2, notesVi: "Teil 1 & 3 nghe 2 lần, Teil 2 thông báo nghe 1 lần." },
      { skill: "reading", labelVi: "Lesen (Đọc)", officialDurationMinutes: 25, officialPartsCount: 3, officialQuestionRange: "15 câu", notesVi: "Email ngắn, bảng chỉ dẫn, quảng cáo & thông báo công cộng." },
      { skill: "writing", labelVi: "Schreiben (Viết)", officialDurationMinutes: 20, officialPartsCount: 2, officialQuestionRange: "2 nhiệm vụ", notesVi: "Điền biểu mẫu + viết email/tin nhắn ngắn khoảng 30 từ." },
      { skill: "speaking", labelVi: "Sprechen (Nói)", officialDurationMinutes: 15, officialPartsCount: 3, officialQuestionRange: "3 phần", notesVi: "Tự giới thiệu, hỏi-đáp theo thẻ chủ đề, đưa lời đề nghị." },
    ],
  },
  {
    id: "bp_goethe_a2",
    languageCode: "de",
    frameworkId: "goethe",
    frameworkDisplayVi: "Goethe-Zertifikat",
    versionLabel: "Goethe-Institut A2 (2016+)",
    levelCode: "A2",
    officialNameVi: "Goethe-Zertifikat A2",
    totalOfficialMinutes: 105,
    officialTotalScore: 100,
    officialPassingScore: 60,
    passingRuleVi: "Đạt >= 60/100 điểm tổng, trong đó tối thiểu 45/75 ở bài viết-nghe-đọc và 15/25 ở phần Nói.",
    isModular: false,
    audioSpeedLockedInExam: true,
    sections: [
      { skill: "reading", labelVi: "Lesen (Đọc)", officialDurationMinutes: 30, officialPartsCount: 4, officialQuestionRange: "20 câu", notesVi: "Bài báo ngắn, bảng hướng dẫn tòa nhà, email & quảng cáo." },
      { skill: "listening", labelVi: "Hören (Nghe)", officialDurationMinutes: 30, officialPartsCount: 4, officialQuestionRange: "20 câu", maxListenPerAudio: 2, notesVi: "Tin nhắn thoại, hội thoại đời sống, phỏng vấn radio." },
      { skill: "writing", labelVi: "Schreiben (Viết)", officialDurationMinutes: 30, officialPartsCount: 2, officialQuestionRange: "2 nhiệm vụ", notesVi: "Tin nhắn SMS/email thân mật (30–40 từ) & email bán trang trọng." },
      { skill: "speaking", labelVi: "Sprechen (Nói)", officialDurationMinutes: 15, officialPartsCount: 3, officialQuestionRange: "3 phần", notesVi: "Hỏi thông tin cá nhân, kể về đời sống, cùng lên lịch hẹn." },
    ],
  },
  {
    id: "bp_goethe_b1",
    languageCode: "de",
    frameworkId: "goethe",
    frameworkDisplayVi: "Goethe-Zertifikat",
    versionLabel: "Goethe-Institut B1 (Modular)",
    levelCode: "B1",
    officialNameVi: "Goethe-Zertifikat B1 (4 Mô-đun độc lập)",
    totalOfficialMinutes: 180,
    officialTotalScore: 400,
    officialPassingScore: 240,
    passingRuleVi: "Hỗ trợ thi toàn bộ hoặc từng mô-đun; mỗi mô-đun cần đạt >= 60/100 điểm.",
    isModular: true,
    audioSpeedLockedInExam: true,
    sections: [
      { skill: "reading", labelVi: "Lesen (Đọc)", officialDurationMinutes: 65, officialPartsCount: 5, officialQuestionRange: "30 câu", notesVi: "Blog, báo chí, quảng cáo ghép nối, ý kiến độc giả, nội quy." },
      { skill: "listening", labelVi: "Hören (Nghe)", officialDurationMinutes: 40, officialPartsCount: 4, officialQuestionRange: "30 câu", maxListenPerAudio: 2, notesVi: "Tin nhắn thoại, thuyết minh bảo tàng, hội thoại, tọa đàm." },
      { skill: "writing", labelVi: "Schreiben (Viết)", officialDurationMinutes: 60, officialPartsCount: 3, officialQuestionRange: "3 nhiệm vụ", notesVi: "Email cá nhân (~80 từ), bình luận diễn đàn (~80 từ), email trang trọng (~40 từ)." },
      { skill: "speaking", labelVi: "Sprechen (Nói)", officialDurationMinutes: 15, officialPartsCount: 3, officialQuestionRange: "3 phần", notesVi: "Cùng lên kế hoạch, thuyết trình chủ đề ngắn & phản hồi." },
    ],
  },
  {
    id: "bp_goethe_b2",
    languageCode: "de",
    frameworkId: "goethe",
    frameworkDisplayVi: "Goethe-Zertifikat",
    versionLabel: "Goethe-Institut B2 (2019 Modular)",
    levelCode: "B2",
    officialNameVi: "Goethe-Zertifikat B2 (4 Mô-đun độc lập)",
    totalOfficialMinutes: 195,
    officialTotalScore: 400,
    officialPassingScore: 240,
    passingRuleVi: "Hỗ trợ thi từng mô-đun độc lập; mỗi mô-đun cần đạt >= 60/100 điểm.",
    isModular: true,
    audioSpeedLockedInExam: true,
    sections: [
      { skill: "reading", labelVi: "Lesen (Đọc)", officialDurationMinutes: 65, officialPartsCount: 5, officialQuestionRange: "30 câu", notesVi: "Ý kiến diễn đàn, điền đoạn văn, bài báo chuyên đề, ghép tiêu đề, quy chế." },
      { skill: "listening", labelVi: "Hören (Nghe)", officialDurationMinutes: 40, officialPartsCount: 4, officialQuestionRange: "30 câu", maxListenPerAudio: 2, notesVi: "Podcast, phỏng vấn chuyên gia, thảo luận 3 người, bài giảng." },
      { skill: "writing", labelVi: "Schreiben (Viết)", officialDurationMinutes: 75, officialPartsCount: 2, officialQuestionRange: "2 nhiệm vụ", notesVi: "Bài viết diễn đàn nêu quan điểm (~150 từ) & email công sở trang trọng (~100 từ)." },
      { skill: "speaking", labelVi: "Sprechen (Nói)", officialDurationMinutes: 15, officialPartsCount: 2, officialQuestionRange: "2 phần", notesVi: "Thuyết trình so sánh phương án (4 phút) & tranh luận tìm thỏa hiệp." },
    ],
  },
  {
    id: "bp_goethe_c1",
    languageCode: "de",
    frameworkId: "goethe",
    frameworkDisplayVi: "Goethe-Zertifikat",
    versionLabel: "Goethe-Institut C1 (2024 Modular)",
    levelCode: "C1",
    officialNameVi: "Goethe-Zertifikat C1 (4 Mô-đun học thuật)",
    totalOfficialMinutes: 205,
    officialTotalScore: 400,
    officialPassingScore: 240,
    passingRuleVi: "Chuẩn mới 2024 tách 4 mô-đun độc lập; mỗi mô-đun đạt >= 60/100 điểm.",
    isModular: true,
    audioSpeedLockedInExam: true,
    sections: [
      { skill: "reading", labelVi: "Lesen (Đọc học thuật)", officialDurationMinutes: 65, officialPartsCount: 4, officialQuestionRange: "30 câu", notesVi: "Văn bản khoa học phổ thông, bài bình luận chuyên sâu & đối chiếu quan điểm." },
      { skill: "listening", labelVi: "Hören (Nghe học thuật)", officialDurationMinutes: 40, officialPartsCount: 4, officialQuestionRange: "30 câu", maxListenPerAudio: 2, notesVi: "Tọa đàm học thuật, phóng sự dài, bài giảng đại học." },
      { skill: "writing", labelVi: "Schreiben (Viết lập luận)", officialDurationMinutes: 75, officialPartsCount: 2, officialQuestionRange: "2 nhiệm vụ", notesVi: "Bài bình luận học thuật (~230 từ) & email phản hồi chuyên môn (~120 từ)." },
      { skill: "speaking", labelVi: "Sprechen (Thuyết trình & Phản biện)", officialDurationMinutes: 25, officialPartsCount: 2, officialQuestionRange: "2 phần", notesVi: "Thuyết trình phân tích chủ đề & tranh luận phản biện chuyên sâu." },
    ],
  },
  {
    id: "bp_goethe_c2",
    languageCode: "de",
    frameworkId: "goethe",
    frameworkDisplayVi: "Goethe-Zertifikat",
    versionLabel: "Goethe-Institut C2 (GDS Modular)",
    levelCode: "C2",
    officialNameVi: "Goethe-Zertifikat C2: Großes Deutsches Sprachdiplom",
    totalOfficialMinutes: 195,
    officialTotalScore: 400,
    officialPassingScore: 240,
    passingRuleVi: "4 mô-đun độc lập tương đương bậc đại học & giảng dạy tiếng Đức; đạt >= 60/100 mỗi mô-đun.",
    isModular: true,
    audioSpeedLockedInExam: true,
    sections: [
      { skill: "reading", labelVi: "Lesen (Đọc chuyên sâu)", officialDurationMinutes: 80, officialPartsCount: 4, officialQuestionRange: "30 câu", notesVi: "Văn bản báo chí phân tích, sắc thái hàm ý & liên kết diễn ngôn phức hợp." },
      { skill: "listening", labelVi: "Hören (Nghe chuyên sâu)", officialDurationMinutes: 35, officialPartsCount: 3, officialQuestionRange: "25 câu", maxListenPerAudio: 2, notesVi: "Bản tin tốc độ bản xứ, phỏng vấn chuyên gia & tranh luận trực tiếp." },
      { skill: "writing", labelVi: "Schreiben (Diễn đạt & Luận văn)", officialDurationMinutes: 80, officialPartsCount: 2, officialQuestionRange: "2 nhiệm vụ", notesVi: "Chuyển đổi phong cách câu học thuật & viết bài luận phân tích (~350 từ)." },
      { skill: "speaking", labelVi: "Sprechen (Thuyết trình & Biện luận)", officialDurationMinutes: 15, officialPartsCount: 2, officialQuestionRange: "2 phần", notesVi: "Phát biểu lập trường có cấu trúc & phản biện trực diện sắc bén." },
    ],
  },

  // === CHINESE HSK 2.0 (LEGACY 6-LEVEL) ===
  {
    id: "bp_hsk20_1",
    languageCode: "zh",
    frameworkId: "hsk_legacy",
    frameworkDisplayVi: "HSK 2.0 (6 cấp truyền thống)",
    versionLabel: "HSK 2.0 (Hanban/CTI)",
    levelCode: "HSK 1",
    officialNameVi: "HSK 2.0 – Cấp độ 1 (150 từ)",
    totalOfficialMinutes: 40,
    officialTotalScore: 200,
    officialPassingScore: 120,
    passingRuleVi: "Gồm Nghe (100đ) + Đọc (100đ), có Pinyin đi kèm; đạt tổng >= 120/200 điểm.",
    isModular: false,
    audioSpeedLockedInExam: true,
    sections: [
      { skill: "listening", labelVi: "听力 (Nghe)", officialDurationMinutes: 15, officialPartsCount: 4, officialQuestionRange: "20 câu", maxListenPerAudio: 2, notesVi: "Nghe từ/câu/hội thoại ngắn (mỗi câu nghe 2 lần)." },
      { skill: "reading", labelVi: "阅读 (Đọc)", officialDurationMinutes: 17, officialPartsCount: 4, officialQuestionRange: "20 câu", notesVi: "Nhận diện chữ Hán + Pinyin, ghép tranh, ghép câu." },
    ],
  },
  {
    id: "bp_hsk20_2",
    languageCode: "zh",
    frameworkId: "hsk_legacy",
    frameworkDisplayVi: "HSK 2.0 (6 cấp truyền thống)",
    versionLabel: "HSK 2.0 (Hanban/CTI)",
    levelCode: "HSK 2",
    officialNameVi: "HSK 2.0 – Cấp độ 2 (300 từ)",
    totalOfficialMinutes: 55,
    officialTotalScore: 200,
    officialPassingScore: 120,
    passingRuleVi: "Gồm Nghe (100đ) + Đọc (100đ), có Pinyin; đạt tổng >= 120/200 điểm.",
    isModular: false,
    audioSpeedLockedInExam: true,
    sections: [
      { skill: "listening", labelVi: "听力 (Nghe)", officialDurationMinutes: 25, officialPartsCount: 4, officialQuestionRange: "35 câu", maxListenPerAudio: 2, notesVi: "Hội thoại 2–4 lượt, mỗi câu nghe 2 lần." },
      { skill: "reading", labelVi: "阅读 (Đọc)", officialDurationMinutes: 22, officialPartsCount: 4, officialQuestionRange: "25 câu", notesVi: "Điền từ vào câu, Đúng/Sai, ghép hội thoại." },
    ],
  },
  {
    id: "bp_hsk20_3",
    languageCode: "zh",
    frameworkId: "hsk_legacy",
    frameworkDisplayVi: "HSK 2.0 (6 cấp truyền thống)",
    versionLabel: "HSK 2.0 (Hanban/CTI)",
    levelCode: "HSK 3",
    officialNameVi: "HSK 2.0 – Cấp độ 3 (600 từ)",
    totalOfficialMinutes: 90,
    officialTotalScore: 300,
    officialPassingScore: 180,
    passingRuleVi: "Bỏ Pinyin; gồm Nghe (100đ) + Đọc (100đ) + Viết (100đ). Đạt >= 180/300 điểm.",
    isModular: false,
    audioSpeedLockedInExam: true,
    sections: [
      { skill: "listening", labelVi: "听力 (Nghe)", officialDurationMinutes: 35, officialPartsCount: 4, officialQuestionRange: "40 câu", maxListenPerAudio: 2, notesVi: "Hội thoại đời sống & đoạn thoại ngắn, nghe 2 lần." },
      { skill: "reading", labelVi: "阅读 (Đọc)", officialDurationMinutes: 30, officialPartsCount: 3, officialQuestionRange: "30 câu", notesVi: "Ghép câu, điền từ, đọc hiểu đoạn ngắn." },
      { skill: "writing", labelVi: "书写 (Viết)", officialDurationMinutes: 15, officialPartsCount: 2, officialQuestionRange: "10 câu", notesVi: "Sắp xếp từ thành câu + viết chữ Hán theo Pinyin." },
    ],
  },
  {
    id: "bp_hsk20_4",
    languageCode: "zh",
    frameworkId: "hsk_legacy",
    frameworkDisplayVi: "HSK 2.0 (6 cấp truyền thống)",
    versionLabel: "HSK 2.0 (Hanban/CTI)",
    levelCode: "HSK 4",
    officialNameVi: "HSK 2.0 – Cấp độ 4 (1.200 từ)",
    totalOfficialMinutes: 105,
    officialTotalScore: 300,
    officialPassingScore: 180,
    passingRuleVi: "Gồm Nghe (100đ) + Đọc (100đ) + Viết (100đ). Đạt >= 180/300 điểm.",
    isModular: false,
    audioSpeedLockedInExam: true,
    sections: [
      { skill: "listening", labelVi: "听力 (Nghe)", officialDurationMinutes: 30, officialPartsCount: 3, officialQuestionRange: "45 câu", maxListenPerAudio: 1, notesVi: "Nghe 1 lần duy nhất theo chuẩn HSK 4." },
      { skill: "reading", labelVi: "阅读 (Đọc)", officialDurationMinutes: 40, officialPartsCount: 3, officialQuestionRange: "40 câu", notesVi: "Điền từ, sắp xếp 3 câu thành đoạn, đọc hiểu chi tiết." },
      { skill: "writing", labelVi: "书写 (Viết)", officialDurationMinutes: 25, officialPartsCount: 2, officialQuestionRange: "15 câu", notesVi: "Sắp xếp câu (10 câu) + đặt câu theo tranh & từ gợi ý (5 câu)." },
    ],
  },
  {
    id: "bp_hsk20_5",
    languageCode: "zh",
    frameworkId: "hsk_legacy",
    frameworkDisplayVi: "HSK 2.0 (6 cấp truyền thống)",
    versionLabel: "HSK 2.0 (Hanban/CTI)",
    levelCode: "HSK 5",
    officialNameVi: "HSK 2.0 – Cấp độ 5 (2.500 từ)",
    totalOfficialMinutes: 125,
    officialTotalScore: 300,
    officialPassingScore: 180,
    passingRuleVi: "Gồm Nghe + Đọc + Viết đoạn văn 80 chữ; mốc khuyến nghị đạt >= 180/300 điểm.",
    isModular: false,
    audioSpeedLockedInExam: true,
    sections: [
      { skill: "listening", labelVi: "听力 (Nghe)", officialDurationMinutes: 30, officialPartsCount: 2, officialQuestionRange: "45 câu", maxListenPerAudio: 1, notesVi: "Hội thoại dài & đoạn văn xã hội (nghe 1 lần)." },
      { skill: "reading", labelVi: "阅读 (Đọc)", officialDurationMinutes: 45, officialPartsCount: 3, officialQuestionRange: "45 câu", notesVi: "Điền từ vào đoạn, chọn ý khớp, đọc báo chí dài." },
      { skill: "writing", labelVi: "书写 (Viết)", officialDurationMinutes: 40, officialPartsCount: 2, officialQuestionRange: "10 câu", notesVi: "Sắp xếp câu phức (8 câu) + viết 2 đoạn văn 80 chữ (từ khóa & tranh)." },
    ],
  },
  {
    id: "bp_hsk20_6",
    languageCode: "zh",
    frameworkId: "hsk_legacy",
    frameworkDisplayVi: "HSK 2.0 (6 cấp truyền thống)",
    versionLabel: "HSK 2.0 (Hanban/CTI)",
    levelCode: "HSK 6",
    officialNameVi: "HSK 2.0 – Cấp độ 6 (5.000 từ)",
    totalOfficialMinutes: 140,
    officialTotalScore: 300,
    officialPassingScore: 180,
    passingRuleVi: "Gồm Nghe + Đọc (có tìm câu sai ngữ pháp 病句) + Viết tóm tắt 400 chữ; đạt >= 180/300.",
    isModular: false,
    audioSpeedLockedInExam: true,
    sections: [
      { skill: "listening", labelVi: "听力 (Nghe)", officialDurationMinutes: 35, officialPartsCount: 3, officialQuestionRange: "50 câu", maxListenPerAudio: 1, notesVi: "Bản tin, phỏng vấn chuyên sâu & diễn văn (nghe 1 lần)." },
      { skill: "reading", labelVi: "阅读 (Đọc)", officialDurationMinutes: 50, officialPartsCount: 4, officialQuestionRange: "50 câu", notesVi: "Tìm câu sai ngữ pháp (语病), điền từ Hán-Việt, điền câu, đọc luận văn." },
      { skill: "writing", labelVi: "书写 (Tóm tắt văn bản)", officialDurationMinutes: 45, officialPartsCount: 1, officialQuestionRange: "1 bài tóm tắt", notesVi: "Đọc bài 1.000 chữ trong 10 phút, viết tóm tắt ~400 chữ trong 35 phút." },
    ],
  },

  // === CHINESE HSK 3.0 (NEW 9-LEVEL STANDARD — STRICTLY SEPARATED FROM HSK 2.0) ===
  {
    id: "bp_hsk30_1",
    languageCode: "zh",
    frameworkId: "hsk_3_0",
    frameworkDisplayVi: "HSK 3.0 (Chuẩn mới 9 cấp)",
    versionLabel: "HSK 3.0 (Tiêu chuẩn 3 bậc 9 cấp)",
    levelCode: "HSK 1",
    officialNameVi: "HSK 3.0 – Bậc Sơ đẳng Cấp 1 (500 từ + Nói cơ bản)",
    totalOfficialMinutes: 55,
    officialTotalScore: 300,
    officialPassingScore: 180,
    passingRuleVi: "Khác HSK 2.0: mở rộng lên 500 từ, tích hợp đánh giá 4 kỹ năng Nghe–Đọc–Viết chữ cơ bản–Nói (HSKK). Đạt >= 60%.",
    isModular: true,
    audioSpeedLockedInExam: true,
    sections: [
      { skill: "listening", labelVi: "听力 (Nghe HSK 3.0)", officialDurationMinutes: 15, officialPartsCount: 3, officialQuestionRange: "20 câu", maxListenPerAudio: 2, notesVi: "Âm tiết, thanh điệu và hội thoại nhập môn chuẩn 500 từ." },
      { skill: "reading", labelVi: "阅读 (Đọc HSK 3.0)", officialDurationMinutes: 20, officialPartsCount: 3, officialQuestionRange: "20 câu", notesVi: "Nhận diện chữ Hán viết tay & văn bản ngắn đời sống." },
      { skill: "speaking", labelVi: "口语 (Nói tích hợp)", officialDurationMinutes: 10, officialPartsCount: 2, officialQuestionRange: "5 nhiệm vụ", notesVi: "Đọc lại câu chuẩn thanh điệu & trả lời câu hỏi ngắn." },
      { skill: "writing", labelVi: "书写 (Viết câu cơ bản)", officialDurationMinutes: 10, officialPartsCount: 1, officialQuestionRange: "5 câu", notesVi: "Sắp xếp và điền chữ Hán cơ bản đúng thứ tự nét." },
    ],
  },
  {
    id: "bp_hsk30_3",
    languageCode: "zh",
    frameworkId: "hsk_3_0",
    frameworkDisplayVi: "HSK 3.0 (Chuẩn mới 9 cấp)",
    versionLabel: "HSK 3.0 (Tiêu chuẩn 3 bậc 9 cấp)",
    levelCode: "HSK 3",
    officialNameVi: "HSK 3.0 – Cấp độ 3 (2.245 từ + Nói HSKK Trung cấp)",
    totalOfficialMinutes: 110,
    officialTotalScore: 400,
    officialPassingScore: 240,
    passingRuleVi: "Tách biệt hoàn toàn với HSK 2.0 (600 từ): HSK 3.0 Cấp 3 kiểm tra 4 kỹ năng gồm Nghe, Đọc, Viết & Nói. Đạt >= 60%.",
    isModular: true,
    audioSpeedLockedInExam: true,
    sections: [
      { skill: "listening", labelVi: "听力 (Nghe)", officialDurationMinutes: 30, officialPartsCount: 3, officialQuestionRange: "35 câu", maxListenPerAudio: 1, notesVi: "Hội thoại công việc, dịch vụ và thông báo tốc độ thực tế." },
      { skill: "reading", labelVi: "阅读 (Đọc)", officialDurationMinutes: 35, officialPartsCount: 3, officialQuestionRange: "35 câu", notesVi: "Đọc hiểu văn bản đời sống, tin tức ngắn và câu trúc nhấn mạnh." },
      { skill: "writing", labelVi: "写作 (Viết)", officialDurationMinutes: 25, officialPartsCount: 2, officialQuestionRange: "6 nhiệm vụ", notesVi: "Sắp xếp câu phức & viết đoạn văn trình bày tình huống." },
      { skill: "speaking", labelVi: "口语 (Nói)", officialDurationMinutes: 20, officialPartsCount: 3, officialQuestionRange: "4 nhiệm vụ", notesVi: "Lặp lại câu, mô tả tình huống và trả lời câu hỏi mở rộng." },
    ],
  },
  {
    id: "bp_hsk30_79",
    languageCode: "zh",
    frameworkId: "hsk_3_0",
    frameworkDisplayVi: "HSK 3.0 (Chuẩn mới 9 cấp)",
    versionLabel: "HSK 3.0 (Cao đẳng 7–9 chính thức)",
    levelCode: "HSK 7-9",
    officialNameVi: "HSK 3.0 – Bậc Cao đẳng Cấp 7–9 (5 kỹ năng gồm Dịch thuật 翻译)",
    totalOfficialMinutes: 210,
    officialTotalScore: 500,
    officialPassingScore: 325,
    passingRuleVi: "Gồm đủ 5 kỹ năng chuẩn HSK 7–9: Nghe, Đọc, Viết, Dịch thuật (翻译) và Nói (口语). Mốc đạt Cấp 7 từ >= 65%.",
    isModular: true,
    audioSpeedLockedInExam: true,
    sections: [
      { skill: "listening", labelVi: "听力 (Nghe học thuật)", officialDurationMinutes: 30, officialPartsCount: 3, officialQuestionRange: "40 câu", maxListenPerAudio: 1, notesVi: "Phỏng vấn học thuật, bản tin kinh tế – văn hóa, bài giảng." },
      { skill: "reading", labelVi: "阅读 (Đọc chuyên sâu)", officialDurationMinutes: 60, officialPartsCount: 4, officialQuestionRange: "47 câu", notesVi: "Luận văn chuyên ngành, văn phong báo chí & ngôn ngữ hàm súc." },
      { skill: "writing", labelVi: "写作 & 翻译 (Viết luận & Dịch thuật)", officialDurationMinutes: 85, officialPartsCount: 3, officialQuestionRange: "Bài dịch + 2 bài luận", notesVi: "Dịch đoạn văn học thuật/thương mại (翻译) & viết bài nghị luận + biểu đồ." },
      { skill: "speaking", labelVi: "口语 (Nói & Tranh biện)", officialDurationMinutes: 24, officialPartsCount: 3, officialQuestionRange: "5 nhiệm vụ", notesVi: "Đọc diễn cảm, phản hồi quan điểm học thuật & trình bày chủ đề chuyên sâu." },
    ],
  },
];

export function findBlueprintForExam(
  frameworkId: string,
  levelCode: string
): OfficialExamBlueprint | undefined {
  const fw = frameworkId.trim().toLowerCase();
  const lvl = levelCode.trim().toUpperCase().replace(/\s+/g, " ");
  return OFFICIAL_EXAM_BLUEPRINTS.find((bp) => {
    const bpFw = bp.frameworkId.toLowerCase();
    const fwMatch =
      bpFw === fw ||
      (bpFw === "hsk_legacy" && (fw === "hsk" || fw === "hsk2")) ||
      (bpFw === "hsk_3_0" && (fw === "hsk3" || fw === "hsk_3_0"));
    if (!fwMatch) return false;
    const bpLvl = bp.levelCode.toUpperCase();
    return bpLvl === lvl || bpLvl.replace("HSK ", "") === lvl || lvl.includes(bpLvl);
  });
}
