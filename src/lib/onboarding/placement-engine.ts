import type { LanguageCode } from "@/types";

export type GermanFrameworkId = "cefr";
export type ChineseFrameworkId = "hsk_legacy" | "hsk_3_0" | "tocfl";
export type OnboardingFrameworkId = GermanFrameworkId | ChineseFrameworkId;
export type ChineseScriptPreference = "simplified" | "traditional";
export type StudyPurpose = "communication" | "study_abroad" | "exam_prep" | "work" | "travel";

export interface OnboardingGoalOption {
  id: string;
  titleVi: string;
  descriptionVi: string;
  studyPurpose: StudyPurpose;
}

export interface OnboardingLevelOption {
  id: string;
  levelCode: string;
  labelVi: string;
  descriptionVi: string;
  isZeroBeginner?: boolean;
  isUnsure?: boolean;
  isProTrack?: boolean;
}

export interface OnboardingFrameworkOption {
  id: OnboardingFrameworkId;
  nameVi: string;
  badgeVi: string;
  descriptionVi: string;
  defaultScript?: ChineseScriptPreference;
}

export interface PlacementQuestion {
  id: string;
  languageCode: LanguageCode;
  levelTag: string;
  skillTag: "vocabulary" | "grammar" | "reading";
  weight: number;
  promptVi: string;
  promptTraditionalVi?: string;
  options: string[];
  optionsTraditional?: string[];
  correctAnswer: string;
  correctAnswerTraditional?: string;
  explanationVi: string;
  topicVi: string;
}

export interface LanguagePlacementResult {
  languageCode: LanguageCode;
  targetFramework: OnboardingFrameworkId;
  algorithmVersion: string;
  evaluatedAt: string;
  mode: "zero_beginner" | "skipped" | "assessed";
  answeredCount: number;
  correctCount: number;
  totalQuestions: number;
  recommendedCurrentLevel: string;
  recommendedTargetLevel: string;
  confidence: "high" | "medium" | "low";
  confidenceLabelVi: string;
  strengthsVi: string[];
  gapsVi: string[];
  explanationVi: string;
  recommendedCourseLabelVi: string;
}

export const PLACEMENT_ALGORITHM_VERSION = "chmany_placement_v2.0";

export const GERMAN_GOAL_OPTIONS: OnboardingGoalOption[] = [
  {
    id: "communication_de",
    titleVi: "Giao tiếp hằng ngày",
    descriptionVi: "Chào hỏi, làm quen và thực hành những tình huống thường gặp.",
    studyPurpose: "communication",
  },
  {
    id: "ausbildung",
    titleVi: "Du học nghề (Ausbildung)",
    descriptionVi: "Xây nền tảng A1 → B1 để phỏng vấn và học nghề tại Đức.",
    studyPurpose: "study_abroad",
  },
  {
    id: "goethe_telc",
    titleVi: "Thi chứng chỉ Goethe / telc / ÖSD",
    descriptionVi: "Bám sát khung CEFR và đề thi thử chuẩn hóa 4 kỹ năng.",
    studyPurpose: "exam_prep",
  },
  {
    id: "work_de",
    titleVi: "Công việc & Sự nghiệp",
    descriptionVi: "Giao tiếp công sở, email và phỏng vấn tiếng Đức B1–B2.",
    studyPurpose: "work",
  },
  {
    id: "settlement_de",
    titleVi: "Định cư & Đời sống tại Đức",
    descriptionVi: "Giao tiếp sinh hoạt hàng ngày, đi khám bệnh, thủ tục hành chính.",
    studyPurpose: "communication",
  },
];

export const CHINESE_GOAL_OPTIONS: OnboardingGoalOption[] = [
  {
    id: "communication_zh",
    titleVi: "Giao tiếp đời sống & công việc",
    descriptionVi: "Phản xạ nghe nói tự nhiên, phát âm chuẩn 4 thanh điệu.",
    studyPurpose: "communication",
  },
  {
    id: "hsk_exam",
    titleVi: "Chinh phục chứng chỉ HSK",
    descriptionVi: "Lộ trình bài bản theo chuẩn HSK truyền thống hoặc HSK 3.0.",
    studyPurpose: "exam_prep",
  },
  {
    id: "tocfl_taiwan",
    titleVi: "Du học / Làm việc Đài Loan (TOCFL)",
    descriptionVi: "Chữ Hán Phồn thể, từ vựng và tình huống thực tế Đài Loan.",
    studyPurpose: "study_abroad",
  },
  {
    id: "travel_trade",
    titleVi: "Du lịch & Thương mại",
    descriptionVi: "Đặt phòng, gọi món, đi lại và trao đổi kinh doanh cơ bản.",
    studyPurpose: "travel",
  },
];

export const CHINESE_FRAMEWORK_OPTIONS: OnboardingFrameworkOption[] = [
  {
    id: "hsk_legacy",
    nameVi: "HSK Truyền thống (2.0)",
    badgeVi: "Khóa học HSK 1–4 đã xuất bản",
    descriptionVi: "Đầy đủ khóa học tương tác, từ vựng SRS và đề thi thử cho HSK 1 đến HSK 4.",
    defaultScript: "simplified",
  },
  {
    id: "tocfl",
    nameVi: "TOCFL Đài Loan",
    badgeVi: "Band A & B đã xuất bản",
    descriptionVi: "Chuẩn tiếng Hoa Đài Loan với khóa học Phồn thể / Giản thể Band A và Band B.",
    defaultScript: "traditional",
  },
  {
    id: "hsk_3_0",
    nameVi: "HSK 3.0 Chuẩn Mới",
    badgeVi: "Từ vựng Cấp 1–2 · Bài học xem trước",
    descriptionVi: "Kho từ vựng HSK 3.0 đã chuẩn hóa kết hợp lộ trình nền tảng Cấp 1–2.",
    defaultScript: "simplified",
  },
];

/**
 * Only exposes proficiency levels backed by published/available catalog content (PRD §6).
 */
export function getPublishedLevelOptions(
  languageCode: LanguageCode,
  frameworkId: OnboardingFrameworkId
): OnboardingLevelOption[] {
  if (languageCode === "de") {
    return [
      {
        id: "zero",
        levelCode: "Số 0 (Mới bắt đầu)",
        labelVi: "Chưa biết gì (Số 0)",
        descriptionVi: "Bỏ qua bài test · Vào thẳng 12 bước Nhập môn phát âm & bảng chữ cái.",
        isZeroBeginner: true,
      },
      {
        id: "A1",
        levelCode: "A1",
        labelVi: "Sơ cấp A1",
        descriptionVi: "Đã biết chào hỏi, tự giới thiệu và câu hiện tại đơn cơ bản.",
      },
      {
        id: "A2",
        levelCode: "A2",
        labelVi: "Sơ trung cấp A2",
        descriptionVi: "Giao tiếp tình huống đời sống, quá khứ Perfekt và mệnh đề phụ.",
      },
      {
        id: "B1",
        levelCode: "B1",
        labelVi: "Trung cấp B1",
        descriptionVi: "Lộ trình du học nghề Ausbildung & chứng chỉ Goethe/telc B1.",
        isProTrack: true,
      },
      {
        id: "B2",
        levelCode: "B2",
        labelVi: "Trung cao cấp B2",
        descriptionVi: "Giao tiếp công sở chuyên sâu, đàm phán và thuyết trình.",
        isProTrack: true,
      },
      {
        id: "unsure",
        levelCode: "unsure",
        labelVi: "Đã học nhưng chưa rõ cấp độ",
        descriptionVi: "Làm nhanh 6 câu đánh giá ở bước sau để hệ thống xếp lớp chính xác.",
        isUnsure: true,
      },
    ];
  }

  if (frameworkId === "tocfl") {
    return [
      {
        id: "zero",
        levelCode: "Số 0 (Mới bắt đầu)",
        labelVi: "Chưa biết gì (Số 0)",
        descriptionVi: "Bỏ qua bài test · Học Pinyin, 4 thanh điệu và nét cơ bản trước.",
        isZeroBeginner: true,
      },
      {
        id: "Band A (Level 1-2)",
        levelCode: "Band A (Level 1-2)",
        labelVi: "TOCFL Band A (Cấp 1–2)",
        descriptionVi: "Tiếng Hoa đời sống Đài Loan, chữ Phồn thể và giao tiếp cơ bản.",
      },
      {
        id: "Band B (Level 3-4)",
        levelCode: "Band B (Level 3-4)",
        labelVi: "TOCFL Band B (Cấp 3–4)",
        descriptionVi: "Học thuật đại học và phỏng vấn học bổng tại Đài Loan.",
        isProTrack: true,
      },
      {
        id: "unsure",
        levelCode: "unsure",
        labelVi: "Đã học nhưng chưa rõ Band",
        descriptionVi: "Làm nhanh 6 câu đánh giá tiếng Trung để nhận đề xuất Band phù hợp.",
        isUnsure: true,
      },
    ];
  }

  if (frameworkId === "hsk_3_0") {
    return [
      {
        id: "zero",
        levelCode: "Số 0 (Mới bắt đầu)",
        labelVi: "Chưa biết gì (Số 0)",
        descriptionVi: "Bỏ qua bài test · Bắt đầu từ 12 bước Pinyin & thanh điệu chuẩn.",
        isZeroBeginner: true,
      },
      {
        id: "HSK 1",
        levelCode: "HSK 1",
        labelVi: "HSK 3.0 Cấp 1 (Sơ cấp)",
        descriptionVi: "Đã biết đọc Pinyin, chào hỏi và cấu trúc câu đơn giản.",
      },
      {
        id: "HSK 2",
        levelCode: "HSK 2",
        labelVi: "HSK 3.0 Cấp 2 (Sơ trung cấp)",
        descriptionVi: "Giao tiếp sinh hoạt, so sánh câu chữ 比 và trải nghiệm 过.",
      },
      {
        id: "unsure",
        levelCode: "unsure",
        labelVi: "Đã học nhưng chưa rõ cấp độ",
        descriptionVi: "Làm nhanh 6 câu đánh giá tiếng Trung để hệ thống xếp lớp.",
        isUnsure: true,
      },
    ];
  }

  // Default: hsk_legacy (HSK 1-4 published)
  return [
    {
      id: "zero",
      levelCode: "Số 0 (Mới bắt đầu)",
      labelVi: "Chưa biết gì (Số 0)",
      descriptionVi: "Bỏ qua bài test · Bắt đầu từ 12 bước Pinyin, thanh điệu và bút thuận.",
      isZeroBeginner: true,
    },
    {
      id: "HSK 1",
      levelCode: "HSK 1",
      labelVi: "HSK 1 (Sơ cấp 1)",
      descriptionVi: "Đã nắm Pinyin và 150 từ vựng giao tiếp căn bản.",
    },
    {
      id: "HSK 2",
      levelCode: "HSK 2",
      labelVi: "HSK 2 (Sơ cấp 2)",
      descriptionVi: "Giao tiếp đời sống, câu so sánh 比 và từ nối 因为...所以.",
    },
    {
      id: "HSK 3",
      levelCode: "HSK 3",
      labelVi: "HSK 3 (Trung cấp 1)",
      descriptionVi: "600 từ cốt lõi, câu chữ 把 và kể lại lịch trình/kinh nghiệm.",
      isProTrack: true,
    },
    {
      id: "HSK 4",
      levelCode: "HSK 4",
      labelVi: "HSK 4 (Trung cao cấp)",
      descriptionVi: "1200 từ vựng, câu chữ 被 và đọc hiểu chủ đề xã hội.",
      isProTrack: true,
    },
    {
      id: "unsure",
      levelCode: "unsure",
      labelVi: "Đã học nhưng chưa rõ cấp độ",
      descriptionVi: "Làm nhanh 6 câu đánh giá tiếng Trung để hệ thống xếp lớp.",
      isUnsure: true,
    },
  ];
}

export const GERMAN_PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: "de_p1",
    languageCode: "de",
    levelTag: "A1.1",
    skillTag: "vocabulary",
    weight: 1,
    promptVi: "Câu 1 (A1.1 · Danh từ): Quán từ xác định của 'Buch' (cuốn sách) là gì?",
    options: ["das Buch", "der Buch", "die Buch", "den Buch"],
    correctAnswer: "das Buch",
    explanationVi: "'Buch' là danh từ giống trung (Neutrum), đi với quán từ 'das'.",
    topicVi: "Quán từ der/die/das",
  },
  {
    id: "de_p2",
    languageCode: "de",
    levelTag: "A1.1",
    skillTag: "grammar",
    weight: 1,
    promptVi: "Câu 2 (A1.1 · Chia động từ): Chọn dạng đúng: 'Wir ___ jeden Tag 20 Minuten Deutsch.'",
    options: ["lernen", "lernt", "lerne", "lernst"],
    correctAnswer: "lernen",
    explanationVi: "Chủ ngữ số nhiều 'wir' luôn chia động từ theo dạng nguyên thể 'lernen'.",
    topicVi: "Chia động từ hiện tại",
  },
  {
    id: "de_p3",
    languageCode: "de",
    levelTag: "A1.2",
    skillTag: "grammar",
    weight: 1,
    promptVi: "Câu 3 (A1.2 · Cách Akkusativ): Điền quán từ đúng: 'Ich möchte ___ (der) Kaffee, bitte.'",
    options: ["einen", "ein", "eine", "einem"],
    correctAnswer: "einen",
    explanationVi: "Sau 'möchten' là tân ngữ trực tiếp (Akkusativ): giống đực 'der Kaffee' đổi thành 'einen Kaffee'.",
    topicVi: "Cách Akkusativ",
  },
  {
    id: "de_p4",
    languageCode: "de",
    levelTag: "A2",
    skillTag: "grammar",
    weight: 2,
    promptVi: "Câu 4 (A2 · Mệnh đề phụ): Hoàn thành câu với 'weil': 'Er bleibt zu Hause, weil ...'",
    options: [
      "... er heute krank ist.",
      "... er ist heute krank.",
      "... ist er heute krank.",
      "... heute er ist krank.",
    ],
    correctAnswer: "... er heute krank ist.",
    explanationVi: "Liên từ 'weil' mở mệnh đề phụ nên động từ chia ('ist') bắt buộc đứng ở cuối câu.",
    topicVi: "Trật tự câu mệnh đề phụ (weil)",
  },
  {
    id: "de_p5",
    languageCode: "de",
    levelTag: "A2",
    skillTag: "reading",
    weight: 2,
    promptVi: "Câu 5 (A2 · Quá khứ Perfekt): Chọn câu diễn đạt đúng 'Hôm qua tôi đã đi Berlin':",
    options: [
      "Gestern bin ich nach Berlin gefahren.",
      "Gestern habe ich nach Berlin gefahren.",
      "Gestern bin ich nach Berlin gefahrt.",
      "Gestern ich bin nach Berlin gefahren.",
    ],
    correctAnswer: "Gestern bin ich nach Berlin gefahren.",
    explanationVi: "Động từ chỉ sự di chuyển 'fahren' dùng trợ động từ 'sein' + phân từ II 'gefahren', động từ đứng vị trí số 2.",
    topicVi: "Thì quá khứ Perfekt với sein",
  },
  {
    id: "de_p6",
    languageCode: "de",
    levelTag: "B1",
    skillTag: "reading",
    weight: 2,
    promptVi: "Câu 6 (B1 · Giao tiếp lịch sự): Câu nào diễn đạt lời đề nghị lịch sự chuẩn Konjunktiv II?",
    options: [
      "Könnten Sie mir bitte den Weg zum Bahnhof erklären?",
      "Können Sie mir bitte den Weg zum Bahnhof erklärt?",
      "Konnten Sie mir bitte den Weg zum Bahnhof erklären?",
      "Könnten Sie mir bitte den Weg zum Bahnhof zu erklären?",
    ],
    correctAnswer: "Könnten Sie mir bitte den Weg zum Bahnhof erklären?",
    explanationVi: "Konjunktiv II lịch sự dùng 'Könnten Sie ... + Infinitiv (không có zu)' ở cuối câu.",
    topicVi: "Konjunktiv II & giao tiếp lịch sự B1",
  },
];

export const CHINESE_PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: "zh_p1",
    languageCode: "zh",
    levelTag: "HSK 1",
    skillTag: "vocabulary",
    weight: 1,
    promptVi: "Câu 1 (HSK 1 · Lượng từ): Câu 'Nhà tôi có 4 người' nói chuẩn nhất là gì?",
    promptTraditionalVi: "Câu 1 (Cơ bản · Lượng từ): Câu 'Nhà tôi có 4 người' nói chuẩn nhất là gì?",
    options: [
      "我家有四口人。(Wǒ jiā yǒu sì kǒu rén.)",
      "我家有四本。(Wǒ jiā yǒu sì běn.)",
      "我是四口人。(Wǒ shì sì kǒu rén.)",
      "我家四口有人。",
    ],
    optionsTraditional: [
      "我家有四口人。(Wǒ jiā yǒu sì kǒu rén.)",
      "我家有四本。(Wǒ jiā yǒu sì běn.)",
      "我是四口人。(Wǒ shì sì kǒu rén.)",
      "我家四口有人。",
    ],
    correctAnswer: "我家有四口人。(Wǒ jiā yǒu sì kǒu rén.)",
    correctAnswerTraditional: "我家有四口人。(Wǒ jiā yǒu sì kǒu rén.)",
    explanationVi: "Lượng từ chuẩn dùng khi đếm số thành viên gia đình là '口' (kǒu).",
    topicVi: "Lượng từ gia đình (口)",
  },
  {
    id: "zh_p2",
    languageCode: "zh",
    levelTag: "HSK 1",
    skillTag: "reading",
    weight: 1,
    promptVi: "Câu 2 (HSK 1 · Giao tiếp): '我想喝一杯咖啡。' có nghĩa là gì?",
    promptTraditionalVi: "Câu 2 (Cơ bản · Giao tiếp): '我想喝一杯咖啡。' có nghĩa là gì?",
    options: [
      "Tôi muốn uống một ly cà phê.",
      "Tôi đã mua hai gói cà phê.",
      "Cà phê ở đây rất đắt.",
      "Tôi không thích uống cà phê.",
    ],
    correctAnswer: "Tôi muốn uống một ly cà phê.",
    explanationVi: "想 (muốn) + 喝 (uống) + 一杯 (một ly) + 咖啡 (cà phê).",
    topicVi: "Động từ năng nguyện 想 & gọi đồ uống",
  },
  {
    id: "zh_p3",
    languageCode: "zh",
    levelTag: "HSK 2",
    skillTag: "grammar",
    weight: 1,
    promptVi: "Câu 3 (HSK 2 · Câu so sánh): Chọn câu so sánh chữ 比 ĐÚNG ngữ pháp:",
    options: [
      "今天比昨天冷。(Hôm nay lạnh hơn hôm qua)",
      "今天比昨天很冷。",
      "今天比昨天非常冷。",
      "今天很冷比昨天。",
    ],
    correctAnswer: "今天比昨天冷。(Hôm nay lạnh hơn hôm qua)",
    explanationVi: "Trong câu so sánh chữ 比, không đặt phó từ chỉ mức độ '很' hoặc '非常' trước tính từ.",
    topicVi: "Câu so sánh chữ 比",
  },
  {
    id: "zh_p4",
    languageCode: "zh",
    levelTag: "HSK 2",
    skillTag: "grammar",
    weight: 2,
    promptVi: "Câu 4 (HSK 2 · Trải nghiệm): Chọn câu phủ định đúng với trợ từ '过':",
    promptTraditionalVi: "Câu 4 (Sơ trung cấp · Trải nghiệm): Chọn câu phủ định đúng với trợ từ '過':",
    options: [
      "我没有去过北京。(Tôi chưa từng đi Bắc Kinh)",
      "我不去过北京。",
      "我没有去北京过。",
      "我没过北京去。",
    ],
    optionsTraditional: [
      "我沒有去過台北。(Tôi chưa từng đi Đài Bắc)",
      "我不去過台北。",
      "我沒有去台北過。",
      "我沒過台北去。",
    ],
    correctAnswer: "我没有去过北京。(Tôi chưa từng đi Bắc Kinh)",
    correctAnswerTraditional: "我沒有去過台北。(Tôi chưa từng đi Đài Bắc)",
    explanationVi: "Phủ định của cấu trúc trải nghiệm 'V + 过/過' luôn là '没(有) + V + 过/過 + Tân ngữ'.",
    topicVi: "Trợ từ trải nghiệm 过/過",
  },
  {
    id: "zh_p5",
    languageCode: "zh",
    levelTag: "HSK 3",
    skillTag: "grammar",
    weight: 2,
    promptVi: "Câu 5 (HSK 3 · Câu chữ 把): Chọn câu đúng cho nghĩa 'Hãy đặt quyển sách lên bàn':",
    promptTraditionalVi: "Câu 5 (Trung cấp · Câu chữ 把): Chọn câu đúng cho nghĩa 'Hãy đặt quyển sách lên bàn':",
    options: [
      "请把书放在桌子上。",
      "请书把放在桌子上。",
      "请把放书在桌子上。",
      "请把书放。",
    ],
    optionsTraditional: [
      "請把書放在桌子上。",
      "請書把放在桌子上。",
      "請把放書在桌子上。",
      "請把書放。",
    ],
    correctAnswer: "请把书放在桌子上。",
    correctAnswerTraditional: "請把書放在桌子上。",
    explanationVi: "Cấu trúc câu chữ 把: '把 + Tân ngữ + Động từ + Thành phần bổ sung (在桌子上)'.",
    topicVi: "Câu chữ 把 (把字句)",
  },
  {
    id: "zh_p6",
    languageCode: "zh",
    levelTag: "HSK 3-4",
    skillTag: "reading",
    weight: 2,
    promptVi: "Câu 6 (HSK 3–4 · Liên từ kép): Điền cặp liên từ đúng nghĩa 'không những ... mà còn ...':",
    promptTraditionalVi: "Câu 6 (Band B · Liên từ kép): Điền cặp liên từ đúng nghĩa 'không những ... mà còn ...':",
    options: [
      "他不仅会说汉语，而且还会说德语。",
      "他虽然会说汉语，而且还会说德语。",
      "他因为会说汉语，但是还会说德语。",
      "他如果会说汉语，所以还会说德语。",
    ],
    optionsTraditional: [
      "他不僅會說中文，而且還會說德文。",
      "他雖然會說中文，而且還會說德文。",
      "他因為會說中文，但是還會說德文。",
      "他如果會說中文，所以還會說德文。",
    ],
    correctAnswer: "他不仅会说汉语，而且还会说德语。",
    correctAnswerTraditional: "他不僅會說中文，而且還會說德文。",
    explanationVi: "Cặp liên từ tăng tiến chuẩn là '不仅/不僅 ... 而且 ...' (không những ... mà còn ...).",
    topicVi: "Liên từ tăng tiến 不仅...而且...",
  },
];

export function getPlacementQuestions(languageCode: LanguageCode): PlacementQuestion[] {
  return languageCode === "de" ? GERMAN_PLACEMENT_QUESTIONS : CHINESE_PLACEMENT_QUESTIONS;
}

export function getQuestionDisplay(
  question: PlacementQuestion,
  chineseScript: ChineseScriptPreference
): { promptVi: string; options: string[]; correctAnswer: string } {
  if (question.languageCode === "zh" && chineseScript === "traditional") {
    return {
      promptVi: question.promptTraditionalVi ?? question.promptVi,
      options: question.optionsTraditional ?? question.options,
      correctAnswer: question.correctAnswerTraditional ?? question.correctAnswer,
    };
  }
  return {
    promptVi: question.promptVi,
    options: question.options,
    correctAnswer: question.correctAnswer,
  };
}

export function resolveNextTargetLevel(
  languageCode: LanguageCode,
  frameworkId: OnboardingFrameworkId,
  currentLevel: string
): string {
  const norm = currentLevel.trim().toLowerCase();

  if (languageCode === "de") {
    if (norm.includes("số 0") || norm.includes("so 0") || norm === "zero" || norm === "beginner") {
      return "A1";
    }
    if (norm.startsWith("a1")) return "A2";
    if (norm.startsWith("a2")) return "B1";
    if (norm.startsWith("b1")) return "B2";
    return "B2";
  }

  if (frameworkId === "tocfl") {
    if (norm.includes("số 0") || norm.includes("so 0") || norm === "zero" || norm === "beginner") {
      return "Band A (Level 1-2)";
    }
    if (norm.includes("band a")) return "Band B (Level 3-4)";
    return "Band B (Level 3-4)";
  }

  if (frameworkId === "hsk_3_0") {
    if (norm.includes("số 0") || norm.includes("so 0") || norm === "zero" || norm === "beginner") {
      return "HSK 1";
    }
    if (norm.includes("1")) return "HSK 2";
    return "HSK 2";
  }

  // hsk_legacy
  if (norm.includes("số 0") || norm.includes("so 0") || norm === "zero" || norm === "beginner") {
    return "HSK 1";
  }
  if (norm.includes("1")) return "HSK 2";
  if (norm.includes("2")) return "HSK 3";
  if (norm.includes("3")) return "HSK 4";
  return "HSK 4";
}

export function describeRecommendedCourse(
  languageCode: LanguageCode,
  frameworkId: OnboardingFrameworkId,
  currentLevel: string
): string {
  const norm = currentLevel.trim().toLowerCase();
  if (norm.includes("số 0") || norm.includes("so 0") || norm === "zero") {
    return languageCode === "de"
      ? "Lộ trình 12 bước Tiếng Đức từ Số 0 → A1.1"
      : frameworkId === "tocfl"
        ? "Lộ trình 12 bước Tiếng Trung từ Số 0 → TOCFL Band A"
        : "Lộ trình 12 bước Tiếng Trung từ Số 0 → HSK 1";
  }

  if (languageCode === "de") {
    if (norm.startsWith("b2")) return "Tiếng Đức B2: Thuyết Trình Công Sở & Phân Tích Chuyên Sâu";
    if (norm.startsWith("b1")) return "Tiếng Đức B1: Du Học Nghề (Ausbildung) & Giao Tiếp Độc Lập";
    if (norm.startsWith("a2")) return "Tiếng Đức A2.1: Nhà Ở, Giới Từ 2 Cách & Sức Khỏe";
    return "Tiếng Đức A1.1: Bắt Đầu Chinh Phục Ngôn Ngữ Đức";
  }

  if (frameworkId === "tocfl") {
    if (norm.includes("band b")) return "TOCFL Band B (Level 3-4): Học Thuật & Du Học Đài Loan";
    return "TOCFL Band A (Level 1): Tiếng Hoa Đời Sống & Du Học Đài Loan";
  }

  if (norm.includes("4")) return "Hán Ngữ HSK 4: Đọc Hiểu Báo Chí & Đời Sống Xã Hội";
  if (norm.includes("3")) return "Hán Ngữ HSK 3: Giao Tiếp Trung Cấp, Lịch Trình & Đi Lại";
  if (norm.includes("2")) return "Hán Ngữ HSK 2: Giao Tiếp Đời Sống, Thời Tiết & Đi Lại";
  return frameworkId === "hsk_3_0"
    ? "Hán Ngữ HSK 3.0 Cấp 1: Nền Tảng Pinyin & Từ Vựng Chuẩn Mới"
    : "Hán Ngữ HSK 1: Nhập Môn Phát Âm, Pinyin & 150 Từ Vựng Cốt Lõi";
}

export function mapGoalIdToStudyPurpose(languageCode: LanguageCode, goalId: string): StudyPurpose {
  const list = languageCode === "de" ? GERMAN_GOAL_OPTIONS : CHINESE_GOAL_OPTIONS;
  return list.find((g) => g.id === goalId)?.studyPurpose ?? "communication";
}

export function getGoalTitleVi(languageCode: LanguageCode, goalId: string): string {
  const list = languageCode === "de" ? GERMAN_GOAL_OPTIONS : CHINESE_GOAL_OPTIONS;
  return list.find((g) => g.id === goalId)?.titleVi ?? goalId;
}

/**
 * Deterministically evaluates a single language's placement profile.
 * Strictly isolated per language so German answers never influence Chinese level and vice versa.
 */
export function evaluateLanguagePlacement(params: {
  languageCode: LanguageCode;
  targetFramework: OnboardingFrameworkId;
  selfDeclaredLevelId: string;
  answers: Record<string, string>;
  skipped: boolean;
  chineseScript?: ChineseScriptPreference;
  now?: Date;
}): LanguagePlacementResult {
  const {
    languageCode,
    targetFramework,
    selfDeclaredLevelId,
    answers,
    skipped,
    chineseScript = "simplified",
    now = new Date(),
  } = params;

  const evaluatedAt = now.toISOString();
  const questions = getPlacementQuestions(languageCode);
  const levelOptions = getPublishedLevelOptions(languageCode, targetFramework);
  const declaredOption = levelOptions.find(
    (opt) => opt.id === selfDeclaredLevelId || opt.levelCode === selfDeclaredLevelId
  );

  // Case 1: Complete beginner (Số 0) -> Beginner Path, no placement required
  if (declaredOption?.isZeroBeginner) {
    const zeroLevel = "Số 0 (Mới bắt đầu)";
    const targetLevel = resolveNextTargetLevel(languageCode, targetFramework, zeroLevel);
    return {
      languageCode,
      targetFramework,
      algorithmVersion: PLACEMENT_ALGORITHM_VERSION,
      evaluatedAt,
      mode: "zero_beginner",
      answeredCount: 0,
      correctCount: 0,
      totalQuestions: questions.length,
      recommendedCurrentLevel: zeroLevel,
      recommendedTargetLevel: targetLevel,
      confidence: "high",
      confidenceLabelVi: "Khởi đầu chuẩn từ Số 0 (Không cần làm bài kiểm tra)",
      strengthsVi: ["Bắt đầu bài bản từ phát âm chuẩn và cấu trúc nền tảng"],
      gapsVi: [
        languageCode === "de"
          ? "Bảng chữ cái Umlaut, quán từ der/die/das và câu chào hỏi cơ bản"
          : "Hệ thống Pinyin, 4 thanh điệu và nét bút cơ bản",
      ],
      explanationVi:
        "Bạn chọn bắt đầu từ con số 0 nên hệ thống xếp thẳng vào Lộ trình Nhập môn 12 bước trước khi vào giáo trình chính.",
      recommendedCourseLabelVi: describeRecommendedCourse(languageCode, targetFramework, zeroLevel),
    };
  }

  // Filter answers strictly to this language's question IDs
  let answeredCount = 0;
  let correctCount = 0;
  let earnedWeight = 0;
  const maxWeight = questions.reduce((acc, q) => acc + q.weight, 0);
  const strengthsVi: string[] = [];
  const gapsVi: string[] = [];

  for (const q of questions) {
    const display = getQuestionDisplay(q, chineseScript);
    const userAnswer = answers[q.id];
    if (typeof userAnswer === "string" && userAnswer.length > 0) {
      answeredCount += 1;
      if (userAnswer === display.correctAnswer || userAnswer === q.correctAnswer) {
        correctCount += 1;
        earnedWeight += q.weight;
        strengthsVi.push(q.topicVi);
      } else {
        gapsVi.push(q.topicVi);
      }
    }
  }

  // Case 2: Skipped placement OR no answers submitted -> honor self-declared published level (never force Beginner Path for existing learners)
  if (skipped || answeredCount === 0) {
    const fallbackLevel =
      declaredOption && !declaredOption.isUnsure
        ? declaredOption.levelCode
        : languageCode === "de"
          ? "A1"
          : targetFramework === "tocfl"
            ? "Band A (Level 1-2)"
            : "HSK 1";

    const targetLevel = resolveNextTargetLevel(languageCode, targetFramework, fallbackLevel);

    return {
      languageCode,
      targetFramework,
      algorithmVersion: PLACEMENT_ALGORITHM_VERSION,
      evaluatedAt,
      mode: "skipped",
      answeredCount,
      correctCount,
      totalQuestions: questions.length,
      recommendedCurrentLevel: fallbackLevel,
      recommendedTargetLevel: targetLevel,
      confidence: "low",
      confidenceLabelVi: "Theo trình độ bạn tự chọn (Đã bỏ qua bài đánh giá)",
      strengthsVi: ["Vào thẳng giáo trình đúng cấp độ đã chọn, không phải học lại từ bảng chữ cái"],
      gapsVi: ["Hệ thống sẽ tự tinh chỉnh đề xuất ôn tập sau 2 phiên học đầu tiên"],
      explanationVi: `Bạn bỏ qua bài kiểm tra đầu vào — hệ thống xếp mức khởi đầu ${fallbackLevel} theo lựa chọn của bạn (luôn có thể điều chỉnh lại).`,
      recommendedCourseLabelVi: describeRecommendedCourse(
        languageCode,
        targetFramework,
        fallbackLevel
      ),
    };
  }

  // Case 3: Assessed via independent placement quiz
  const ratio = maxWeight > 0 ? earnedWeight / maxWeight : 0;
  let recommendedCurrentLevel: string;

  if (languageCode === "de") {
    if (ratio >= 0.85 && correctCount >= 5) {
      recommendedCurrentLevel = "B1";
    } else if (ratio >= 0.55 && correctCount >= 4) {
      recommendedCurrentLevel = "A2";
    } else {
      recommendedCurrentLevel = "A1";
    }
  } else if (targetFramework === "tocfl") {
    recommendedCurrentLevel =
      ratio >= 0.7 && correctCount >= 4 ? "Band B (Level 3-4)" : "Band A (Level 1-2)";
  } else if (targetFramework === "hsk_3_0") {
    recommendedCurrentLevel = ratio >= 0.55 && correctCount >= 3 ? "HSK 2" : "HSK 1";
  } else {
    // hsk_legacy
    if (ratio >= 0.85 && correctCount >= 5) {
      recommendedCurrentLevel = "HSK 3";
    } else if (ratio >= 0.55 && correctCount >= 3) {
      recommendedCurrentLevel = "HSK 2";
    } else {
      recommendedCurrentLevel = "HSK 1";
    }
  }

  const confidence: "high" | "medium" | "low" =
    answeredCount === questions.length
      ? "high"
      : answeredCount >= Math.ceil(questions.length / 2)
        ? "medium"
        : "low";

  const confidenceLabelVi =
    confidence === "high"
      ? `Độ tin cậy cao (${correctCount}/${questions.length} câu đúng)`
      : confidence === "medium"
        ? `Độ tin cậy trung bình (đã trả lời ${answeredCount}/${questions.length} câu)`
        : `Độ tin cậy thấp (mới trả lời ${answeredCount}/${questions.length} câu)`;

  const targetLevel = resolveNextTargetLevel(
    languageCode,
    targetFramework,
    recommendedCurrentLevel
  );

  return {
    languageCode,
    targetFramework,
    algorithmVersion: PLACEMENT_ALGORITHM_VERSION,
    evaluatedAt,
    mode: "assessed",
    answeredCount,
    correctCount,
    totalQuestions: questions.length,
    recommendedCurrentLevel,
    recommendedTargetLevel: targetLevel,
    confidence,
    confidenceLabelVi,
    strengthsVi:
      strengthsVi.length > 0
        ? strengthsVi.slice(0, 3)
        : ["Có nền tảng nhận diện từ khóa sơ cấp"],
    gapsVi:
      gapsVi.length > 0
        ? gapsVi.slice(0, 3)
        : ["Sẵn sàng tăng tốc lên cấu trúc ngữ pháp và bài đọc cấp độ tiếp theo"],
    explanationVi: `Đúng ${correctCount}/${questions.length} câu ở bài đánh giá ${
      languageCode === "de" ? "Tiếng Đức" : "Tiếng Trung"
    } → đề xuất bắt đầu ở ${recommendedCurrentLevel} (bạn vẫn có thể tự điều chỉnh bên dưới).`,
    recommendedCourseLabelVi: describeRecommendedCourse(
      languageCode,
      targetFramework,
      recommendedCurrentLevel
    ),
  };
}
