import {
  Course,
  CourseUnit,
  Examination,
  GrammarTopic,
  Lesson,
  ProficiencyLevel,
  QuestionBankItem,
  VocabularyItem,
} from "@/types";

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

// ==========================================
// 3. COURSE UNITS
// ==========================================
export const SEED_UNITS: CourseUnit[] = [
  // German A1.1
  {
    id: "unit_de_1",
    courseId: "course_de_a1_intro",
    titleVi: "Chương 1: Chào hỏi & Làm quen (Begrüßung und Kennenlernen)",
    orderIndex: 1,
  },
  {
    id: "unit_de_2",
    courseId: "course_de_a1_intro",
    titleVi: "Chương 2: Đồ vật xung quanh & Quán từ der/die/das",
    orderIndex: 2,
  },
  // German A1.2
  {
    id: "unit_de_3",
    courseId: "course_de_a1_life",
    titleVi: "Chương 3: Ẩm thực & Mua sắm (Essen, Trinken und Einkaufen)",
    orderIndex: 1,
  },
  {
    id: "unit_de_4",
    courseId: "course_de_a1_life",
    titleVi: "Chương 4: Thời gian, Cuộc hẹn & Chỉ đường (Uhrzeit und Termine)",
    orderIndex: 2,
  },

  // German A2.1
  {
    id: "unit_de_5",
    courseId: "course_de_a2_daily",
    titleVi: "Chương 1: Nhà ở & Giới từ 2 cách (Wohnen und Wechselpräpositionen)",
    orderIndex: 1,
  },
  {
    id: "unit_de_6",
    courseId: "course_de_a2_daily",
    titleVi: "Chương 2: Sức khỏe & Thăm khám bác sĩ (Körper und Gesundheit)",
    orderIndex: 2,
  },
  // German A2.2
  {
    id: "unit_de_7",
    courseId: "course_de_a2_career",
    titleVi: "Chương 3: Kỷ niệm trong quá khứ với thì Perfekt (Erinnerungen im Perfekt)",
    orderIndex: 1,
  },
  {
    id: "unit_de_8",
    courseId: "course_de_a2_career",
    titleVi: "Chương 4: Môi trường công sở & Mệnh đề phụ với weil (Beruf und Kausalsätze)",
    orderIndex: 2,
  },

  // Chinese HSK 1
  {
    id: "unit_zh_1",
    courseId: "course_zh_hsk1_basics",
    titleVi: "Bài 1: Xin chào & Chữ số (你好与数字)",
    orderIndex: 1,
  },
  {
    id: "unit_zh_2",
    courseId: "course_zh_hsk1_basics",
    titleVi: "Bài 2: Gia đình & Đại từ nhân xưng (家人与人称代词)",
    orderIndex: 2,
  },

  // Chinese HSK 2
  {
    id: "unit_zh_3",
    courseId: "course_zh_hsk2_elementary",
    titleVi: "Bài 3: Mua sắm & Gọi món tại nhà hàng (买东西与餐厅点菜)",
    orderIndex: 1,
  },
  {
    id: "unit_zh_4",
    courseId: "course_zh_hsk2_elementary",
    titleVi: "Bài 4: So sánh, Thời tiết & Sức khỏe (比较、天气与身体)",
    orderIndex: 2,
  },

  // Chinese TOCFL Band A
  {
    id: "unit_zh_5",
    courseId: "course_zh_tocfl_band_a",
    titleVi: "Chương 1: Giao thông công cộng & Thẻ EasyCard (捷運、公車與悠遊卡)",
    orderIndex: 1,
  },
  {
    id: "unit_zh_6",
    courseId: "course_zh_tocfl_band_a",
    titleVi: "Chương 2: Ẩm thực Chợ đêm & Giao dịch thường nhật (夜市美食與生活結帳)",
    orderIndex: 2,
  },

  // German B1 Units (Pro)
  {
    id: "unit_de_b1_1",
    courseId: "course_de_b1_ausbildung",
    titleVi: "Chương 1: Hồ sơ xin việc & Phỏng vấn du học nghề (Bewerbung & Vorstellungsgespräch)",
    orderIndex: 1,
  },
  {
    id: "unit_de_b1_2",
    courseId: "course_de_b1_ausbildung",
    titleVi: "Chương 2: Thể bị động (Passiv) & Đời sống làm việc tại Đức",
    orderIndex: 2,
  },

  // German B2 Units (Pro)
  {
    id: "unit_de_b2_1",
    courseId: "course_de_b2_professional",
    titleVi: "Chương 1: Thuyết trình công sở & Tranh luận chuyên môn (Präsentation & Diskussion)",
    orderIndex: 1,
  },
  {
    id: "unit_de_b2_2",
    courseId: "course_de_b2_professional",
    titleVi: "Chương 2: Đàm phán thương mại & Liên từ kép hai thành phần (Verhandlungen)",
    orderIndex: 2,
  },

  // Chinese HSK 3 Units (Pro)
  {
    id: "unit_zh_hsk3_1",
    courseId: "course_zh_hsk3_intermediate",
    titleVi: "Chương 1: Công việc văn phòng & Câu chữ 把 (办公室工作与把字句)",
    orderIndex: 1,
  },
  {
    id: "unit_zh_hsk3_2",
    courseId: "course_zh_hsk3_intermediate",
    titleVi: "Chương 2: Kế hoạch du lịch & Trợ từ động thái 过/着 (旅行计划)",
    orderIndex: 2,
  },

  // Chinese HSK 4 Units (Pro)
  {
    id: "unit_zh_hsk4_1",
    courseId: "course_zh_hsk4_upper",
    titleVi: "Chương 1: Bảo vệ môi trường & Câu chữ 被 (环境保护与被字句)",
    orderIndex: 1,
  },
  {
    id: "unit_zh_hsk4_2",
    courseId: "course_zh_hsk4_upper",
    titleVi: "Chương 2: Bí quyết thành công & Liên từ 不仅...而且... (成功秘诀)",
    orderIndex: 2,
  },

  // Chinese TOCFL Band B Units (Pro)
  {
    id: "unit_zh_tocfl_b_1",
    courseId: "course_zh_tocfl_band_b",
    titleVi: "Chương 1: Chọn môn học & Đời sống đại học Đài Loan (選課與大學生活)",
    orderIndex: 1,
  },
  {
    id: "unit_zh_tocfl_b_2",
    courseId: "course_zh_tocfl_band_b",
    titleVi: "Chương 2: Xin học bổng & Thuyết trình chuyên đề (申請獎學金與專題簡報)",
    orderIndex: 2,
  },
];

// ==========================================
// 4. LESSONS
// ==========================================
const SEED_LESSONS_BASE: Lesson[] = [
  // Lesson 1: German A1 Hello
  {
    id: "lesson_de_hello",
    unitId: "unit_de_1",
    titleVi: "Bài 1: Hallo! Wie geht's? (Chào hỏi & Tự giới thiệu)",
    estimatedMinutes: 20,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b1",
        lessonId: "lesson_de_hello",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Lời mở đầu",
          body: "Trong bài học đầu tiên này, chúng ta sẽ làm quen với những câu chào hỏi thông dụng nhất tại Đức và cách tự giới thiệu bản thân.",
        },
      },
      {
        id: "b2",
        lessonId: "lesson_de_hello",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại mẫu: Tại lớp học tiếng Đức",
          lines: [
            { speaker: "Anna", text: "Guten Tag! Ich heiße Anna. Wie heißen Sie?", translationVi: "Xin chào! Tôi tên là Anna. Ngài tên là gì?" },
            { speaker: "Nam", text: "Guten Tag! Mein Name ist Nam. Ich komme aus Vietnam.", translationVi: "Xin chào! Tên tôi là Nam. Tôi đến từ Việt Nam." },
            { speaker: "Anna", text: "Freut mich, Nam! Sprechen Sie Deutsch?", translationVi: "Rất vui được gặp bạn, Nam! Bạn có nói tiếng Đức không?" },
            { speaker: "Nam", text: "Ja, ein bisschen. Ich lerne gerade Deutsch A1.", translationVi: "Vâng, một chút. Tôi đang học tiếng Đức A1." },
          ],
        },
      },
      {
        id: "b3",
        lessonId: "lesson_de_hello",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng trọng tâm trong bài",
          words: [
            { word: "heißen", translation: "tên là (động từ)", example: "Ich heiße Anna." },
            { word: "kommen aus", translation: "đến từ", example: "Ich komme aus Vietnam." },
            { word: "sprechen", translation: "nói", example: "Ich spreche Deutsch." },
            { word: "Guten Tag", translation: "Xin chào (ban ngày)", example: "Guten Tag, Herr Müller!" },
          ],
        },
      },
      {
        id: "b4",
        lessonId: "lesson_de_hello",
        blockType: "tip",
        orderIndex: 4,
        content: {
          title: "Mẹo văn hóa Đức",
          text: "Ở Đức, khi nói chuyện với người mới quen hoặc trong môi trường công sở, luôn dùng đại từ lịch sự 'Sie' (viết hoa chữ S). Chỉ dùng 'du' với bạn bè thân thiết, người trong gia đình hoặc trẻ em.",
        },
      },
      {
        id: "b4_ex",
        lessonId: "lesson_de_hello",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành tương tác: Chọn cách chia động từ đúng",
          prompt: "Điền dạng động từ thích hợp: 'Guten Tag! Ich ___ Anna. Wie heißen Sie?'",
          questionType: "single_choice",
          options: ["heiße", "heißt", "heißen", "heiß"],
          correctAnswer: "heiße",
          explanationVi: "Chủ ngữ là đại từ ngôi thứ nhất số ít 'Ich' thì động từ heißen chia thêm đuôi '-e' thành 'heiße'.",
        },
      },
    ],
  },

  // Lesson 2: German A1 Articles
  {
    id: "lesson_de_articles",
    unitId: "unit_de_2",
    titleVi: "Bài 2: Der, Die, Das - Bí quyết làm chủ giống danh từ",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b5",
        lessonId: "lesson_de_articles",
        blockType: "grammar_breakdown",
        orderIndex: 1,
        content: {
          title: "3 giống danh từ trong tiếng Đức",
          explanation: "Mỗi danh từ tiếng Đức đều mang một giống ngữ pháp nhất định: Giống đực (maskulin - der), Giống cái (feminin - die), Giống trung (neutral - das). Khi học danh từ mới, bắt buộc phải học kèm quán từ và dạng số nhiều!",
          table: [
            { gender: "Giống đực (maskulin)", article: "der", example: "der Tisch (cái bàn)", plural: "die Tische" },
            { gender: "Giống cái (feminin)", article: "die", example: "die Lampe (cây đèn)", plural: "die Lampen" },
            { gender: "Giống trung (neutral)", article: "das", example: "das Buch (cuốn sách)", plural: "die Bücher" },
          ],
        },
      },
      {
        id: "b5_dlg",
        lessonId: "lesson_de_articles",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Tìm đồ vật trong phòng học",
          lines: [
            { speaker: "Lehrerin", text: "Was ist das hier auf dem Tisch?", translationVi: "Đây là cái gì ở trên bàn?" },
            { speaker: "Minh", text: "Das ist das Kursbuch. Und dort steht die Lampe.", translationVi: "Đó là cuốn giáo trình. Và đằng kia là cây đèn." },
            { speaker: "Lehrerin", text: "Sehr gut! Und wie heißt der Artikel von 'Tisch'?", translationVi: "Rất tốt! Thế quán từ của 'Tisch' là gì?" },
            { speaker: "Minh", text: "Der Tisch! Und im Plural sagt man 'die Tische'.", translationVi: "Der Tisch! Và ở dạng số nhiều người ta nói là 'die Tische'." },
          ],
        },
      },
      {
        id: "b5_voc",
        lessonId: "lesson_de_articles",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng danh từ kèm quán từ & số nhiều",
          words: [
            { word: "der Tisch", pronunciation: "[tɪʃ]", translation: "cái bàn (số nhiều: die Tische)", example: "Der Tisch ist neu." },
            { word: "die Lampe", pronunciation: "[ˈlampə]", translation: "cây đèn (số nhiều: die Lampen)", example: "Die Lampe ist sehr hell." },
            { word: "das Buch", pronunciation: "[buːx]", translation: "cuốn sách (số nhiều: die Bücher)", example: "Wo ist das Buch?" },
            { word: "die Zeitung", pronunciation: "[ˈt͡saɪ̯tʊŋ]", translation: "tờ báo (đuôi -ung luôn là die)", example: "Ich lese die Zeitung." },
            { word: "das Mädchen", pronunciation: "[ˈmɛːtçən]", translation: "cô bé (đuôi -chen luôn là das)", example: "Das Mädchen lernt Deutsch." },
            { word: "der Schlüssel", pronunciation: "[ˈʃlʏsl̩]", translation: "chìa khóa (số nhiều: die Schlüssel)", example: "Hier ist der Schlüssel." },
          ],
        },
      },
      {
        id: "b5_tip",
        lessonId: "lesson_de_articles",
        blockType: "tip",
        orderIndex: 4,
        content: {
          title: "Mẹo nhận diện nhanh giống danh từ theo hậu tố (Suffix-Regel)",
          text: "100% danh từ tận cùng bằng -ung, -heit, -keit, -schaft, -tion, -tät mang giống cái (die). 100% danh từ giảm nhẹ tận cùng bằng -chen, -lein mang giống trung (das). Danh từ tận cùng bằng -ling, -ismus, -ig mang giống đực (der).",
        },
      },
      {
        id: "b5_ex",
        lessonId: "lesson_de_articles",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành 1: Xác định quán từ đúng",
          prompt: "Chọn quán từ xác định đúng cho danh từ 'Buch' (cuốn sách): 'Wo ist ___ Buch?'",
          questionType: "single_choice",
          options: ["das", "der", "die", "den"],
          correctAnswer: "das",
          explanationVi: "Danh từ 'Buch' trong tiếng Đức thuộc giống trung (neutral), do đó quán từ xác định cách Nominativ là 'das'.",
        },
      },
      {
        id: "b5_ex2",
        lessonId: "lesson_de_articles",
        blockType: "exercise_embed",
        orderIndex: 6,
        content: {
          title: "Thực hành 2: Quy tắc hậu tố danh từ",
          prompt: "Dựa vào quy tắc hậu tố '-ung', danh từ 'Wohnung' (căn hộ) đi với quán từ nào?",
          questionType: "single_choice",
          options: ["die Wohnung", "der Wohnung", "das Wohnung", "den Wohnung"],
          correctAnswer: "die Wohnung",
          explanationVi: "Mọi danh từ tiếng Đức có hậu tố '-ung' (die Wohnung, die Zeitung, die Übung) đều thuộc giống cái (die).",
        },
      },
    ],
  },

  // Lesson 3: German A1.2 Essen & Supermarkt
  {
    id: "lesson_de_essen",
    unitId: "unit_de_3",
    titleVi: "Bài 3: Im Supermarkt & Restaurant (Đi siêu thị & Gọi món)",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_de_3_1",
        lessonId: "lesson_de_essen",
        blockType: "dialogue",
        orderIndex: 1,
        content: {
          title: "Hội thoại tại nhà hàng Đức",
          lines: [
            { speaker: "Kellner", text: "Guten Abend! Was möchten Sie bestellen?", translationVi: "Chào buổi tối! Quý khách muốn gọi món gì ạ?" },
            { speaker: "Lukas", text: "Ich möchte ein Wiener Schnitzel mit Kartoffelsalat, bitte.", translationVi: "Tôi muốn một phần Schnitzel phong cách Vienna với salad khoai tây, xin cảm ơn." },
            { speaker: "Kellner", text: "Und zu trinken?", translationVi: "Còn đồ uống thì sao ạ?" },
            { speaker: "Lukas", text: "Ein Glas Mineralwasser, bitte. Zahlen bitte, zusammen!", translationVi: "Cho tôi một ly nước khoáng. Làm ơn tính tiền chung nhé!" },
          ],
        },
      },
      {
        id: "b_de_3_voc",
        lessonId: "lesson_de_essen",
        blockType: "vocabulary_spotlight",
        orderIndex: 2,
        content: {
          title: "Từ vựng gọi món & thanh toán tại nhà hàng",
          words: [
            { word: "die Speisekarte", pronunciation: "[ˈʃpaɪ̯zəˌkaʁtə]", translation: "thực đơn (menu)", example: "Bringen Sie mir bitte die Speisekarte!" },
            { word: "bestellen", pronunciation: "[bəˈʃtɛlən]", translation: "gọi món, đặt hàng", example: "Was möchten Sie bestellen?" },
            { word: "das Mineralwasser", pronunciation: "[minəˈʁaːlˌvasɐ]", translation: "nước khoáng", example: "Ich trinke gern ein Glas Mineralwasser." },
            { word: "die Rechnung", pronunciation: "[ˈʁɛçnʊŋ]", translation: "hóa đơn thanh toán", example: "Die Rechnung, bitte!" },
          ],
        },
      },
      {
        id: "b_de_3_2",
        lessonId: "lesson_de_essen",
        blockType: "grammar_breakdown",
        orderIndex: 3,
        content: {
          title: "Cách 4 trực tiếp (Akkusativ) với đồ ăn thức uống",
          explanation: "Khi gọi món hoặc mua đồ, tân ngữ trực tiếp chịu tác động của động từ (nehmen, bestellen, kaufen, haben, essen) sẽ biến đổi ở giống đực: der -> den, ein -> einen, kein -> keinen. Giống cái và giống trung giữ nguyên dạng.",
          table: [
            { gender: "Giống đực (der Salat)", article: "den / einen / keinen", example: "Ich nehme einen Salat.", plural: "Biến đổi der -> den" },
            { gender: "Giống cái (die Suppe)", article: "die / eine / keine", example: "Ich bestelle eine Suppe.", plural: "Giữ nguyên như Nominativ" },
            { gender: "Giống trung (das Wasser)", article: "das / ein / kein", example: "Ich möchte ein Glas Wasser.", plural: "Giữ nguyên như Nominativ" },
          ],
        },
      },
      {
        id: "b_de_3_tip",
        lessonId: "lesson_de_essen",
        blockType: "tip",
        orderIndex: 4,
        content: {
          title: "Văn hóa thanh toán tại Đức: Zusammen oder getrennt?",
          text: "Khi bạn nói 'Zahlen, bitte!' (Tính tiền!), bồi bàn ở Đức luôn hỏi: 'Zusammen oder getrennt?' (Tính chung hay tính riêng từng người?). Việc chia hóa đơn trả riêng ('Getrennt, bitte!') rất phổ biến và lịch sự ở Đức.",
        },
      },
      {
        id: "b_de_3_ex",
        lessonId: "lesson_de_essen",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành: Gọi món và dùng Akkusativ",
          prompt: "Chọn câu gọi một ly nước khoáng đúng ngữ pháp.",
          questionType: "single_choice",
          options: ["Ich möchte ein Glas Mineralwasser.", "Ich möchte einen Glas Mineralwasser.", "Ich möchten ein Glas Mineralwasser."],
          correctAnswer: "Ich möchte ein Glas Mineralwasser.",
          explanationVi: "Glas là danh từ giống trung (das Glas), nên mạo từ không xác định ở Akkusativ vẫn là ein. Động từ möchten chia theo chủ ngữ ich thành möchte.",
        },
      },
    ],
  },

  // Lesson 4: German A1.2 Uhrzeit & Termine
  {
    id: "lesson_de_uhrzeit",
    unitId: "unit_de_4",
    titleVi: "Bài 4: Wie viel Uhr ist es? (Hỏi giờ & Lên lịch hẹn)",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_de_4_1",
        lessonId: "lesson_de_uhrzeit",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Hệ thống chỉ giờ trong tiếng Đức",
          body: "Trong tiếng Đức có 2 cách xem giờ: Cách chuẩn trang trọng (Offizielle Uhrzeit: 14:30 = vierzehn Uhr dreißig) và cách giao tiếp thân mật (Inoffizielle Uhrzeit: 14:30 = halb drei). Lưu ý 'halb drei' nghĩa là 2 giờ rưỡi!",
        },
      },
      {
        id: "b_de_4_dlg",
        lessonId: "lesson_de_uhrzeit",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Hỏi giờ và hẹn xem phim",
          lines: [
            { speaker: "Julia", text: "Entschuldigung, wie spät ist es jetzt?", translationVi: "Xin lỗi, bây giờ là mấy giờ rồi?" },
            { speaker: "Markus", text: "Es ist Viertel vor sieben. Wann beginnt der Film?", translationVi: "Bây giờ là 7 giờ kém 15 (6:45). Khi nào bộ phim bắt đầu?" },
            { speaker: "Julia", text: "Um halb acht! Wir haben noch fünfundvierzig Minuten Zeit.", translationVi: "Lúc 7 giờ rưỡi (7:30)! Chúng ta vẫn còn 45 phút nữa." },
          ],
        },
      },
      {
        id: "b_de_4_voc",
        lessonId: "lesson_de_uhrzeit",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng hỏi giờ & cuộc hẹn",
          words: [
            { word: "Viertel nach", pronunciation: "[ˈfɪʁtl̩ nax]", translation: "hơn 15 phút (VD: Viertel nach drei = 3:15)", example: "Es ist Viertel nach acht." },
            { word: "Viertel vor", pronunciation: "[ˈfɪʁtl̩ foːɐ̯]", translation: "kém 15 phút (VD: Viertel vor vier = 3:45)", example: "Wir treffen uns um Viertel vor sieben." },
            { word: "halb", pronunciation: "[halp]", translation: "rưỡi (tính hướng tới giờ tiếp theo)", example: "Um halb drei (lúc 2:30)." },
            { word: "pünktlich", pronunciation: "[ˈpʏŋktlɪç]", translation: "đúng giờ", example: "Bitte komm morgen pünktlich!" },
          ],
        },
      },
      {
        id: "b_de_4_gram",
        lessonId: "lesson_de_uhrzeit",
        blockType: "grammar_breakdown",
        orderIndex: 4,
        content: {
          title: "So sánh Giờ hành chính (24h) và Giờ giao tiếp (12h)",
          explanation: "Giờ hành chính đọc: Giờ + Uhr + Phút. Giờ giao tiếp dùng nach (hơn), vor (kém) và halb (rưỡi - cộng thêm 1 đơn vị giờ).",
          table: [
            { gender: "14:15", article: "vierzehn Uhr fünfzehn", example: "Es ist Viertel nach zwei.", plural: "2 giờ 15 chiều" },
            { gender: "14:30", article: "vierzehn Uhr dreißig", example: "Es ist halb drei.", plural: "2 giờ 30 chiều" },
            { gender: "14:45", article: "vierzehn Uhr fünfundvierzig", example: "Es ist Viertel vor drei.", plural: "3 giờ kém 15 chiều" },
          ],
        },
      },
      {
        id: "b_de_4_ex",
        lessonId: "lesson_de_uhrzeit",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành: Xem giờ thân mật",
          prompt: "Trong tiếng Đức giao tiếp hàng ngày, 'halb vier' có nghĩa là mấy giờ?",
          questionType: "single_choice",
          options: ["3 giờ 30 phút (3:30)", "4 giờ 30 phút (4:30)", "3 giờ 15 phút (3:15)", "4 giờ kém 15 (3:45)"],
          correctAnswer: "3 giờ 30 phút (3:30)",
          explanationVi: "'halb vier' mang ý nghĩa là đã đi được một nửa chặng đường đến 4 giờ, tức là 3 giờ 30 phút.",
        },
      },
    ],
  },

  // Lesson 5: German A2.1 Wohnen & Wechselpräpositionen
  {
    id: "lesson_de_wohnen",
    unitId: "unit_de_5",
    titleVi: "Bài 5: Mein Zuhause & Giới từ 2 cách (Wechselpräpositionen)",
    estimatedMinutes: 30,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_de_5_1",
        lessonId: "lesson_de_wohnen",
        blockType: "grammar_breakdown",
        orderIndex: 1,
        content: {
          title: "Quy tắc vàng: Wohin? (Akkusativ) vs. Wo? (Dativ)",
          explanation: "9 giới từ 2 cách (an, auf, hinter, in, neben, über, unter, vor, zwischen) đi với Akkusativ khi chỉ phương hướng chuyển động (Wohin? - Đặt vào đâu?), và đi với Dativ khi chỉ vị trí tĩnh tại (Wo? - Nằm ở đâu?).",
          table: [
            { question: "Wohin? (Hành động / Akkusativ)", example: "Ich stelle das Buch auf den Tisch.", note: "der Tisch -> den Tisch" },
            { question: "Wo? (Vị trí tĩnh / Dativ)", example: "Das Buch liegt auf dem Tisch.", note: "der Tisch -> dem Tisch" },
          ],
        },
      },
      {
        id: "b_de_5_dlg",
        lessonId: "lesson_de_wohnen",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Sắp xếp căn hộ mới",
          lines: [
            { speaker: "Clara", text: "Wohin stellen wir das neue Sofa?", translationVi: "Chúng ta đặt chiếc ghế sofa mới vào đâu?" },
            { speaker: "Tobias", text: "Wir stellen das Sofa vor das Fenster. Und der Teppich liegt schon unter dem Tisch.", translationVi: "Chúng ta đặt sofa trước cửa sổ. Còn tấm thảm thì đã trải dưới bàn rồi." },
            { speaker: "Clara", text: "Super! Ich hänge noch das Bild an die Wand neben die Tür.", translationVi: "Tuyệt! Mình treo thêm bức tranh lên tường cạnh cửa ra vào nhé." },
          ],
        },
      },
      {
        id: "b_de_5_voc",
        lessonId: "lesson_de_wohnen",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng không gian sống & giới từ 2 cách",
          words: [
            { word: "die Wand", pronunciation: "[vant]", translation: "bức tường (dùng với giới từ an)", example: "Das Bild hängt an der Wand." },
            { word: "der Teppich", pronunciation: "[ˈtɛpɪç]", translation: "tấm thảm trải sàn", example: "Der Teppich liegt auf dem Boden." },
            { word: "zwischen", pronunciation: "[ˈt͡svɪʃn̩]", translation: "ở giữa (hai vật)", example: "Der Stuhl steht zwischen dem Tisch und dem Schrank." },
            { word: "neben", pronunciation: "[ˈneːbn̩]", translation: "bên cạnh", example: "Die Lampe steht neben dem Sofa." },
          ],
        },
      },
      {
        id: "b_de_5_ex",
        lessonId: "lesson_de_wohnen",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Xác định vị trí tĩnh (Wo - Dativ)",
          prompt: "Chọn câu đúng để diễn tả: 'Cuốn sách đang nằm trên bàn (vị trí tĩnh)':",
          questionType: "single_choice",
          options: [
            "Das Buch liegt auf dem Tisch. (Dativ - dem Tisch)",
            "Das Buch liegt auf den Tisch.",
            "Das Buch stellt auf dem Tisch.",
            "Das Buch liegt in der Tisch.",
          ],
          correctAnswer: "Das Buch liegt auf dem Tisch. (Dativ - dem Tisch)",
          explanationVi: "Vị trí tĩnh trả lời câu hỏi 'Wo?' (Ở đâu?), do đó giới từ 'auf' đi với cách Dativ: der Tisch -> dem Tisch.",
        },
      },
    ],
  },

  // Lesson 6: German A2.1 Körper & Gesundheit
  {
    id: "lesson_de_gesundheit",
    unitId: "unit_de_6",
    titleVi: "Bài 6: Beim Arzt (Đi khám bệnh & Lời khuyên sức khỏe)",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_de_6_1",
        lessonId: "lesson_de_gesundheit",
        blockType: "dialogue",
        orderIndex: 1,
        content: {
          title: "Hội thoại tại phòng khám bác sĩ",
          lines: [
            { speaker: "Arzt", text: "Guten Tag! Was fehlt Ihnen denn?", translationVi: "Chào anh! Anh cảm thấy không khỏe ở đâu?" },
            { speaker: "Patient", text: "Ich habe seit drei Tagen starke Kopfschmerzen und Fieber.", translationVi: "Tôi bị đau đầu dữ dội và sốt suốt 3 ngày nay." },
            { speaker: "Arzt", text: "Sie sollten viel Tee trinken und zwei Tage im Bett bleiben. Ich schreibe Sie krank.", translationVi: "Anh nên uống nhiều trà và nghỉ ngơi trên giường 2 ngày. Tôi sẽ viết giấy nghỉ ốm cho anh." },
          ],
        },
      },
      {
        id: "b_de_6_voc",
        lessonId: "lesson_de_gesundheit",
        blockType: "vocabulary_spotlight",
        orderIndex: 2,
        content: {
          title: "Từ vựng y tế & triệu chứng bệnh",
          words: [
            { word: "die Kopfschmerzen", pronunciation: "[ˈkɔpfˌʃmɛʁt͡sn̩]", translation: "chứng đau đầu (luôn dùng số nhiều)", example: "Ich habe starke Kopfschmerzen." },
            { word: "das Fieber", pronunciation: "[ˈfiːbɐ]", translation: "cơn sốt", example: "Das Kind hat hohes Fieber." },
            { word: "das Rezept", pronunciation: "[ʁeˈt͡sɛpt]", translation: "đơn thuốc bác sĩ kê", example: "Hier ist das Rezept für die Apotheke." },
            { word: "die Krankmeldung", pronunciation: "[ˈkʁaŋkˌmɛldʊŋ]", translation: "giấy xác nhận nghỉ ốm", example: "Ich brauche eine Krankmeldung für meinen Arbeitgeber." },
          ],
        },
      },
      {
        id: "b_de_6_gram",
        lessonId: "lesson_de_gesundheit",
        blockType: "grammar_breakdown",
        orderIndex: 3,
        content: {
          title: "3 cách diễn tả cơn đau trong tiếng Đức",
          explanation: "Bạn có thể dùng: (1) Ich habe + Bộ phận + -schmerzen; (2) Mein/Meine + Bộ phận + tut/tun weh; (3) Mir tut/tun + der/die/das Bộ phận + weh.",
          table: [
            { gender: "Cách 1 (haben)", article: "Kopfschmerzen / Halsschmerzen", example: "Ich habe Halsschmerzen.", plural: "Đau họng" },
            { gender: "Cách 2 (wehtun số ít)", article: "tut weh", example: "Mein Kopf tut weh.", plural: "Đầu tôi bị đau" },
            { gender: "Cách 3 (wehtun số nhiều)", article: "tun weh", example: "Meine Augen tun weh.", plural: "Đôi mắt tôi bị đau" },
          ],
        },
      },
      {
        id: "b_de_6_ex",
        lessonId: "lesson_de_gesundheit",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Khám bệnh",
          prompt: "Khi bác sĩ hỏi 'Was fehlt Ihnen?', câu này mang ý nghĩa gì?",
          questionType: "single_choice",
          options: ["Bạn cảm thấy không khỏe ở đâu / Bạn có triệu chứng gì?", "Bạn bao nhiêu tuổi?", "Bạn sống ở đâu?", "Bạn làm nghề gì?"],
          correctAnswer: "Bạn cảm thấy không khỏe ở đâu / Bạn có triệu chứng gì?",
          explanationVi: "'Was fehlt Ihnen?' là câu hỏi thông dụng chuẩn mực của các bác sĩ Đức khi bắt đầu khám bệnh.",
        },
      },
    ],
  },

  // Lesson 7: German A2.2 Perfekt
  {
    id: "lesson_de_perfekt",
    unitId: "unit_de_7",
    titleVi: "Bài 7: Was hast du gemacht? (Thì quá khứ hoàn thành Perfekt)",
    estimatedMinutes: 30,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_de_7_1",
        lessonId: "lesson_de_perfekt",
        blockType: "grammar_breakdown",
        orderIndex: 1,
        content: {
          title: "Cấu trúc thì Perfekt trong giao tiếp hàng ngày",
          explanation: "Công thức: haben / sein (chia ở vị trí 2) + ... + Partizip II (ở cuối câu). Dùng 'sein' cho các động từ chuyển động (gehen, fahren, fliegen, kommen) hoặc biến đổi trạng thái (aufwachen, einschlafen) và 2 động từ đặc biệt (sein, bleiben). Đa số các động từ còn lại dùng 'haben'.",
          table: [
            { gender: "Nhóm dùng haben", article: "haben + ge-...-t / -en", example: "Ich habe gestern Deutsch gelernt.", plural: "Động từ có tân ngữ / tĩnh" },
            { gender: "Nhóm dùng sein", article: "sein + ge-...-en", example: "Am Wochenende bin ich nach München gefahren.", plural: "Di chuyển / đổi trạng thái" },
          ],
        },
      },
      {
        id: "b_de_7_dlg",
        lessonId: "lesson_de_perfekt",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Kể chuyện cuối tuần vừa qua",
          lines: [
            { speaker: "Lena", text: "Hallo Paul! Was hast du am Wochenende gemacht?", translationVi: "Chào Paul! Cuối tuần vừa rồi bạn đã làm gì?" },
            { speaker: "Paul", text: "Am Samstag habe ich eingekauft und meine Wohnung geputzt.", translationVi: "Thứ Bảy mình đã đi mua đồ và dọn dẹp căn hộ." },
            { speaker: "Lena", text: "Und am Sonntag? Bist du zu Hause geblieben?", translationVi: "Còn Chủ nhật thì sao? Bạn đã ở nhà à?" },
            { speaker: "Paul", text: "Nein, ich bin mit Freunden nach Potsdam gefahren!", translationVi: "Không, mình đã đi tàu cùng bạn bè tới Potsdam!" },
          ],
        },
      },
      {
        id: "b_de_7_voc",
        lessonId: "lesson_de_perfekt",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Các dạng quá khứ phân từ (Partizip II) quan trọng",
          words: [
            { word: "gemacht", pronunciation: "[ɡəˈmaxt]", translation: "đã làm (từ machen -> haben)", example: "Was hast du gestern gemacht?" },
            { word: "eingekauft", pronunciation: "[ˈaɪ̯nɡəˌkaʊ̯ft]", translation: "đã mua sắm (động từ tách einkaufen)", example: "Wir haben im Supermarkt eingekauft." },
            { word: "gefahren", pronunciation: "[ɡəˈfaːʁən]", translation: "đã đi xe/tàu (từ fahren -> sein)", example: "Ich bin mit dem Zug gefahren." },
            { word: "geblieben", pronunciation: "[ɡəˈbliːbn̩]", translation: "đã ở lại (từ bleiben -> sein)", example: "Er ist gestern zu Hause geblieben." },
          ],
        },
      },
      {
        id: "b_de_7_ex",
        lessonId: "lesson_de_perfekt",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Thì quá khứ Perfekt",
          prompt: "Chọn câu thì Perfekt đúng: 'Hôm qua tôi đã mua một cuốn sách.'",
          questionType: "single_choice",
          options: [
            "Gestern habe ich ein Buch gekauft.",
            "Gestern bin ich ein Buch gekauft.",
            "Gestern habe ich ein Buch kaufen.",
            "Gestern kaufe ich ein Buch.",
          ],
          correctAnswer: "Gestern habe ich ein Buch gekauft.",
          explanationVi: "Động từ 'kaufen' đi với trợ động từ 'haben' và dạng quá khứ phân từ Partizip II là 'gekauft'.",
        },
      },
    ],
  },

  // Lesson 8: German A2.2 Kausalsatz mit weil
  {
    id: "lesson_de_weil",
    unitId: "unit_de_8",
    titleVi: "Bài 8: Im Büro & Mệnh đề chỉ nguyên nhân với weil",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_de_8_1",
        lessonId: "lesson_de_weil",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Quy tắc trật tự từ với liên từ phụ thuộc 'weil'",
          body: "Khi dùng liên từ 'weil' (bởi vì) để giải thích lý do, động từ được chia sẽ bị đẩy xuống đứng ở vị trí CUỐI CÙNG của mệnh đề phụ: 'Ich lerne Deutsch, weil ich in Deutschland arbeiten möchte.'",
        },
      },
      {
        id: "b_de_8_dlg",
        lessonId: "lesson_de_weil",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Xin đến muộn vì tàu trễ",
          lines: [
            { speaker: "Herr Weber", text: "Hallo Minh, warum kommst du heute später ins Büro?", translationVi: "Chào Minh, sao hôm nay bạn đến văn phòng muộn vậy?" },
            { speaker: "Minh", text: "Es tut mir leid, weil die S-Bahn zwanzig Minuten Verspätung hat.", translationVi: "Tôi rất xin lỗi, bởi vì tàu S-Bahn bị trễ 20 phút." },
            { speaker: "Herr Weber", text: "Kein Problem! Wir fangen mit der Besprechung um zehn Uhr an.", translationVi: "Không sao đâu! Chúng ta sẽ bắt đầu cuộc họp lúc 10 giờ." },
          ],
        },
      },
      {
        id: "b_de_8_voc",
        lessonId: "lesson_de_weil",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng công sở & liên từ nguyên nhân",
          words: [
            { word: "weil", pronunciation: "[vaɪ̯l]", translation: "bởi vì (động từ chia đứng cuối câu)", example: "Ich bleibe zu Hause, weil ich krank bin." },
            { word: "die Verspätung", pronunciation: "[fɛɐ̯ˈʃpɛːtʊŋ]", translation: "sự trễ giờ", example: "Der Zug hat leider Verspätung." },
            { word: "die Besprechung", pronunciation: "[bəˈʃpʁɛçʊŋ]", translation: "cuộc họp công việc", example: "Die Besprechung dauert eine Stunde." },
            { word: "deshalb", pronunciation: "[ˈdɛshalp]", translation: "vì vậy, do đó (động từ đứng ngay sau deshalb)", example: "Ich bin krank, deshalb bleibe ich zu Hause." },
          ],
        },
      },
      {
        id: "b_de_8_ex",
        lessonId: "lesson_de_weil",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Mệnh đề liên từ weil",
          prompt: "Điền câu chính xác: 'Er bleibt zu Hause, weil er krank ___.'",
          questionType: "single_choice",
          options: ["ist", "sein", "wird", "war"],
          correctAnswer: "ist",
          explanationVi: "Trong mệnh đề phụ với 'weil', động từ chia theo ngôi 'er' là 'ist' và đứng ở vị trí cuối cùng của câu.",
        },
      },
    ],
  },

  // Lesson 9: Chinese HSK 1 Pinyin
  {
    id: "lesson_zh_pinyin",
    unitId: "unit_zh_1",
    titleVi: "Bài 1: Nǐ hǎo! Thanh điệu & Chào hỏi cơ bản",
    estimatedMinutes: 20,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b6",
        lessonId: "lesson_zh_pinyin",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Hệ thống Thanh điệu tiếng Trung",
          body: "Tiếng Trung có 4 thanh điệu chính và 1 thanh nhẹ. Thay đổi thanh điệu sẽ thay đổi hoàn toàn ý nghĩa của từ. Ví dụ: mā (mẹ), má (cây gai), mǎ (ngựa), mà (mắng).",
        },
      },
      {
        id: "b7",
        lessonId: "lesson_zh_pinyin",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại chào hỏi",
          lines: [
            { speaker: "Lý Lôi (李雷)", text: "你好！(Nǐ hǎo!)", translationVi: "Xin chào!" },
            { speaker: "Hàn Mai Mai (韩梅梅)", text: "你好！很高兴认识你。(Nǐ hǎo! Hěn gāoxìng rènshí nǐ.)", translationVi: "Xin chào! Rất vui được quen biết bạn." },
            { speaker: "Lý Lôi (李雷)", text: "你学习汉语吗？(Nǐ xuéxí hànyǔ ma?)", translationVi: "Bạn có học tiếng Trung không?" },
            { speaker: "Hàn Mai Mai (韩梅梅)", text: "是的，我正在学习HSK 1。(Shì de, wǒ zhèngzài xuéxí HSK 1.)", translationVi: "Đúng vậy, tôi đang học HSK 1." },
          ],
        },
      },
      {
        id: "b7_voc",
        lessonId: "lesson_zh_pinyin",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng giao tiếp mở đầu HSK 1",
          words: [
            { word: "你好", pronunciation: "nǐ hǎo", simplified: "你好", traditional: "你好", translation: "xin chào", example: "你好！我是李雷。" },
            { word: "谢谢", pronunciation: "xièxie", simplified: "谢谢", traditional: "謝謝", translation: "cảm ơn", example: "谢谢你的帮助！" },
            { word: "不客气", pronunciation: "bú kèqi", simplified: "不客气", traditional: "不客氣", translation: "đừng khách sáo / không có chi", example: "谢谢！— 不客气！" },
            { word: "认识", pronunciation: "rènshi", simplified: "认识", traditional: "認識", translation: "quen biết", example: "很高兴认识你。" },
          ],
        },
      },
      {
        id: "b7_tip",
        lessonId: "lesson_zh_pinyin",
        blockType: "tip",
        orderIndex: 4,
        content: {
          title: "Quy tắc biến điệu của Thanh 3 (nǐ + hǎo -> ní hǎo)",
          text: "Khi hai âm tiết mang Thanh 3 đi liền nhau (ví dụ: 你 nǐ + 好 hǎo), âm tiết thứ nhất sẽ được đọc thành Thanh 2 (ní hǎo) để phát âm tự nhiên và mượt mà hơn, nhưng khi viết Pinyin vẫn giữ nguyên dấu Thanh 3 (nǐ hǎo).",
        },
      },
      {
        id: "b7_ex",
        lessonId: "lesson_zh_pinyin",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành tương tác: Nhận diện Thanh điệu",
          prompt: "Chữ '妈' (mẹ) có thanh điệu nào chuẩn xác nhất?",
          questionType: "single_choice",
          options: ["mā (Thanh 1 - ngang cao)", "má (Thanh 2 - sắc)", "mǎ (Thanh 3 - hỏi)", "mà (Thanh 4 - huyền ngắt)"],
          correctAnswer: "mā (Thanh 1 - ngang cao)",
          explanationVi: "Chữ '妈' (mẹ) phát âm là mā, thuộc Thanh 1 (âm vực cao 55, đọc ngân đều và phẳng).",
        },
      },
    ],
  },

  // Lesson 10: Chinese HSK 1 Family
  {
    id: "lesson_zh_family",
    unitId: "unit_zh_2",
    titleVi: "Bài 2: Wǒ de jiā (Gia đình tôi & Trợ từ sở hữu 的)",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_2_1",
        lessonId: "lesson_zh_family",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Cách dùng trợ từ kết cấu 的 (de)",
          body: "Cấu trúc: Người sở hữu + 的 + Danh từ. Ví dụ: 我的书 (wǒ de shū - sách của tôi). Khi quan hệ là thân thuộc ruột thịt (bố mẹ, anh chị) hoặc cơ quan tập thể, có thể lược bỏ chữ 的: 我爸爸 (bố tôi).",
        },
      },
      {
        id: "b_zh_2_dlg",
        lessonId: "lesson_zh_family",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Giới thiệu các thành viên trong gia đình",
          lines: [
            { speaker: "Vương Phương", text: "林明，你家有几口人？(Lín Míng, nǐ jiā yǒu jǐ kǒu rén?)", translationVi: "Lâm Minh, gia đình bạn có mấy người?" },
            { speaker: "Lâm Minh", text: "我家有四口人：爸爸、妈妈、姐姐和我。(Wǒ jiā yǒu sì kǒu rén: bàba, māma, jiějie hé wǒ.)", translationVi: "Nhà mình có 4 người: bố, mẹ, chị gái và mình." },
            { speaker: "Vương Phương", text: "你爸爸妈妈做什么工作？(Nǐ bàba māma zuò shénme gōngzuò?)", translationVi: "Bố mẹ bạn làm nghề gì?" },
            { speaker: "Lâm Minh", text: "我爸爸是医生，我妈妈是老师。(Wǒ bàba shì yīshēng, wǒ māma shì lǎoshī.)", translationVi: "Bố mình là bác sĩ, mẹ mình là giáo viên." },
          ],
        },
      },
      {
        id: "b_zh_2_voc",
        lessonId: "lesson_zh_family",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng gia đình & lượng từ",
          words: [
            { word: "家", pronunciation: "jiā", simplified: "家", traditional: "家", translation: "nhà, gia đình", example: "我家在河内。(Nhà tôi ở Hà Nội.)" },
            { word: "口", pronunciation: "kǒu", simplified: "口", traditional: "口", translation: "lượng từ chỉ nhân khẩu trong nhà", example: "我家有四口人。" },
            { word: "爸爸", pronunciation: "bàba", simplified: "爸爸", traditional: "爸爸", translation: "bố, ba", example: "我爸爸是医生。" },
            { word: "姐姐", pronunciation: "jiějie", simplified: "姐姐", traditional: "姐姐", translation: "chị gái", example: "我姐姐在北京工作。" },
          ],
        },
      },
      {
        id: "b_zh_2_ex",
        lessonId: "lesson_zh_family",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Lượng từ cho thành viên gia đình",
          prompt: "Chọn câu đúng để nói: 'Nhà tôi có 4 người':",
          questionType: "single_choice",
          options: [
            "我家有四口人。(Wǒ jiā yǒu sì kǒu rén.)",
            "我家有四个人。(Wǒ jiā yǒu sì ge rén.)",
            "我家有四本。(Wǒ jiā yǒu sì běn.)",
            "我家有四个。(Wǒ jiā yǒu sì ge.)",
          ],
          correctAnswer: "我家有四口人。(Wǒ jiā yǒu sì kǒu rén.)",
          explanationVi: "Khi nói về số lượng nhân khẩu trong một gia đình, lượng từ chuẩn mực và phổ biến nhất trong tiếng Trung là '口' (kǒu).",
        },
      },
    ],
  },

  // Lesson 11: Chinese HSK 2 Shopping
  {
    id: "lesson_zh_restaurant",
    unitId: "unit_zh_3",
    titleVi: "Bài 3: Zài fànguǎn (Tại nhà hàng & Đặt món với 想/要)",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_3_1",
        lessonId: "lesson_zh_restaurant",
        blockType: "dialogue",
        orderIndex: 1,
        content: {
          title: "Hội thoại gọi món ăn Trung Hoa",
          lines: [
            { speaker: "Phục vụ", text: "请问两位想吃点儿什么？(Qǐngwèn liǎng wèi xiǎng chī diǎnr shénme?)", translationVi: "Xin hỏi hai vị muốn dùng món gì ạ?" },
            { speaker: "Trương Vĩ", text: "我们要一份北京烤鸭和一碗米饭。(Wǒmen yào yí fèn Běijīng kǎoyā hé yì wǎn mǐfàn.)", translationVi: "Chúng tôi muốn một phần vịt quay Bắc Kinh và một bát cơm trắng." },
            { speaker: "Phục vụ", text: "好的，请稍等。(Hǎo de, qǐng shāoděng.)", translationVi: "Dạ vâng, xin quý khách chờ trong giây lát." },
          ],
        },
      },
      {
        id: "b_zh_3_voc",
        lessonId: "lesson_zh_restaurant",
        blockType: "vocabulary_spotlight",
        orderIndex: 2,
        content: {
          title: "Từ vựng nhà hàng & lượng từ món ăn",
          words: [
            { word: "服务员", pronunciation: "fúwùyuán", simplified: "服务员", traditional: "服務員", translation: "nhân viên phục vụ", example: "服务员，请给我菜单！" },
            { word: "点菜", pronunciation: "diǎncài", simplified: "点菜", traditional: "點菜", translation: "gọi món", example: "请问现在可以点菜吗？" },
            { word: "一份", pronunciation: "yí fèn", simplified: "一份", traditional: "一份", translation: "một phần / một suất ăn", example: "我要一份牛肉面。" },
            { word: "稍等", pronunciation: "shāoděng", simplified: "稍等", traditional: "稍等", translation: "đợi một lát", example: "请稍等一下。" },
          ],
        },
      },
      {
        id: "b_zh_3_ex",
        lessonId: "lesson_zh_restaurant",
        blockType: "exercise_embed",
        orderIndex: 3,
        content: {
          title: "Thực hành: Gọi món trong nhà hàng",
          prompt: "Chọn câu gọi món lịch sự: 'Cho tôi một bát cơm trắng':",
          questionType: "single_choice",
          options: [
            "我要一碗米饭。(Wǒ yào yì wǎn mǐfàn.)",
            "我是一碗米饭。(Wǒ shì yì wǎn mǐfàn.)",
            "我吃米饭一碗。(Wǒ chī mǐfàn yì wǎn.)",
            "一碗我是米饭。(Yì wǎn wǒ shì mǐfàn.)",
          ],
          correctAnswer: "我要一碗米饭。(Wǒ yào yì wǎn mǐfàn.)",
          explanationVi: "Cấu trúc gọi món chuẩn: Chủ ngữ + 要 (muốn lấy) + Số lượng từ + Món ăn. '碗' (wǎn) là lượng từ cái bát.",
        },
      },
    ],
  },

  // Lesson 12: Chinese HSK 2 Comparison
  {
    id: "lesson_zh_comparison",
    unitId: "unit_zh_4",
    titleVi: "Bài 4: Bǐyù jù (Cấu trúc câu so sánh chữ 比 & Sức khỏe)",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_4_1",
        lessonId: "lesson_zh_comparison",
        blockType: "grammar_breakdown",
        orderIndex: 1,
        content: {
          title: "Cấu trúc câu so sánh với chữ 比 (bǐ)",
          explanation: "Công thức cơ bản: A + 比 + B + Tính từ. Ví dụ: 今天比昨天冷 (Hôm nay lạnh hơn hôm qua). Phủ định: A + 没有 + B + Tính từ (Hôm nay không lạnh bằng hôm qua). Tuyệt đối không dùng '很' hoặc '非常' trước tính từ trong câu so sánh chữ 比!",
          table: [
            { gender: "So sánh hơn", article: "A + 比 + B + Adj", example: "今天比昨天冷。(Jīntiān bǐ zuótiān lěng.)", plural: "Hôm nay lạnh hơn hôm qua." },
            { gender: "So sánh kém", article: "A + 没有 + B + Adj", example: "今天没有昨天冷。", plural: "Hôm nay không lạnh bằng hôm qua." },
            { gender: "So sánh hơn có mức độ", article: "A + 比 + B + Adj + 得多/一点儿", example: "飞机比火车快得多。", plural: "Máy bay nhanh hơn tàu hỏa nhiều." },
          ],
        },
      },
      {
        id: "b_zh_4_dlg",
        lessonId: "lesson_zh_comparison",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: So sánh thời tiết và phương tiện đi lại",
          lines: [
            { speaker: "Lan", text: "北京的冬天比河内冷吗？(Běijīng de dōngtiān bǐ Hénèi lěng ma?)", translationVi: "Mùa đông ở Bắc Kinh có lạnh hơn Hà Nội không?" },
            { speaker: "Trương Vĩ", text: "是的，北京比河内冷得多，常常下雪。(Shì de, Běijīng bǐ Hénèi lěng de duō, chángcháng xià xuě.)", translationVi: "Đúng vậy, Bắc Kinh lạnh hơn Hà Nội rất nhiều, thường xuyên có tuyết rơi." },
            { speaker: "Lan", text: "那坐高铁去上海比坐飞机便宜吗？(Nà zuò gāotiě qù Shànghǎi bǐ zuò fēijī piányi ma?)", translationVi: "Vậy đi tàu cao tốc tới Thượng Hải có rẻ hơn đi máy bay không?" },
            { speaker: "Trương Vĩ", text: "高铁比飞机便宜一点儿，而且非常方便。(Gāotiě bǐ fēijī piányi yìdiǎnr, érqiě fēicháng fāngbiàn.)", translationVi: "Tàu cao tốc rẻ hơn máy bay một chút, hơn nữa còn rất thuận tiện." },
          ],
        },
      },
      {
        id: "b_zh_4_voc",
        lessonId: "lesson_zh_comparison",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng câu so sánh chữ 比",
          words: [
            { word: "比", pronunciation: "bǐ", simplified: "比", traditional: "比", translation: "so với, hơn (giới từ so sánh)", example: "哥哥比我高。" },
            { word: "没有", pronunciation: "méiyǒu", simplified: "没有", traditional: "沒有", translation: "không bằng (phủ định của 比)", example: "今天没有昨天热。" },
            { word: "得多", pronunciation: "de duō", simplified: "得多", traditional: "得多", translation: "hơn nhiều (đứng sau tính từ)", example: "这件衣服贵得多。" },
            { word: "便宜", pronunciation: "piányi", simplified: "便宜", traditional: "便宜", translation: "rẻ", example: "苹果比西瓜便宜。" },
          ],
        },
      },
      {
        id: "b_zh_4_ex",
        lessonId: "lesson_zh_comparison",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Câu so sánh chữ 比",
          prompt: "Chọn câu so sánh chữ 比 ĐÚNG ngữ pháp:",
          questionType: "single_choice",
          options: [
            "今天比昨天热。(Hôm nay nóng hơn hôm qua)",
            "今天比昨天很热。(Sai vì có chữ '很')",
            "今天比昨天非常热。(Sai vì có chữ '非常')",
            "今天比昨天最热。(Sai vì có chữ '最')",
          ],
          correctAnswer: "今天比昨天热。(Hôm nay nóng hơn hôm qua)",
          explanationVi: "Trong câu so sánh chữ 比 của tiếng Trung, tính từ KHÔNG ĐƯỢC đi kèm các phó từ chỉ mức độ như 很, 非常, 最.",
        },
      },
    ],
  },

  // Lesson 13: Chinese TOCFL Level 1 MRT
  {
    id: "lesson_zh_tocfl_mrt",
    unitId: "unit_zh_5",
    titleVi: "Bài 1: Zuò jiéyùn (Đi tàu điện ngầm MRT & Thẻ EasyCard)",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_tocfl_1",
        lessonId: "lesson_zh_tocfl_mrt",
        blockType: "dialogue",
        orderIndex: 1,
        content: {
          title: "Hội thoại đi tàu điện ngầm tại Đài Bắc (Taipei MRT)",
          lines: [
            { speaker: "Minh", text: "請問，去台北101要坐哪一條捷運線？(Qǐngwèn, qù Táiběi 101 yào zuò nǎ yì tiáo jiéyùn xiàn?)", translationVi: "Xin hỏi, đi Taipei 101 thì đi tuyến MRT nào ạ?" },
            { speaker: "Nhân viên ga", text: "請搭乘淡水信義線（紅線），在大安站轉車。(Qǐng dāchéng Dànshuǐ Xìnyì xiàn, zài Dà'ān zhàn zhuǎnchē.)", translationVi: "Xin hãy đi tuyến Đạm Thủy - Tín Nghĩa (tuyến đỏ), chuyển tàu tại ga Đại An." },
            { speaker: "Minh", text: "可以用悠遊卡感應進站嗎？(Kěyǐ yòng yōuyóukǎ gǎnyìng jìnzhàn ma?)", translationVi: "Có thể dùng thẻ EasyCard để quẹt vào ga không ạ?" },
            { speaker: "Nhân viên ga", text: "可以的，感應一下就可以了。(Kěyǐ de, gǎnyìng yíxià jiù kěyǐ le.)", translationVi: "Được chứ, quẹt thẻ một chạm là qua được ngay." },
          ],
        },
      },
      {
        id: "b_tocfl_1_voc",
        lessonId: "lesson_zh_tocfl_mrt",
        blockType: "vocabulary_spotlight",
        orderIndex: 2,
        content: {
          title: "Từ vựng giao thông MRT Đài Loan (Phồn thể)",
          words: [
            { word: "捷運", pronunciation: "jiéyùn (ㄐㄧㄝˊ ㄩㄣˋ)", simplified: "捷运", traditional: "捷運", translation: "tàu điện ngầm MRT Đài Loan", example: "我每天搭捷運上學。" },
            { word: "悠遊卡", pronunciation: "yōuyóukǎ (ㄧㄡ ㄧㄡˊ ㄎㄚˇ)", simplified: "悠游卡", traditional: "悠遊卡", translation: "thẻ giao thông EasyCard", example: "請用悠遊卡感應進站。" },
            { word: "轉車", pronunciation: "zhuǎnchē (ㄓㄨㄢˇ ㄔㄜ)", simplified: "转车", traditional: "轉車", translation: "chuyển tuyến tàu/xe", example: "請在台北車站轉車。" },
            { word: "月台", pronunciation: "yuètái (ㄩㄝˋ ㄊㄞˊ)", simplified: "月台", traditional: "月台", translation: "sân ga (ke tàu)", example: "請在第一月台候車。" },
          ],
        },
      },
      {
        id: "b_tocfl_1_tip",
        lessonId: "lesson_zh_tocfl_mrt",
        blockType: "tip",
        orderIndex: 3,
        content: {
          title: "Điểm khác biệt từ vựng Đài Loan",
          text: "Tại Đài Loan, hệ thống tàu điện ngầm luôn được gọi là 捷運 (jiéyùn), không dùng 地鐵 (dìtiě) như đại lục. Thẻ thanh toán giao thông phổ biến nhất là 悠遊卡 (yōuyóukǎ - EasyCard).",
        },
      },
      {
        id: "b_tocfl_mrt_ex",
        lessonId: "lesson_zh_tocfl_mrt",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Hỏi tuyến MRT",
          prompt: "Bạn muốn hỏi ga tàu điện ngầm ở đâu. Chọn câu hỏi tự nhiên nhất bằng chữ Phồn thể.",
          questionType: "single_choice",
          options: ["捷運站在哪裡？", "捷運站是幾歲？", "捷運站喜歡什麼？"],
          correctAnswer: "捷運站在哪裡？",
          explanationVi: "在哪裡 (zài nǎlǐ) dùng để hỏi vị trí. Hai lựa chọn còn lại lần lượt hỏi tuổi và sở thích nên không phù hợp với địa điểm.",
        },
      },
    ],
  },

  // Lesson 14: Chinese TOCFL Level 1 Night Market
  {
    id: "lesson_zh_tocfl_market",
    unitId: "unit_zh_6",
    titleVi: "Bài 2: Zài yèshì (Tại chợ đêm & Thưởng thức Trà sữa trân châu)",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_tocfl_2",
        lessonId: "lesson_zh_tocfl_market",
        blockType: "dialogue",
        orderIndex: 1,
        content: {
          title: "Gọi món tại tiệm trà sữa Đài Loan",
          lines: [
            { speaker: "Chủ quán", text: "歡迎光臨！請問甜度和冰塊怎麼調？(Huānyíng guānglín! Qǐngwèn tiándù hé bīngkuài zěnme tiáo?)", translationVi: "Kính chào quý khách! Cho hỏi độ ngọt và đá chỉnh thế nào ạ?" },
            { speaker: "Khách", text: "我要一杯珍珠奶茶，半糖去冰，謝謝！(Wǒ yào yì bēi zhēnzhū nǎichá, bàn táng qù bīng, xièxie!)", translationVi: "Cho tôi một ly trà sữa trân châu, nửa đường (50% đường), không đá, cảm ơn!" },
            { speaker: "Chủ quán", text: "好的一共五十塊，這邊幫您結帳。(Hǎo de, yígòng wǔshí kuài, zhèbiān bāng nín jiézhàng.)", translationVi: "Dạ vâng, tổng cộng 50 Đài tệ, mời bạn thanh toán tại đây." },
          ],
        },
      },
      {
        id: "b_tocfl_2_voc",
        lessonId: "lesson_zh_tocfl_market",
        blockType: "vocabulary_spotlight",
        orderIndex: 2,
        content: {
          title: "Từ vựng ẩm thực chợ đêm Đài Loan",
          words: [
            { word: "珍珠奶茶", pronunciation: "zhēnzhū nǎichá", simplified: "珍珠奶茶", traditional: "珍珠奶茶", translation: "trà sữa trân châu", example: "台灣最有名的是珍珠奶茶。" },
            { word: "半糖去冰", pronunciation: "bàn táng qù bīng", simplified: "半糖去冰", traditional: "半糖去冰", translation: "50% đường, không đá", example: "我習慣喝半糖去冰。" },
            { word: "夜市", pronunciation: "yèshì", simplified: "夜市", traditional: "夜市", translation: "chợ đêm", example: "週末我們去士林夜市吧！" },
            { word: "結帳", pronunciation: "jiézhàng", simplified: "结账", traditional: "結帳", translation: "thanh toán / tính tiền", example: "請到櫃檯結帳。" },
          ],
        },
      },
      {
        id: "b_tocfl_2_ex",
        lessonId: "lesson_zh_tocfl_market",
        blockType: "exercise_embed",
        orderIndex: 3,
        content: {
          title: "Thực hành: Văn hóa trà sữa Đài Loan",
          prompt: "Khi gọi trà sữa ở Đài Loan, '半糖去冰' (bàn táng qù bīng) có nghĩa là gì?",
          questionType: "single_choice",
          options: ["50% đường, không đá", "100% đường, nhiều đá", "Không đường, ít đá", "70% đường, bình thường đá"],
          correctAnswer: "50% đường, không đá",
          explanationVi: "'半糖' = 50% đường (nửa đường); '去冰' = bỏ đá / không đá. Đây là mức điều chỉnh cực kỳ phổ biến tại Đài Loan.",
        },
      },
    ],
  },

  // ==========================================
  // ADVANCED PRO LESSONS (GERMAN B1, B2 & CHINESE HSK 3, 4, TOCFL BAND B)
  // ==========================================
  // Lesson 15: German B1 Bewerbung
  {
    id: "lesson_de_b1_bewerbung",
    unitId: "unit_de_b1_1",
    titleVi: "Bài 1: Die Bewerbung & Das Vorstellungsgespräch (Hồ sơ & Phỏng vấn du học nghề)",
    estimatedMinutes: 30,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_b1_1",
        lessonId: "lesson_de_b1_bewerbung",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Chuẩn bị cho kỳ phỏng vấn Ausbildung tại Đức",
          body: "Trong lộ trình B1 hướng nghiệp, kỹ năng trả lời phỏng vấn lưu loát và viết thư ứng tuyển (Anschreiben) đạt chuẩn là yếu tố quyết định để giành hợp đồng du học nghề.",
        },
      },
      {
        id: "b_b1_2",
        lessonId: "lesson_de_b1_bewerbung",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại phỏng vấn xin học nghề điều dưỡng (Pflegefachkraft)",
          lines: [
            { speaker: "Người phỏng vấn", text: "Guten Tag! Warum haben Sie sich für eine Ausbildung in Deutschland entschieden?", translationVi: "Xin chào! Tại sao bạn lại quyết định theo học nghề tại Đức?" },
            { speaker: "Ứng viên (Hà)", text: "Ich möchte eine fundierte Ausbildung absolvieren. Das duale System in Deutschland verbindet Theorie und Praxis optimal.", translationVi: "Tôi muốn hoàn thành một chương trình đào tạo bài bản. Hệ thống đào tạo kép của Đức kết hợp tối ưu giữa lý thuyết và thực hành." },
            { speaker: "Người phỏng vấn", text: "Welche Erfahrungen bringen Sie bereits mit?", translationVi: "Bạn đã tích lũy được những kinh nghiệm gì trước đây?" },
            { speaker: "Ứng viên (Hà)", text: "Ich habe bereits ein sechsmonatiges Praktikum im Krankenhaus absolviert und spreche fließend Deutsch.", translationVi: "Tôi đã hoàn thành 6 tháng thực tập tại bệnh viện và nói tiếng Đức trôi chảy." },
          ],
        },
      },
      {
        id: "b_b1_3",
        lessonId: "lesson_de_b1_bewerbung",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng trọng điểm B1 nghề nghiệp",
          words: [
            { word: "die Bewerbung", translation: "hồ sơ ứng tuyển", example: "Ich habe meine Bewerbung gestern abgeschickt." },
            { word: "das Vorstellungsgespräch", translation: "buổi phỏng vấn xin việc", example: "Das Vorstellungsgespräch verlief sehr positiv." },
            { word: "die Ausbildung", translation: "chương trình đào tạo nghề", example: "Die Ausbildung dauert in der Regel drei Jahre." },
            { word: "die Voraussetzung", translation: "điều kiện tiên quyết", example: "Deutschkenntnisse auf B2-Niveau sind eine Voraussetzung." },
          ],
        },
      },
      {
        id: "b_b1_3_ex",
        lessonId: "lesson_de_b1_bewerbung",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Phỏng vấn xin học nghề",
          prompt: "Cụm từ 'sich um eine Ausbildungsstelle bewerben' đi với giới từ nào?",
          questionType: "single_choice",
          options: ["um (+ Akkusativ)", "für (+ Dativ)", "auf (+ Dativ)", "über (+ Akkusativ)"],
          correctAnswer: "um (+ Akkusativ)",
          explanationVi: "Động từ phản thân 'sich bewerben' khi nói ứng tuyển vào một vị trí luôn đi kèm giới từ 'um' + Akkusativ (sich um eine Stelle bewerben).",
        },
      },
    ],
  },

  // Lesson 16: German B1 Passiv
  {
    id: "lesson_de_b1_passiv",
    unitId: "unit_de_b1_2",
    titleVi: "Bài 1: Das Passiv im Berufsalltag (Thể bị động trong công việc)",
    estimatedMinutes: 30,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_b1_4",
        lessonId: "lesson_de_b1_passiv",
        blockType: "grammar_breakdown",
        orderIndex: 1,
        content: {
          title: "Cấu trúc Thể bị động (Vorgangspassiv)",
          explanation: "Thể bị động được sử dụng thường xuyên trong văn bản hướng dẫn, báo cáo và quy trình công việc tại Đức khi hành động quan trọng hơn người thực hiện. Công thức: werden (chia theo thì) + Partizip II.",
          table: [
            { gender: "Hiện tại (Präsens)", article: "werden + P.II", example: "Die Patienten werden täglich untersucht.", plural: "Bệnh nhân được thăm khám hàng ngày." },
            { gender: "Quá khứ (Präteritum)", article: "wurden + P.II", example: "Der Vertrag wurde gestern unterschrieben.", plural: "Hợp đồng đã được ký vào hôm qua." },
            { gender: "Hoàn thành (Perfekt)", article: "ist + P.II + worden", example: "Die E-Mail ist gesendet worden.", plural: "Email đã được gửi đi." },
          ],
        },
      },
      {
        id: "b_b1_4_dlg",
        lessonId: "lesson_de_b1_passiv",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Quy trình bàn giao ca trực tại bệnh viện Đức",
          lines: [
            { speaker: "Stationsleiterin", text: "Wurden die Medikamente für Zimmer 12 schon vorbereitet?", translationVi: "Thuốc cho phòng số 12 đã được chuẩn bị xong chưa?" },
            { speaker: "Pfleger Nam", text: "Ja, die Medikamente wurden bereits kontrolliert und verteilt.", translationVi: "Dạ rồi, thuốc đã được kiểm tra và phát xong." },
            { speaker: "Stationsleiterin", text: "Sehr gut. Um 14 Uhr wird der neue Patient von Dr. Klein untersucht.", translationVi: "Tốt lắm. Lúc 14 giờ bệnh nhân mới sẽ được bác sĩ Klein thăm khám." },
          ],
        },
      },
      {
        id: "b_b1_4_voc",
        lessonId: "lesson_de_b1_passiv",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng quy trình công việc với Passiv",
          words: [
            { word: "untersuchen", translation: "khám, kiểm tra (P.II: untersucht)", example: "Der Patient wird gründlich untersucht." },
            { word: "unterschreiben", translation: "ký tên (P.II: unterschrieben)", example: "Der Arbeitsvertrag wurde gestern unterschrieben." },
            { word: "vorbereiten", translation: "chuẩn bị (P.II: vorbereitet)", example: "Das Zimmer wird für die Gäste vorbereitet." },
            { word: "informieren", translation: "thông báo (P.II: informiert)", example: "Alle Mitarbeiter werden rechtzeitig informiert." },
          ],
        },
      },
      {
        id: "b_b1_5",
        lessonId: "lesson_de_b1_passiv",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Luyện tập: Chuyển câu sang Thể bị động (Passiv)",
          prompt: "Chuyển câu sau sang bị động thì Präsens: 'Der Arzt untersucht den Patienten.'",
          question: "Chuyển câu sau sang bị động thì Präsens: 'Der Arzt untersucht den Patienten.'",
          options: [
            "Der Patient wird vom Arzt untersucht.",
            "Der Patient wurde vom Arzt untersucht.",
            "Der Patient ist vom Arzt untersucht worden.",
            "Der Arzt wird vom Patienten untersucht."
          ],
          correctAnswer: "Der Patient wird vom Arzt untersucht.",
          explanationVi: "Präsens Passiv: 'wird' (ngôi er/der Patient) + 'untersucht' (P.II). Tác nhân 'der Arzt' chuyển thành 'vom Arzt' (von + Dativ)."
        },
      },
    ],
  },

  // Lesson 17: German B2 Präsentation
  {
    id: "lesson_de_b2_praesentation",
    unitId: "unit_de_b2_1",
    titleVi: "Bài 1: Erfolgreich präsentieren (Kỹ năng thuyết trình & Tranh luận chuyên môn)",
    estimatedMinutes: 35,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_b2_1",
        lessonId: "lesson_de_b2_praesentation",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Cấu trúc một bài thuyết trình chuẩn B2/C1",
          body: "Ở trình độ B2, bạn cần sử dụng các liên từ học thuật và diễn đạt lập luận chặt chẽ (Einleitung, Hauptteil mit Vor- und Nachteilen, Schlussfolgerung).",
        },
      },
      {
        id: "b_b2_dlg",
        lessonId: "lesson_de_b2_praesentation",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Thảo luận chiến lược số hóa trong cuộc họp",
          lines: [
            { speaker: "Frau Schneider", text: "In meiner heutigen Präsentation geht es um die Digitalisierung unserer Arbeitsprozesse.", translationVi: "Trong bài thuyết trình hôm nay của tôi, nội dung xoay quanh việc số hóa quy trình làm việc của chúng ta." },
            { speaker: "Herr ডক্টর (Dr. Braun)", text: "Ein wesentlicher Vorteil liegt auf der Hand: Wir sparen dadurch erheblich Zeit.", translationVi: "Một ưu điểm cốt lõi rất rõ ràng: Nhờ đó chúng ta tiết kiệm được đáng kể thời gian." },
            { speaker: "Frau Schneider", text: "Dem stimme ich vollkommen zu. Zusammenfassend lässt sich sagen, dass sich die Investition lohnt.", translationVi: "Tôi hoàn toàn đồng ý với điều đó. Tóm lại có thể nói rằng khoản đầu tư này rất xứng đáng." },
          ],
        },
      },
      {
        id: "b_b2_2",
        lessonId: "lesson_de_b2_praesentation",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Các cụm từ dẫn dắt thuyết trình đắt giá",
          words: [
            { word: "der Standpunkt", translation: "quan điểm, lập trường", example: "Aus meiner Sicht vertrete ich den Standpunkt, dass..." },
            { word: "der Vorteil", translation: "lợi thế, ưu điểm", example: "Ein wesentlicher Vorteil dieser Methode liegt auf der Hand." },
            { word: "die Verhandlung", translation: "cuộc đàm phán", example: "Die Verhandlungen führten zu einem erfolgreichen Abschluss." },
            { word: "zusammenfassend", translation: "tóm lại là", example: "Zusammenfassend lässt sich sagen, dass..." },
          ],
        },
      },
      {
        id: "b_b2_ex",
        lessonId: "lesson_de_b2_praesentation",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Cụm động từ - danh từ cố định B2 (Nomen-Verb-Verbindungen)",
          prompt: "Chọn động từ phù hợp để hoàn thành cụm từ trang trọng: 'Einen wichtigen Beitrag ___ (đóng góp một phần quan trọng)'",
          questionType: "single_choice",
          options: ["leisten", "machen", "tun", "legen"],
          correctAnswer: "leisten",
          explanationVi: "Ở trình độ B2, 'einen Beitrag leisten' là cụm Nomen-Verb-Verbindung chuẩn mực mang nghĩa 'đóng góp'.",
        },
      },
    ],
  },

  // Lesson 18: Chinese HSK 3 Ba Sentence
  {
    id: "lesson_zh_hsk3_ba",
    unitId: "unit_zh_hsk3_1",
    titleVi: "Bài 1: 把字句在职场的运用 (Ứng dụng câu chữ 把 trong công việc)",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_hsk3_1",
        lessonId: "lesson_zh_hsk3_ba",
        blockType: "dialogue",
        orderIndex: 1,
        content: {
          title: "Hội thoại giao việc trong văn phòng",
          lines: [
            { speaker: "Giám đốc Vương", text: "小李，请把这份文件打印两份，然后送到会议室。(Xiǎo Lǐ, qǐng bǎ zhè fèn wénjiàn dǎyìn liǎng fèn, ránhòu sòng dào huìyìshì.)", translationVi: "Tiểu Lý, hãy in tài liệu này thành hai bản, sau đó mang đến phòng họp nhé." },
            { speaker: "Tiểu Lý", text: "好的经理，我已经把报表发到您的邮箱了。(Hǎo de jīnglǐ, wǒ yǐjīng bǎ bàobiǎo fā dào nín de yóuxiāng le.)", translationVi: "Dạ vâng giám đốc, em cũng đã gửi báo cáo vào hòm thư của anh rồi ạ." },
          ],
        },
      },
      {
        id: "b_hsk3_2",
        lessonId: "lesson_zh_hsk3_ba",
        blockType: "grammar_breakdown",
        orderIndex: 2,
        content: {
          title: "Quy tắc câu chữ 把 (把字句)",
          explanation: "Câu chữ 把 nhấn mạnh sự tác động của chủ ngữ lên tân ngữ làm thay đổi vị trí, trạng thái hoặc kết quả của tân ngữ đó. Công thức: Chủ ngữ + 把 + Tân ngữ + Động từ + Thành phần khác (kết quả/nơi chốn/bổ ngữ).",
          table: [
            { gender: "Đưa vật đến nơi", article: "把 + N + 送到 + Địa điểm", example: "请把书放在桌子上。(Qǐng bǎ shū fàng zài zhuōzi shàng.)", plural: "Xin hãy để sách trên bàn." },
            { gender: "Hoàn tất xử lý", article: "把 + N + V + xong/hết", example: "我已经把作业做完了。(Wǒ yǐjīng bǎ zuòyè zuò wán le.)", plural: "Tôi đã làm xong bài tập rồi." },
          ],
        },
      },
      {
        id: "b_hsk3_voc",
        lessonId: "lesson_zh_hsk3_ba",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng công sở HSK 3",
          words: [
            { word: "文件", pronunciation: "wénjiàn", simplified: "文件", traditional: "文件", translation: "tài liệu, văn kiện", example: "请把这份文件发给我。" },
            { word: "打印", pronunciation: "dǎyìn", simplified: "打印", traditional: "打印", translation: "in ấn", example: "我已经把合同打印好了。" },
            { word: "会议室", pronunciation: "huìyìshì", simplified: "会议室", traditional: "會議室", translation: "phòng họp", example: "大家都在会议室等你。" },
            { word: "邮箱", pronunciation: "yóuxiāng", simplified: "邮箱", traditional: "郵箱", translation: "hộp thư điện tử (email)", example: "请检查一下你的邮箱。" },
          ],
        },
      },
      {
        id: "b_hsk3_ex",
        lessonId: "lesson_zh_hsk3_ba",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Trật tự từ trong câu chữ 把",
          prompt: "Chọn câu chữ 把 ĐÚNG ngữ pháp để nói: 'Tôi đã làm xong bài tập rồi':",
          questionType: "single_choice",
          options: [
            "我已经把作业做完了。(Wǒ yǐjīng bǎ zuòyè zuò wán le.)",
            "我已经做完把作业了。",
            "我把作业已经做了。",
            "把作业我已经做。",
          ],
          correctAnswer: "我已经把作业做完了。(Wǒ yǐjīng bǎ zuòyè zuò wán le.)",
          explanationVi: "Trạng từ chỉ thời gian/phủ định (已经, 没, 别) luôn đứng TRƯỚC chữ 把, và sau động từ chính phải có bổ ngữ kết quả (完 le).",
        },
      },
    ],
  },

  // Lesson 19: Chinese HSK 4 Bei Sentence & Environment
  {
    id: "lesson_zh_hsk4_environment",
    unitId: "unit_zh_hsk4_1",
    titleVi: "Bài 1: 绿色生活与被字句 (Bảo vệ môi trường & Câu bị động chữ 被)",
    estimatedMinutes: 30,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_hsk4_1",
        lessonId: "lesson_zh_hsk4_environment",
        blockType: "dialogue",
        orderIndex: 1,
        content: {
          title: "Thảo luận về phân loại rác và môi trường đô thị",
          lines: [
            { speaker: "Minh", text: "这片森林曾经被严重破坏，现在经过大家的保护，环境越来越好了。(Zhè piàn sēnlín céngjīng bèi yánzhòng pòhuài, xiànzài jīngguò dàjiā de bǎohù, huánjìng yuè lái yuè hǎo le.)", translationVi: "Khu rừng này từng bị tàn phá nghiêm trọng, hiện nay nhờ sự bảo vệ của mọi người, môi trường ngày càng tốt hơn." },
            { speaker: "Lan", text: "不仅政府重视环保，而且市民的垃圾分类意识也提高了。(Bùjǐn zhèngfǔ zhòngshì huánbǎo, érqiě shìmín de lājī fēnlèi yìshí yě tígāo le.)", translationVi: "Không những chính phủ chú trọng bảo vệ môi trường, mà ý thức phân loại rác của người dân cũng được nâng cao." },
          ],
        },
      },
      {
        id: "b_hsk4_2",
        lessonId: "lesson_zh_hsk4_environment",
        blockType: "vocabulary_spotlight",
        orderIndex: 2,
        content: {
          title: "Từ vựng HSK 4 chuyên đề",
          words: [
            { word: "环境保护", pronunciation: "huánjìng bǎohù", simplified: "环境保护", traditional: "環境保護", translation: "bảo vệ môi trường", example: "保护环境是每个人的责任。(Bǎohù huánjìng shì měi gè rén de zérèn.)" },
            { word: "垃圾分类", pronunciation: "lājī fēnlèi", simplified: "垃圾分类", traditional: "垃圾分類", translation: "phân loại rác", example: "我们应该做好垃圾分类。" },
            { word: "不仅...而且...", pronunciation: "bùjǐn... érqiě...", simplified: "不仅...而且...", traditional: "不僅...而且...", translation: "không những... mà còn...", example: "他不仅聪明，而且很努力。" },
            { word: "坚持", pronunciation: "jiānchí", simplified: "坚持", traditional: "堅持", translation: "kiên trì, bền bỉ", example: "只要坚持努力，就一定会成功。(Zhǐyào jiānchí nǔlì, jiù yídìng huì chénggōng.)" },
          ],
        },
      },
      {
        id: "b_hsk4_ex",
        lessonId: "lesson_zh_hsk4_environment",
        blockType: "exercise_embed",
        orderIndex: 3,
        content: {
          title: "Thực hành: Câu bị động chữ 被 (被字句)",
          prompt: "Chọn câu bị động chữ 被 đúng ngữ pháp: 'Chiếc bánh ngọt đã bị em trai ăn mất rồi':",
          questionType: "single_choice",
          options: [
            "蛋糕被弟弟吃掉了。(Dàngāo bèi dìdi chī diào le.)",
            "弟弟被蛋糕吃掉了。",
            "蛋糕吃掉被弟弟了。",
            "被蛋糕弟弟吃了。",
          ],
          correctAnswer: "蛋糕被弟弟吃掉了。(Dàngāo bèi dìdi chī diào le.)",
          explanationVi: "Cấu trúc câu bị động: Chủ ngữ chịu tác động (蛋糕) + 被 + Tác nhân gây ra hành động (弟弟) + Động từ + Bổ ngữ kết quả (吃掉了).",
        },
      },
    ],
  },

  // Lesson 20: Chinese TOCFL Band B Campus Life
  {
    id: "lesson_zh_tocfl_campus",
    unitId: "unit_zh_tocfl_b_1",
    titleVi: "Bài 1: 大學校園選課與學術生活 (Đăng ký môn học & Đời sống đại học Đài Loan)",
    estimatedMinutes: 30,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_tocfl_b_1",
        lessonId: "lesson_zh_tocfl_campus",
        blockType: "dialogue",
        orderIndex: 1,
        content: {
          title: "Tư vấn chọn môn học tại văn phòng khoa Đại học Đài Loan",
          lines: [
            { speaker: "Sinh viên", text: "教授您好，我想請教這門專業課程的學分規定。(Jiàoshòu nín hǎo, wǒ xiǎng qǐngjiào zhè mén zhuānyè kèchéng de xuéfēn guīdìng.)", translationVi: "Em chào Giáo sư, em muốn xin thỉnh giáo về quy định tín chỉ của môn học chuyên ngành này ạ." },
            { speaker: "Giáo sư", text: "這門課是必修課，共三學分。期末需要繳交一份專題報告。(Zhè mén kè shì bìxiūkè, gòng sān xuéfēn. Qímò xūyào jiǎojiāo yí fèn zhuāntí bàogào.)", translationVi: "Môn này là môn bắt buộc, gồm 3 tín chỉ. Cuối kỳ cần nộp một bài báo cáo chuyên đề." },
            { speaker: "Sinh viên", text: "好的，我一定會努力達到要求，爭取申請校級獎學金！(Hǎo de, wǒ yídìng huì nǔlì dádào yāoqiú, zhēngqǔ shēnqǐng xiàojí jiǎngxuéjīn!)", translationVi: "Dạ vâng, em nhất định sẽ nỗ lực đạt yêu cầu để cố gắng xin học bổng cấp trường!" },
          ],
        },
      },
      {
        id: "b_tocfl_b_voc",
        lessonId: "lesson_zh_tocfl_campus",
        blockType: "vocabulary_spotlight",
        orderIndex: 2,
        content: {
          title: "Từ vựng học thuật Đại học Đài Loan (Phồn thể)",
          words: [
            { word: "必修課", pronunciation: "bìxiūkè", simplified: "必修课", traditional: "必修課", translation: "môn học bắt buộc", example: "這門課是大一的必修課。" },
            { word: "選修課", pronunciation: "xuǎnxiūkè", simplified: "选修课", traditional: "選修課", translation: "môn học tự chọn", example: "我這學期選了兩門選修課。" },
            { word: "學分", pronunciation: "xuéfēn", simplified: "学分", traditional: "學分", translation: "tín chỉ đại học", example: "畢業至少需要一百二十八個學分。" },
            { word: "獎學金", pronunciation: "jiǎngxuéjīn", simplified: "奖学金", traditional: "獎學金", translation: "học bổng", example: "她成功申請到了台灣獎學金。" },
          ],
        },
      },
      {
        id: "b_tocfl_b_2",
        lessonId: "lesson_zh_tocfl_campus",
        blockType: "exercise_embed",
        orderIndex: 3,
        content: {
          title: "Luyện tập TOCFL: Từ vựng học đường Đài Loan",
          prompt: "Trong câu đối thoại, từ '必修課' (bìxiūkè) có nghĩa là gì?",
          question: "Trong câu đối thoại, từ '必修課' (bìxiūkè) có nghĩa là gì?",
          options: [
            "Môn học bắt buộc",
            "Môn học tự chọn",
            "Buổi thảo luận nhóm",
            "Kỳ thi tốt nghiệp"
          ],
          correctAnswer: "Môn học bắt buộc",
          explanationVi: "必修 (bìxiū) = bắt buộc phải tu học/học tập. 必修課 = môn học bắt buộc. Ngược lại là 選修課 (xuǎnxiūkè: môn tự chọn)."
        },
      },
    ],
  },

  // --- NEW EXPANDED COMPREHENSIVE LESSONS FOR ACTIVE PROGRAMS ---

  // 1. German A1.1 Unit 1 - Lesson 2: Bảng chữ cái, Phát âm & Số đếm
  {
    id: "lesson_de_alphabet_zahlen",
    unitId: "unit_de_1",
    titleVi: "Bài 2: Bảng chữ cái tiếng Đức, Phát âm chuẩn & Số đếm 0-100",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_de_az_1",
        lessonId: "lesson_de_alphabet_zahlen",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Sau bài học này, bạn có thể: 1. Đánh vần tên mình bằng bảng chữ cái tiếng Đức; 2. Phát âm chính xác các nguyên âm biến đổi Umlaut (ä, ö, ü) và chữ ß; 3. Đọc và nhận diện các số đếm từ 0 đến 100 để hỏi số điện thoại và giá tiền.",
        },
      },
      {
        id: "b_de_az_2",
        lessonId: "lesson_de_alphabet_zahlen",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Hỏi số điện thoại & Đánh vần tên",
          lines: [
            { speaker: "Lễ tân", text: "Wie ist Ihre Telefonnummer, bitte?", translationVi: "Xin hỏi số điện thoại của bạn là gì?" },
            { speaker: "Nam", text: "Meine Handynummer ist 0176 4589 2310.", translationVi: "Số di động của tôi là 0176 4589 2310." },
            { speaker: "Lễ tân", text: "Und wie buchstabieren Sie Ihren Nachnamen?", translationVi: "Và bạn đánh vần họ của mình như thế nào?" },
            { speaker: "Nam", text: "N-G-U-Y-E-N. N wie Nordpol, G wie Gustav...", translationVi: "N-G-U-Y-E-N. N như Nordpol, G như Gustav..." },
          ],
        },
      },
      {
        id: "b_de_az_3",
        lessonId: "lesson_de_alphabet_zahlen",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng số đếm & phát âm cốt lõi",
          words: [
            { word: "die Nummer", translation: "số (danh từ giống cái)", example: "Wie ist deine Nummer?" },
            { word: "buchstabieren", translation: "đánh vần", example: "Können Sie das bitte buchstabieren?" },
            { word: "eins, zwei, drei", translation: "một, hai, ba", example: "Eins, zwei, drei, vier, fünf." },
            { word: "zwanzig", translation: "hai mươi", example: "Ich bin zwanzig Jahre alt." },
          ],
        },
      },
      {
        id: "b_de_az_4",
        lessonId: "lesson_de_alphabet_zahlen",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập kiểm tra: Số đếm tiếng Đức",
          prompt: "Trong tiếng Đức, số 21 được đọc theo quy tắc nào sau đây?",
          questionType: "single_choice",
          options: [
            "einundzwanzig (hàng đơn vị 'ein' đọc trước hàng chục 'zwanzig', nối bởi 'und')",
            "zwanzigein (hàng chục đọc trước hàng đơn vị)",
            "einzweizig (ghép số trực tiếp)",
            "zwanzigundeins (đảo ngược vị trí)",
          ],
          correctAnswer: "einundzwanzig (hàng đơn vị 'ein' đọc trước hàng chục 'zwanzig', nối bởi 'und')",
          explanationVi: "Trong tiếng Đức từ 21 đến 99, hàng đơn vị luôn được đọc trước hàng chục, nối bằng liên từ 'und': ein-und-zwanzig = 21, zwei-und-dreißig = 32.",
        },
      },
    ],
  },

  // 2. German A1.1 Unit 2 - Lesson 2: Số nhiều danh từ & Quán từ phủ định Kein
  {
    id: "lesson_de_schulsachen_plural",
    unitId: "unit_de_2",
    titleVi: "Bài 2: Số nhiều của danh từ & Quán từ phủ định kein",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_de_sp_1",
        lessonId: "lesson_de_schulsachen_plural",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Sau bài học này, bạn có thể: 1. Thành thạo các quy tắc tạo số nhiều thông dụng (-e, -er, -en, thêm Umlaut); 2. Sử dụng quán từ phủ định kein/keine để phủ định danh từ có quán từ bất định.",
        },
      },
      {
        id: "b_de_sp_2",
        lessonId: "lesson_de_schulsachen_plural",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Trong cửa hàng văn phòng phẩm",
          lines: [
            { speaker: "Khách", text: "Haben Sie hier Stifte und Bücher?", translationVi: "Bạn có bút và sách ở đây không?" },
            { speaker: "Nhân viên", text: "Ja, wir haben viele Bücher. Aber wir haben leider keine Stifte mehr.", translationVi: "Vâng, chúng tôi có nhiều sách. Nhưng rất tiếc chúng tôi không còn chiếc bút nào." },
            { speaker: "Khách", text: "Schade! Ist das dort ein Computer?", translationVi: "Tiếc quá! Đằng kia có phải là một chiếc máy tính không?" },
            { speaker: "Nhân viên", text: "Nein, das ist kein Computer, das ist ein Drucker.", translationVi: "Không, đó không phải là máy tính, đó là máy in." },
          ],
        },
      },
      {
        id: "b_de_sp_voc",
        lessonId: "lesson_de_schulsachen_plural",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng đồ dùng học tập & văn phòng",
          words: [
            { word: "der Stift", pronunciation: "[ʃtɪft]", translation: "cây bút (số nhiều: die Stifte)", example: "Hast du einen Stift für mich?" },
            { word: "das Heft", pronunciation: "[hɛft]", translation: "quyển vở (số nhiều: die Hefte)", example: "Ich kaufe zwei Hefte." },
            { word: "der Drucker", pronunciation: "[ˈdʁʊkɐ]", translation: "máy in (số nhiều: die Drucker)", example: "Das ist kein Computer, das ist ein Drucker." },
            { word: "die Tasche", pronunciation: "[ˈtaʃə]", translation: "cặp sách, túi xách (số nhiều: die Taschen)", example: "Meine Tasche ist schwer." },
          ],
        },
      },
      {
        id: "b_de_sp_3",
        lessonId: "lesson_de_schulsachen_plural",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Điền dạng phủ định thích hợp",
          prompt: "Chọn từ điền vào chỗ trống: 'Das ist ___ Buch, das ist ein Notizheft.' (Danh từ Buch là giống trung das)",
          questionType: "single_choice",
          options: ["kein", "keine", "nicht", "keinen"],
          correctAnswer: "kein",
          explanationVi: "Danh từ giống trung 'das Buch' khi ở cách Nominativ phủ định với quán từ 'kein'. 'keine' dùng cho giống cái và số nhiều.",
        },
      },
    ],
  },

  // 3. German A1.2 Unit 3 - Lesson 2: Đi siêu thị & Cách 4 Akkusativ
  {
    id: "lesson_de_supermarkt_akkusativ",
    unitId: "unit_de_3",
    titleVi: "Bài 2: Đi siêu thị & Cách 4 Akkusativ với möchten/kaufen",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_de_sa_1",
        lessonId: "lesson_de_supermarkt_akkusativ",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Sau bài học này, bạn có thể: 1. Sử dụng chính xác cách 4 Akkusativ cho danh từ giống đực (der -> den, ein -> einen, kein -> keinen); 2. Hỏi mua thực phẩm và đồ uống trong siêu thị Đức.",
        },
      },
      {
        id: "b_de_sa_2",
        lessonId: "lesson_de_supermarkt_akkusativ",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Mua sắm tại quầy thực phẩm tươi",
          lines: [
            { speaker: "Người bán", text: "Guten Tag! Was möchten Sie bitte?", translationVi: "Xin chào! Bạn muốn mua gì ạ?" },
            { speaker: "Lisa", text: "Ich möchte einen Apfel und einen Käse.", translationVi: "Tôi muốn mua một quả táo và một miếng phô mai." },
            { speaker: "Người bán", text: "Möchten Sie auch den Fisch hier?", translationVi: "Bạn có muốn lấy cả con cá này không?" },
            { speaker: "Lisa", text: "Nein danke, ich brauche keinen Fisch.", translationVi: "Không cảm ơn, tôi không cần cá." },
          ],
        },
      },
      {
        id: "b_de_sa_voc",
        lessonId: "lesson_de_supermarkt_akkusativ",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng thực phẩm tại siêu thị Đức",
          words: [
            { word: "der Käse", pronunciation: "[ˈkɛːzə]", translation: "phô mai (Akk: den/einen Käse)", example: "Ich kaufe einen Käse." },
            { word: "das Brot", pronunciation: "[bʁoːt]", translation: "bánh mì ổ (số nhiều: die Brote)", example: "Wir brauchen frisches Brot." },
            { word: "die Milch", pronunciation: "[mɪlç]", translation: "sữa tươi", example: "Trinkst du gern Milch?" },
            { word: "der Kassenbon", pronunciation: "[ˈkasn̩ˌbɔŋ]", translation: "hóa đơn siêu thị", example: "Brauchen Sie den Kassenbon?" },
          ],
        },
      },
      {
        id: "b_de_sa_3",
        lessonId: "lesson_de_supermarkt_akkusativ",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Quán từ cách Akkusativ",
          prompt: "Điền quán từ đúng: 'Ich kaufe ___ (der) Salat für das Abendessen.'",
          questionType: "single_choice",
          options: ["den", "der", "dem", "die"],
          correctAnswer: "den",
          explanationVi: "Động từ 'kaufen' đòi hỏi tân ngữ trực tiếp ở cách Akkusativ. Quán từ xác định giống đực 'der Salat' đổi thành 'den Salat'.",
        },
      },
    ],
  },

  // 4. German A1.2 Unit 4 - Lesson 2: Hẹn lịch, Giới từ thời gian & Chỉ đường
  {
    id: "lesson_de_termine_vereinbaren",
    unitId: "unit_de_4",
    titleVi: "Bài 2: Hẹn lịch, Giới từ thời gian am/um & Chỉ đường",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_de_tv_1",
        lessonId: "lesson_de_termine_vereinbaren",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Sau bài học này, bạn có thể: 1. Sử dụng giới từ thời gian chuẩn xác: 'am' (thứ, buổi trong ngày), 'um' (giờ cụ thể), 'im' (tháng, mùa); 2. Hỏi và chỉ đường cơ bản: geradeaus, links, rechts.",
        },
      },
      {
        id: "b_de_tv_2",
        lessonId: "lesson_de_termine_vereinbaren",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Hẹn gặp đồng nghiệp tại quán café",
          lines: [
            { speaker: "Felix", text: "Hast du am Freitag Zeit? Treffen wir uns um 15 Uhr?", translationVi: "Thứ Sáu bạn có rảnh không? Chúng mình gặp nhau lúc 15 giờ nhé?" },
            { speaker: "Sarah", text: "Am Freitag um 15 Uhr passt mir sehr gut! Wo treffen wir uns?", translationVi: "Thứ Sáu lúc 15 giờ rất tiện cho mình! Chúng mình gặp ở đâu?" },
            { speaker: "Felix", text: "Im Café am Markt. Gehe am Bahnhof geradeaus und dann nach links.", translationVi: "Ở quán café tại chợ. Đi thẳng ở nhà ga rồi rẽ trái nhé." },
          ],
        },
      },
      {
        id: "b_de_tv_voc",
        lessonId: "lesson_de_termine_vereinbaren",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng hẹn lịch & chỉ hướng",
          words: [
            { word: "der Termin", pronunciation: "[tɛʁˈmiːn]", translation: "cuộc hẹn (số nhiều: die Termine)", example: "Ich habe heute einen wichtigen Termin." },
            { word: "geradeaus", pronunciation: "[ɡəˈʁaːdəˌaʊ̯s]", translation: "đi thẳng", example: "Gehen Sie 200 Meter geradeaus." },
            { word: "nach links", pronunciation: "[nax lɪŋks]", translation: "rẽ trái", example: "Biegen Sie an der Ampel nach links ab." },
            { word: "nach rechts", pronunciation: "[nax ʁɛçt͡s]", translation: "rẽ phải", example: "Die Bank ist rechts neben der Post." },
          ],
        },
      },
      {
        id: "b_de_tv_3",
        lessonId: "lesson_de_termine_vereinbaren",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Giới từ chỉ thời gian",
          prompt: "Chọn giới từ đúng điền vào chỗ trống: 'Der Zug fährt ___ 14:30 Uhr ab.'",
          questionType: "single_choice",
          options: ["um", "am", "im", "an"],
          correctAnswer: "um",
          explanationVi: "Để chỉ mốc thời gian cụ thể (giờ phút), trong tiếng Đức luôn dùng giới từ 'um' (um 14:30 Uhr). 'am' dùng cho ngày và thứ.",
        },
      },
    ],
  },

  // 5. German A2.1 Unit 5 - Lesson 2: Bố trí nội thất: Wohin (Akk) vs. Wo (Dat)
  {
    id: "lesson_de_moebel_einrichten",
    unitId: "unit_de_5",
    titleVi: "Bài 2: Bài trí nội thất: Phân biệt Wohin (Akk) và Wo (Dat)",
    estimatedMinutes: 30,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_de_me_1",
        lessonId: "lesson_de_moebel_einrichten",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Sau bài học này, bạn có thể phân biệt chính xác cặp động từ vị trí (stellen/stehen, legen/liegen, hängen/hängen) kết hợp giới từ Wechselpräpositionen.",
        },
      },
      {
        id: "b_de_me_dlg",
        lessonId: "lesson_de_moebel_einrichten",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Trang trí phòng làm việc",
          lines: [
            { speaker: "Hannah", text: "Ich stelle den Schreibtisch vor das Fenster. Was meinst du?", translationVi: "Mình kê chiếc bàn làm việc ra trước cửa sổ nhé. Bạn thấy sao?" },
            { speaker: "David", text: "Gute Idee! Dann steht der Schreibtisch direkt am Fenster und du hast viel Licht.", translationVi: "Ý kiến hay đấy! Thế thì bàn làm việc nằm ngay sát cửa sổ và bạn có nhiều ánh sáng." },
            { speaker: "Hannah", text: "Und wohin lege ich den Teppich? Ich lege ihn unter den Schreibtisch.", translationVi: "Còn mình trải tấm thảm ở đâu nhỉ? Mình trải nó xuống dưới bàn làm việc nhé." },
          ],
        },
      },
      {
        id: "b_de_me_voc",
        lessonId: "lesson_de_moebel_einrichten",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Các cặp động từ Đặt/Để (Wohin) vs. Nằm/Đứng (Wo)",
          words: [
            { word: "stellen / stehen", pronunciation: "[ˈʃtɛlən / ʃteːən]", translation: "đặt đứng (+ Akk) / đang đứng (+ Dat)", example: "Ich stelle die Vase auf den Tisch. -> Sie steht auf dem Tisch." },
            { word: "legen / liegen", pronunciation: "[ˈleːɡn̩ / ˈliːɡn̩]", translation: "đặt nằm (+ Akk) / đang nằm (+ Dat)", example: "Ich lege das Buch aufs Bett. -> Es liegt auf dem Bett." },
            { word: "setzen / sitzen", pronunciation: "[ˈzɛt͡sn̩ / ˈzɪt͡sn̩]", translation: "ngồi xuống (+ Akk) / đang ngồi (+ Dat)", example: "Er setzt sich aufs Sofa. -> Er sitzt auf dem Sofa." },
            { word: "der Schreibtisch", pronunciation: "[ˈʃʁaɪ̯pˌtɪʃ]", translation: "bàn làm việc", example: "Mein Laptop liegt auf dem Schreibtisch." },
          ],
        },
      },
      {
        id: "b_de_me_2",
        lessonId: "lesson_de_moebel_einrichten",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Chọn trường hợp cách ngữ pháp đúng",
          prompt: "Chọn câu chính xác thể hiện hành động di chuyển (Wohin - Akkusativ):",
          questionType: "single_choice",
          options: [
            "Ich stelle die Lampe auf den Tisch. (Tôi đặt cây đèn lên trên bàn)",
            "Ich stelle die Lampe auf dem Tisch.",
            "Die Lampe steht auf den Tisch.",
            "Die Lampe liegt auf der Tisch.",
          ],
          correctAnswer: "Ich stelle die Lampe auf den Tisch. (Tôi đặt cây đèn lên trên bàn)",
          explanationVi: "Hành động 'stellen' (đặt đứng) trả lời cho câu hỏi 'Wohin?' (Đi đâu?), do đó giới từ 'auf' phải đi với cách Akkusativ: 'auf den Tisch'.",
        },
      },
    ],
  },

  // 6. German A2.1 Unit 6 - Lesson 2: Mua thuốc tại hiệu thuốc & Lời khuyên với sollten
  {
    id: "lesson_de_apotheke_ratschlag",
    unitId: "unit_de_6",
    titleVi: "Bài 2: Mua thuốc tại hiệu thuốc & Lời khuyên sức khỏe với sollten",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_de_ar_1",
        lessonId: "lesson_de_apotheke_ratschlag",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Sau bài học này, bạn có thể: 1. Miêu tả triệu chứng thông thường (đau đầu, sốt, ho); 2. Đưa ra lời khuyên lịch sự với cấu trúc Konjunktiv II của sollen (Du solltest / Sie sollten).",
        },
      },
      {
        id: "b_de_ar_2",
        lessonId: "lesson_de_apotheke_ratschlag",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Tại hiệu thuốc Apotheke",
          lines: [
            { speaker: "Dược sĩ", text: "Guten Tag! Was kann ich für Sie tun?", translationVi: "Xin chào! Tôi có thể giúp gì cho bạn?" },
            { speaker: "Bệnh nhân", text: "Ich habe starke Halsschmerzen und Fieber.", translationVi: "Tôi bị đau họng dữ dội và bị sốt." },
            { speaker: "Dược sĩ", text: "Sie sollten diesen Hustensaft nehmen und viel im Bett bleiben.", translationVi: "Bạn nên uống si-rô ho này và nên nằm nghỉ nhiều trên giường." },
          ],
        },
      },
      {
        id: "b_de_ar_voc",
        lessonId: "lesson_de_apotheke_ratschlag",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng tại hiệu thuốc (Apotheke)",
          words: [
            { word: "die Apotheke", pronunciation: "[apoˈteːkə]", translation: "hiệu thuốc tây", example: "Ich hole die Medikamente in der Apotheke ab." },
            { word: "der Hustensaft", pronunciation: "[ˈhuːstn̩ˌzaft]", translation: "si-rô trị ho", example: "Nehmen Sie dreimal täglich diesen Hustensaft." },
            { word: "die Tablette", pronunciation: "[taˈblɛtə]", translation: "viên thuốc (số nhiều: die Tabletten)", example: "Nimm eine Tablette nach dem Essen." },
            { word: "Gute Besserung!", pronunciation: "[ˈɡuːtə ˈbɛsəʁʊŋ]", translation: "Chúc mau khỏe lại!", example: "Ich wünsche dir gute Besserung!" },
          ],
        },
      },
      {
        id: "b_de_ar_3",
        lessonId: "lesson_de_apotheke_ratschlag",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Lời khuyên với sollten",
          prompt: "Điền dạng đúng của sollten: 'Du siehst müde aus. Du ___ heute früher schlafen gehen.'",
          questionType: "single_choice",
          options: ["solltest", "sollst", "solltet", "sollten"],
          correctAnswer: "solltest",
          explanationVi: "Để đưa ra lời khuyên lịch sự, ngôi 'du' đi với dạng giả định Konjunktiv II là 'solltest'.",
        },
      },
    ],
  },

  // 7. German A2.2 Unit 7 - Lesson 2: Kể về kỳ nghỉ trong quá khứ
  {
    id: "lesson_de_urlaub_erzaehlen",
    unitId: "unit_de_7",
    titleVi: "Bài 2: Kể về kỳ nghỉ và chuyến du lịch đã qua trong quá khứ",
    estimatedMinutes: 30,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_de_ue_1",
        lessonId: "lesson_de_urlaub_erzaehlen",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Kể một câu chuyện hoàn chỉnh về chuyến đi nghỉ với thì quá khứ Perfekt, kết hợp các động từ chuyển động đi với 'sein' (fliegen, fahren, reisen).",
        },
      },
      {
        id: "b_de_ue_dlg",
        lessonId: "lesson_de_urlaub_erzaehlen",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Kể về chuyến du lịch mùa hè tại Hamburg",
          lines: [
            { speaker: "Marie", text: "Wo bist du letzten Sommer im Urlaub gewesen?", translationVi: "Mùa hè năm ngoái bạn đã đi nghỉ ở đâu?" },
            { speaker: "Lukas", text: "Ich bin mit meiner Familie nach Hamburg gefahren. Wir haben im Hotel übernachtet.", translationVi: "Mình đã đi tàu cùng gia đình tới Hamburg. Chúng mình đã nghỉ qua đêm ở khách sạn." },
            { speaker: "Marie", text: "Wie war das Wetter dort? Habt ihr viele Fotos gemacht?", translationVi: "Thời tiết ở đó thế nào? Các bạn có chụp nhiều ảnh không?" },
            { speaker: "Lukas", text: "Das Wetter war herrlich! Wir haben eine Hafenrundfahrt gemacht und viel Fisch gegessen.", translationVi: "Thời tiết tuyệt đẹp! Chúng mình đã đi tàu tham quan cảng và ăn rất nhiều cá." },
          ],
        },
      },
      {
        id: "b_de_ue_voc",
        lessonId: "lesson_de_urlaub_erzaehlen",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng du lịch & kỳ nghỉ ở thì Perfekt",
          words: [
            { word: "übernachten", pronunciation: "[yːbɐˈnaxtn̩]", translation: "nghỉ qua đêm (P.II: hat übernachtet - không có ge-)", example: "Wir haben in einem kleinen Hotel übernachtet." },
            { word: "besichtigen", pronunciation: "[bəˈzɪçtɪɡn̩]", translation: "tham quan (P.II: hat besichtigt - tiền tố be- không thêm ge-)", example: "Ich habe das Museum besichtigt." },
            { word: "geflogen", pronunciation: "[ɡəˈfloːɡn̩]", translation: "đã bay (từ fliegen -> ist geflogen)", example: "Sie ist nach Frankfurt geflogen." },
            { word: "die Sehenswürdigkeit", pronunciation: "[ˈzeːənsˌvʏʁdɪçkaɪ̯t]", translation: "danh lam thắng cảnh", example: "Berlin hat viele bekannte Sehenswürdigkeiten." },
          ],
        },
      },
      {
        id: "b_de_ue_2",
        lessonId: "lesson_de_urlaub_erzaehlen",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Chọn trợ động từ Perfekt thích hợp",
          prompt: "Chọn câu đúng để diễn đạt: 'Mùa hè năm ngoái tôi đã bay đến Berlin.'",
          questionType: "single_choice",
          options: [
            "Letzten Sommer bin ich nach Berlin geflogen. (dùng trợ động từ sein)",
            "Letzten Sommer habe ich nach Berlin geflogen.",
            "Letzten Sommer fliege ich nach Berlin.",
            "Letzten Sommer war ich nach Berlin geflogen.",
          ],
          correctAnswer: "Letzten Sommer bin ich nach Berlin geflogen. (dùng trợ động từ sein)",
          explanationVi: "Động từ 'fliegen' là động từ chỉ sự di chuyển thay đổi vị trí, do đó thì Perfekt bắt buộc đi kèm trợ động từ 'sein' (bin geflogen).",
        },
      },
    ],
  },

  // 8. German A2.2 Unit 8 - Lesson 2: Viết email xin việc & Trình bày lý do chọn nghề
  {
    id: "lesson_de_bewerbung_beruf",
    unitId: "unit_de_8",
    titleVi: "Bài 2: Viết email công sở và trình bày lý do chọn nghề",
    estimatedMinutes: 30,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_de_bb_1",
        lessonId: "lesson_de_bewerbung_beruf",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Soạn thảo một email trang trọng ứng tuyển học nghề hoặc trao đổi công việc, sử dụng câu phụ nguyên nhân 'weil' và liên từ 'deshalb'.",
        },
      },
      {
        id: "b_de_bb_dlg",
        lessonId: "lesson_de_bewerbung_beruf",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Trao đổi qua điện thoại với bộ phận Nhân sự",
          lines: [
            { speaker: "Frau Meyer", text: "Guten Tag! Sie interessieren sich für das Praktikum in unserer Firma?", translationVi: "Xin chào! Bạn đang quan tâm đến vị trí thực tập tại công ty chúng tôi phải không?" },
            { speaker: "Lan", text: "Ja, genau! Ich schreibe Ihnen heute eine E-Mail, weil ich meine Unterlagen schicken möchte.", translationVi: "Dạ đúng vậy! Hôm nay tôi viết email cho bà bởi vì tôi muốn gửi hồ sơ ứng tuyển của mình." },
            { speaker: "Frau Meyer", text: "Sehr gern! Wir melden uns bis Freitag bei Ihnen.", translationVi: "Rất sẵn lòng! Chúng tôi sẽ phản hồi lại bạn trước thứ Sáu." },
          ],
        },
      },
      {
        id: "b_de_bb_voc",
        lessonId: "lesson_de_bewerbung_beruf",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng viết email trang trọng tiếng Đức",
          words: [
            { word: "Sehr geehrte Damen und Herren", pronunciation: "[zeːɐ̯ ɡəˈʔeːɐ̯tə ...]", translation: "Kính gửi Quý ông/bà (mở đầu thư trang trọng)", example: "Sehr geehrte Damen und Herren, hiermit bewerbe ich mich..." },
            { word: "die Unterlagen", pronunciation: "[ˈʊntɐˌlaːɡn̩]", translation: "hồ sơ, giấy tờ đính kèm (số nhiều)", example: "Im Anhang finden Sie meine Bewerbungsunterlagen." },
            { word: "Mit freundlichen Grüßen", pronunciation: "[mɪt ˈfʁɔɪ̯ntlɪçn̩ ˈɡʁyːsn̩]", translation: "Trân trọng kính chào (kết thư trang trọng)", example: "Mit freundlichen Grüßen, Nguyen Thi Lan" },
            { word: "das Praktikum", pronunciation: "[ˈpʁaktɪkʊm]", translation: "kỳ thực tập", example: "Ich suche ein Praktikum im Bereich IT." },
          ],
        },
      },
      {
        id: "b_de_bb_2",
        lessonId: "lesson_de_bewerbung_beruf",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Trật tự từ trong mệnh đề phụ weil",
          prompt: "Chọn câu ghép chính xác: 'Ich bewerbe mich um diese Stelle, weil ...'",
          questionType: "single_choice",
          options: [
            "... ich gerne mit Menschen arbeite.",
            "... ich arbeite gerne mit Menschen.",
            "... arbeite ich gerne mit Menschen.",
            "... gerne ich mit Menschen arbeite.",
          ],
          correctAnswer: "... ich gerne mit Menschen arbeite.",
          explanationVi: "Trong mệnh đề phụ với 'weil', động từ chia 'arbeite' bắt buộc phải đứng ở vị trí cuối cùng của mệnh đề phụ.",
        },
      },
    ],
  },

  // 9. Chinese HSK 1 Unit 1 - Lesson 2: Số đếm 1-100 & Ngày tháng năm
  {
    id: "lesson_zh_numbers_dates",
    unitId: "unit_zh_1",
    titleVi: "Bài 2: Số đếm 1-100, Ngày tháng năm & Thứ trong tuần",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_nd_1",
        lessonId: "lesson_zh_numbers_dates",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Sau bài học này, bạn có thể: 1. Đọc và đếm thành thạo số từ 1 đến 100 bằng tiếng Trung; 2. Hỏi và trả lời ngày tháng theo quy tắc từ lớn đến nhỏ (Năm + Tháng + Ngày + Thứ).",
        },
      },
      {
        id: "b_zh_nd_2",
        lessonId: "lesson_zh_numbers_dates",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Hỏi ngày sinh nhật",
          lines: [
            { speaker: "Vương Phương", text: "你的生日是几月几号？(Nǐ de shēngrì shì jǐ yuè jǐ hào?)", translationVi: "Sinh nhật của bạn là ngày mấy tháng mấy?" },
            { speaker: "David", text: "我的生日是十月八号。(Wǒ de shēngrì shì shí yuè bā hào.)", translationVi: "Sinh nhật của tôi là ngày 8 tháng 10." },
            { speaker: "Vương Phương", text: "今天星期几？(Jīntiān xīngqī jǐ?)", translationVi: "Hôm nay là thứ mấy?" },
            { speaker: "David", text: "今天星期五。(Jīntiān xīngqīwǔ.)", translationVi: "Hôm nay là thứ Sáu." },
          ],
        },
      },
      {
        id: "b_zh_nd_voc",
        lessonId: "lesson_zh_numbers_dates",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng ngày tháng & thứ trong tuần",
          words: [
            { word: "生日", pronunciation: "shēngrì", simplified: "生日", traditional: "生日", translation: "ngày sinh nhật", example: "祝你生日快乐！" },
            { word: "月", pronunciation: "yuè", simplified: "月", traditional: "月", translation: "tháng (1-12 + 月)", example: "十月 (tháng 10)" },
            { word: "号", pronunciation: "hào", simplified: "号", traditional: "號", translation: "ngày (dùng trong văn nói)", example: "今天几号？" },
            { word: "星期", pronunciation: "xīngqī", simplified: "星期", traditional: "星期", translation: "tuần lễ / thứ", example: "星期一 (thứ Hai), 星期天 (Chủ nhật)" },
          ],
        },
      },
      {
        id: "b_zh_nd_3",
        lessonId: "lesson_zh_numbers_dates",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Quy tắc ngày tháng tiếng Trung",
          prompt: "Trong tiếng Trung, ngày 15 tháng 8 được viết theo thứ tự nào?",
          questionType: "single_choice",
          options: [
            "八月十五号 (Bā yuè shíwǔ hào - Tháng trước Ngày sau)",
            "十五号八月 (Shíwǔ hào bā yuè)",
            "八号十五月 (Bā hào shíwǔ yuè)",
            "号十五月八 (Hào shíwǔ yuè bā)",
          ],
          correctAnswer: "八月十五号 (Bā yuè shíwǔ hào - Tháng trước Ngày sau)",
          explanationVi: "Tiếng Trung tuân thủ nguyên tắc tư duy từ lớn đến nhỏ: Năm (年) -> Tháng (月) -> Ngày (日/号). Vì vậy tháng 8 ngày 15 là '八月十五号'.",
        },
      },
    ],
  },

  // 10. Chinese HSK 1 Unit 2 - Lesson 2: Quốc tịch & Cấu trúc 是...吗
  {
    id: "lesson_zh_nationality_jobs",
    unitId: "unit_zh_2",
    titleVi: "Bài 2: Quốc tịch, Nghề nghiệp & Cấu trúc câu chữ 是",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_nj_1",
        lessonId: "lesson_zh_nationality_jobs",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Giới thiệu quốc tịch (Tên nước + 人) và nghề nghiệp với câu khẳng định 是 và câu hỏi đuôi 吗.",
        },
      },
      {
        id: "b_zh_nj_2",
        lessonId: "lesson_zh_nationality_jobs",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Bạn là người nước nào?",
          lines: [
            { speaker: "Trương Vĩ", text: "你是越南人吗？(Nǐ shì Yuènán rén ma?)", translationVi: "Bạn có phải là người Việt Nam không?" },
            { speaker: "Mai", text: "是的，我是越南人。我是学生。(Shì de, wǒ shì Yuènán rén. Wǒ shì xuésheng.)", translationVi: "Vâng đúng vậy, tôi là người Việt Nam. Tôi là học sinh." },
            { speaker: "Trương Vĩ", text: "你的老师是中国人吗？(Nǐ de lǎoshī shì Zhōngguó rén ma?)", translationVi: "Thầy giáo của bạn là người Trung Quốc phải không?" },
            { speaker: "Mai", text: "是的，他是北京人。(Shì de, tā shì Běijīng rén.)", translationVi: "Vâng, thầy ấy là người Bắc Kinh." },
          ],
        },
      },
      {
        id: "b_zh_nj_voc",
        lessonId: "lesson_zh_nationality_jobs",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng quốc tịch & nghề nghiệp cốt lõi",
          words: [
            { word: "越南人", pronunciation: "Yuènán rén", simplified: "越南人", traditional: "越南人", translation: "người Việt Nam", example: "我是越南人。" },
            { word: "老师", pronunciation: "lǎoshī", simplified: "老师", traditional: "老師", translation: "giáo viên, thầy/cô giáo", example: "王老师教我们汉语。" },
            { word: "学生", pronunciation: "xuésheng", simplified: "学生", traditional: "學生", translation: "học sinh, sinh viên", example: "她是大学生。" },
            { word: "医生", pronunciation: "yīshēng", simplified: "医生", traditional: "醫生", translation: "bác sĩ", example: "李先生在医院做医生。" },
          ],
        },
      },
      {
        id: "b_zh_nj_3",
        lessonId: "lesson_zh_nationality_jobs",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Hoàn thành câu",
          prompt: "Chọn câu hỏi chính xác: 'Bạn có phải là bác sĩ không?'",
          questionType: "single_choice",
          options: [
            "你是医生吗？(Nǐ shì yīshēng ma?)",
            "你医生是吗？",
            "你是医生不？",
            "你谁是医生？",
          ],
          correctAnswer: "你是医生吗？(Nǐ shì yīshēng ma?)",
          explanationVi: "Cấu trúc câu hỏi Có/Không căn bản trong tiếng Trung là: Chủ ngữ + 是 + Danh từ + 吗？",
        },
      },
    ],
  },

  // 11. Chinese HSK 2 Unit 3 - Lesson 2: Đi nhà hàng gọi món & Khẩu vị món ăn
  {
    id: "lesson_zh_restaurant_order",
    unitId: "unit_zh_3",
    titleVi: "Bài 2: Đi nhà hàng gọi món & Khẩu vị ẩm thực Trung Hoa",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_ro_1",
        lessonId: "lesson_zh_restaurant_order",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Đọc thực đơn, gọi món tại quán ăn Trung Quốc và diễn đạt khẩu vị (cay 辣, ngọt 甜, mặn 咸).",
        },
      },
      {
        id: "b_zh_ro_dlg",
        lessonId: "lesson_zh_restaurant_order",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Chọn món theo khẩu vị tại nhà hàng Tứ Xuyên",
          lines: [
            { speaker: "Phục vụ", text: "这道麻婆豆腐非常有名，你们想尝尝吗？(Zhè dào mápó dòufu fēicháng yǒumíng, nǐmen xiǎng chángchang ma?)", translationVi: "Món đậu phụ Tứ Xuyên này rất nổi tiếng, quý khách có muốn nếm thử không ạ?" },
            { speaker: "Minh", text: "太好了！不过我不太能吃辣，可以做微辣吗？(Tài hǎo le! Búguò wǒ bú tài néng chī là, kěyǐ zuò wēi là ma?)", translationVi: "Tuyệt quá! Nhưng tôi không ăn cay giỏi lắm, có thể làm cay nhẹ được không?" },
            { speaker: "Phục vụ", text: "没问题！那我再给您推荐一道酸甜鱼。(Méi wèntí! Nà wǒ zài gěi nín tuījiàn yí dào suāntián yú.)", translationVi: "Không vấn đề gì ạ! Vậy tôi xin giới thiệu thêm cho quý khách món cá sốt chua ngọt." },
          ],
        },
      },
      {
        id: "b_zh_ro_voc",
        lessonId: "lesson_zh_restaurant_order",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng khẩu vị ẩm thực Trung Hoa",
          words: [
            { word: "辣", pronunciation: "là", simplified: "辣", traditional: "辣", translation: "cay (微辣: cay nhẹ, 不辣: không cay)", example: "四川菜很辣。" },
            { word: "酸甜", pronunciation: "suāntián", simplified: "酸甜", traditional: "酸甜", translation: "chua ngọt", example: "我喜欢吃酸甜口味的菜。" },
            { word: "尝尝", pronunciation: "chángchang", simplified: "尝尝", traditional: "嚐嚐", translation: "nếm thử (lặp lại động từ)", example: "请尝尝我做的菜！" },
            { word: "有名", pronunciation: "yǒumíng", simplified: "有名", traditional: "有名", translation: "nổi tiếng", example: "这家饭馆的烤鸭很有名。" },
          ],
        },
      },
      {
        id: "b_zh_ro_2",
        lessonId: "lesson_zh_restaurant_order",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Từ vựng khẩu vị",
          prompt: "Từ '不辣' (bù là) trong thực đơn món ăn Trung Quốc có nghĩa là gì?",
          questionType: "single_choice",
          options: ["Không cay", "Rất cay", "Không ngọt", "Ít muối"],
          correctAnswer: "Không cay",
          explanationVi: "'辣' (là) nghĩa là cay. '不辣' (bù là) nghĩa là không cay, thích hợp cho người không ăn được ớt.",
        },
      },
    ],
  },

  // 12. Chinese HSK 2 Unit 4 - Lesson 2: Thời tiết 4 mùa & Trạng từ 太...了
  {
    id: "lesson_zh_weather_seasons",
    unitId: "unit_zh_4",
    titleVi: "Bài 2: Thời tiết 4 mùa & Trạng từ chỉ mức độ 太...了",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_ws_1",
        lessonId: "lesson_zh_weather_seasons",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Miêu tả thời tiết các mùa (nóng 热, lạnh 冷, mưa 下雨, tuyết 下雪) và sử dụng cấu trúc cảm thán 太 + Tính từ + 了.",
        },
      },
      {
        id: "b_zh_ws_dlg",
        lessonId: "lesson_zh_weather_seasons",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Dự báo thời tiết cuối tuần",
          lines: [
            { speaker: "Tiểu Vương", text: "外面太热了！明天会下雨吗？(Wàimiàn tài rè le! Míngtiān huì xià yǔ ma?)", translationVi: "Bên ngoài nóng quá đi mất! Ngày mai trời có mưa không?" },
            { speaker: "Tiểu Lý", text: "天气预报说今天晚上开始下雨，明天会凉快一点儿。(Tiānqì yùbào shuō jīntiān wǎnshang kāishǐ xià yǔ, míngtiān huì liángkuai yìdiǎnr.)", translationVi: "Dự báo thời tiết nói tối nay bắt đầu mưa, ngày mai sẽ mát mẻ hơn một chút." },
            { speaker: "Tiểu Vương", text: "太好了！我最喜欢秋天的天气，不冷也不热。(Tài hǎo le! Wǒ zuì xǐhuan qiūtiān de tiānqì, bù lěng yě bú rè.)", translationVi: "Tuyệt quá! Mình thích nhất là thời tiết mùa thu, không lạnh cũng không nóng." },
          ],
        },
      },
      {
        id: "b_zh_ws_voc",
        lessonId: "lesson_zh_weather_seasons",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng thời tiết & bốn mùa",
          words: [
            { word: "天气", pronunciation: "tiānqì", simplified: "天气", traditional: "天氣", translation: "thời tiết", example: "今天天气怎么样？" },
            { word: "下雨", pronunciation: "xià yǔ", simplified: "下雨", traditional: "下雨", translation: "trời mưa (động từ ly hợp)", example: "外面正在下雨呢。" },
            { word: "太...了", pronunciation: "tài... le", simplified: "太...了", traditional: "太...了", translation: "quá... rồi! (cấu trúc cảm thán)", example: "今天太冷了！" },
            { word: "最", pronunciation: "zuì", simplified: "最", traditional: "最", translation: "nhất (so sánh bậc nhất)", example: "我最喜欢春天。" },
          ],
        },
      },
      {
        id: "b_zh_ws_2",
        lessonId: "lesson_zh_weather_seasons",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Cấu trúc cảm thán",
          prompt: "Hoàn thiện câu: 'Hôm nay trời nóng quá!': '今天天气___热___！'",
          questionType: "single_choice",
          options: ["太 ... 了", "很 ... 吗", "非常 ... 呢", "最 ... 吧"],
          correctAnswer: "太 ... 了",
          explanationVi: "Cấu trúc '太 + Tính từ + 了' biểu thị mức độ cao hoặc mang sắc thái cảm thán: '今天天气太热了！'",
        },
      },
    ],
  },

  // 13. Chinese TOCFL Band A Unit 5 - Lesson 2: Đi xe buýt công cộng Đài Loan
  {
    id: "lesson_zh_tocfl_bus_directions",
    unitId: "unit_zh_5",
    titleVi: "Bài 2: Đi xe buýt công cộng Đài Loan & Hỏi đường",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_bd_1",
        lessonId: "lesson_zh_tocfl_bus_directions",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Học cách đọc bảng chỉ dẫn trạm xe buýt (公車站牌), quẹt thẻ khi lên/xuống xe (上下車刷卡) tại Đài Bắc.",
        },
      },
      {
        id: "b_zh_bd_dlg",
        lessonId: "lesson_zh_tocfl_bus_directions",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Hỏi xe buýt đi Bảo tàng Cố Cung (故宮博物院)",
          lines: [
            { speaker: "Du khách", text: "不好意思，請問去故宮博物院要搭幾號公車？(Bùhǎoyìsi, qǐngwèn qù Gùgōng Bówùyuàn yào dā jǐ hào gōngchē?)", translationVi: "Xin lỗi cho tôi hỏi, đi Bảo tàng Cố Cung thì bắt xe buýt số mấy ạ?" },
            { speaker: "Người dân Đài Bắc", text: "你可以搭紅30號公車。記得上下車都要刷悠遊卡喔！(Nǐ kěyǐ dā Hóng 30 hào gōngchē. Jìde shàngxiàchē dōu yào shuā yōuyóukǎ ō!)", translationVi: "Bạn có thể đi xe buýt tuyến Đỏ số 30. Nhớ là khi lên và xuống xe đều phải quẹt thẻ EasyCard nhé!" },
            { speaker: "Du khách", text: "太感謝您了！請問公車站牌在哪裡？(Tài gǎnxiè nín le! Qǐngwèn gōngchē zhànpái zài nǎlǐ?)", translationVi: "Cảm ơn bạn nhiều lắm! Cho hỏi biển trạm xe buýt ở đâu ạ?" },
            { speaker: "Người dân Đài Bắc", text: "往前走五十公尺，在便利商店門口就是了。(Wǎng qián zǒu wǔshí gōngchǐ, zài biànlì shāngdiàn ménkǒu jiù shì le.)", translationVi: "Đi thẳng về phía trước 50 mét, ngay trước cửa hàng tiện lợi là tới." },
          ],
        },
      },
      {
        id: "b_zh_bd_voc",
        lessonId: "lesson_zh_tocfl_bus_directions",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng đi xe buýt tại Đài Loan (Phồn thể)",
          words: [
            { word: "公車站牌", pronunciation: "gōngchē zhànpái", simplified: "公车站牌", traditional: "公車站牌", translation: "biển báo trạm dừng xe buýt", example: "我們在公車站牌等車。" },
            { word: "上下車刷卡", pronunciation: "shàngxiàchē shuākǎ", simplified: "上下车刷卡", traditional: "上下車刷卡", translation: "quẹt thẻ cả khi lên và xuống xe", example: "搭公車請記得上下車刷卡。" },
            { word: "下車鈴", pronunciation: "xiàchēlíng", simplified: "下车铃", traditional: "下車鈴", translation: "chuông báo xuống xe", example: "快到站時請按下車鈴。" },
            { word: "往前走", pronunciation: "wǎng qián zǒu", simplified: "往前走", traditional: "往前走", translation: "đi thẳng về phía trước", example: "請往前走一百公尺。" },
          ],
        },
      },
      {
        id: "b_zh_bd_2",
        lessonId: "lesson_zh_tocfl_bus_directions",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Từ vựng Phồn thể Đài Loan",
          prompt: "Ở Đài Loan, từ nào sau đây chỉ trạm dừng xe buýt bằng chữ Phồn thể?",
          questionType: "single_choice",
          options: ["公車站牌 (gōngchē zhànpái)", "公共汽車站", "地鐵口", "高鐵站"],
          correctAnswer: "公車站牌 (gōngchē zhànpái)",
          explanationVi: "Tại Đài Loan, trạm dừng xe buýt được gọi phổ biến là '公車站' hoặc bảng chỉ dẫn '公車站牌'.",
        },
      },
    ],
  },

  // 14. Chinese TOCFL Band A Unit 6 - Lesson 2: Cửa hàng tiện lợi 7-Eleven Đài Loan
  {
    id: "lesson_zh_tocfl_convenience_store",
    unitId: "unit_zh_6",
    titleVi: "Bài 2: Cửa hàng tiện lợi 7-Eleven Đài Loan & Mua sắm",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_cs_1",
        lessonId: "lesson_zh_tocfl_convenience_store",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Trải nghiệm văn hóa cửa hàng tiện ích Đài Loan: in ấn tài liệu, thanh toán hóa đơn, mua trà trứng và đồ uống.",
        },
      },
      {
        id: "b_zh_cs_dlg",
        lessonId: "lesson_zh_tocfl_convenience_store",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Mua đồ ăn sáng và lấy hàng tại 7-Eleven Đài Loan",
          lines: [
            { speaker: "Nhân viên quầy", text: "早安！這個便當需要幫您微波加熱嗎？(Zǎo'ān! Zhège biàndāng xūyào bāng nín wéibō jiārè ma?)", translationVi: "Chào buổi sáng! Hộp cơm này có cần quay nóng bằng lò vi sóng giúp bạn không?" },
            { speaker: "Sinh viên", text: "要，謝謝！另外我還要領取網購包裹。(Yào, xièxie! Lìngwài wǒ hái yào lǐngqǔ wǎnggòu bāoguǒ.)", translationVi: "Có ạ, cảm ơn! Ngoài ra mình còn muốn nhận bưu kiện mua hàng online." },
            { speaker: "Nhân viên quầy", text: "請看手機末三碼和證件。請問需要袋子嗎？發票存載具嗎？(Qǐng kàn shǒujī mò sān mǎ hé zhèngjiàn. Qǐngwèn xūyào dàizi ma? Fāpiào cún zàijù ma?)", translationVi: "Cho mình xem 3 số cuối điện thoại và giấy tờ tùy thân nhé. Bạn có cần túi không? Hóa đơn lưu vào mã vạch điện tử chứ?" },
            { speaker: "Sinh viên", text: "不用袋子，發票幫我存載具，謝謝！(Búyòng dàizi, fāpiào bāng wǒ cún zàijù, xièxie!)", translationVi: "Không cần túi đâu, hóa đơn lưu vào mã vạch điện tử giúp mình, cảm ơn!" },
          ],
        },
      },
      {
        id: "b_zh_cs_voc",
        lessonId: "lesson_zh_tocfl_convenience_store",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng đặc trưng tại cửa hàng tiện lợi Đài Loan (超商)",
          words: [
            { word: "微波加熱", pronunciation: "wéibō jiārè", simplified: "微波加热", traditional: "微波加熱", translation: "hâm nóng bằng lò vi sóng", example: "請問便當要微波加熱嗎？" },
            { word: "發票", pronunciation: "fāpiào", simplified: "发票", traditional: "發票", translation: "hóa đơn kiêm vé số dự thưởng", example: "這張統一發票中獎了！" },
            { word: "載具", pronunciation: "zàijù", simplified: "载具", traditional: "載具", translation: "mã vạch lưu hóa đơn điện tử trên điện thoại", example: "發票請幫我存手機載具。" },
            { word: "包裹", pronunciation: "bāoguǒ", simplified: "包裹", traditional: "包裹", translation: "bưu kiện, kiện hàng", example: "我去超商領包裹。" },
          ],
        },
      },
      {
        id: "b_zh_cs_2",
        lessonId: "lesson_zh_tocfl_convenience_store",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Thanh toán tại quầy",
          prompt: "Khi thanh toán tại quầy ở Đài Loan, nhân viên thường hỏi '發票需要印出來嗎？'. '發票' (fāpiào) nghĩa là gì?",
          questionType: "single_choice",
          options: ["Hóa đơn / Vé số hóa đơn điện tử", "Túi nilon", "Thẻ thành viên", "Tiền lẻ"],
          correctAnswer: "Hóa đơn / Vé số hóa đơn điện tử",
          explanationVi: "'發票' (fāpiào) là hóa đơn mua hàng. Tại Đài Loan, mỗi hóa đơn đều có mã số dự thưởng xổ số thống nhất quốc gia (統一發票).",
        },
      },
    ],
  },

  // ==========================================
  // 12 BRAND-NEW HIGH-DENSITY LESSONS ACROSS GERMAN & CHINESE TRACKS
  // ==========================================

  // NEW 1: German A1.1 Unit 1 - Lesson 3: Gia đình, Nghề nghiệp & Động từ haben/sein
  {
    id: "lesson_de_familie_berufe",
    unitId: "unit_de_1",
    titleVi: "Bài 3: Gia đình, Nghề nghiệp & Chia động từ haben / sein",
    estimatedMinutes: 25,
    orderIndex: 3,
    isPublished: true,
    blocks: [
      {
        id: "b_de_fb_1",
        lessonId: "lesson_de_familie_berufe",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Giới thiệu gia đình và nghề nghiệp bằng tiếng Đức",
          body: "Hai động từ nền tảng quan trọng nhất trong tiếng Đức là 'sein' (thì, là, ở) và 'haben' (có). Ngoài ra, danh từ chỉ nghề nghiệp trong tiếng Đức phân biệt rõ giới tính nam và nữ (thêm hậu tố -in cho nữ: der Arzt -> die Ärztin, der Lehrer -> die Lehrerin).",
        },
      },
      {
        id: "b_de_fb_2",
        lessonId: "lesson_de_familie_berufe",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Kể về gia đình và công việc",
          lines: [
            { speaker: "Anna", text: "Hast du Geschwister, Nam?", translationVi: "Bạn có anh chị em ruột không, Nam?" },
            { speaker: "Nam", text: "Ja, ich habe eine Schwester und einen Bruder. Meine Schwester ist Ärztin von Beruf.", translationVi: "Có, mình có một chị gái và một em trai. Chị gái mình làm nghề bác sĩ." },
            { speaker: "Anna", text: "Toll! Und was machst du beruflich?", translationVi: "Tuyệt quá! Thế còn bạn làm nghề gì?" },
            { speaker: "Nam", text: "Ich bin Ingenieur bei einer IT-Firma in Berlin.", translationVi: "Mình là kỹ sư tại một công ty CNTT ở Berlin." },
          ],
        },
      },
      {
        id: "b_de_fb_3",
        lessonId: "lesson_de_familie_berufe",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng gia đình & nghề nghiệp cốt lõi",
          words: [
            { word: "die Geschwister", pronunciation: "[ɡəˈʃvɪstɐ]", translation: "anh chị em ruột (luôn dùng số nhiều)", example: "Hast du Geschwister?" },
            { word: "der Ingenieur / die Ingenieurin", pronunciation: "[ɪnʒeˈnjøːɐ̯]", translation: "kỹ sư (nam / nữ)", example: "Mein Bruder arbeitet als Ingenieur." },
            { word: "der Arzt / die Ärztin", pronunciation: "[aːɐ̯t͡st / ˈɛːɐ̯t͡stɪn]", translation: "bác sĩ (nam / nữ)", example: "Meine Mutter ist Ärztin." },
            { word: "von Beruf", pronunciation: "[fɔn bəˈʁuːf]", translation: "về nghề nghiệp", example: "Was sind Sie von Beruf?" },
          ],
        },
      },
      {
        id: "b_de_fb_4",
        lessonId: "lesson_de_familie_berufe",
        blockType: "grammar_breakdown",
        orderIndex: 4,
        content: {
          title: "Bảng chia hai động từ trụ cột: sein (là) và haben (có)",
          explanation: "Khi nói nghề nghiệp sau 'sein', không dùng quán từ 'ein/eine' (Ich bin Lehrer). Chỉ dùng 'ein/eine' khi có tính từ đứng trước (Ich bin ein guter Lehrer).",
          table: [
            { gender: "ich (tôi)", article: "bin / habe", example: "Ich bin Student und habe einen Bruder.", plural: "Ngôi 1 số ít" },
            { gender: "du (bạn)", article: "bist / hast", example: "Du bist sehr freundlich. Hast du Zeit?", plural: "Ngôi 2 số ít" },
            { gender: "er / sie / es", article: "ist / hat", example: "Sie ist Ärztin und hat zwei Kinder.", plural: "Ngôi 3 số ít" },
            { gender: "wir / sie / Sie", article: "sind / haben", example: "Wir sind Kollegen und haben viel Arbeit.", plural: "Số nhiều & Ngài" },
          ],
        },
      },
      {
        id: "b_de_fb_5",
        lessonId: "lesson_de_familie_berufe",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành: Chia động từ haben & hậu tố nghề nghiệp",
          prompt: "Chọn câu đúng ngữ pháp để nói: 'Chị gái của tôi là một nữ bác sĩ và có hai người con':",
          questionType: "single_choice",
          options: [
            "Meine Schwester ist Ärztin und hat zwei Kinder.",
            "Meine Schwester ist Arzt và hast zwei Kinder.",
            "Meine Schwester sind Ärztin und haben zwei Kinder.",
            "Meine Schwester bin Ärztin und habe zwei Kinder.",
          ],
          correctAnswer: "Meine Schwester ist Ärztin und hat zwei Kinder.",
          explanationVi: "Chủ ngữ 'Meine Schwester' là ngôi thứ 3 số ít (sie): động từ sein chia là 'ist', danh từ nghề nghiệp nữ thêm '-in' (Ärztin), và động từ haben chia là 'hat'.",
        },
      },
    ],
  },

  // NEW 2: German A1.1 Unit 2 - Lesson 3: Sở thích & Động từ tách (Trennbare Verben)
  {
    id: "lesson_de_freizeit_trennbare",
    unitId: "unit_de_2",
    titleVi: "Bài 3: Sở thích, Thời gian rảnh & Động từ tách (Trennbare Verben)",
    estimatedMinutes: 30,
    orderIndex: 3,
    isPublished: true,
    blocks: [
      {
        id: "b_de_ft_1",
        lessonId: "lesson_de_freizeit_trennbare",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Khung câu tiếng Đức (Satzklammer) với Động từ tách",
          body: "Trong tiếng Đức, nhiều động từ được ghép bởi một tiền tố nhấn trọng âm (an-, auf-, ein-, mit-, fern-, vor-, zu-) và động từ gốc. Khi chia ở thì hiện tại trong câu đơn, phần động từ gốc đứng ở vị trí số 2, còn tiền tố tách ra bay về CUỐI CÂU!",
        },
      },
      {
        id: "b_de_ft_2",
        lessonId: "lesson_de_freizeit_trennbare",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Kế hoạch ngày cuối tuần",
          lines: [
            { speaker: "Tim", text: "Wann stehst du am Sonntag normalerweise auf?", translationVi: "Chủ nhật bạn thường thức dậy lúc mấy giờ?" },
            { speaker: "Mia", text: "Am Sonntag stehe ich erst um neun Uhr auf. Danach kaufe ich auf dem Markt ein.", translationVi: "Chủ nhật đến 9 giờ mình mới dậy. Sau đó mình đi mua đồ ở chợ." },
            { speaker: "Tim", text: "Ich gehe heute Abend ins Kino. Kommst du mit?", translationVi: "Tối nay mình đi xem phim. Bạn có đi cùng không?" },
            { speaker: "Mia", text: "Ja, gern! Ich rufe dich um 18 Uhr an.", translationVi: "Có, rất sẵn lòng! Mình sẽ gọi điện cho bạn lúc 18 giờ nhé." },
          ],
        },
      },
      {
        id: "b_de_ft_3",
        lessonId: "lesson_de_freizeit_trennbare",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Các động từ tách thông dụng nhất ở trình độ A1",
          words: [
            { word: "aufstehen", pronunciation: "[ˈaʊ̯fˌʃteːən]", translation: "thức dậy (Ich stehe ... auf)", example: "Ich stehe jeden Tag um 6 Uhr auf." },
            { word: "einkaufen", pronunciation: "[ˈaɪ̯nˌkaʊ̯fn̩]", translation: "đi mua sắm (Ich kaufe ... ein)", example: "Am Samstag kaufen wir im Supermarkt ein." },
            { word: "anrufen", pronunciation: "[ˈanˌʁuːfn̩]", translation: "gọi điện thoại (+ Akk: Ich rufe dich an)", example: "Wann rufst du deine Mutter an?" },
            { word: "mitkommen", pronunciation: "[ˈmɪtˌkɔmən]", translation: "đi cùng (Kommst du mit?)", example: "Wir gehen schwimmen. Kommst du mit?" },
          ],
        },
      },
      {
        id: "b_de_ft_4",
        lessonId: "lesson_de_freizeit_trennbare",
        blockType: "grammar_breakdown",
        orderIndex: 4,
        content: {
          title: "Cấu trúc Gọng kìm câu (Satzklammer) của Động từ tách",
          explanation: "Tiền tố mang trọng âm (auf-, ein-, an-, fern-) tách xuống cuối câu trần thuật và câu hỏi. Nhưng khi đi cùng động từ khuyết thiếu (möchten, können, müssen), động từ tách giữ nguyên dạng nguyên thể ở cuối câu!",
          table: [
            { gender: "aufstehen (thức dậy)", article: "stehst ... auf", example: "Um wie viel Uhr stehst du auf?", plural: "Tiền tố auf ở cuối" },
            { gender: "fernsehen (xem TV)", article: "sieht ... fern", example: "Abends sieht er gern fern.", plural: "sehen đổi e -> ie ở ngôi er" },
            { gender: "Đi với Modalverb", article: "möchte ... einkaufen", example: "Ich möchte heute noch einkaufen.", plural: "Giữ nguyên cuối câu" },
          ],
        },
      },
      {
        id: "b_de_ft_5",
        lessonId: "lesson_de_freizeit_trennbare",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành: Chia động từ tách anrufen",
          prompt: "Chọn câu chia động từ tách 'anrufen' (gọi điện) ĐÚNG ngữ pháp:",
          questionType: "single_choice",
          options: [
            "Ich rufe dich heute Abend an.",
            "Ich anrufe dich heute Abend.",
            "Ich rufe an dich heute Abend.",
            "Anrufe ich dich heute Abend.",
          ],
          correctAnswer: "Ich rufe dich heute Abend an.",
          explanationVi: "'anrufen' là động từ tách: phần gốc 'rufe' đứng ở vị trí số 2 sau chủ ngữ 'Ich', còn tiền tố 'an' tách xuống đứng ở cuối câu.",
        },
      },
    ],
  },

  // NEW 3: German A1.2 Unit 3 - Lesson 3: Mua sắm quần áo & Động từ đi với Dativ (passen / gefallen)
  {
    id: "lesson_de_kleidung_einkaufen",
    unitId: "unit_de_3",
    titleVi: "Bài 3: Mua sắm quần áo, Màu sắc & Động từ passen / gefallen (+ Dativ)",
    estimatedMinutes: 25,
    orderIndex: 3,
    isPublished: true,
    blocks: [
      {
        id: "b_de_ke_1",
        lessonId: "lesson_de_kleidung_einkaufen",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Giao tiếp trong cửa hàng thời trang tại Đức",
          body: "Khi thử quần áo ở Đức, bạn dùng động từ 'passen' để nói về kích cỡ vừa vặn và 'gefallen' để nói về kiểu dáng/thẩm mỹ đẹp. Đặc biệt, cả hai động từ này đều đi kèm đại từ nhân xưng ở cách 3 (Dativ): mir (tôi), dir (bạn), Ihnen (Ngài).",
        },
      },
      {
        id: "b_de_ke_2",
        lessonId: "lesson_de_kleidung_einkaufen",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Thử áo khoác trong trung tâm thương mại",
          lines: [
            { speaker: "Kundin (Lan)", text: "Entschuldigung, gefällt dir diese blaue Jacke hier?", translationVi: "Này, bạn có thấy chiếc áo khoác màu xanh này đẹp không?" },
            { speaker: "Freundin (Eva)", text: "Ja, die Farbe steht dir super! Wo ist die Umkleidekabine?", translationVi: "Có, màu này hợp với bạn lắm! Phòng thử đồ ở đâu nhỉ?" },
            { speaker: "Kundin (Lan)", text: "Die Jacke in Größe S ist zu klein. Sie passt mir leider nicht.", translationVi: "Chiếc áo khoác cỡ S hơi chật. Tiếc là nó không vừa với mình." },
            { speaker: "Verkäufer", text: "Hier ist die Jacke in Größe M. Probieren Sie sie gern an!", translationVi: "Đây là chiếc áo cỡ M. Mời bạn mặc thử nhé!" },
          ],
        },
      },
      {
        id: "b_de_ke_3",
        lessonId: "lesson_de_kleidung_einkaufen",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng quần áo & thử đồ",
          words: [
            { word: "die Jacke", pronunciation: "[ˈjakə]", translation: "áo khoác (số nhiều: die Jacken)", example: "Die warme Jacke kostet 59 Euro." },
            { word: "passen (+ Dativ)", pronunciation: "[ˈpasn̩]", translation: "vừa vặn về kích cỡ (Die Hose passt mir)", example: "Die Schuhe passen mir perfekt." },
            { word: "gefallen (+ Dativ)", pronunciation: "[ɡəˈfalən]", translation: "thích / thấy đẹp về mắt (Es gefällt mir)", example: "Wie gefällt Ihnen dieser Mantel?" },
            { word: "anprobieren", pronunciation: "[ˈanpʁoˌbiːʁən]", translation: "mặc thử đồ (động từ tách)", example: "Kann ich das Hemd anprobieren?" },
          ],
        },
      },
      {
        id: "b_de_ke_4",
        lessonId: "lesson_de_kleidung_einkaufen",
        blockType: "grammar_breakdown",
        orderIndex: 4,
        content: {
          title: "Động từ đi với Đại từ cách 3 (Dativ): gefallen, passen, stehen",
          explanation: "Chủ ngữ của câu là món đồ (số ít dùng gefällt/passt, số nhiều dùng gefallen/passen). Người cảm nhận hoặc mặc món đồ đứng ở cách Dativ (ich -> mir, du -> dir, Sie -> Ihnen).",
          table: [
            { gender: "passen (vừa cỡ)", article: "passt / passen + mir/dir", example: "Der Pullover passt mir gut.", plural: "Áo len vừa với tôi" },
            { gender: "gefallen (ưng mắt)", article: "gefällt / gefallen + mir/dir", example: "Die Schuhe gefallen mir sehr.", plural: "Đôi giày làm tôi rất thích" },
            { gender: "stehen (hợp dáng/màu)", article: "steht / stehen + mir/dir", example: "Die Farbe Rot steht dir super.", plural: "Màu đỏ rất hợp với bạn" },
          ],
        },
      },
      {
        id: "b_de_ke_5",
        lessonId: "lesson_de_kleidung_einkaufen",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành: Chọn đại từ Dativ với gefallen",
          prompt: "Điền đại từ đúng: 'Diese Jacke ist sehr schön. Sie gefällt ___ (ich) sehr gut!'",
          questionType: "single_choice",
          options: ["mir", "mich", "ich", "mein"],
          correctAnswer: "mir",
          explanationVi: "Động từ 'gefallen' luôn đi kèm tân ngữ chỉ người ở cách Dativ. Đại từ 'ich' chuyển sang cách Dativ là 'mir'.",
        },
      },
    ],
  },

  // NEW 4: German A1.2 Unit 4 - Lesson 3: Mua vé tàu Deutsche Bahn (DB) & Giới từ mit + Dativ
  {
    id: "lesson_de_reisen_bahnhof",
    unitId: "unit_de_4",
    titleVi: "Bài 3: Mua vé tàu Deutsche Bahn (DB), Nhà ga & Giới từ mit + Dativ",
    estimatedMinutes: 25,
    orderIndex: 3,
    isPublished: true,
    blocks: [
      {
        id: "b_de_rb_1",
        lessonId: "lesson_de_reisen_bahnhof",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Đi lại bằng phương tiện công cộng và tàu hỏa tại Đức",
          body: "Hệ thống đường sắt Đức (Deutsche Bahn - ICE, IC, RE, S-Bahn) là phương tiện di chuyển huyết mạch. Khi nói đi bằng phương tiện gì, tiếng Đức luôn dùng giới từ 'mit' cộng với cách 3 (Dativ): mit dem Zug, mit dem Bus, mit der U-Bahn.",
        },
      },
      {
        id: "b_de_rb_2",
        lessonId: "lesson_de_reisen_bahnhof",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Mua vé tàu tại quầy thông tin nhà ga (Reisezentrum)",
          lines: [
            { speaker: "Reisender (Nam)", text: "Guten Tag! Ich möchte eine Fahrkarte nach Frankfurt, bitte.", translationVi: "Xin chào! Tôi muốn mua một vé tàu đi Frankfurt." },
            { speaker: "Bahn-Mitarbeiter", text: "Einfache Fahrt oder Hin- und Rückfahrt?", translationVi: "Vé một chiều hay vé khứ hồi ạ?" },
            { speaker: "Reisender (Nam)", text: "Hin- und Rückfahrt, zweite Klasse bitte. Auf welchem Gleis fährt der ICE ab?", translationVi: "Vé khứ hồi, hạng hai xin cảm ơn. Tàu cao tốc ICE khởi hành ở đường ray (sân ga) số mấy ạ?" },
            { speaker: "Bahn-Mitarbeiter", text: "Der ICE fährt um 10:15 Uhr auf Gleis 7 ab. Sie müssen in Mannheim einmal umsteigen.", translationVi: "Tàu ICE khởi hành lúc 10:15 tại đường ray số 7. Bạn phải đổi tàu một lần tại Mannheim." },
          ],
        },
      },
      {
        id: "b_de_rb_3",
        lessonId: "lesson_de_reisen_bahnhof",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng nhà ga & tàu hỏa Đức",
          words: [
            { word: "die Fahrkarte", pronunciation: "[ˈfaːɐ̯ˌkaʁtə]", translation: "vé tàu/xe (còn gọi là das Ticket)", example: "Ich kaufe eine Fahrkarte am Automaten." },
            { word: "Hin- und Rückfahrt", pronunciation: "[hɪn ʊnt ˈʁʏkfaːɐ̯t]", translation: "vé khứ hồi (cả đi lẫn về)", example: "Einmal Berlin Hin- und Rückfahrt, bitte." },
            { word: "das Gleis", pronunciation: "[ɡlaɪ̯s]", translation: "đường ray / sân ga (số nhiều: die Gleise)", example: "Der Zug fährt auf Gleis 4 ab." },
            { word: "umsteigen", pronunciation: "[ˈʊmˌʃtaɪ̯ɡn̩]", translation: "chuyển tàu/xe (động từ tách)", example: "In Köln müssen wir umsteigen." },
          ],
        },
      },
      {
        id: "b_de_rb_4",
        lessonId: "lesson_de_reisen_bahnhof",
        blockType: "grammar_breakdown",
        orderIndex: 4,
        content: {
          title: "Giới từ 'mit' + Cách 3 (Dativ) chỉ phương tiện giao thông",
          explanation: "Sau giới từ 'mit', quán từ xác định luôn biến đổi sang Dativ: der/das -> dem, die -> der, die (số nhiều) -> den + -n. Riêng đi bộ dùng cụm cố định 'zu Fuß gehen'.",
          table: [
            { gender: "Giống đực (der Zug / Bus)", article: "mit dem", example: "Ich fahre mit dem Zug nach München.", plural: "der -> dem" },
            { gender: "Giống cái (die U-Bahn / S-Bahn)", article: "mit der", example: "Sie fährt jeden Tag mit der U-Bahn.", plural: "die -> der" },
            { gender: "Giống trung (das Fahrrad / Auto)", article: "mit dem", example: "Er fährt mit dem Fahrrad zur Schule.", plural: "das -> dem" },
          ],
        },
      },
      {
        id: "b_de_rb_5",
        lessonId: "lesson_de_reisen_bahnhof",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành: Giới từ mit + Dativ",
          prompt: "Điền cụm từ đúng cho danh từ 'die Straßenbahn' (tàu điện mặt đất - giống cái): 'Ich fahre ___ zur Arbeit.'",
          questionType: "single_choice",
          options: ["mit der Straßenbahn", "mit dem Straßenbahn", "mit die Straßenbahn", "mit den Straßenbahn"],
          correctAnswer: "mit der Straßenbahn",
          explanationVi: "Danh từ 'die Straßenbahn' mang giống cái. Khi đi sau giới từ 'mit' (+ Dativ), quán từ 'die' biến đổi thành 'der' -> 'mit der Straßenbahn'.",
        },
      },
    ],
  },

  // NEW 5: German A2.1 Unit 5 - Lesson 3: Đời sống chung cư Đức & Động từ phản thân (sich)
  {
    id: "lesson_de_nachbarn_reflexiv",
    unitId: "unit_de_5",
    titleVi: "Bài 3: Đời sống chung cư Đức, Hausordnung & Động từ phản thân (sich)",
    estimatedMinutes: 30,
    orderIndex: 3,
    isPublished: true,
    blocks: [
      {
        id: "b_de_nr_1",
        lessonId: "lesson_de_nachbarn_reflexiv",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Văn hóa chung cư tại Đức (Hausordnung & Mülltrennung)",
          body: "Khi sống tại Đức, người thuê nhà tuân thủ nghiêm ngặt Nội quy tòa nhà (Hausordnung), giờ nghỉ trưa/đêm yên tĩnh (Ruhezeit từ 22:00 đến 6:00) và phân loại rác (Mülltrennung). Trong bài này, bạn cũng sẽ làm chủ các động từ phản thân (Reflexive Verben) với đại từ 'sich'.",
        },
      },
      {
        id: "b_de_nr_2",
        lessonId: "lesson_de_nachbarn_reflexiv",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Chào hỏi hàng xóm mới trong tòa nhà",
          lines: [
            { speaker: "Herr Koch", text: "Guten Tag! Sind Sie der neue Nachbar aus dem zweiten Stock?", translationVi: "Xin chào! Bạn là người hàng xóm mới ở tầng 2 phải không?" },
            { speaker: "Minh", text: "Ja, hallo! Ich bin gestern eingezogen. Ich freue mich sehr auf die neue Nachbarschaft.", translationVi: "Vâng, xin chào! Tôi mới chuyển vào hôm qua. Tôi rất vui mừng về khu phố mới này." },
            { speaker: "Herr Koch", text: "Willkommen im Haus! Wenn Sie Fragen zur Mülltrennung haben, melden Sie sich gern bei mir.", translationVi: "Chào mừng đến với tòa nhà! Nếu bạn có câu hỏi gì về phân loại rác, cứ thoải mái liên hệ với tôi nhé." },
            { speaker: "Minh", text: "Vielen Dank! Ich halte mich natürlich an die Hausordnung.", translationVi: "Cảm ơn ông rất nhiều! Tất nhiên tôi sẽ tuân thủ nội quy tòa nhà." },
          ],
        },
      },
      {
        id: "b_de_nr_3",
        lessonId: "lesson_de_nachbarn_reflexiv",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng đời sống chung cư & động từ phản thân",
          words: [
            { word: "sich freuen (auf / über)", pronunciation: "[zɪç ˈfʁɔɪ̯ən]", translation: "vui mừng, háo hức", example: "Ich freue mich auf das Wochenende." },
            { word: "sich ärgern (über)", pronunciation: "[zɪç ˈɛʁɡɐn]", translation: "bực mình, tức giận về điều gì", example: "Er ärgert sich über den lauten Lärm." },
            { word: "die Hausordnung", pronunciation: "[ˈhaʊ̯sˌʔɔʁdnʊŋ]", translation: "nội quy tòa nhà chung cư", example: "Bitte beachten Sie die Hausordnung." },
            { word: "die Mülltrennung", pronunciation: "[ˈmʏlˌtʁɛnʊŋ]", translation: "việc phân loại rác", example: "In Deutschland ist die Mülltrennung sehr wichtig." },
          ],
        },
      },
      {
        id: "b_de_nr_4",
        lessonId: "lesson_de_nachbarn_reflexiv",
        blockType: "grammar_breakdown",
        orderIndex: 4,
        content: {
          title: "Chia Đại từ phản thân (Reflexivpronomen) theo ngôi chủ ngữ",
          explanation: "Với động từ phản thân (sich freuen, sich ausruhen, sich entschuldigen, sich treffen), đại từ phản thân biến đổi tương ứng với chủ ngữ.",
          table: [
            { gender: "ich", article: "mich", example: "Ich freue mich sehr.", plural: "Ngôi 1 số ít" },
            { gender: "du", article: "dich", example: "Wann ruhst du dich aus?", plural: "Ngôi 2 số ít" },
            { gender: "er / sie / es / Sie", article: "sich", example: "Er entschuldigt sich beim Nachbarn.", plural: "Ngôi 3 & Ngài (viết thường sich)" },
            { gender: "wir / ihr", article: "uns / euch", example: "Wir treffen uns heute Abend.", plural: "Ngôi 1 & 2 số nhiều" },
          ],
        },
      },
      {
        id: "b_de_nr_5",
        lessonId: "lesson_de_nachbarn_reflexiv",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành: Đại từ phản thân tiếng Đức",
          prompt: "Chọn đại từ phản thân đúng điền vào chỗ trống: 'Wir freuen ___ schon sehr auf den Sommerurlaub.'",
          questionType: "single_choice",
          options: ["uns", "sich", "mich", "euch"],
          correctAnswer: "uns",
          explanationVi: "Chủ ngữ là ngôi thứ nhất số nhiều 'Wir' (chúng tôi), do đó đại từ phản thân tương ứng là 'uns' (Wir freuen uns).",
        },
      },
    ],
  },

  // NEW 6: German A2.2 Unit 8 - Lesson 3: Làm việc từ xa (Homeoffice) & Liên từ nhượng bộ obwohl / trotzdem
  {
    id: "lesson_de_medien_obwohl",
    unitId: "unit_de_8",
    titleVi: "Bài 3: Làm việc từ xa (Homeoffice), Công nghệ & Liên từ nhượng bộ obwohl / trotzdem",
    estimatedMinutes: 30,
    orderIndex: 3,
    isPublished: true,
    blocks: [
      {
        id: "b_de_mo_1",
        lessonId: "lesson_de_medien_obwohl",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Diễn đạt sự tương phản, nhượng bộ với 'obwohl' và 'trotzdem'",
          body: "Ở trình độ A2+/B1, để diễn tả ý 'mặc dù... nhưng vẫn...', bạn dùng liên từ phụ thuộc 'obwohl' (động từ chia đứng cuối mệnh đề phụ) hoặc trạng từ liên kết 'trotzdem' (đứng đầu mệnh đề chính thứ hai, ngay sau nó là động từ chia ở vị trí số 2).",
        },
      },
      {
        id: "b_de_mo_2",
        lessonId: "lesson_de_medien_obwohl",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Làm việc trực tuyến (Homeoffice) và họp qua video",
          lines: [
            { speaker: "Stefan", text: "Arbeitest du heute im Homeoffice, obwohl wir um 14 Uhr das Team-Meeting haben?", translationVi: "Hôm nay bạn làm việc ở nhà mặc dù lúc 14 giờ chúng ta có cuộc họp nhóm à?" },
            { speaker: "Mai", text: "Ja, meine Internetverbindung ist sehr stabil, deshalb nehme ich online an der Konferenz teil.", translationVi: "Đúng vậy, kết nối Internet của mình rất ổn định, vì thế mình tham gia hội nghị trực tuyến." },
            { speaker: "Stefan", text: "Gestern war ich erkältet. Trotzdem habe ich meine Präsentation pünktlich fertiggestellt.", translationVi: "Hôm qua mình bị cảm lạnh. Tuy nhiên mình vẫn hoàn thành bài thuyết trình đúng hạn." },
          ],
        },
      },
      {
        id: "b_de_mo_3",
        lessonId: "lesson_de_medien_obwohl",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng công nghệ văn phòng & liên từ nhượng bộ",
          words: [
            { word: "obwohl", pronunciation: "[ɔpˈvoːl]", translation: "mặc dù (liên từ phụ thuộc -> động từ cuối câu)", example: "Er geht zur Arbeit, obwohl er müde ist." },
            { word: "trotzdem", pronunciation: "[ˈtʁɔt͡sdeːm]", translation: "mặc dù vậy, tuy nhiên (động từ đứng ngay sau)", example: "Es regnet stark, trotzdem gehen wir spazieren." },
            { word: "die Videokonferenz", pronunciation: "[ˈviːdeoˌkɔnfəʁɛnt͡s]", translation: "cuộc họp trực tuyến qua video", example: "Um 10 Uhr beginnt unsere Videokonferenz." },
            { word: "teilnehmen (an + Dat)", pronunciation: "[ˈtaɪ̯lˌneːmən]", translation: "tham gia vào", example: "Ich nehme an der Schulung teil." },
          ],
        },
      },
      {
        id: "b_de_mo_4",
        lessonId: "lesson_de_medien_obwohl",
        blockType: "grammar_breakdown",
        orderIndex: 4,
        content: {
          title: "So sánh cấu trúc câu với obwohl (Nebensatz) và trotzdem (Hauptsatz)",
          explanation: "'obwohl' mở đầu mệnh đề phụ chỉ sự nhượng bộ (động từ chia ở cuối). 'trotzdem' đứng ở đầu mệnh đề chính nêu hệ quả ngược dự đoán (động từ chia đứng ngay vị trí 2).",
          table: [
            { gender: "Mệnh đề phụ obwohl", article: "..., obwohl + S + ... + V(cuối)", example: "Ich arbeite weiter, obwohl es schon spät ist.", plural: "Động từ 'ist' ở cuối" },
            { gender: "Mệnh đề nối trotzdem", article: "..., trotzdem + V(vị trí 2) + S", example: "Es ist schon spät, trotzdem arbeite ich weiter.", plural: "Động từ 'arbeite' ngay sau trotzdem" },
          ],
        },
      },
      {
        id: "b_de_mo_5",
        lessonId: "lesson_de_medien_obwohl",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành: Phân biệt obwohl và trotzdem",
          prompt: "Chọn câu đúng ngữ pháp với liên từ 'obwohl':",
          questionType: "single_choice",
          options: [
            "Er kommt pünktlich ins Büro, obwohl der Zug Verspätung hatte.",
            "Er kommt pünktlich ins Büro, obwohl hatte der Zug Verspätung.",
            "Er kommt pünktlich ins Büro, obwohl der Zug hatte Verspätung.",
            "Obwohl der Zug Verspätung hatte, er kommt pünktlich ins Büro.",
          ],
          correctAnswer: "Er kommt pünktlich ins Büro, obwohl der Zug Verspätung hatte.",
          explanationVi: "Mệnh đề phụ bắt đầu bằng 'obwohl' yêu cầu động từ đã chia ('hatte') phải nằm ở vị trí cuối cùng của mệnh đề.",
        },
      },
    ],
  },

  // NEW 7: German B1 (Pro) Unit 2 - Lesson 2: Konjunktiv II — Giao tiếp lịch sự & Mong ước
  {
    id: "lesson_de_b1_konjunktiv2",
    unitId: "unit_de_b1_2",
    titleVi: "Bài 2: Giả định thức Konjunktiv II — Giao tiếp lịch sự, Lời khuyên & Mong ước",
    estimatedMinutes: 30,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_de_k2_1",
        lessonId: "lesson_de_b1_konjunktiv2",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Ứng dụng Konjunktiv II trong môi trường chuyên nghiệp tại Đức",
          body: "Ở trình độ B1, Konjunktiv II là công cụ ngữ pháp không thể thiếu để: (1) Đưa ra yêu cầu lịch sự trong công việc (Könnten Sie... / Würden Sie...); (2) Diễn tả mong ước chưa có thật ở hiện tại (Ich hätte gern... / Ich wäre gern...); (3) Đưa ra lời khuyên hoặc câu điều kiện giả định (Wenn ich mehr Zeit hätte, würde ich...).",
        },
      },
      {
        id: "b_de_k2_2",
        lessonId: "lesson_de_b1_konjunktiv2",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Nhờ đồng nghiệp hỗ trợ trong ca làm việc",
          lines: [
            { speaker: "Hà", text: "Entschuldigung, Frau Weber, hätten Sie kurz einen Moment Zeit für mich?", translationVi: "Xin lỗi bà Weber, bà có thể dành cho tôi một chút thời gian được không ạ?" },
            { speaker: "Frau Weber", text: "Natürlich, Hà! Worum geht es denn?", translationVi: "Tất nhiên rồi, Hà! Có chuyện gì thế?" },
            { speaker: "Hà", text: "Könnten Sie mir bitte zeigen, wie man dieses digitale Formular im System ausfüllt?", translationVi: "Bà có thể vui lòng chỉ cho tôi cách điền biểu mẫu điện tử này trên hệ thống được không ạ?" },
            { speaker: "Frau Weber", text: "Sehr gern! An Ihrer Stelle würde ich zuerst die Patientendaten speichern.", translationVi: "Rất sẵn lòng! Nếu ở vị trí của bạn, tôi sẽ lưu dữ liệu bệnh nhân trước tiên." },
          ],
        },
      },
      {
        id: "b_de_k2_3",
        lessonId: "lesson_de_b1_konjunktiv2",
        blockType: "grammar_breakdown",
        orderIndex: 3,
        content: {
          title: "Các dạng Konjunktiv II cốt lõi cần thuộc lòng",
          explanation: "Với haben (hätte), sein (wäre) và các động từ khuyết thiếu (könnte, sollte, müsste), ta dùng trực tiếp dạng Konjunktiv II gốc có Umlaut. Với đa số các động từ thường khác, ta dùng cấu trúc: würde (chia theo ngôi) + Động từ nguyên thể ở cuối câu.",
          table: [
            { gender: "haben -> hätte", article: "ich hätte / Sie hätten", example: "Hätten Sie kurz Zeit?", plural: "Mong muốn / Lịch sự" },
            { gender: "sein -> wäre", article: "ich wäre / es wäre", example: "Es wäre schön, wenn du kommst.", plural: "Giả định trạng thái" },
            { gender: "können -> könnte", article: "Könnten Sie ...?", example: "Könnten Sie das bitte wiederholen?", plural: "Yêu cầu lịch sự" },
            { gender: "würde + Infinitiv", article: "ich würde ... machen", example: "An deiner Stelle würde ich mit dem Chef sprechen.", plural: "Động từ thường" },
          ],
        },
      },
      {
        id: "b_de_k2_4",
        lessonId: "lesson_de_b1_konjunktiv2",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Câu yêu cầu lịch sự ở Konjunktiv II",
          prompt: "Chọn câu hỏi lịch sự nhất khi nhờ khách hàng hoặc đồng nghiệp mở cửa sổ:",
          questionType: "single_choice",
          options: [
            "Könnten Sie bitte das Fenster öffnen?",
            "Öffnen Sie sofort das Fenster!",
            "Können du das Fenster öffnen?",
            "Würden Sie das Fenster geöffnet?",
          ],
          correctAnswer: "Könnten Sie bitte das Fenster öffnen?",
          explanationVi: "'Könnten Sie bitte + Infinitiv' là cấu trúc Konjunktiv II chuẩn mực để đưa ra lời đề nghị lịch sự trong tiếng Đức.",
        },
      },
    ],
  },

  // NEW 8: German B2 (Pro) Unit 2 - Lesson 1: Đàm phán thương mại & Liên từ kép hai vế
  {
    id: "lesson_de_b2_verhandlungen",
    unitId: "unit_de_b2_2",
    titleVi: "Bài 2: Đàm phán thương mại & Liên từ kép hai vế (Zweiteilige Konnektoren)",
    estimatedMinutes: 35,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_de_b2v_1",
        lessonId: "lesson_de_b2_verhandlungen",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Làm chủ Liên từ kép hai thành phần (Zweiteilige Konnektoren) ở trình độ B2",
          body: "Trong các kỳ thi Goethe-Zertifikat B2 / telc B2 và đàm phán công việc, việc sử dụng thành thạo liên từ kép hai vế như 'sowohl ... als auch' (vừa ... vừa), 'nicht nur ... sondern auch' (không những ... mà còn), 'weder ... noch' (không ... cũng không), và 'je ... desto/umso' (càng ... càng) giúp câu văn đạt điểm cấu trúc cao nhất.",
        },
      },
      {
        id: "b_de_b2v_2",
        lessonId: "lesson_de_b2_verhandlungen",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Đàm phán hợp đồng cung ứng thiết bị",
          lines: [
            { speaker: "Herr Richter", text: "Unser neues Angebot bietet Ihnen sowohl eine höhere Qualität als auch kürzere Lieferzeiten.", translationVi: "Bản chào giá mới của chúng tôi mang lại cho quý vị vừa chất lượng cao hơn vừa thời gian giao hàng ngắn hơn." },
            { speaker: "Frau Vũ", text: "Das klingt vielversprechend. Je größer unsere Bestellmenge ist, desto mehr Rabatt erwarten wir allerdings.", translationVi: "Nghe rất hứa hẹn. Tuy nhiên số lượng đặt hàng của chúng tôi càng lớn thì chúng tôi càng kỳ vọng mức chiết khấu cao hơn." },
            { speaker: "Herr Richter", text: "Selbstverständlich! Wir kommen Ihnen preislich um 8 Prozent entgegen, sofern wir einen Zweijahresvertrag abschließen.", translationVi: "Tất nhiên rồi! Chúng tôi sẵn sàng nhượng bộ giảm 8% về giá với điều kiện chúng ta ký hợp đồng 2 năm." },
          ],
        },
      },
      {
        id: "b_de_b2v_3",
        lessonId: "lesson_de_b2_verhandlungen",
        blockType: "grammar_breakdown",
        orderIndex: 3,
        content: {
          title: "Hệ thống Liên từ kép hai vế (Zweiteilige Konnektoren) B2",
          explanation: "Lưu ý đặc biệt với cấu trúc 'je + So sánh hơn (động từ cuối vế 1), desto/umso + So sánh hơn + Động từ chia ngay sau đó ở vế 2'!",
          table: [
            { gender: "sowohl ... als auch", article: "vừa ... vừa", example: "Er spricht sowohl Deutsch als auch Chinesisch.", plural: "Song hành khẳng định" },
            { gender: "weder ... noch", article: "không ... cũng không", example: "Das Modell ist weder teuer noch kompliziert.", plural: "Song hành phủ định" },
            { gender: "entweder ... oder", article: "hoặc là ... hoặc là", example: "Wir liefern entweder am Montag oder am Dienstag.", plural: "Lựa chọn loại trừ" },
            { gender: "je ... desto/umso", article: "càng ... càng", example: "Je mehr man übt, desto sicherer spricht man.", plural: "So sánh tỷ lệ thuận" },
          ],
        },
      },
      {
        id: "b_de_b2v_4",
        lessonId: "lesson_de_b2_verhandlungen",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Cấu trúc tỷ lệ thuận je ... desto",
          prompt: "Chọn vế thứ hai ĐÚNG ngữ pháp cho câu: 'Je früher wir das Projekt planen, ...'",
          questionType: "single_choice",
          options: [
            "... desto schneller erreichen wir unser Ziel.",
            "... desto wir erreichen schneller unser Ziel.",
            "... als auch erreichen wir schneller unser Ziel.",
            "... desto schnell erreichen wir unser Ziel.",
          ],
          correctAnswer: "... desto schneller erreichen wir unser Ziel.",
          explanationVi: "Theo quy tắc 'je + Komparativ ..., desto + Komparativ + Verb + Subjekt', ngay sau 'desto schneller' phải là động từ chia 'erreichen' rồi mới đến chủ ngữ 'wir'.",
        },
      },
    ],
  },

  // NEW 9: Chinese HSK 1 Unit 1 - Lesson 3: Thời gian biểu, Giờ giấc & Động từ năng nguyện 会 / 能
  {
    id: "lesson_zh_daily_schedule_hui",
    unitId: "unit_zh_1",
    titleVi: "Bài 3: Thời gian biểu hàng ngày, Giờ giấc (点/分) & Động từ năng nguyện 会 / 能",
    estimatedMinutes: 25,
    orderIndex: 3,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_dsh_1",
        lessonId: "lesson_zh_daily_schedule_hui",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Cách nói giờ giấc và kỹ năng thông qua học tập với 会 (huì)",
          body: "Trong tiếng Trung, giờ được nói bằng '点' (diǎn - giờ), phút là '分' (fēn - phút), 30 phút là '半' (bàn). Trạng từ chỉ thời gian luôn đứng TRƯỚC động từ (Chủ ngữ + Thời gian + Động từ). Đồng thời, động từ năng nguyện '会' (huì) dùng để chỉ một kỹ năng có được thông qua việc học (biết nói tiếng Trung, biết lái xe, biết bơi) hoặc dự đoán tương lai (sẽ).",
        },
      },
      {
        id: "b_zh_dsh_2",
        lessonId: "lesson_zh_daily_schedule_hui",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Lịch học tiếng Trung và kỹ năng nấu ăn",
          lines: [
            { speaker: "Lý Lôi", text: "现在几点了？你今天上午有汉语课吗？(Xiànzài jǐ diǎn le? Nǐ jīntiān shàngwǔ yǒu Hànyǔ kè ma?)", translationVi: "Bây giờ là mấy giờ rồi? Sáng nay bạn có tiết học tiếng Trung không?" },
            { speaker: "Mai", text: "现在八点半。我九点去学校上课。(Xiànzài bā diǎn bàn. Wǒ jiǔ diǎn qù xuéxiào shàngkè.)", translationVi: "Bây giờ là 8 giờ rưỡi. 9 giờ mình đến trường vào lớp." },
            { speaker: "Lý Lôi", text: "你会写汉字吗？(Nǐ huì xiě Hànzì ma?)", translationVi: "Bạn có biết viết chữ Hán không?" },
            { speaker: "Mai", text: "我会写一点儿汉字，我还会做越南菜呢！(Wǒ huì xiě yìdiǎnr Hànzì, wǒ hái huì zuò Yuènán cài ne!)", translationVi: "Mình biết viết một chút chữ Hán, mình còn biết nấu món ăn Việt Nam nữa đấy!" },
          ],
        },
      },
      {
        id: "b_zh_dsh_3",
        lessonId: "lesson_zh_daily_schedule_hui",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng giờ giấc & động từ năng nguyện HSK 1",
          words: [
            { word: "点 / 半", pronunciation: "diǎn / bàn", simplified: "点 / 半", traditional: "點 / 半", translation: "giờ / rưỡi (30 phút)", example: "现在七点半。(Bây giờ là 7 giờ rưỡi.)" },
            { word: "上午 / 下午", pronunciation: "shàngwǔ / xiàwǔ", simplified: "上午 / 下午", traditional: "上午 / 下午", translation: "buổi sáng / buổi chiều", example: "我下午三点回家。" },
            { word: "会", pronunciation: "huì", simplified: "会", traditional: "會", translation: "biết (kỹ năng do học tập mà có) / sẽ", example: "我会说汉语。(Tôi biết nói tiếng Trung.)" },
            { word: "写汉字", pronunciation: "xiě Hànzì", simplified: "写汉字", traditional: "寫漢字", translation: "viết chữ Hán", example: "他不会写这个汉字。" },
          ],
        },
      },
      {
        id: "b_zh_dsh_4",
        lessonId: "lesson_zh_daily_schedule_hui",
        blockType: "grammar_breakdown",
        orderIndex: 4,
        content: {
          title: "Trật tự Trạng ngữ chỉ thời gian và cách dùng 会 (huì) vs. 能 (néng)",
          explanation: "Trong tiếng Trung, trạng ngữ chỉ thời gian tuyệt đối KHÔNG đứng cuối câu như tiếng Việt hay tiếng Anh, mà đứng ngay trước động từ (hoặc trước chủ ngữ).",
          table: [
            { gender: "Trật tự thời gian", article: "S + Thời gian + Địa điểm + V", example: "我明天上午在学校学习。", plural: "Thời gian trước Địa điểm trước V" },
            { gender: "会 (huì)", article: "Biết làm (nhờ học tập)", example: "我会开车。(Tôi biết lái xe.)", plural: "Phủ định: 不会 (bú huì)" },
            { gender: "能 (néng)", article: "Có thể (điều kiện cho phép)", example: "今天我不能去上班。", plural: "Phủ định: 不能 (bù néng)" },
          ],
        },
      },
      {
        id: "b_zh_dsh_5",
        lessonId: "lesson_zh_daily_schedule_hui",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành: Trật tự từ chỉ thời gian và động từ 会",
          prompt: "Chọn câu tiếng Trung ĐÚNG ngữ pháp để nói: 'Chiều mai tôi đi Bắc Kinh':",
          questionType: "single_choice",
          options: [
            "我明天下午去北京。(Wǒ míngtiān xiàwǔ qù Běijīng.)",
            "我去北京明天下午。",
            "我下午明天去北京。",
            "去北京我下午明天。",
          ],
          correctAnswer: "我明天下午去北京。(Wǒ míngtiān xiàwǔ qù Běijīng.)",
          explanationVi: "Trạng ngữ chỉ thời gian '明天下午' (chiều mai - đơn vị lớn 'ngày mai' đứng trước 'buổi chiều') phải đứng trước động từ '去' (đi).",
        },
      },
    ],
  },

  // NEW 10: Chinese HSK 2 Unit 4 - Lesson 3: Khám bệnh, Sức khỏe & Liên từ 因为...所以...
  {
    id: "lesson_zh_doctor_yinwei",
    unitId: "unit_zh_4",
    titleVi: "Bài 3: Khám bệnh, Triệu chứng sức khỏe & Liên từ nguyên nhân 因为...所以...",
    estimatedMinutes: 25,
    orderIndex: 3,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_dy_1",
        lessonId: "lesson_zh_doctor_yinwei",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Cấu trúc Nhân - Quả 因为...所以... (yīnwèi... suǒyǐ...)",
          body: "Trong tiếng Trung HSK 2, cặp liên từ '因为...，所以...' (Bởi vì..., cho nên...) được dùng đồng thời cả hai vế để nối nguyên nhân và kết quả một cách chặt chẽ, rõ ràng.",
        },
      },
      {
        id: "b_zh_dy_2",
        lessonId: "lesson_zh_doctor_yinwei",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Hỏi thăm bạn bị ốm và đi bệnh viện",
          lines: [
            { speaker: "Trương Vĩ", text: "大卫，今天你怎么没来上课？身体不舒服吗？(Dàwèi, jīntiān nǐ zěnme méi lái shàngkè? Shēntǐ bù shūfu ma?)", translationVi: "David, sao hôm nay bạn không đến lớp? Trong người không khỏe à?" },
            { speaker: "David", text: "因为昨天淋雨感冒了，所以我今天去医院看病了。(Yīnwèi zuótiān lín yǔ gǎnmào le, suǒyǐ wǒ jīntiān qù yīyuàn kànbìng le.)", translationVi: "Bởi vì hôm qua dầm mưa bị cảm cúm, cho nên hôm nay mình đã đi bệnh viện khám bệnh." },
            { speaker: "Trương Vĩ", text: "医生怎么说？吃药了吗？(Yīshēng zěnme shuō? Chī yào le ma?)", translationVi: "Bác sĩ nói thế nào? Bạn đã uống thuốc chưa?" },
            { speaker: "David", text: "已经吃药了。医生让我多喝热水，多休息。(Yǐjīng chī yào le. Yīshēng ràng wǒ duō hē rèshuǐ, duō xiūxi.)", translationVi: "Mình uống thuốc rồi. Bác sĩ bảo mình uống nhiều nước ấm và nghỉ ngơi nhiều." },
          ],
        },
      },
      {
        id: "b_zh_dy_3",
        lessonId: "lesson_zh_doctor_yinwei",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng sức khỏe & liên từ nhân quả HSK 2",
          words: [
            { word: "因为...所以...", pronunciation: "yīnwèi... suǒyǐ...", simplified: "因为...所以...", traditional: "因為...所以...", translation: "bởi vì... cho nên...", example: "因为下雨，所以我们不去公园了。" },
            { word: "生病 / 感冒", pronunciation: "shēngbìng / gǎnmào", simplified: "生病 / 感冒", traditional: "生病 / 感冒", translation: "bị ốm / bị cảm cúm", example: "天气太冷，他感冒了。" },
            { word: "吃药", pronunciation: "chī yào", simplified: "吃药", traditional: "吃藥", translation: "uống thuốc (tiếng Trung dùng động từ 吃)", example: "请饭后吃药。" },
            { word: "休息", pronunciation: "xiūxi", simplified: "休息", traditional: "休息", translation: "nghỉ ngơi", example: "你太累了，应该好好休息。" },
          ],
        },
      },
      {
        id: "b_zh_dy_4",
        lessonId: "lesson_zh_doctor_yinwei",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Liên từ 因为...所以...",
          prompt: "Chọn cặp liên từ thích hợp điền vào câu: '___ 他生病了，___ 今天没有去上班。'",
          questionType: "single_choice",
          options: ["因为 ... 所以", "虽然 ... 但是", "不但 ... 而且", "如果 ... 就"],
          correctAnswer: "因为 ... 所以",
          explanationVi: "Vế đầu '他生病了' (anh ấy bị ốm) là nguyên nhân, vế sau '今天没有去上班' (hôm nay không đi làm) là kết quả, nên dùng cặp liên từ '因为...所以...'.",
        },
      },
    ],
  },

  // NEW 11: Chinese HSK 3 (Pro) Unit 2 - Lesson 1: Kinh nghiệm du lịch & Trợ từ động thái 过 / 着
  {
    id: "lesson_zh_hsk3_travel_guo",
    unitId: "unit_zh_hsk3_2",
    titleVi: "Bài 2: Kinh nghiệm du lịch, Đặt phòng khách sạn & Trợ từ động thái 过 / 着",
    estimatedMinutes: 30,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_h3g_1",
        lessonId: "lesson_zh_hsk3_travel_guo",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Phân biệt 3 trợ từ động thái cốt lõi trong tiếng Trung: 了 (le), 过 (guo), 着 (zhe)",
          body: "Ở trình độ HSK 3, bạn cần phân biệt rõ: '动词 + 过' (đã từng trải qua một kinh nghiệm nào đó trong quá khứ), '动词 + 着' (trạng thái của hành động đang duy trì tiếp diễn, như 门开着 - cửa đang mở), và '动词 + 了' (hành động đã hoàn thành).",
        },
      },
      {
        id: "b_zh_h3g_2",
        lessonId: "lesson_zh_hsk3_travel_guo",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Kể về trải nghiệm du lịch Vạn Lý Trường Thành",
          lines: [
            { speaker: "Lan", text: "你以前去过北京吗？(Nǐ yǐqián qù guo Běijīng ma?)", translationVi: "Trước đây bạn đã từng đi Bắc Kinh bao giờ chưa?" },
            { speaker: "Minh", text: "我去过两次北京，爬过万里长城，还吃过正宗的北京烤鸭。(Wǒ qù guo liǎng cì Běijīng, pá guo Wànlǐ Chángchéng, hái chī guo zhèngzōng de Běijīng kǎoyā.)", translationVi: "Mình đã từng đi Bắc Kinh hai lần, từng leo Vạn Lý Trường Thành và từng thưởng thức vịt quay Bắc Kinh chính gốc." },
            { speaker: "Lan", text: "太棒了！那家酒店的墙上还挂着很多老北京的照片呢。(Tài bàng le! Nà jiā jiǔdiàn de qiáng shàng hái guà zhe hěn duō lǎo Běijīng de zhàopiàn ne.)", translationVi: "Tuyệt quá! Trên tường của khách sạn đó vẫn còn đang treo rất nhiều bức ảnh Bắc Kinh xưa đấy." },
          ],
        },
      },
      {
        id: "b_zh_h3g_3",
        lessonId: "lesson_zh_hsk3_travel_guo",
        blockType: "grammar_breakdown",
        orderIndex: 3,
        content: {
          title: "So sánh cấu trúc Trải nghiệm (V + 过) và Duy trì trạng thái (V + 着)",
          explanation: "Chú ý: Dạng phủ định của 'V + 过' là '没(有) + V + 过' (vẫn giữ nguyên chữ 过!), khác với phủ định của 'V + 了' là '没 + V' (bỏ 了).",
          table: [
            { gender: "Khẳng định trải nghiệm", article: "V + 过 + O", example: "我看过这部中国电影。", plural: "Tôi đã từng xem bộ phim này" },
            { gender: "Phủ định trải nghiệm", article: "没(有) + V + 过 + O", example: "我没去过上海。", plural: "Tôi chưa từng đi Thượng Hải" },
            { gender: "Trạng thái tiếp diễn", article: "V + 着", example: "窗户开着，桌子上放着一本书。", plural: "Cửa sổ đang mở, trên bàn đang để cuốn sách" },
          ],
        },
      },
      {
        id: "b_zh_h3g_4",
        lessonId: "lesson_zh_hsk3_travel_guo",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Phủ định của trợ từ động thái 过",
          prompt: "Chọn câu phủ định ĐÚNG ngữ pháp để nói: 'Tôi chưa từng ăn món ăn này bao giờ':",
          questionType: "single_choice",
          options: [
            "我没有吃过这道菜。(Wǒ méiyǒu chī guo zhè dào cài.)",
            "我不吃过这道菜。",
            "我没有吃这道菜过。",
            "我没过吃这道菜。",
          ],
          correctAnswer: "我没有吃过这道菜。(Wǒ méiyǒu chī guo zhè dào cài.)",
          explanationVi: "Để phủ định một trải nghiệm trong quá khứ, tiếng Trung dùng công thức: 没(有) + Động từ + 过 + Tân ngữ.",
        },
      },
    ],
  },

  // NEW 12: Chinese TOCFL Band A Unit 6 - Lesson 3: Thuê nhà tại Đài Loan (租房子)
  {
    id: "lesson_zh_tocfl_renting_house",
    unitId: "unit_zh_6",
    titleVi: "Bài 3: Thuê nhà tại Đài Loan (租房子), Hợp đồng & Tiện ích sinh hoạt",
    estimatedMinutes: 30,
    orderIndex: 3,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_trh_1",
        lessonId: "lesson_zh_tocfl_renting_house",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Kinh nghiệm tìm và thuê phòng trọ (套房 / 雅房) khi du học Đài Loan",
          body: "Tại Đài Loan, phòng trọ có nhà vệ sinh khép kín riêng gọi là '套房' (tàofáng), còn phòng dùng chung nhà vệ sinh gọi là '雅房' (yǎfáng). Khi ký hợp đồng thuê nhà với chủ nhà (房東 - fángdōng), bạn cần hỏi rõ tiền thuê hàng tháng (房租), tiền đặt cọc (押金 - thường là 2 tháng) và chi phí điện nước, rác sinh hoạt.",
        },
      },
      {
        id: "b_zh_trh_2",
        lessonId: "lesson_zh_tocfl_renting_house",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Xem phòng trọ gần ga MRT và hỏi giá thuê",
          lines: [
            { speaker: "Du học sinh (An)", text: "房東太太您好！請問這間套房一個月房租多少錢？(Fángdōng tàitai nín hǎo! Qǐngwèn zhè jiān tàofáng yí gè yuè fángzū duōshǎo qián?)", translationVi: "Chào bà chủ nhà ạ! Xin hỏi căn phòng khép kín này tiền thuê một tháng là bao nhiêu?" },
            { speaker: "Bà chủ nhà (房東)", text: "一個月一萬兩千塊台幣，包含網路和水費，電費一度五塊錢。(Yí gè yuè yíwàn liǎngqiān kuài Táibì, bāohán wǎnglù hé shuǐfèi, diànfèi yí dù wǔ kuài qián.)", translationVi: "Một tháng là 12.000 Đài tệ, đã bao gồm Internet và tiền nước, còn tiền điện tính 5 Đài tệ một số (kWh)." },
            { speaker: "Du học sinh (An)", text: "離捷運站近嗎？房間裡有冷氣和洗衣機嗎？(Lí jiéyùn zhàn jìn ma? Fángjiān lǐ yǒu lěngqì hé xǐyījī ma?)", translationVi: "Có gần ga tàu điện ngầm MRT không ạ? Trong phòng có máy điều hòa và máy giặt không?" },
            { speaker: "Bà chủ nhà (房東)", text: "走路到捷運站只要五分鐘，家具、冷氣和洗衣機都有，押金是兩個月。(Zǒulù dào jiéyùn zhàn zhǐyào wǔ fēnzhōng, jiājù, lěngqì hé xǐyījī dōu yǒu, yājīn shì liǎng gè yuè.)", translationVi: "Đi bộ ra ga MRT chỉ mất 5 phút, nội thất, điều hòa và máy giặt đều có đủ, tiền cọc là 2 tháng nhé." },
          ],
        },
      },
      {
        id: "b_zh_trh_3",
        lessonId: "lesson_zh_tocfl_renting_house",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng thuê nhà tại Đài Loan (Phồn thể)",
          words: [
            { word: "套房", pronunciation: "tàofáng", simplified: "套房", traditional: "套房", translation: "phòng trọ khép kín (có phòng tắm riêng)", example: "我想在學校附近租一間套房。" },
            { word: "房東 / 房租", pronunciation: "fángdōng / fángzū", simplified: "房东 / 房租", traditional: "房東 / 房租", translation: "chủ nhà / tiền thuê nhà", example: "房東人很好，房租也不貴。" },
            { word: "押金", pronunciation: "yājīn", simplified: "押金", traditional: "押金", translation: "tiền đặt cọc thuê nhà", example: "簽約時需要付兩個月的押金。" },
            { word: "冷氣", pronunciation: "lěngqì", simplified: "冷气 (空调)", traditional: "冷氣", translation: "máy điều hòa nhiệt độ (từ thông dụng ở Đài Loan)", example: "夏天太熱了，我要開冷氣。" },
          ],
        },
      },
      {
        id: "b_zh_trh_4",
        lessonId: "lesson_zh_tocfl_renting_house",
        blockType: "grammar_breakdown",
        orderIndex: 4,
        content: {
          title: "Cấu trúc khoảng cách với giới từ 離 (lí): A + 離 + B + 很近 / 很遠",
          explanation: "Để nói địa điểm A cách địa điểm B bao xa hoặc gần/xa, tiếng Trung dùng: A + 離 (lí) + B + 很近 (rất gần) / 很遠 (rất xa) / Thời gian di chuyển.",
          table: [
            { gender: "Gần / Xa", article: "A + 離 + B + 很近 / 很遠", example: "這間套房離捷運站很近。", plural: "Phòng trọ này rất gần ga MRT" },
            { gender: "Khoảng cách thời gian", article: "走路只要 + Thời gian", example: "從我家走路到學校只要十分鐘。", plural: "Đi bộ tới trường chỉ mất 10 phút" },
          ],
        },
      },
      {
        id: "b_zh_trh_5",
        lessonId: "lesson_zh_tocfl_renting_house",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành TOCFL: Thuật ngữ thuê nhà Đài Loan",
          prompt: "Khi thuê nhà tại Đài Loan, từ '套房' (tàofáng) dùng để chỉ loại phòng nào?",
          questionType: "single_choice",
          options: [
            "Phòng trọ khép kín có nhà vệ sinh riêng",
            "Phòng trọ dùng chung nhà vệ sinh ở ngoài hành lang (雅房)",
            "Ký túc xá 6 người trong trường đại học",
            "Phòng học tự习 tại thư viện",
          ],
          correctAnswer: "Phòng trọ khép kín có nhà vệ sinh riêng",
          explanationVi: "Tại Đài Loan, '套房' (tàofáng) là phòng trọ khép kín có phòng tắm/vệ sinh riêng bên trong phòng, còn '雅房' (yǎfáng) là phòng ngủ dùng chung nhà vệ sinh bên ngoài.",
        },
      },
    ],
  },
];

const LESSON_OBJECTIVES: Record<string, string[]> = {
  lesson_de_hello: ["Tự giới thiệu tên và quốc gia bằng câu Ich heiße… / Ich komme aus…", "Dùng lời chào và đại từ lịch sự Sie trong hội thoại với người mới gặp."],
  lesson_de_articles: ["Chọn đúng der, die hoặc das cho ba danh từ mẫu Tisch, Lampe và Buch.", "Nhớ danh từ cùng giống và dạng số nhiều của các từ mẫu trong bài."],
  lesson_de_essen: ["Gọi một món ăn và một đồ uống bằng mẫu Ich möchte… bitte.", "Chọn đúng mạo từ Akkusativ trong câu gọi món có danh từ giống trung."],
  lesson_de_uhrzeit: ["Nói giờ 14:30 theo cách trang trọng và cách nói thân mật halb drei.", "Hỏi giờ và đề nghị một thời điểm hẹn bằng câu hỏi đơn giản."],
  lesson_de_wohnen: ["Phân biệt câu hỏi Wo? với Wohin? trong tình huống đặt và để đồ vật.", "Chọn Dativ cho vị trí tĩnh và Akkusativ cho hướng chuyển động với giới từ hai cách."],
  lesson_de_gesundheit: ["Nêu ít nhất một triệu chứng và thời gian triệu chứng kéo dài.", "Hiểu lời khuyên sức khỏe có sollten trong hội thoại tại phòng khám."],
  lesson_de_perfekt: ["Tạo câu Perfekt về hoạt động đã hoàn tất bằng trợ động từ phù hợp.", "Nhận diện vị trí của Partizip II ở cuối câu chính."],
  lesson_de_weil: ["Nối một lý do với kết quả bằng mệnh đề phụ bắt đầu bằng weil.", "Đặt động từ đã chia ở cuối mệnh đề weil."],
  lesson_zh_pinyin: ["Nhận ra dấu thanh trong các âm tiết Pinyin mẫu và phân biệt thanh điệu.", "Chào hỏi và hỏi tên trong một hội thoại ngắn bằng tiếng Trung."],
  lesson_zh_family: ["Dùng 的 để chỉ quan hệ sở hữu trong cụm danh từ đơn giản.", "Giới thiệu một thành viên gia đình bằng câu có đại từ nhân xưng và 是."],
  lesson_zh_restaurant: ["Gọi món bằng 想 hoặc 要 trong hội thoại nhà hàng.", "Hiểu lượt hỏi và đáp cơ bản về món ăn và đồ uống."],
  lesson_zh_comparison: ["Tạo câu so sánh hơn với mẫu A 比 B + tính từ.", "Nhận diện vị trí của 比 và tính từ trong câu so sánh."],
  lesson_zh_tocfl_mrt: ["Hỏi tuyến và điểm chuyển tàu trong bối cảnh MRT Đài Bắc.", "Nhận diện từ vựng Đài Loan 捷運 và 悠遊卡 bằng chữ Phồn thể."],
  lesson_zh_tocfl_market: ["Gọi một món ăn hoặc thức uống tại chợ đêm bằng mẫu câu trong hội thoại.", "Hiểu thông tin món và phản hồi của người bán trong hội thoại ngắn."],
  lesson_de_b1_bewerbung: ["Tìm thông tin về kinh nghiệm và vị trí trong hội thoại phỏng vấn mẫu.", "Dùng các cụm từ Bewerbung và Vorstellungsgespräch trong phần tự giới thiệu nghề nghiệp."],
  lesson_de_b1_passiv: ["Nhận diện cấu trúc werden + Partizip II trong câu bị động hiện tại.", "Chuyển một câu chủ động đơn giản sang câu bị động theo ví dụ bài học."],
  lesson_de_b2_praesentation: ["Tổ chức phần mở đầu, luận điểm và kết luận cho bài thuyết trình ngắn.", "Dùng các cụm liên kết trong bài để nêu và làm rõ quan điểm."],
  lesson_zh_hsk3_ba: ["Nhận diện trật tự Chủ ngữ + 把 + tân ngữ + động từ trong ví dụ.", "Giải thích vai trò của 把 khi nhấn mạnh cách xử lý một vật."],
  lesson_zh_hsk4_environment: ["Tìm thông tin chính trong hội thoại về hành động bảo vệ môi trường.", "Nhận diện 被 trong câu bị động mẫu và xác định bên chịu tác động."],
  lesson_zh_tocfl_campus: ["Hỏi và xác nhận thông tin đăng ký môn học trong hội thoại đại học.", "Nhận diện các từ Phồn thể 選課 và 學分 trong ngữ cảnh."],
  lesson_de_alphabet_zahlen: ["Đọc tên chữ cái và đánh vần một tên riêng ngắn bằng tiếng Đức.", "Đọc và hiểu số đếm từ 0 đến 100 trong ví dụ bài học."],
  lesson_de_schulsachen_plural: ["Tạo dạng số nhiều của các danh từ đồ dùng học tập mẫu.", "Dùng kein / keine để phủ định danh từ trong câu đơn giản."],
  lesson_de_supermarkt_akkusativ: ["Yêu cầu hoặc mua một món hàng bằng möchten và kaufen.", "Chọn dạng Akkusativ đúng cho danh từ giống đực sau động từ mua."],
  lesson_de_termine_vereinbaren: ["Đề nghị hoặc xác nhận lịch hẹn bằng ngày và giờ.", "Chọn am cho ngày và um cho giờ trong các câu mẫu."],
  lesson_de_moebel_einrichten: ["Mô tả vị trí đồ nội thất bằng câu trả lời cho Wo?.", "Phân biệt đặt đồ vật (Wohin? + Akkusativ) với vị trí (Wo? + Dativ)."],
  lesson_de_apotheke_ratschlag: ["Mô tả triệu chứng và hỏi mua thuốc tại hiệu thuốc.", "Đưa ra một lời khuyên đơn giản bằng sollten."],
  lesson_de_urlaub_erzaehlen: ["Kể hai hoạt động đã làm trong kỳ nghỉ bằng Perfekt.", "Chọn haben hoặc sein theo động từ trong ví dụ của bài."],
  lesson_de_bewerbung_beruf: ["Viết email ngắn nêu lý do liên hệ về một công việc.", "Dùng weil để giải thích lý do chọn nghề với động từ ở cuối mệnh đề."],
  lesson_zh_numbers_dates: ["Đọc số, ngày tháng và thứ trong tuần trong ví dụ tiếng Trung.", "Hỏi hoặc trả lời ngày diễn ra một hoạt động bằng mẫu câu trong bài."],
  lesson_zh_nationality_jobs: ["Nói quốc tịch và nghề nghiệp bằng câu khẳng định có 是.", "Hỏi và trả lời thông tin cá nhân trong hội thoại ngắn."],
  lesson_zh_restaurant_order: ["Gọi món và nêu sở thích ăn uống bằng cấu trúc trong bài.", "Hiểu câu hỏi đơn giản về món ăn, vị và lựa chọn của thực khách."],
  lesson_zh_weather_seasons: ["Nêu thời tiết hoặc mùa trong một câu tiếng Trung đơn giản.", "Dùng 太…了 để diễn đạt mức độ cao trong ví dụ bài học."],
  lesson_zh_tocfl_bus_directions: ["Đọc bảng chỉ dẫn xe buýt và tìm thông tin tuyến trong bối cảnh Đài Bắc.", "Dùng từ Phồn thể 公車站牌 và các từ chỉ lên hoặc xuống xe trong ngữ cảnh."],
  lesson_zh_tocfl_convenience_store: ["Hiểu từ 發票 khi thanh toán tại cửa hàng tiện lợi Đài Loan.", "Nhận biết yêu cầu cơ bản của nhân viên quầy trong tình huống mua hàng."],
  lesson_de_familie_berufe: ["Chia đúng động từ sein và haben ở các ngôi trong câu giới thiệu gia đình.", "Phân biệt danh từ nghề nghiệp nam và nữ với hậu tố -in."],
  lesson_de_freizeit_trennbare: ["Nhận diện và chia đúng các động từ tách thông dụng (aufstehen, einkaufen, anrufen, mitkommen).", "Đặt tiền tố tách ở vị trí cuối câu theo cấu trúc Satzklammer."],
  lesson_de_kleidung_einkaufen: ["Giao tiếp khi thử và mua quần áo trong cửa hàng thời trang tại Đức.", "Sử dụng đúng các động từ passen, gefallen và stehen đi kèm đại từ cách Dativ (mir, dir, Ihnen)."],
  lesson_de_reisen_bahnhof: ["Mua vé tàu một chiều hoặc khứ hồi và hỏi thông tin sân ga (Gleis) tại nhà ga Đức.", "Dùng chính xác giới từ mit cộng cách Dativ cho các phương tiện giao thông."],
  lesson_de_nachbarn_reflexiv: ["Hiểu các quy tắc cơ bản trong chung cư Đức như Hausordnung và Mülltrennung.", "Chia đúng đại từ phản thân (mich, dich, sich, uns, euch) với động từ phản thân."],
  lesson_de_medien_obwohl: ["Diễn đạt câu nhượng bộ tương phản bằng liên từ phụ thuộc obwohl và trạng từ trotzdem.", "Phân biệt vị trí động từ cuối câu sau obwohl với vị trí số 2 sau trotzdem."],
  lesson_de_b1_konjunktiv2: ["Đặt câu yêu cầu lịch sự trong công việc bằng Könnten Sie... và Hätten Sie...", "Đưa ra lời khuyên và giả định ở trình độ B1 với Konjunktiv II (wäre, hätte, würde + Infinitiv)."],
  lesson_de_b2_verhandlungen: ["Sử dụng các liên từ kép hai vế (sowohl... als auch, weder... noch, je... desto) trong đàm phán.", "Áp dụng đúng trật tự từ đảo ngữ ở mệnh đề thứ hai của cấu trúc je... desto."],
  lesson_zh_daily_schedule_hui: ["Nói giờ giấc (点, 分, 半) và sắp xếp trạng ngữ thời gian đứng trước động từ.", "Sử dụng động từ năng nguyện 会 (huì) để diễn tả kỹ năng học được và dự đoán."],
  lesson_zh_doctor_yinwei: ["Miêu tả triệu chứng cảm cúm, khám bệnh và lời khuyên nghỉ ngơi bằng tiếng Trung.", "Liên kết nguyên nhân và kết quả mạch lạc bằng cặp liên từ 因为...所以..."],
  lesson_zh_hsk3_travel_guo: ["Kể về trải nghiệm du lịch trong quá khứ bằng trợ từ động thái 过 (V + 过) và dạng phủ định 没 + V + 过.", "Phân biệt trợ từ chỉ trải nghiệm 过 với trợ từ duy trì trạng thái 着."],
  lesson_zh_tocfl_renting_house: ["Giao tiếp khi hỏi thuê phòng trọ (套房/雅房), tiền thuê, tiền cọc và điện nước tại Đài Loan.", "Dùng cấu trúc A 離 B 很近/很遠 để mô tả khoảng cách từ nhà trọ tới ga MRT hoặc trường học."],
};

export const SEED_LESSONS: Lesson[] = SEED_LESSONS_BASE.map((lesson) => {
  const objectives = LESSON_OBJECTIVES[lesson.id];
  if (lesson.isPublished && !objectives) {
    throw new Error(`Published lesson ${lesson.id} is missing learning objectives.`);
  }
  return { ...lesson, objectives };
});

// ==========================================
// 5. VOCABULARY ITEMS
// ==========================================
export const SEED_VOCABULARY: VocabularyItem[] = [
  // --- GERMAN A1 VOCABULARY ---
  {
    id: "voc_de_1",
    languageCode: "de",
    levelCode: "A1",
    word: "der Tisch",
    translationVi: "cái bàn",
    translationEn: "the table",
    pronunciation: "[tɪʃ]",
    pronunciationIpa: "/tɪʃ/",
    partOfSpeech: "noun",
    topic: "Đồ đạc trong nhà",
    deArticle: "der",
    dePlural: "die Tische",
    exampleSentence: "Das Buch liegt auf dem Tisch.",
    exampleTranslationVi: "Cuốn sách đang nằm trên bàn.",
  },
  {
    id: "voc_de_2",
    languageCode: "de",
    levelCode: "A1",
    word: "die Frau",
    translationVi: "người phụ nữ, bà, vợ",
    translationEn: "woman, Mrs, wife",
    pronunciation: "[fʁaʊ̯]",
    pronunciationIpa: "/fʁaʊ̯/",
    partOfSpeech: "noun",
    topic: "Con người & Gia đình",
    deArticle: "die",
    dePlural: "die Frauen",
    exampleSentence: "Die Frau spricht sehr gut Deutsch.",
    exampleTranslationVi: "Người phụ nữ nói tiếng Đức rất tốt.",
  },
  {
    id: "voc_de_3",
    languageCode: "de",
    levelCode: "A1",
    word: "das Buch",
    translationVi: "cuốn sách",
    translationEn: "the book",
    pronunciation: "[buːx]",
    pronunciationIpa: "/buːx/",
    partOfSpeech: "noun",
    topic: "Học tập & Giáo dục",
    deArticle: "das",
    dePlural: "die Bücher",
    exampleSentence: "Ich lese jeden Tag ein deutsches Buch.",
    exampleTranslationVi: "Mỗi ngày tôi đều đọc một cuốn sách tiếng Đức.",
  },
  {
    id: "voc_de_4",
    languageCode: "de",
    levelCode: "A1",
    word: "der Apfel",
    translationVi: "quả táo",
    translationEn: "the apple",
    pronunciation: "[ˈapfl̩]",
    pronunciationIpa: "/ˈapfl̩/",
    partOfSpeech: "noun",
    topic: "Ẩm thực & Trái cây",
    deArticle: "der",
    dePlural: "die Äpfel",
    exampleSentence: "Er isst morgens immer einen frischen Apfel.",
    exampleTranslationVi: "Vào buổi sáng anh ấy luôn ăn một quả táo tươi.",
  },
  {
    id: "voc_de_5",
    languageCode: "de",
    levelCode: "A1",
    word: "das Wasser",
    translationVi: "nước (danh từ không đếm được)",
    translationEn: "water",
    pronunciation: "[ˈvasɐ]",
    pronunciationIpa: "/ˈvasɐ/",
    partOfSpeech: "noun",
    topic: "Ẩm thực & Đồ uống",
    deArticle: "das",
    dePlural: "(không dùng số nhiều; chai nước: Flaschen Wasser)",
    exampleSentence: "Ich möchte bitte ein Glas Wasser.",
    exampleTranslationVi: "Tôi muốn một ly nước, xin cảm ơn.",
  },
  {
    id: "voc_de_6",
    languageCode: "de",
    levelCode: "A1",
    word: "lernen",
    translationVi: "học, ôn bài",
    translationEn: "to learn / study",
    pronunciation: "[ˈlɛʁnən]",
    pronunciationIpa: "/ˈlɛʁnən/",
    partOfSpeech: "verb",
    topic: "Hoạt động & Học tập",
    exampleSentence: "Wir lernen Deutsch für unser Studium in München.",
    exampleTranslationVi: "Chúng tôi học tiếng Đức cho việc học đại học ở Munich.",
  },
  {
    id: "voc_de_7",
    languageCode: "de",
    levelCode: "A1",
    word: "das Brot",
    translationVi: "bánh mì",
    translationEn: "bread",
    pronunciation: "[bʁoːt]",
    pronunciationIpa: "/bʁoːt/",
    partOfSpeech: "noun",
    topic: "Ẩm thực & Đồ ăn",
    deArticle: "das",
    dePlural: "die Brote",
    exampleSentence: "Zum Frühstück esse ich Brot mit Käse.",
    exampleTranslationVi: "Vào bữa sáng tôi ăn bánh mì với phô mai.",
  },
  {
    id: "voc_de_8",
    languageCode: "de",
    levelCode: "A1",
    word: "die Zeitung",
    translationVi: "tờ báo, nhật báo",
    translationEn: "newspaper",
    pronunciation: "[ˈtsaɪ̯tʊŋ]",
    pronunciationIpa: "/ˈtsaɪ̯tʊŋ/",
    partOfSpeech: "noun",
    topic: "Truyền thông & Đọc",
    deArticle: "die",
    dePlural: "die Zeitungen",
    exampleSentence: "Mein Vater liest jeden Morgen die Zeitung.",
    exampleTranslationVi: "Bố tôi đọc báo vào mỗi buổi sáng.",
  },
  {
    id: "voc_de_9",
    languageCode: "de",
    levelCode: "A1",
    word: "die Stadt",
    translationVi: "thành phố",
    translationEn: "city / town",
    pronunciation: "[ʃtat]",
    pronunciationIpa: "/ʃtat/",
    partOfSpeech: "noun",
    topic: "Địa lý & Đô thị",
    deArticle: "die",
    dePlural: "die Städte",
    exampleSentence: "Berlin ist eine sehr große und internationale Stadt.",
    exampleTranslationVi: "Berlin là một thành phố rất lớn và mang tầm quốc tế.",
  },
  {
    id: "voc_de_10",
    languageCode: "de",
    levelCode: "A1",
    word: "sprechen",
    translationVi: "nói chuyện, phát biểu (động từ bất quy tắc e -> i)",
    translationEn: "to speak",
    pronunciation: "[ˈʃpʁɛçn̩]",
    pronunciationIpa: "/ˈʃpʁɛçn̩/",
    partOfSpeech: "verb",
    topic: "Giao tiếp",
    exampleSentence: "Er spricht fließend Deutsch und Englisch.",
    exampleTranslationVi: "Anh ấy nói lưu loát tiếng Đức và tiếng Anh.",
  },

  // --- GERMAN A2 VOCABULARY ---
  {
    id: "voc_de_11",
    languageCode: "de",
    levelCode: "A2",
    word: "die Wohnung",
    translationVi: "căn hộ, nhà ở",
    translationEn: "apartment / flat",
    pronunciation: "[ˈvoːnʊŋ]",
    pronunciationIpa: "/ˈvoːnʊŋ/",
    partOfSpeech: "noun",
    topic: "Nhà ở & Bất động sản",
    deArticle: "die",
    dePlural: "die Wohnungen",
    exampleSentence: "Unsere neue Wohnung hat drei helle Zimmer und einen Balkon.",
    exampleTranslationVi: "Căn hộ mới của chúng tôi có ba phòng sáng sủa và một ban công.",
  },
  {
    id: "voc_de_12",
    languageCode: "de",
    levelCode: "A2",
    word: "der Bahnhof",
    translationVi: "nhà ga tàu hỏa",
    translationEn: "train station",
    pronunciation: "[ˈbaːnˌhoːf]",
    pronunciationIpa: "/ˈbaːnˌhoːf/",
    partOfSpeech: "noun",
    topic: "Giao thông & Đi lại",
    deArticle: "der",
    dePlural: "die Bahnhöfe",
    exampleSentence: "Ich treffe dich um 15 Uhr am Hauptbahnhof.",
    exampleTranslationVi: "Tôi sẽ gặp bạn lúc 15 giờ tại nhà ga trung tâm.",
  },
  {
    id: "voc_de_13",
    languageCode: "de",
    levelCode: "A2",
    word: "das Krankenhaus",
    translationVi: "bệnh viện",
    translationEn: "hospital",
    pronunciation: "[ˈkʁaŋkn̩ˌhaʊ̯s]",
    pronunciationIpa: "/ˈkʁaŋkn̩ˌhaʊ̯s/",
    partOfSpeech: "noun",
    topic: "Y tế & Sức khỏe",
    deArticle: "das",
    dePlural: "die Krankenhäuser",
    exampleSentence: "Der Arzt arbeitet im städtischen Krankenhaus.",
    exampleTranslationVi: "Vị bác sĩ làm việc tại bệnh viện thành phố.",
  },
  {
    id: "voc_de_14",
    languageCode: "de",
    levelCode: "A2",
    word: "die Ausbildung",
    translationVi: "khóa học nghề, đào tạo chuyên môn",
    translationEn: "vocational training / apprenticeship",
    pronunciation: "[ˈaʊ̯sˌbɪldʊŋ]",
    pronunciationIpa: "/ˈaʊ̯sˌbɪldʊŋ/",
    partOfSpeech: "noun",
    topic: "Nghề nghiệp & Du học nghề",
    deArticle: "die",
    dePlural: "die Ausbildungen",
    exampleSentence: "Viele vietnamesische Jugendliche machen eine Ausbildung in Deutschland.",
    exampleTranslationVi: "Nhiều bạn trẻ Việt Nam đang theo học nghề tại Đức.",
  },
  {
    id: "voc_de_15",
    languageCode: "de",
    levelCode: "A2",
    word: "vereinbaren",
    translationVi: "thỏa thuận, hẹn lịch (Termin vereinbaren)",
    translationEn: "to arrange / schedule an appointment",
    pronunciation: "[fɛɐ̯ˈʔaɪ̯nbaːʁən]",
    pronunciationIpa: "/fɛɐ̯ˈʔaɪ̯nbaːʁən/",
    partOfSpeech: "verb",
    topic: "Công việc & Giao tiếp",
    exampleSentence: "Ich möchte einen Termin beim Arzt vereinbaren.",
    exampleTranslationVi: "Tôi muốn đặt một lịch hẹn với bác sĩ.",
  },
  {
    id: "voc_de_16",
    languageCode: "de",
    levelCode: "A2",
    word: "der Urlaub",
    translationVi: "kỳ nghỉ phép, chuyến du lịch",
    translationEn: "vacation / holiday",
    pronunciation: "[ˈuːɐ̯laʊ̯p]",
    pronunciationIpa: "/ˈuːɐ̯laʊ̯p/",
    partOfSpeech: "noun",
    topic: "Du lịch & Giải trí",
    deArticle: "der",
    dePlural: "die Urlaube",
    exampleSentence: "Im Sommer machen wir zwei Wochen Urlaub am Bodensee.",
    exampleTranslationVi: "Vào mùa hè chúng tôi có kỳ nghỉ 2 tuần tại hồ Bodensee.",
  },

  // --- CHINESE HSK 1 VOCABULARY ---
  {
    id: "voc_zh_1",
    languageCode: "zh",
    levelCode: "HSK 1",
    word: "你好",
    translationVi: "Xin chào",
    translationEn: "hello",
    pronunciation: "nǐ hǎo",
    partOfSpeech: "phrase",
    topic: "Chào hỏi & Giao tiếp",
    zhSimplified: "你好",
    zhTraditional: "你好",
    zhPinyin: "nǐ hǎo",
    zhZhuyin: "ㄋㄧˇ ㄏㄠˇ",
    exampleSentence: "你好，很高兴认识你！",
    exampleTranslationVi: "Xin chào, rất vui được làm quen với bạn!",
  },
  {
    id: "voc_zh_2",
    languageCode: "zh",
    levelCode: "HSK 1",
    word: "谢谢",
    translationVi: "Cảm ơn",
    translationEn: "thank you",
    pronunciation: "xièxie",
    partOfSpeech: "verb / phrase",
    topic: "Lễ nghi",
    zhSimplified: "谢谢",
    zhTraditional: "謝謝",
    zhPinyin: "xièxie",
    zhZhuyin: "ㄒㄧㄝˋ ˙ㄒㄧㄝ",
    exampleSentence: "谢谢老师的耐心指导！",
    exampleTranslationVi: "Cảm ơn sự hướng dẫn tận tình của thầy cô!",
  },
  {
    id: "voc_zh_3",
    languageCode: "zh",
    levelCode: "HSK 1",
    word: "不客气",
    translationVi: "Không có gì, đừng khách sáo",
    translationEn: "you're welcome",
    pronunciation: "bú kèqi",
    partOfSpeech: "phrase",
    topic: "Lễ nghi",
    zhSimplified: "不客气",
    zhTraditional: "不客氣",
    zhPinyin: "bú kèqi",
    zhZhuyin: "ㄅㄨˊ ㄎㄜˋ ˙ㄑㄧ",
    exampleSentence: "A: 谢谢你！ B: 不客气！",
    exampleTranslationVi: "A: Cảm ơn bạn! B: Không có gì đâu!",
  },
  {
    id: "voc_zh_4",
    languageCode: "zh",
    levelCode: "HSK 1",
    word: "学习",
    translationVi: "Học tập",
    translationEn: "to study / learn",
    pronunciation: "xuéxí",
    partOfSpeech: "verb",
    topic: "Trường học & Học tập",
    zhSimplified: "学习",
    zhTraditional: "學習",
    zhPinyin: "xuéxí",
    zhZhuyin: "ㄒㄩㄝˊ ㄒㄧˊ",
    exampleSentence: "我喜欢在中国大学学习汉语。",
    exampleTranslationVi: "Tôi thích học tiếng Hán tại trường đại học ở Trung Quốc.",
  },
  {
    id: "voc_zh_5",
    languageCode: "zh",
    levelCode: "HSK 1",
    word: "苹果",
    translationVi: "Quả táo",
    translationEn: "apple",
    pronunciation: "píngguǒ",
    partOfSpeech: "noun",
    topic: "Hoa quả & Mua sắm",
    zhSimplified: "苹果",
    zhTraditional: "蘋果",
    zhPinyin: "píngguǒ",
    zhZhuyin: "ㄆㄧㄥˊ ㄍㄨㄛˇ",
    exampleSentence: "我想买两斤红苹果。",
    exampleTranslationVi: "Tôi muốn mua hai cân táo đỏ.",
  },
  {
    id: "voc_zh_6",
    languageCode: "zh",
    levelCode: "HSK 1",
    word: "中国",
    translationVi: "Trung Quốc",
    translationEn: "China",
    pronunciation: "Zhōngguó",
    partOfSpeech: "proper noun",
    topic: "Địa lý & Quốc gia",
    zhSimplified: "中国",
    zhTraditional: "中國",
    zhPinyin: "Zhōngguó",
    zhZhuyin: "ㄓㄨㄥ ㄍㄨㄛˊ",
    exampleSentence: "他去中国北京留学。",
    exampleTranslationVi: "Anh ấy đi Bắc Kinh Trung Quốc du học.",
  },
  {
    id: "voc_zh_7",
    languageCode: "zh",
    levelCode: "HSK 1",
    word: "喝水",
    translationVi: "Uống nước",
    translationEn: "to drink water",
    pronunciation: "hē shuǐ",
    partOfSpeech: "verb phrase",
    topic: "Đời sống hàng ngày",
    zhSimplified: "喝水",
    zhTraditional: "喝水",
    zhPinyin: "hē shuǐ",
    zhZhuyin: "ㄏㄜ ㄕㄨㄟˇ",
    exampleSentence: "天气很热，请多喝水。",
    exampleTranslationVi: "Thời tiết rất nóng, xin hãy uống nhiều nước.",
  },
  {
    id: "voc_zh_8",
    languageCode: "zh",
    levelCode: "HSK 1",
    word: "老师",
    translationVi: "Giáo viên, thầy cô giáo",
    translationEn: "teacher",
    pronunciation: "lǎoshī",
    partOfSpeech: "noun",
    topic: "Trường học & Nghề nghiệp",
    zhSimplified: "老师",
    zhTraditional: "老師",
    zhPinyin: "lǎoshī",
    zhZhuyin: "ㄌㄠˇ ㄕ",
    exampleSentence: "王老师教我们汉语听力。",
    exampleTranslationVi: "Thầy Vương dạy chúng tôi môn nghe tiếng Hán.",
  },

  // --- CHINESE HSK 2 VOCABULARY ---
  {
    id: "voc_zh_9",
    languageCode: "zh",
    levelCode: "HSK 2",
    word: "准备",
    translationVi: "Chuẩn bị",
    translationEn: "to prepare",
    pronunciation: "zhǔnbèi",
    partOfSpeech: "verb",
    topic: "Hoạt động & Kế hoạch",
    zhSimplified: "准备",
    zhTraditional: "準備",
    zhPinyin: "zhǔnbèi",
    zhZhuyin: "ㄓㄨㄣˇ ㄅㄟˋ",
    exampleSentence: "我们正在认真准备HSK 2考试。",
    exampleTranslationVi: "Chúng tôi đang tích cực chuẩn bị cho kỳ thi HSK 2.",
  },
  {
    id: "voc_zh_10",
    languageCode: "zh",
    levelCode: "HSK 2",
    word: "已经",
    translationVi: "Đã (phó từ chỉ hành động đã xảy ra)",
    translationEn: "already",
    pronunciation: "yǐjīng",
    partOfSpeech: "adverb",
    topic: "Ngữ pháp & Thời gian",
    zhSimplified: "已经",
    zhTraditional: "已經",
    zhPinyin: "yǐjīng",
    zhZhuyin: "ㄧˇ ㄐㄧㄥ",
    exampleSentence: "他已经吃过晚饭了。",
    exampleTranslationVi: "Anh ấy đã ăn cơm tối rồi.",
  },
  {
    id: "voc_zh_11",
    languageCode: "zh",
    levelCode: "HSK 2",
    word: "运动",
    translationVi: "Vận động, tập thể thao",
    translationEn: "sports / exercise",
    pronunciation: "yùndòng",
    partOfSpeech: "noun / verb",
    topic: "Sức khỏe & Thể thao",
    zhSimplified: "运动",
    zhTraditional: "運動",
    zhPinyin: "yùndòng",
    zhZhuyin: "ㄩㄣˋ ㄉㄨㄥˋ",
    exampleSentence: "每天运动半小时对身体很有好处。",
    exampleTranslationVi: "Mỗi ngày tập thể thao nửa tiếng rất tốt cho sức khỏe.",
  },
  {
    id: "voc_zh_12",
    languageCode: "zh",
    levelCode: "HSK 2",
    word: "便宜",
    translationVi: "Rẻ (giá cả)",
    translationEn: "cheap / inexpensive",
    pronunciation: "piányi",
    partOfSpeech: "adjective",
    topic: "Mua sắm & Giá trị",
    zhSimplified: "便宜",
    zhTraditional: "便宜",
    zhPinyin: "piányi",
    zhZhuyin: "ㄆㄧㄢˊ ˙ㄧ",
    exampleSentence: "这件衣服不仅好看而且很便宜。",
    exampleTranslationVi: "Bộ quần áo này không chỉ đẹp mà còn rất rẻ.",
  },
  {
    id: "voc_zh_13",
    languageCode: "zh",
    levelCode: "HSK 2",
    word: "机场",
    translationVi: "Sân bay, phi trường",
    translationEn: "airport",
    pronunciation: "jīchǎng",
    partOfSpeech: "noun",
    topic: "Du lịch & Đi lại",
    zhSimplified: "机场",
    zhTraditional: "機場",
    zhPinyin: "jīchǎng",
    zhZhuyin: "ㄐㄧ ㄔㄤˇ",
    exampleSentence: "我下午三点去机场接朋友。",
    exampleTranslationVi: "Chiều nay ba giờ tôi đi sân bay đón bạn.",
  },

  // --- CHINESE TOCFL BAND A VOCABULARY (TRADITIONAL CHINESE FOCUS) ---
  {
    id: "voc_zh_14",
    languageCode: "zh",
    levelCode: "Band A (Level 1-2)",
    word: "捷運",
    translationVi: "Tàu điện ngầm MRT (Đài Loan gọi là 捷運, đại lục gọi là 地鐵)",
    translationEn: "metro / rapid transit (Taiwan)",
    pronunciation: "jiéyùn",
    partOfSpeech: "noun",
    topic: "Giao thông Đài Loan",
    zhSimplified: "捷运",
    zhTraditional: "捷運",
    zhPinyin: "jiéyùn",
    zhZhuyin: "ㄐㄧㄝˊ ㄩㄣˋ",
    exampleSentence: "在台北搭捷運非常準時方便。",
    exampleTranslationVi: "Đi tàu điện ngầm ở Đài Bắc vô cùng đúng giờ và thuận tiện.",
  },
  {
    id: "voc_zh_15",
    languageCode: "zh",
    levelCode: "Band A (Level 1-2)",
    word: "悠遊卡",
    translationVi: "Thẻ EasyCard (thẻ quẹt giao thông và tiện ích nổi tiếng tại Đài Loan)",
    translationEn: "EasyCard (Taiwan smart card)",
    pronunciation: "yōuyóukǎ",
    partOfSpeech: "noun",
    topic: "Đời sống Đài Loan",
    zhSimplified: "悠游卡",
    zhTraditional: "悠遊卡",
    zhPinyin: "yōuyóukǎ",
    zhZhuyin: "ㄧㄡ ㄧㄡˊ ㄎㄚˇ",
    exampleSentence: "我的悠遊卡裡面沒有錢了，需要加值。",
    exampleTranslationVi: "Thẻ EasyCard của tôi hết tiền rồi, cần nạp thêm tiền.",
  },
  {
    id: "voc_zh_16",
    languageCode: "zh",
    levelCode: "Band A (Level 1-2)",
    word: "便當",
    translationVi: "Cơm hộp, suất cơm trưa (tương đương 盒饭 ở đại lục)",
    translationEn: "bento / boxed meal",
    pronunciation: "biàndāng",
    partOfSpeech: "noun",
    topic: "Ẩm thực Đài Loan",
    zhSimplified: "便当",
    zhTraditional: "便當",
    zhPinyin: "biàndāng",
    zhZhuyin: "ㄅㄧㄢˋ ㄉㄤ",
    exampleSentence: "中午我們在便利商店買鐵路排骨便當吃。",
    exampleTranslationVi: "Buổi trưa chúng tôi mua cơm hộp sườn đường sắt ở cửa hàng tiện lợi ăn.",
  },
  {
    id: "voc_zh_17",
    languageCode: "zh",
    levelCode: "Band A (Level 1-2)",
    word: "結帳",
    translationVi: "Thanh toán, tính tiền (Đài Loan chuộng dùng 結帳 hoặc 買單)",
    translationEn: "to pay the bill / check out",
    pronunciation: "jiézhàng",
    partOfSpeech: "verb",
    topic: "Mua sắm & Dịch vụ",
    zhSimplified: "结账",
    zhTraditional: "結帳",
    zhPinyin: "jiézhàng",
    zhZhuyin: "ㄐㄧㄝˊ ㄓㄤˋ",
    exampleSentence: "老闆，我們吃飽了，請幫我們結帳！",
    exampleTranslationVi: "Ông chủ ơi, chúng tôi ăn xong rồi, xin tính tiền giúp chúng tôi!",
  },
  {
    id: "voc_zh_18",
    languageCode: "zh",
    levelCode: "Band A (Level 1-2)",
    word: "珍珠奶茶",
    translationVi: "Trà sữa trân châu (đặc sản biểu tượng Đài Loan)",
    translationEn: "bubble milk tea / boba tea",
    pronunciation: "zhēnzhū nǎichá",
    partOfSpeech: "noun",
    topic: "Đồ uống & Chợ đêm",
    zhSimplified: "珍珠奶茶",
    zhTraditional: "珍珠奶茶",
    zhPinyin: "zhēnzhū nǎichá",
    zhZhuyin: "ㄓㄣ ㄓㄨ ㄋㄞˇ ㄔㄚˊ",
    exampleSentence: "台灣的珍珠奶茶世界聞名，口感又香又Ｑ。",
    exampleTranslationVi: "Trà sữa trân châu Đài Loan nổi tiếng thế giới, vị thơm và trân châu rất dai giòn.",
  },

  // --- GERMAN B1 & B2 VOCABULARY (PRO) ---
  {
    id: "voc_de_19",
    languageCode: "de",
    levelCode: "B1",
    word: "die Bewerbung",
    translationVi: "Hồ sơ xin việc / Thư ứng tuyển",
    translationEn: "job application",
    deArticle: "die",
    dePlural: "die Bewerbungen",
    pronunciation: "[diː bəˈvɛʁbʊŋ]",
    pronunciationIpa: "/bəˈvɛʁbʊŋ/",
    partOfSpeech: "noun",
    topic: "Nghề nghiệp & Ausbildung",
    exampleSentence: "Ich habe meine Bewerbung für die Ausbildung zur Pflegefachkraft eingereicht.",
    exampleTranslationVi: "Tôi đã nộp hồ sơ xin học nghề chuyên ngành điều dưỡng.",
  },
  {
    id: "voc_de_20",
    languageCode: "de",
    levelCode: "B1",
    word: "das Vorstellungsgespräch",
    translationVi: "Buổi phỏng vấn xin việc / gặp mặt ứng tuyển",
    translationEn: "job interview",
    deArticle: "das",
    dePlural: "die Vorstellungsgespräche",
    pronunciation: "[das ˈfoːɐ̯ʃtɛlʊŋsɡəˌʃpʁɛːç]",
    pronunciationIpa: "/ˈfoːɐ̯ʃtɛlʊŋsɡəˌʃpʁɛːç/",
    partOfSpeech: "noun",
    topic: "Nghề nghiệp & Phỏng vấn",
    exampleSentence: "Morgen habe ich ein wichtiges Vorstellungsgespräch in Berlin.",
    exampleTranslationVi: "Ngày mai tôi có một buổi phỏng vấn xin việc quan trọng tại Berlin.",
  },
  {
    id: "voc_de_21",
    languageCode: "de",
    levelCode: "B1",
    word: "die Ausbildung",
    translationVi: "Chương trình đào tạo nghề kép tại Đức",
    translationEn: "vocational training / apprenticeship",
    deArticle: "die",
    dePlural: "die Ausbildungen",
    pronunciation: "[diː ˈaʊ̯sˌbɪldʊŋ]",
    pronunciationIpa: "/ˈaʊ̯sˌbɪldʊŋ/",
    partOfSpeech: "noun",
    topic: "Giáo dục & Nghề nghiệp",
    exampleSentence: "Die duale Ausbildung in Deutschland dauert drei Jahre.",
    exampleTranslationVi: "Hệ đào tạo nghề kép tại Đức kéo dài 3 năm.",
  },
  {
    id: "voc_de_22",
    languageCode: "de",
    levelCode: "B2",
    word: "der Vorteil",
    translationVi: "Lợi thế, ưu điểm",
    translationEn: "advantage / benefit",
    deArticle: "der",
    dePlural: "die Vorteile",
    pronunciation: "[deːɐ̯ ˈfoːɐ̯taɪ̯l]",
    pronunciationIpa: "/ˈfoːɐ̯taɪ̯l/",
    partOfSpeech: "noun",
    topic: "Thuyết trình & Học thuật",
    exampleSentence: "Ein wesentlicher Vorteil dieser Methode ist die hohe Zeiteffizienz.",
    exampleTranslationVi: "Một ưu điểm cốt lõi của phương pháp này là tính hiệu quả cao về mặt thời gian.",
  },

  // --- CHINESE HSK 3, 4 & TOCFL BAND B VOCABULARY (PRO) ---
  {
    id: "voc_zh_19",
    languageCode: "zh",
    levelCode: "HSK 3",
    word: "经理",
    translationVi: "Giám đốc, quản lý",
    translationEn: "manager",
    pronunciation: "jīnglǐ",
    partOfSpeech: "noun",
    topic: "Công việc & Văn phòng",
    zhSimplified: "经理",
    zhTraditional: "經理",
    zhPinyin: "jīnglǐ",
    zhZhuyin: "ㄐㄧㄥ ㄌㄧˇ",
    exampleSentence: "王经理正在会议室和客户谈合作。(Wáng jīnglǐ zhèngzài huìyìshì hé kèhù tán hézuò.)",
    exampleTranslationVi: "Giám đốc Vương đang thảo luận hợp tác với khách hàng trong phòng họp.",
  },
  {
    id: "voc_zh_20",
    languageCode: "zh",
    levelCode: "HSK 3",
    word: "解决",
    translationVi: "Giải quyết (vấn đề, khó khăn)",
    translationEn: "to resolve / to solve",
    pronunciation: "jiějué",
    partOfSpeech: "verb",
    topic: "Công việc & Kỹ năng",
    zhSimplified: "解决",
    zhTraditional: "解決",
    zhPinyin: "jiějué",
    zhZhuyin: "ㄐㄧㄝˇ ㄐㄩㄝˊ",
    exampleSentence: "经过大家的努力，这个问题终于解决了。(Jīngguò dàjiā de nǔlì, zhè gè wèntí zhōngyú jiějué le.)",
    exampleTranslationVi: "Nhờ sự nỗ lực của mọi người, vấn đề này cuối cùng đã được giải quyết.",
  },
  {
    id: "voc_zh_21",
    languageCode: "zh",
    levelCode: "HSK 4",
    word: "成功",
    translationVi: "Thành công",
    translationEn: "success / successful",
    pronunciation: "chénggōng",
    partOfSpeech: "noun",
    topic: "Đời sống & Phát triển bản thân",
    zhSimplified: "成功",
    zhTraditional: "成功",
    zhPinyin: "chénggōng",
    zhZhuyin: "ㄔㄥˊ ㄍㄨㄥ",
    exampleSentence: "坚持是通向成功最重要的钥匙。(Jiānchí shì tōng xiàng chénggōng zuì zhòngyào de yàoshi.)",
    exampleTranslationVi: "Kiên trì là chìa khóa quan trọng nhất dẫn lối tới thành công.",
  },
  {
    id: "voc_zh_22",
    languageCode: "zh",
    levelCode: "Band B (Level 3-4)",
    word: "選課",
    translationVi: "Đăng ký môn học / Chọn lớp tín chỉ",
    translationEn: "course selection / to enroll in courses",
    pronunciation: "xuǎnkè",
    partOfSpeech: "verb",
    topic: "Đại học Đài Loan & Học thuật",
    zhSimplified: "选课",
    zhTraditional: "選課",
    zhPinyin: "xuǎnkè",
    zhZhuyin: "ㄒㄩㄢˇ ㄎㄜˋ",
    exampleSentence: "臺灣各大學通常在開學前兩週開放線上選課系統。(Táiwān gè dàxué tōngcháng zài kāixué qián liǎng zhōu kāifàng xiànshàng xuǎnkè xìtǒng.)",
    exampleTranslationVi: "Các trường đại học ở Đài Loan thường mở hệ thống đăng ký môn học trực tuyến 2 tuần trước ngày khai giảng.",
  },
];

// ==========================================
// 6. GRAMMAR TOPICS
// ==========================================
export const SEED_GRAMMAR: GrammarTopic[] = [
  // --- GERMAN A1 GRAMMAR ---
  {
    id: "gram_de_1",
    languageCode: "de",
    levelCode: "A1",
    titleVi: "Quán từ xác định, bất định & phủ định (Artikel im Nominativ)",
    summaryVi: "Phân biệt der/die/das, ein/eine/ein và kein/keine trong câu tiếng Đức.",
    ruleExplanationVi:
      "Trong tiếng Đức, khi nhắc đến một sự vật lần đầu tiên hoặc chung chung, ta dùng quán từ bất định (ein cho giống đực/trung, eine cho giống cái). Khi sự vật đã được xác định cụ thể, ta dùng quán từ xác định (der/die/das). Để phủ định danh từ có quán từ bất định hoặc không có quán từ, dùng kein/keine.",
    examples: [
      {
        source: "Das ist ein Tisch. Der Tisch ist sehr modern.",
        translationVi: "Kia là một cái bàn. Cái bàn đó rất hiện đại.",
        note: "Lần 1 dùng ein Tisch, lần 2 đã xác định dùng der Tisch.",
      },
      {
        source: "Ich habe kein Auto.",
        translationVi: "Tôi không có xe ô tô.",
        note: "Phủ định danh từ giống trung das Auto dùng kein.",
      },
    ],
    exceptionsVi: "Quán từ bất định 'ein' không có dạng số nhiều. Để diễn đạt số nhiều bất định, ta lược bỏ quán từ (Nullartikel): 'Ich kaufe Äpfel' (Tôi mua những quả táo).",
    orderIndex: 1,
  },
  {
    id: "gram_de_2",
    languageCode: "de",
    levelCode: "A1",
    titleVi: "Vị trí động từ trong câu trần thuật (V2-Stellung im Hauptsatz)",
    summaryVi: "Quy tắc vàng V2: Động từ chia luôn đứng ở vị trí thứ hai trong câu chính.",
    ruleExplanationVi:
      "Trong câu trần thuật tiếng Đức (Hauptsatz), dù thành phần đứng đầu câu là chủ ngữ, trạng từ chỉ thời gian hay địa điểm, động từ được chia luôn bắt buộc phải đứng ở vị trí thứ 2 (V2-Stellung).",
    examples: [
      {
        source: "Ich lerne heute Deutsch.",
        translationVi: "Hôm nay tôi học tiếng Đức. (Chủ ngữ ở vị trí 1, lerne ở vị trí 2)",
      },
      {
        source: "Heute lerne ich Deutsch.",
        translationVi: "Hôm nay tôi học tiếng Đức. (Trạng từ 'Heute' ở vị trí 1, lerne ở vị trí 2)",
        note: "Đảo ngữ: Chủ ngữ chuyển ra vị trí thứ 3 ngay sau động từ.",
      },
    ],
    orderIndex: 2,
  },
  {
    id: "gram_de_3",
    languageCode: "de",
    levelCode: "A1",
    titleVi: "Cách 4 trực tiếp (Der Akkusativ)",
    summaryVi: "Sự biến đổi của giống đực: der -> den, ein -> einen, kein -> keinen khi làm tân ngữ trực tiếp.",
    ruleExplanationVi:
      "Cách 4 (Akkusativ) dùng để chỉ đối tượng chịu tác động trực tiếp của hành động (hỏi bằng 'Wen?' - ai? hoặc 'Was?' - cái gì?). Trong cách 4, CHỈ CÓ GIỐNG ĐỰC BIẾN ĐỔI: der -> den, ein -> einen, kein -> keinen. Giống cái (die), giống trung (das) và số nhiều (die) giữ nguyên như Nominativ.",
    examples: [
      {
        source: "Der Mann kauft den Tisch.",
        translationVi: "Người đàn ông mua cái bàn. (der Tisch -> den Tisch)",
      },
      {
        source: "Ich trinke einen Apfelsaft.",
        translationVi: "Tôi uống một cốc nước ép táo. (der Saft -> einen Saft)",
      },
    ],
    orderIndex: 3,
  },

  // --- GERMAN A2 GRAMMAR ---
  {
    id: "gram_de_4",
    languageCode: "de",
    levelCode: "A2",
    titleVi: "Cách 3 gián tiếp (Der Dativ)",
    summaryVi: "Bảng biến đổi Dativ: der/das -> dem, die -> der, die (Pl.) -> den + n.",
    ruleExplanationVi:
      "Cách 3 (Dativ) thường chỉ đối tượng tiếp nhận hành động (tân ngữ gián tiếp, trả lời câu hỏi 'Wem?' - cho ai?), hoặc đi sau các giới từ cố định đi với Dativ (aus, bei, mit, nach, seit, von, zu).",
    examples: [
      {
        source: "Ich helfe dem Mann.",
        translationVi: "Tôi giúp đỡ người đàn ông. (Động từ helfen luôn đòi hỏi Dativ: der Mann -> dem Mann)",
      },
      {
        source: "Ich fahre mit dem Bus zur Schule.",
        translationVi: "Tôi đi học bằng xe buýt. (Giới từ mit đi với Dativ: der Bus -> dem Bus)",
      },
    ],
    exceptionsVi: "Ở số nhiều cách Dativ, danh từ nhận thêm đuôi -n nếu chưa có đuôi -n hoặc -s (ví dụ: den Kindern, den Freunden).",
    orderIndex: 4,
  },
  {
    id: "gram_de_5",
    languageCode: "de",
    levelCode: "A2",
    titleVi: "Giới từ 2 cách (Wechselpräpositionen mit Akkusativ & Dativ)",
    summaryVi: "Quy tắc: Chuyển động có hướng đích (Wohin?) đi với Akkusativ; Vị trí tĩnh tại (Wo?) đi với Dativ.",
    ruleExplanationVi:
      "9 giới từ 2 cách: in, an, auf, neben, hinter, über, unter, vor, zwischen. Nếu câu diễn tả sự chuyển động dịch chuyển sang vị trí mới (Wohin? - Đặt vào đâu? Đi đâu?), dùng Akkusativ. Nếu diễn tả vị trí cố định, không đổi vị trí (Wo? - Ở đâu?), dùng Dativ.",
    examples: [
      {
        source: "Ich lege das Buch auf den Tisch.",
        translationVi: "Tôi đặt cuốn sách lên bàn. (Wohin? -> Akkusativ: den Tisch)",
      },
      {
        source: "Das Buch liegt auf dem Tisch.",
        translationVi: "Cuốn sách đang nằm trên bàn. (Wo? -> Dativ: dem Tisch)",
      },
    ],
    orderIndex: 5,
  },
  {
    id: "gram_de_6",
    languageCode: "de",
    levelCode: "A2",
    titleVi: "Thì quá khứ hoàn thành (Das Perfekt mit haben und sein)",
    summaryVi: "Cách dùng haben/sein + Partizip II để nói về các sự việc trong quá khứ.",
    ruleExplanationVi:
      "Thì Perfekt là thì quá khứ phổ biến nhất trong khẩu ngữ tiếng Đức. Trợ động từ haben hoặc sein đứng ở vị trí thứ 2, còn phân từ hai (Partizip II) đứng ở cuối câu. Dùng trợ động từ 'sein' cho các động từ chuyển động (gehen, fahren, fliegen), biến đổi trạng thái (aufstehen, einschlafen) và động từ sein, bleiben, werden.",
    examples: [
      {
        source: "Gestern habe ich ein interessantes Buch gelesen.",
        translationVi: "Hôm qua tôi đã đọc một cuốn sách rất thú vị.",
      },
      {
        source: "Am Wochenende sind wir nach Berlin gefahren.",
        translationVi: "Vào cuối tuần chúng tôi đã lái xe đến Berlin. (Chuyển động đi với trợ động từ sein)",
      },
    ],
    orderIndex: 6,
  },
  {
    id: "gram_de_7",
    languageCode: "de",
    levelCode: "A2",
    titleVi: "Mệnh đề nguyên nhân với 'weil' (Kausalsätze mit weil)",
    summaryVi: "Liên từ 'weil' đẩy động từ chia xuống đứng ở vị trí cuối cùng của mệnh đề phụ.",
    ruleExplanationVi:
      "Mệnh đề chỉ nguyên nhân bắt đầu bằng liên từ 'weil' (bởi vì). Quy tắc trật tự từ: Chủ ngữ đứng ngay sau weil, các thành phần trạng từ/tân ngữ ở giữa, và động từ chia bắt buộc phải đứng ở CUỐI CÙNG của mệnh đề phụ.",
    examples: [
      {
        source: "Ich lerne Deutsch, weil ich in Deutschland studieren möchte.",
        translationVi: "Tôi học tiếng Đức bởi vì tôi muốn học đại học tại Đức.",
        note: "Động từ khuyết thiếu 'möchte' đứng ở vị trí cuối cùng.",
      },
    ],
    orderIndex: 7,
  },

  // --- CHINESE HSK 1 GRAMMAR ---
  {
    id: "gram_zh_1",
    languageCode: "zh",
    levelCode: "HSK 1",
    titleVi: "Câu vị ngữ chữ 是 (shì) - Khẳng định danh tính",
    summaryVi: "Cách dùng chữ '是' tương đương động từ 'to be' trong tiếng Anh và 'là' trong tiếng Việt.",
    ruleExplanationVi:
      "Cấu trúc: Chủ ngữ + 是 + Tân ngữ. Dùng để biểu thị người/vật này là ai hoặc cái gì. Phủ định dùng '不是' (bú shì). Lưu ý: Trong tiếng Trung, trước tính từ KHÔNG dùng 是.",
    examples: [
      {
        source: "我是越南人。(Wǒ shì Yuènán rén.)",
        translationVi: "Tôi là người Việt Nam.",
      },
      {
        source: "他不是老师，他是学生。(Tā bú shì lǎoshī, tā shì xuésheng.)",
        translationVi: "Anh ấy không phải là giáo viên, anh ấy là học sinh.",
      },
    ],
    exceptionsVi: "Không nói: '我好' (Wǒ shì hǎo - Sai!). Phải nói: '我很好' (Wǒ hěn hǎo - Đúng!).",
    orderIndex: 1,
  },
  {
    id: "gram_zh_2",
    languageCode: "zh",
    levelCode: "HSK 1",
    titleVi: "Trợ từ nghi vấn 吗 (ma) & Câu hỏi Yes/No",
    summaryVi: "Thêm '吗' vào cuối câu trần thuật để biến câu thành câu hỏi đúng/sai.",
    ruleExplanationVi:
      "Cấu trúc: Câu khẳng định + 吗? Không cần đảo ngữ trật tự câu như tiếng Anh hay tiếng Đức, chỉ cần thêm trợ từ nghi vấn 吗 ở cuối câu.",
    examples: [
      {
        source: "你喜欢喝茶吗？(Nǐ xǐhuan hē chá ma?)",
        translationVi: "Bạn có thích uống trà không?",
      },
      {
        source: "他是中国人吗？(Tā shì Zhōngguó rén ma?)",
        translationVi: "Anh ấy có phải là người Trung Quốc không?",
      },
    ],
    orderIndex: 2,
  },
  {
    id: "gram_zh_3",
    languageCode: "zh",
    levelCode: "HSK 1",
    titleVi: "Lượng từ cơ bản trong tiếng Hán (量词)",
    summaryVi: "Quy tắc: Số từ + Lượng từ + Danh từ (个, 本, 张, 杯).",
    ruleExplanationVi:
      "Trong tiếng Trung, danh từ không đi liền trực tiếp sau số từ mà bắt buộc phải có một lượng từ thích hợp đứng ở giữa. '个' (gè) là lượng từ phổ biến nhất dùng cho người và đồ vật thông dụng; '本' (běn) dùng cho sách vở; '张' (zhāng) dùng cho vật có mặt phẳng (bàn, vé, giấy); '杯' (bēi) dùng cho ly/tách.",
    examples: [
      {
        source: "一个人 (yí gè rén)",
        translationVi: "Một người",
      },
      {
        source: "两本书 (liǎng běn shū)",
        translationVi: "Hai cuốn sách (lưu ý dùng 'liǎng' trước lượng từ chứ không dùng 'èr')",
      },
    ],
    orderIndex: 3,
  },

  // --- CHINESE HSK 2 GRAMMAR ---
  {
    id: "gram_zh_4",
    languageCode: "zh",
    levelCode: "HSK 2",
    titleVi: "Cấu trúc câu so sánh chữ 比 (bǐ)",
    summaryVi: "Công thức: A + 比 + B + Tính từ (A hơn B về mặt nào đó).",
    ruleExplanationVi:
      "Dùng chữ '比' để so sánh giữa hai đối tượng A và B. Cấu trúc: A + 比 + B + Tính từ / Vị ngữ. Nếu muốn diễn tả mức độ hơn nhiều hoặc một chút, đặt '一点儿' (yìdiǎnr), '得多' (de duō) ở SAU tính từ. Tuyệt đối không thêm '很' hay '非常' trước tính từ trong câu so sánh chữ 比.",
    examples: [
      {
        source: "哥哥比弟弟高。(Gēge bǐ dìdi gāo.)",
        translationVi: "Anh trai cao hơn em trai.",
      },
      {
        source: "今天比昨天冷一点儿。(Jīntiān bǐ zuótiān lěng yìdiǎnr.)",
        translationVi: "Hôm nay lạnh hơn hôm qua một chút.",
      },
    ],
    exceptionsVi: "Không nói: '哥哥比弟弟很高' (Sai!). Hãy nói: '哥哥比弟弟高得多' (Đúng!).",
    orderIndex: 4,
  },
  {
    id: "gram_zh_5",
    languageCode: "zh",
    levelCode: "HSK 2",
    titleVi: "Cặp liên từ nguyên nhân - kết quả: 因为...所以...",
    summaryVi: "Bởi vì... cho nên... (Yīnwèi... suǒyǐ...).",
    ruleExplanationVi:
      "Dùng cặp liên từ '因为...所以...' để giải thích mối quan hệ nhân quả. '因为' đứng đầu phân câu nêu nguyên nhân, '所以' đứng đầu phân câu nêu kết quả.",
    examples: [
      {
        source: "因为下雨，所以我们没去公园。(Yīnwèi xiàyǔ, suǒyǐ wǒmen méi qù gōngyuán.)",
        translationVi: "Bởi vì trời mưa, cho nên chúng tôi không đi công viên.",
      },
    ],
    orderIndex: 5,
  },
  {
    id: "gram_zh_6",
    languageCode: "zh",
    levelCode: "HSK 2",
    titleVi: "Trợ từ động thái 过 (guò) biểu thị kinh nghiệm",
    summaryVi: "Cấu trúc: Động từ + 过 (Đã từng trải qua hành động trong quá khứ).",
    ruleExplanationVi:
      "Đặt '过' ngay sau động từ để biểu thị chủ ngữ đã từng có kinh nghiệm làm việc gì đó trong quá khứ và hiện tại hành động đó đã kết thúc. Phủ định dùng '没' hoặc '没有' đứng trước động từ (không dùng 不).",
    examples: [
      {
        source: "我去过北京。(Wǒ qù guò Běijīng.)",
        translationVi: "Tôi đã từng đi Bắc Kinh.",
      },
      {
        source: "我没吃过烤鸭。(Wǒ méi chī guò kǎoyā.)",
        translationVi: "Tôi chưa từng ăn vịt quay.",
      },
    ],
    orderIndex: 6,
  },

  // --- CHINESE TOCFL BAND A GRAMMAR (TAIWANESE FOCUS) ---
  {
    id: "gram_zh_tocfl_1",
    languageCode: "zh",
    levelCode: "Band A (Level 1-2)",
    titleVi: "Cấu trúc '在...呢' (zài... ne) - Hành động đang tiếp diễn",
    summaryVi: "Biểu đạt hành động đang xảy ra trong khẩu ngữ Đài Loan.",
    ruleExplanationVi:
      "Trong khẩu ngữ giao tiếp Đài Loan, cấu trúc '在 + Động từ + 呢' rất thường xuyên được sử dụng để nhấn mạnh hành động đang diễn ra tại thời điểm nói một cách sinh động, tự nhiên.",
    examples: [
      {
        source: "他正在看電視呢！(Tā zhèngzài kàn diànshì ne!)",
        translationVi: "Anh ấy đang xem tivi đấy!",
      },
      {
        source: "我們在夜市吃小吃呢。(Wǒmen zài yèshì chī xiǎochī ne.)",
        translationVi: "Chúng tôi đang ăn quà vặt ở chợ đêm này.",
      },
    ],
    orderIndex: 7,
  },
  {
    id: "gram_zh_tocfl_2",
    languageCode: "zh",
    levelCode: "Band A (Level 1-2)",
    titleVi: "Cấu trúc '跟...一起' (gēn... yìqǐ) - Cùng với ai làm gì",
    summaryVi: "Cấu trúc: Chủ ngữ + 跟 + Đối tượng + 一起 + Động từ.",
    ruleExplanationVi:
      "Tại Đài Loan, người dân rất chuộng dùng giới từ '跟' (gēn) thay vì '和' (hé) khi diễn đạt sự cùng làm việc gì đó với bạn bè hoặc người thân.",
    examples: [
      {
        source: "週末我想跟朋友一起去逛淡水老街。(Zhōumò wǒ xiǎng gēn péngyou yìqǐ qù guàng Dànshuǐ lǎojiē.)",
        translationVi: "Cuối tuần tôi muốn cùng bạn bè đi dạo phố cổ Đạm Thủy.",
      },
    ],
    orderIndex: 8,
  },

  // --- GERMAN B1 & B2 GRAMMAR (PRO) ---
  {
    id: "gram_de_b1_passiv",
    languageCode: "de",
    levelCode: "B1",
    titleVi: "Thể bị động trong tiếng Đức (Das Vorgangspassiv)",
    summaryVi: "Cấu trúc: werden (chia theo thì) + Partizip II. Dùng phổ biến trong văn bản kỹ thuật và công việc.",
    ruleExplanationVi:
      "Vorgangspassiv nhấn mạnh hành động đang diễn ra hoặc đã hoàn thành, không quan tâm đến người thực hiện. Nếu muốn nêu tác nhân gây ra hành động, dùng giới từ 'von + Dativ' (người) hoặc 'durch + Akkusativ' (phương tiện, nguyên nhân).",
    examples: [
      {
        source: "Die Patienten werden regelmäßig vom Facharzt untersucht.",
        translationVi: "Bệnh nhân được bác sĩ chuyên khoa thăm khám định kỳ.",
        note: "Präsens: werden + untersucht",
      },
      {
        source: "Der Arbeitsvertrag wurde gestern erfolgreich unterschrieben.",
        translationVi: "Hợp đồng lao động đã được ký kết thành công vào ngày hôm qua.",
        note: "Präteritum: wurde + unterschrieben",
      },
    ],
    exceptionsVi: "Các nội động từ (không có tân ngữ Akkusativ) hoặc động từ chỉ sự sở hữu (haben, besitzen, kennen) không thể chuyển sang dạng bị động.",
    orderIndex: 9,
  },
  {
    id: "gram_de_b1_konjunktiv2",
    languageCode: "de",
    levelCode: "B1",
    titleVi: "Giả định cách Konjunktiv II: Lời khuyên & Ước muốn lịch sự",
    summaryVi: "Diễn đạt giả định không có thật, ước muốn hoặc lời khuyên nhã nhặn (wäre, hätte, würde + Infinitiv).",
    ruleExplanationVi:
      "Trong giao tiếp hàng ngày và công sở, Konjunktiv II giúp câu nói trở nên lịch sự, tôn trọng đối phương. Công thức: würde + Động từ nguyên thể ở cuối câu (hoặc wäre/hätte đối với sein/haben).",
    examples: [
      {
        source: "Könnten Sie mir bitte die Unterlagen per E-Mail zusenden?",
        translationVi: "Ngài có thể vui lòng gửi tài liệu cho tôi qua email được không ạ?",
        note: "Yêu cầu lịch sự thay vì dùng 'Können Sie...'",
      },
      {
        source: "An Ihrer Stelle würde ich mich sofort für die Stelle bewerben.",
        translationVi: "Ở vị trí của bạn, tôi sẽ nộp đơn ứng tuyển cho vị trí đó ngay lập tức.",
        note: "Đưa ra lời khuyên nhã nhặn",
      },
    ],
    orderIndex: 10,
  },
  {
    id: "gram_de_b2_konnektoren",
    languageCode: "de",
    levelCode: "B2",
    titleVi: "Liên từ kép hai thành phần (Zweiteilige Konnektoren)",
    summaryVi: "Cấu trúc: nicht nur... sondern auch (không những... mà còn), sowohl... als auch (vừa... vừa), weder... noch (không... cũng không).",
    ruleExplanationVi:
      "Zweiteilige Konnektoren nâng cao độ lưu loát và học thuật trong các bài thi nói và viết B2 Goethe/telc. Giúp liên kết hai vế câu có mối quan hệ bổ sung hoặc tương phản rõ nét.",
    examples: [
      {
        source: "Dieser Studiengang bietet nicht nur hervorragende Theorie, sondern auch wertvolle Praxiserfahrung.",
        translationVi: "Ngành học này không những cung cấp lý thuyết xuất sắc, mà còn đem lại kinh nghiệm thực hành quý báu.",
      },
    ],
    orderIndex: 11,
  },

  // --- CHINESE HSK 3, 4 & TOCFL BAND B GRAMMAR (PRO) ---
  {
    id: "gram_zh_hsk3_ba",
    languageCode: "zh",
    levelCode: "HSK 3",
    titleVi: "Cấu trúc câu chữ 把 (把字句 - Bǎ Sentence)",
    summaryVi: "Cấu trúc: Chủ ngữ + 把 + Tân ngữ + Động từ + Thành phần khác (kết quả/nơi chốn/bổ ngữ).",
    ruleExplanationVi:
      "Câu chữ 把 được dùng khi người nói muốn nhấn mạnh hành động đã tác động lên đối tượng cụ thể (tân ngữ xác định) và tạo ra kết quả hoặc làm thay đổi vị trí của đối tượng đó.",
    examples: [
      {
        source: "请把空调关一下，有点冷。(Qǐng bǎ kōngtiáo guān yíxià, yǒudiǎn lěng.)",
        translationVi: "Xin hãy tắt điều hòa một chút, hơi lạnh rồi.",
      },
      {
        source: "他把今天的工作都完成了。(Tā bǎ jīntiān de gōngzuò dōu wánchéng le.)",
        translationVi: "Anh ấy đã hoàn thành toàn bộ công việc của ngày hôm nay rồi.",
      },
    ],
    exceptionsVi: "Không dùng câu chữ 把 với các động từ tri giác, tâm lý như: 是, 在, 有, 知道, 喜欢, 觉得.",
    orderIndex: 12,
  },
  {
    id: "gram_zh_hsk4_bei",
    languageCode: "zh",
    levelCode: "HSK 4",
    titleVi: "Cấu trúc câu bị động chữ 被 (被字句 - Bèi Passive Sentence)",
    summaryVi: "Cấu trúc: Tân ngữ chịu tác động + 被 + (Chủ thể gây ra) + Động từ + Thành phần khác.",
    ruleExplanationVi:
      "Câu chữ 被 dùng để biểu thị sự bị động, thường (nhưng không bắt buộc) mang sắc thái tiêu cực hoặc không mong muốn trong ngữ cảnh tự nhiên. Tác nhân gây ra hành động có thể được lược bỏ.",
    examples: [
      {
        source: "他的手机被偷了。(Tā de shǒujī bèi tōu le.)",
        translationVi: "Điện thoại của anh ấy đã bị trộm mất rồi.",
      },
      {
        source: "这道难题被同学们解决了。(Zhè dào nántí bèi tóngxuémen jiějué le.)",
        translationVi: "Câu hỏi hóc búa này đã được các bạn học sinh giải quyết.",
      },
    ],
    orderIndex: 13,
  },
  {
    id: "gram_zh_tocfl_b_jiran",
    languageCode: "zh",
    levelCode: "Band B (Level 3-4)",
    titleVi: "Cấu trúc '既然...就...' (jìrán... jiù...) - Đã... thì...",
    summaryVi: "Cấu trúc liên từ logic cao cấp: 既然 + Tiền đề đã biết + 就/便 + Kết luận tất yếu.",
    ruleExplanationVi:
      "Thường gặp trong các văn bản nghị luận và đề thi đọc hiểu TOCFL Band B Đài Loan. '既然' đưa ra một sự thật hiển nhiên hoặc quyết định đã đưa ra, '就' gợi ý hành động tiếp theo thích hợp.",
    examples: [
      {
        source: "既然決定要來臺灣留學，就應該提前做好語言和生活準備。(Jìrán juédìng yào lái Táiwān liúxué, jiù yīnggāi tíqián zuòhǎo yǔyán hé shēnghuó zhǔnbèi.)",
        translationVi: "Đã quyết định sang Đài Loan du học, thì nên chuẩn bị trước thật tốt về ngôn ngữ và đời sống.",
      },
    ],
    orderIndex: 14,
  },

  // --- PHASE 1 EXPANDED GERMAN GRAMMAR (A1–B2, WITH COMMON VIETNAMESE LEARNER ERRORS & PRACTICE) ---
  {
    id: "gram_de_a1_perfekt",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "A1",
    titleVi: "Thì quá khứ hoàn thành giao tiếp (Das Perfekt: haben vs. sein + Partizip II)",
    summaryVi: "Thì quá khứ dùng chủ yếu trong văn nói tiếng Đức. Phân biệt trợ động từ haben và sein + vị trí Partizip II ở cuối câu.",
    formula: "Chủ ngữ + haben/sein (chia ở vị trí 2) + ... + Partizip II (cuối câu)",
    ruleExplanationVi:
      "Perfekt là thì quá khứ quan trọng nhất trong giao tiếp hằng ngày tiếng Đức. Dùng trợ động từ 'sein' với các động từ chỉ sự di chuyển thay đổi vị trí (gehen, fahren, fliegen, kommen), thay đổi trạng thái (aufwachen, einschlafen, sterben) cùng 3 động từ đặc biệt (sein, werden, bleiben). Các ngoại động từ và phần lớn động từ còn lại dùng 'haben'.",
    examples: [
      {
        source: "Gestern habe ich zwei Stunden Deutsch gelernt.",
        translationVi: "Hôm qua tôi đã học tiếng Đức hai tiếng.",
        note: "lernen dùng trợ động từ haben; Partizip II 'gelernt' đứng cuối câu (Satzklammer).",
      },
      {
        source: "Am Wochenende sind wir nach München gefahren.",
        translationVi: "Cuối tuần rồi chúng tôi đã đi München.",
        note: "fahren chỉ sự di chuyển sang địa điểm mới nên dùng trợ động từ sein.",
      },
    ],
    commonErrorsVi:
      "Người Việt hay đặt Partizip II ngay sau haben/sein (sai: 'Ich habe gelernt Deutsch') hoặc dùng 'haben' cho 'gehen/fahren'. Luôn đẩy Partizip II về cuối câu.",
    exceptionsVi:
      "Động từ có tiền tố không tách (be-, er-, ver-, zer-, ent-, emp-, ge-, miss-) và động từ kết thúc bằng '-ieren' KHÔNG thêm 'ge-' ở Partizip II (ví dụ: besuchen → besucht, studieren → studiert).",
    practiceItem: {
      title: "Chọn trợ động từ Perfekt đúng",
      prompt: "Hoàn thiện câu: 'Letztes Jahr ___ meine Schwester nach Berlin gezogen.'",
      options: ["hat", "ist", "wurde", "war"],
      answer: "ist",
      explanation: "'umziehen / ziehen' (chuyển nhà sang nơi khác) diễn tả sự thay đổi vị trí nên dùng trợ động từ 'sein' → ist gezogen.",
    },
    orderIndex: 15,
  },
  {
    id: "gram_de_a2_nebensatz",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "A2",
    titleVi: "Mệnh đề phụ với weil, dass, obwohl, wenn (Nebensatz & Verb-Endstellung)",
    summaryVi: "Trong mệnh đề phụ tiếng Đức, động từ được chia bắt buộc đẩy về cuối cùng của mệnh đề.",
    formula: "Hauptsatz, weil / dass / obwohl / wenn + Chủ ngữ + ... + Động từ chia (cuối câu)",
    ruleExplanationVi:
      "Các liên từ phụ thuộc (Subjunktionen) như weil (bởi vì), dass (rằng), obwohl (mặc dù), wenn (khi/nếu), als (khi - 1 lần trong quá khứ) mở đầu một Nebensatz. Quy tắc sắt: động từ chia luôn đứng ở vị trí cuối cùng. Nếu đưa Nebensatz lên đầu câu làm vị trí 1, mệnh đề chính ngay sau dấu phẩy phải đảo động từ lên đứng ngay sau dấu phẩy (Verb-Komma-Verb).",
    examples: [
      {
        source: "Ich bleibe heute zu Hause, weil ich krank bin.",
        translationVi: "Hôm nay tôi ở nhà vì tôi bị ốm.",
        note: "Động từ 'bin' đứng cuối mệnh đề 'weil'.",
      },
      {
        source: "Obwohl es stark regnet, gehen wir spazieren.",
        translationVi: "Mặc dù trời mưa to, chúng tôi vẫn đi dạo.",
        note: "Mệnh đề 'Obwohl...' ở vị trí 1 → động từ chính 'gehen' đứng ngay sau dấu phẩy (vị trí 2).",
      },
    ],
    commonErrorsVi:
      "Rất nhiều học viên nhầm trật tự 'weil' với 'denn' (sai: 'weil ich bin krank'). Nhớ: 'denn' giữ trật tự V2 bình thường, còn 'weil' đẩy động từ ra cuối câu.",
    exceptionsVi:
      "Nếu mệnh đề phụ có động từ khuyết thiếu (Modalverb), động từ chia (Modalverb) đứng sau cùng sau cả động từ nguyên mẫu: '... weil ich heute arbeiten muss.'",
    practiceItem: {
      title: "Trật tự câu mệnh đề phụ (Nebensatz)",
      prompt: "Chọn câu đúng ngữ pháp tiếng Đức:",
      options: [
        "Weil ich habe keine Zeit, ich komme nicht.",
        "Weil ich keine Zeit habe, komme ich nicht.",
        "Weil ich keine Zeit habe, ich komme nicht.",
        "Weil habe ich keine Zeit, komme ich nicht.",
      ],
      answer: "Weil ich keine Zeit habe, komme ich nicht.",
      explanation: "Trong mệnh đề 'weil', động từ 'habe' đứng cuối; do mệnh đề phụ đứng đầu câu nên mệnh đề chính đảo động từ 'komme' lên ngay sau dấu phẩy.",
    },
    orderIndex: 16,
  },
  {
    id: "gram_de_a2_modalverben",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "A2",
    titleVi: "Động từ khuyết thiếu & khung câu (Modalverben im Präsens & Präteritum)",
    summaryVi: "6 động từ khuyết thiếu (können, müssen, dürfen, sollen, wollen, mögen) chia ở vị trí 2 và đẩy động từ chính nguyên mẫu ra cuối câu.",
    formula: "Chủ ngữ + Modalverb (V2) + ... + Infinitiv (cuối câu)",
    ruleExplanationVi:
      "Động từ khuyết thiếu tạo khung câu (Satzklammer). Đặc biệt ở thì quá khứ giao tiếp, người Đức ưu tiên dùng Präteritum cho Modalverben (konnte, musste, durfte, sollte, wollte) thay vì Perfekt vì ngắn gọn và tự nhiên hơn.",
    examples: [
      {
        source: "Hier darf man nicht rauchen.",
        translationVi: "Ở đây không được phép hút thuốc.",
        note: "'nicht dürfen' = không được phép (cấm); phân biệt với 'nicht müssen' = không cần thiết.",
      },
      {
        source: "Gestern musste ich Überstunden machen.",
        translationVi: "Hôm qua tôi đã phải làm thêm giờ.",
        note: "Dùng Präteritum 'musste' tự nhiên hơn Perfekt.",
      },
    ],
    commonErrorsVi:
      "Nhầm nghĩa phủ định: 'Du musst nicht kommen' nghĩa là 'Bạn không cần phải đến' (không phải 'cấm đến'). Muốn nói cấm phải dùng 'nicht dürfen'.",
    exceptionsVi:
      "Ngôi số ít 1 (ich) và 3 (er/sie/es) của Modalverben ở thì hiện tại giống hệt nhau và không có đuôi -e/-t (ich kann, er kann; ich muss, sie muss).",
    practiceItem: {
      title: "Phân biệt müssen và dürfen khi phủ định",
      prompt: "Biển báo 'Cấm đỗ xe ở đây' diễn đạt chuẩn là:",
      options: [
        "Man muss hier nicht parken.",
        "Man darf hier nicht parken.",
        "Man will hier nicht parken.",
        "Man soll hier nicht parken.",
      ],
      answer: "Man darf hier nicht parken.",
      explanation: "'nicht dürfen' diễn tả sự cấm đoán theo luật hoặc quy định.",
    },
    orderIndex: 17,
  },
  {
    id: "gram_de_b1_relativsatz",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "B1",
    titleVi: "Mệnh đề quan hệ (Relativsätze im Nominativ, Akkusativ, Dativ & Genitiv)",
    summaryVi: "Đại từ quan hệ (der/die/das/den/dem/deren/dessen) lấy giống & số theo danh từ đứng trước, lấy cách theo chức năng trong mệnh đề phụ.",
    formula: "Danh từ tiền ngữ, + Relativpronomen (giống/số theo tiền ngữ; cách theo mệnh đề phụ) + ... + Động từ (cuối)",
    ruleExplanationVi:
      "Mệnh đề quan hệ bổ nghĩa cho một danh từ và luôn là mệnh đề phụ (động từ đứng cuối, ngăn cách bởi dấu phẩy). Để chọn đúng đại từ quan hệ, kiểm tra 2 bước: (1) Danh từ đứng trước thuộc giống/số nào? (2) Trong mệnh đề quan hệ, đại từ đó làm Nominativ, Akkusativ, Dativ hay đi kèm giới từ nào?",
    examples: [
      {
        source: "Das ist die Kollegin, mit der ich das Projekt leite.",
        translationVi: "Đó là người đồng nghiệp nữ mà tôi cùng phụ trách dự án.",
        note: "die Kollegin (giống cái) + giới từ 'mit' (Dativ) → 'mit der'.",
      },
      {
        source: "Der Kurs, den ich letzte Woche gebucht habe, beginnt am Montag.",
        translationVi: "Khóa học mà tôi đã đăng ký tuần trước bắt đầu vào thứ Hai.",
        note: "der Kurs (giống đực) + buchen (+ Akkusativ) → 'den'.",
      },
    ],
    commonErrorsVi:
      "Học viên hay nhầm cách của tiền ngữ trong mệnh đề chính với cách của đại từ quan hệ trong mệnh đề phụ. Luôn xác định cách dựa vào động từ/giới từ BÊN TRONG mệnh đề quan hệ.",
    exceptionsVi:
      "Số nhiều cách Dativ dùng 'denen' (không dùng 'den'); sở hữu Genitiv dùng 'dessen' (đực/trung) và 'deren' (cái/số nhiều).",
    practiceItem: {
      title: "Chọn đại từ quan hệ B1",
      prompt: "Điền đúng đại từ quan hệ: 'Die Freunde, ___ ich gestern geholfen habe, kommen aus Hamburg.'",
      options: ["die", "den", "denen", "deren"],
      answer: "denen",
      explanation: "'Die Freunde' là số nhiều; động từ 'helfen' đòi hỏi Dativ → đại từ quan hệ số nhiều Dativ là 'denen'.",
    },
    orderIndex: 18,
  },
  {
    id: "gram_de_b2_verben_praepositionen",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "B2",
    titleVi: "Động từ đi với giới từ cố định & đại từ trạng ngữ (Verben mit Präpositionen & Pronominaladverbien)",
    summaryVi: "Cách dùng chuẩn các cặp cố định (sich interessieren für + A, teilnehmen an + D, abhängen von + D) và đại từ da(r)- / wo(r)-.",
    formula: "Vật/Sự việc: da(r) + Präposition / wo(r) + Präposition | Người: Präposition + Đại từ (ihm/ihr/ihn/wen/wem)",
    ruleExplanationVi:
      "Ở trình độ B1–B2 Goethe/telc, rất nhiều động từ đòi hỏi giới từ và cách cố định. Khi hỏi hoặc thay thế cho SỰ VẬT/MỆNH ĐỀ, ghép 'wo(r)-' / 'da(r)-' với giới từ (ví dụ: Wofür interessierst du dich? — Dafür, dass...). Khi nói về NGƯỜI, bắt buộc tách riêng giới từ + đại từ (Auf wen wartest du? — Auf ihn).",
    examples: [
      {
        source: "Wir freuen uns sehr darauf, dass das Projekt erfolgreich startet.",
        translationVi: "Chúng tôi rất mong chờ việc dự án khởi động thành công.",
        note: "sich freuen auf + Akk (tương lai) → 'darauf, dass...'",
      },
      {
        source: "Die Entscheidung hängt stark von den aktuellen Kosten ab.",
        translationVi: "Quyết định phụ thuộc mạnh vào chi phí hiện tại.",
        note: "abhängen von + Dativ.",
      },
    ],
    commonErrorsVi:
      "Dùng 'darauf / worauf' để chỉ người (sai: 'Worauf wartest du? — Auf meinen Bruder' → đúng phải hỏi 'Auf wen wartest du?').",
    exceptionsVi:
      "Phân biệt 'sich freuen auf + A' (mong chờ việc chưa xảy ra) và 'sich freuen über + A' (vui mừng về việc đã/đang xảy ra).",
    practiceItem: {
      title: "Pronominaladverbien ở trình độ B2",
      prompt: "Chọn đáp án chuẩn: 'Er hat sich ___ entschieden, eine Weiterbildung zu machen.'",
      options: ["dafür", "darüber", "damit", "davon"],
      answer: "dafür",
      explanation: "Động từ 'sich entscheiden für + Akkusativ' → khi dẫn mệnh đề Infinitiv/dass dùng 'dafür'.",
    },
    orderIndex: 19,
  },
  {
    id: "gram_de_b2_nominalisierung",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "B2",
    titleVi: "Danh từ hóa trong văn phong học thuật B2 (Nominalisierung vs. Verbalisierung)",
    summaryVi: "Chuyển đổi mệnh đề phụ (weil, obwohl, während, wenn) sang cụm giới từ + danh từ (wegen, trotz, während, bei) chuẩn viết học thuật B2.",
    formula: "weil → wegen (+ Gen.) | obwohl → trotz (+ Gen.) | wenn → bei (+ Dat.) | bevor → vor (+ Dat.)",
    ruleExplanationVi:
      "Bài thi Goethe/telc B2 (đặc biệt phần Schreiben và Lesen) đánh giá rất cao khả năng viết súc tích bằng danh từ hóa (Nominalstil). Việc chuyển động từ/tính từ thành danh từ giúp câu văn trang trọng, khách quan và gọn hơn trong báo cáo, thư công việc và bài luận.",
    examples: [
      {
        source: "Trotz der hohen Kosten investiert das Unternehmen in erneuerbare Energien.",
        translationVi: "Mặc dù chi phí cao, doanh nghiệp vẫn đầu tư vào năng lượng tái tạo.",
        note: "Chuyển từ 'Obwohl die Kosten hoch sind...' sang 'Trotz + Genitiv'.",
      },
      {
        source: "Bei der Vorbereitung auf die Prüfung hilft regelmäßiges Üben.",
        translationVi: "Trong quá trình chuẩn bị cho kỳ thi, việc luyện tập đều đặn rất hữu ích.",
        note: "Chuyển từ 'Wenn man sich vorbereitet...' sang 'Bei der Vorbereitung...'",
      },
    ],
    commonErrorsVi:
      "Quên biến đổi cách Genitiv sau 'wegen / trotz / während' (ví dụ: 'trotz dem Regen' chỉ chấp nhận trong khẩu ngữ, văn viết B2 cần 'trotz des Regens').",
    exceptionsVi:
      "Danh từ hóa từ động từ nguyên mẫu (das Lernen, das Lesen) luôn mang giống trung 'das'.",
    practiceItem: {
      title: "Chuyển đổi sang cụm danh từ hóa B2",
      prompt: "Câu nào tương đương chuẩn văn viết B2 với 'Weil der Verkehr stark war, kamen wir zu spät'?",
      options: [
        "Trotz des starken Verkehrs kamen wir zu spät.",
        "Wegen des starken Verkehrs kamen wir zu spät.",
        "Während dem starken Verkehr kamen wir zu spät.",
        "Bei dem starken Verkehr kamen wir zu spät.",
      ],
      answer: "Wegen des starken Verkehrs kamen wir zu spät.",
      explanation: "Quan hệ nguyên nhân 'weil' chuyển sang Nominalstil dùng 'wegen + Genitiv' (des starken Verkehrs).",
    },
    orderIndex: 20,
  },

  // --- PHASE 1 EXPANDED CHINESE GRAMMAR (HSK 1–6 & TOCFL BAND A–B) ---
  {
    id: "gram_zh_hsk2_le_vs_guo",
    languageCode: "zh",
    frameworkId: "hsk_3_0",
    levelCode: "2",
    titleVi: "Phân biệt trợ từ động thái 了 (le) và 过 (guo)",
    summaryVi: "了 nhấn mạnh hành động đã hoàn thành hoặc sự thay đổi trạng thái; 过 nhấn mạnh từng có trải nghiệm trong quá khứ (nay đã kết thúc).",
    formula: "Hoàn thành/Thay đổi: V + 了 / Câu + 了 | Trải nghiệm từng làm: V + 过 (Phủ định: 没 + V + 过)",
    ruleExplanationVi:
      "Người học tiếng Trung rất dễ nhầm 了 và 过 vì tiếng Việt đều hay dịch là 'đã'. Tuy nhiên: '我去过北京' (Tôi đã từng đi Bắc Kinh — nhấn mạnh kinh nghiệm, hiện không ở Bắc Kinh nữa), còn '他去北京了' (Anh ấy đi Bắc Kinh rồi — có thể hiện vẫn đang ở đó hoặc đang trên đường đi).",
    examples: [
      {
        source: "我吃过四川菜，非常辣。(Wǒ chīguo Sìchuān cài, fēicháng là.)",
        translationVi: "Tôi đã từng ăn món Tứ Xuyên rồi, rất cay.",
        note: "Dùng 过 nhấn mạnh từng có trải nghiệm.",
      },
      {
        source: "下雨了，快带伞吧。(Xiàyǔ le, kuài dài sǎn ba.)",
        translationVi: "Trời đổ mưa rồi, mau mang ô đi.",
        note: "了 cuối câu diễn tả sự thay đổi trạng thái (từ không mưa sang mưa).",
      },
    ],
    commonErrorsVi:
      "Dùng '没 + V + 了' khi phủ định quá khứ (sai: '我没去了' → đúng: '我没去'). Khi phủ định với 没/没有 phải bỏ 了 động thái, nhưng vẫn GIỮ 过 ('我没去过').",
    exceptionsVi:
      "Trong câu tường thuật thói quen lặp lại ở quá khứ không dùng 了 (ví dụ: 以前我每天早上跑步).",
    practiceItem: {
      title: "Phủ định đúng với 了 và 过",
      prompt: "Chọn câu nói đúng cho 'Tôi chưa từng học tiếng Đức':",
      options: [
        "我没学了德语。",
        "我没学过德语。",
        "我不学过德语。",
        "我没过学德语。",
      ],
      answer: "我没学过德语。",
      explanation: "Phủ định trải nghiệm trong quá khứ dùng cấu trúc cố định: 没(有) + Động từ + 过.",
    },
    orderIndex: 21,
  },
  {
    id: "gram_zh_hsk3_shi_de",
    languageCode: "zh",
    frameworkId: "hsk_3_0",
    levelCode: "3",
    titleVi: "Cấu trúc nhấn mạnh 是……的 (shì... de)",
    summaryVi: "Dùng để nhấn mạnh thời gian, địa điểm, phương thức hoặc người thực hiện của một sự việc ĐÃ xảy ra.",
    formula: "Chủ ngữ + 是 + [Thời gian / Địa điểm / Phương thức / Tác nhân] + Động từ + (Tân ngữ) + 的",
    ruleExplanationVi:
      "Khi cả người nói và người nghe đều biết hành động đã xảy ra, muốn làm rõ chi tiết 'khi nào / ở đâu / bằng cách nào / ai làm', ta đặt chi tiết cần nhấn mạnh ngay sau 是 và kết thúc câu bằng 的.",
    examples: [
      {
        source: "我是去年开始学中文的。(Wǒ shì qùnián kāishǐ xué Zhōngwén de.)",
        translationVi: "Tôi bắt đầu học tiếng Trung là vào năm ngoái.",
        note: "Nhấn mạnh thời điểm '去年' (năm ngoái).",
      },
      {
        source: "我们是坐高铁去上海的。(Wǒmen shì zuò gāotiě qù Shànghǎi de.)",
        translationVi: "Chúng tôi đi Thượng Hải bằng tàu cao tốc.",
        note: "Nhấn mạnh phương tiện '坐高铁'.",
      },
    ],
    commonErrorsVi:
      "Đặt 是 sai vị trí (sai: '我去年是来中国的') hoặc dùng 是……的 cho sự việc chưa xảy ra trong tương lai.",
    exceptionsVi:
      "Trong câu khẳng định có thể lược bỏ 是, nhưng trong câu phủ định bắt buộc giữ 不是 (ví dụ: 我不是坐飞机来的).",
    practiceItem: {
      title: "Vị trí đặt 是……的",
      prompt: "Câu nào nhấn mạnh đúng địa điểm mua sách trong quá khứ?",
      options: [
        "这本书我在书店是买的。",
        "这本书是我买的在书店。",
        "这本书我是在书店买的。",
        "这本书是在书店我买了的。",
      ],
      answer: "这本书我是在书店买的。",
      explanation: "Đặt '是' ngay trước thành phần cần nhấn mạnh ('在书店') và kết thúc bằng '的' (không dùng kèm 了).",
    },
    orderIndex: 22,
  },
  {
    id: "gram_zh_hsk3_result_complement",
    languageCode: "zh",
    frameworkId: "hsk_3_0",
    levelCode: "3",
    titleVi: "Bổ ngữ kết quả trong tiếng Trung (结果补语: 完, 懂, 见, 到, 好, 错)",
    summaryVi: "Đặt động từ/tính từ ngay sau động từ chính để diễn đạt kết quả đạt được của hành động.",
    formula: "Động từ + Bổ ngữ kết quả (完/懂/到/见/好/清楚/错) + (了) + Tân ngữ",
    ruleExplanationVi:
      "Tiếng Trung phân biệt rất rõ hành động (看 = nhìn, 听 = nghe, 找 = tìm) và kết quả của hành động đó (看见 = nhìn thấy, 听懂 = nghe hiểu, 找到 = tìm thấy). Giữa động từ và bổ ngữ kết quả KHÔNG được chèn 了 hay tân ngữ.",
    examples: [
      {
        source: "老师讲的语法我都听懂了。(Lǎoshī jiǎng de yǔfǎ wǒ dōu tīngdǒng le.)",
        translationVi: "Ngữ pháp thầy cô giảng tôi đều nghe hiểu hết rồi.",
        note: "听 (nghe) + 懂 (hiểu) = nghe hiểu.",
      },
      {
        source: "我还没做完今天的作业。(Wǒ hái méi zuòwán jīntiān de zuòyè.)",
        translationVi: "Tôi vẫn chưa làm xong bài tập hôm nay.",
        note: "Phủ định bổ ngữ kết quả dùng 没(有) đứng trước động từ.",
      },
    ],
    commonErrorsVi:
      "Người Việt dịch từng chữ 'tìm thấy chìa khóa' thành '找钥匙到' (sai!). Bắt buộc ghép liền động từ + kết quả: '找到钥匙'.",
    exceptionsVi:
      "Khi kết hợp với bổ ngữ khả năng 得/不, chèn 得 hoặc 不 vào giữa động từ và kết quả: 听得懂 (nghe hiểu nổi) / 听不懂 (nghe không hiểu).",
    practiceItem: {
      title: "Ghép bổ ngữ kết quả chuẩn HSK 3",
      prompt: "Chọn câu đúng cho 'Tôi đã tìm thấy hộ chiếu rồi':",
      options: [
        "我找护照到了。",
        "我找了到护照。",
        "我找到护照了。",
        "我到了找护照。",
      ],
      answer: "我找到护照了。",
      explanation: "Động từ 找 và bổ ngữ kết quả 到 phải dính liền nhau ('找到'), sau đó mới đến tân ngữ '护照'.",
    },
    orderIndex: 23,
  },
  {
    id: "gram_zh_hsk4_bujin_erqie",
    languageCode: "zh",
    frameworkId: "hsk_3_0",
    levelCode: "4",
    titleVi: "Cấu trúc tăng tiến 不仅……而且…… (bùjǐn... érqiě...)",
    summaryVi: "Không những... mà còn... Dùng nối 2 vế câu tăng tiến mức độ trong bài viết và nói HSK 4.",
    formula: "Cùng chủ ngữ: S + 不仅 + Vế 1, 而且 + Vế 2 | Khác chủ ngữ: 不仅 + S1 + Vế 1, 而且 + S2 + 也/还 + Vế 2",
    ruleExplanationVi:
      "Cấu trúc 不仅……而且…… giúp câu nói giàu sắc thái lập luận ở trình độ HSK 4. Cần chú ý vị trí chủ ngữ: nếu hai vế cùng một chủ ngữ, 不仅 đứng SAU chủ ngữ; nếu hai vế khác chủ ngữ, 不仅 đứng TRƯỚC chủ ngữ 1.",
    examples: [
      {
        source: "这个软件不仅免费，而且非常好用。(Zhège ruǎnjiàn bùjǐn miǎnfèi, érqiě fēicháng hǎoyòng.)",
        translationVi: "Phần mềm này không những miễn phí mà còn rất dễ dùng.",
        note: "Cùng 1 chủ ngữ '这个软件' nên 不仅 đứng sau chủ ngữ.",
      },
      {
        source: "不仅学生喜欢这位老师，而且家长也很尊重她。(Bùjǐn xuéshēng xǐhuan zhè wèi lǎoshī, érqiě jiāzhǎng yě hěn zūnzhòng tā.)",
        translationVi: "Không chỉ học sinh quý cô giáo này, mà phụ huynh cũng rất kính trọng cô ấy.",
        note: "Hai chủ ngữ khác nhau (学生 vs 家长) nên 不仅 đứng đầu câu.",
      },
    ],
    commonErrorsVi:
      "Đặt 不仅 trước chủ ngữ ngay cả khi hai vế chỉ có một chủ ngữ duy nhất (sai: '不仅他会德语，而且会汉语' → đúng: '他不仅会德语，而且会汉语').",
    exceptionsVi:
      "Trong văn nói thường thay 不仅 bằng 不但 (búdàn) với quy tắc vị trí chủ ngữ tương tự.",
    practiceItem: {
      title: "Vị trí chủ ngữ trong 不仅……而且……",
      prompt: "Chọn câu đúng ngữ pháp HSK 4:",
      options: [
        "不仅她会说德语，而且会说中文。",
        "她不仅会说德语，而且会说中文。",
        "她会不仅说德语，而且会说中文。",
        "不仅会说德语她，而且会说中文。",
      ],
      answer: "她不仅会说德语，而且会说中文。",
      explanation: "Vì hai vế dùng chung một chủ ngữ '她', liên từ '不仅' phải đặt SAU chủ ngữ.",
    },
    orderIndex: 24,
  },
  {
    id: "gram_zh_hsk4_lian_dou",
    languageCode: "zh",
    frameworkId: "hsk_3_0",
    levelCode: "4",
    titleVi: "Cấu trúc nhấn mạnh cực độ 连……都/也…… (lián... dōu/yě...)",
    summaryVi: "Đến cả... cũng... Nhấn mạnh một trường hợp cực đoan để suy ra các trường hợp khác đương nhiên đúng.",
    formula: "Chủ ngữ + 连 + [Đối tượng cực đoan] + 都 / 也 + Vị ngữ",
    ruleExplanationVi:
      "连……都/也…… là cấu trúc nhấn mạnh cực kỳ phổ biến trong khẩu ngữ và đề thi HSK 4. Đối tượng đứng sau 连 thường là điều nhỏ nhất, dễ nhất hoặc bất ngờ nhất.",
    examples: [
      {
        source: "他太忙了，连午饭都没时间吃。(Tā tài máng le, lián wǔfàn dōu méi shíjiān chī.)",
        translationVi: "Anh ấy bận quá, đến cả bữa trưa cũng không có thời gian ăn.",
        note: "Nhấn mạnh mức độ bận rộn qua chi tiết '午饭'.",
      },
      {
        source: "这道题很简单，连小学生都会做。(Zhè dào tí hěn jiǎndān, lián xiǎoxuéshēng dōu huì zuò.)",
        translationVi: "Bài này rất dễ, đến cả học sinh tiểu học cũng biết làm.",
      },
    ],
    commonErrorsVi:
      "Quên dùng 都 hoặc 也 ở vế sau (sai: '连我不知道' → đúng: '连我也不知道').",
    exceptionsVi:
      "Có thể dùng '连 + 一 + Lượng từ + Danh từ + 都/也 + 不/没 + V' để nhấn mạnh phủ định hoàn toàn (ví dụ: 他连一句话也没说 — Anh ấy đến một câu cũng không nói).",
    practiceItem: {
      title: "Hoàn thiện câu nhấn mạnh 连……都/也……",
      prompt: "Điền vào chỗ trống: '这几天太冷了，我 ___ 门 ___ 不想出。'",
      options: ["连 …… 都", "把 …… 都", "被 …… 也", "虽然 …… 但是"],
      answer: "连 …… 都",
      explanation: "Cấu trúc '连 + 门 + 都 + 不想出' nhấn mạnh: đến cả ra khỏi cửa cũng chẳng muốn.",
    },
    orderIndex: 25,
  },
  {
    id: "gram_zh_tocfl_b_jishi_ye",
    languageCode: "zh",
    frameworkId: "tocfl",
    levelCode: "Band B (Level 3-4)",
    titleVi: "Cấu trúc nhượng bộ giả định 即使……也…… (jíshǐ... yě...)",
    summaryVi: "Cho dù / Ngay cả khi (giả định)... cũng vẫn... Phân biệt rõ với 虽然……但是…… (sự thật đã xảy ra).",
    formula: "即使 + [Tình huống giả định / cực đoan], Chủ ngữ + 也 + [Kết quả không đổi]",
    ruleExplanationVi:
      "Trong đề đọc hiểu TOCFL Band B Đài Loan và HSK 4–5, cần phân biệt chặt: 虽然……但是…… dùng cho sự thật ĐÃ/ĐANG xảy ra; còn 即使……也…… (hoặc 就算……也……) dùng cho tình huống GIẢ ĐỊNH hoặc chưa xảy ra, nhấn mạnh ý chí/kết luận không thay đổi.",
    examples: [
      {
        source: "即使遇到困難，我們也不能輕易放棄。(Jíshǐ yùdào kùnnán, wǒmen yě bù néng qīngyì fàngqì.)",
        translationVi: "Cho dù gặp khó khăn, chúng ta cũng không thể dễ dàng bỏ cuộc.",
        note: "Vế 1 là giả định, vế 2 bắt buộc phối hợp với 也.",
      },
      {
        source: "即使明天下大雨，這場音樂會也會照常舉行。(Jíshǐ míngtiān xià dàyǔ, zhè chǎng yīnyuèhuì yě huì zhàocháng jǔxíng.)",
        translationVi: "Cho dù ngày mai trời mưa to, buổi hòa nhạc này cũng vẫn diễn ra như thường lệ.",
      },
    ],
    commonErrorsVi:
      "Ghép sai 即使 với 但是 (sai: '即使下雨，但是我去' → đúng: '即使下雨，我也去').",
    exceptionsVi:
      "Trong khẩu ngữ Đài Loan thường gặp dạng tương đương '就算……也……' (jiùsuàn... yě...) hoặc '哪怕……也……'.",
    practiceItem: {
      title: "Phân biệt 即使……也…… và 虽然……但是……",
      prompt: "Chọn cặp liên từ đúng: '___ 工作再忙，每天 ___ 要抽空複習二十分鐘。'",
      options: ["即使 …… 也", "雖然 …… 也", "因為 …… 所以", "既然 …… 但是"],
      answer: "即使 …… 也",
      explanation: "Nhượng bộ giả định dùng cặp cố định '即使 …… 也 ……'.",
    },
    orderIndex: 26,
  },
];

// ==========================================
// 7. QUESTION BANK ITEMS (SEED_QUESTIONS)
// ==========================================
export const SEED_QUESTIONS: QuestionBankItem[] = [
  // 1. German A1 Grammar (Single Choice)
  {
    id: "q_de_1",
    languageCode: "de",
    levelCode: "A1",
    skill: "grammar",
    questionType: "single_choice",
    difficulty: "easy",
    promptVi: "Chọn quán từ thích hợp để điền vào chỗ trống: 'Wo ist ___ Buch?' (Cuốn sách ở đâu?)",
    options: ["der", "die", "das", "den"],
    correctAnswer: "das",
    explanationVi: "Danh từ 'Buch' (cuốn sách) trong tiếng Đức là giống trung (Neutrum), do đó quán từ xác định cách Nominativ là 'das'.",
    defaultPoints: 1.0,
    tags: ["Artikel", "A1", "Goethe"],
    isPublished: true,
    materialOrigin: "official_specification",
  },
  // 2. German A1 Vocabulary (Multiple Choice)
  {
    id: "q_de_2",
    languageCode: "de",
    levelCode: "A1",
    skill: "vocabulary",
    questionType: "multiple_choice",
    difficulty: "medium",
    promptVi: "Những từ nào sau đây là danh từ giống cái (Feminin - die)? (Chọn tất cả các đáp án đúng)",
    options: ["Frau (phụ nữ)", "Tisch (cái bàn)", "Zeitung (tờ báo)", "Wasser (nước)"],
    correctAnswer: ["Frau (phụ nữ)", "Zeitung (tờ báo)"],
    explanationVi: "'die Frau' và 'die Zeitung' là danh từ giống cái. Trong khi đó 'der Tisch' là giống đực và 'das Wasser' là giống trung.",
    defaultPoints: 1.5,
    tags: ["Gender", "Vocabulary"],
    isPublished: true,
    materialOrigin: "original_practice",
  },
  // 3. German A1 Reading Comprehension (True / False)
  {
    id: "q_de_3",
    languageCode: "de",
    levelCode: "A1",
    skill: "reading",
    questionType: "true_false",
    difficulty: "easy",
    passageText: "Guten Tag! Ich bin Anna Becker. Ich wohne in Berlin und arbeite als Lehrerin an einer Sprachschule. Am Wochenende trinke ich gerne Kaffee im Café am Alexanderplatz und lese deutsche Zeitungen.",
    promptVi: "Nhận định sau đây Đúng (Richtig) hay Sai (Falsch): 'Anna wohnt in Frankfurt.'",
    options: ["Richtig (Đúng)", "Falsch (Sai)"],
    correctAnswer: "Falsch (Sai)",
    explanationVi: "Đoạn văn ghi rõ: 'Ich wohne in Berlin', do đó nhận định Anna sống ở Frankfurt là Sai (Falsch).",
    defaultPoints: 1.0,
    tags: ["Reading", "A1"],
    isPublished: true,
    materialOrigin: "official_specification",
  },
  // 4. German A1 Conjugation (Text Input)
  {
    id: "q_de_4",
    languageCode: "de",
    levelCode: "A1",
    skill: "grammar",
    questionType: "text_input",
    difficulty: "easy",
    promptVi: "Chia động từ 'heißen' ở ngôi 'ich': 'Ich ___ Nam.' (Nhập từ thích hợp vào ô bên dưới)",
    correctAnswer: "heiße",
    explanationVi: "Động từ 'heißen' khi chia theo ngôi số ít 'ich' có đuôi là '-e': ich heiße.",
    defaultPoints: 1.0,
    tags: ["Conjugation", "Grammar"],
    isPublished: true,
    materialOrigin: "original_practice",
  },
  // 5. German A1 Matching (Vocabulary Pairs)
  {
    id: "q_de_5",
    languageCode: "de",
    levelCode: "A1",
    skill: "vocabulary",
    questionType: "matching",
    difficulty: "medium",
    promptVi: "Nối các từ tiếng Đức với nghĩa tiếng Việt tương ứng:",
    options: {
      left: ["der Apfel", "das Buch", "die Schule", "lernen"],
      right: ["trường học", "quả táo", "học tập", "cuốn sách"],
    },
    correctAnswer: {
      "der Apfel": "quả táo",
      "das Buch": "cuốn sách",
      "die Schule": "trường học",
      "lernen": "học tập",
    },
    explanationVi: "der Apfel = quả táo; das Buch = cuốn sách; die Schule = trường học; lernen = học tập.",
    defaultPoints: 2.0,
    tags: ["Matching", "A1"],
    isPublished: true,
    materialOrigin: "original_practice",
  },
  // 6. German A1 Sentence Reorder (V2 Rule)
  {
    id: "q_de_6",
    languageCode: "de",
    levelCode: "A1",
    skill: "grammar",
    questionType: "sentence_order",
    difficulty: "medium",
    promptVi: "Sắp xếp các từ sau thành câu trần thuật hoàn chỉnh đúng vị trí động từ V2: [lerne / Deutsch / Heute / ich]",
    options: ["lerne", "Deutsch", "Heute", "ich"],
    correctAnswer: "Heute lerne ich Deutsch",
    explanationVi: "Khi trạng từ 'Heute' đứng đầu câu (vị trí 1), động từ 'lerne' phải đứng ở vị trí 2, theo sau bởi chủ ngữ 'ich'.",
    defaultPoints: 1.5,
    tags: ["V2", "Syntax"],
    isPublished: true,
    materialOrigin: "original_practice",
  },
  // 7. German A1 Listening Comprehension (Train Station Announcement)
  {
    id: "q_de_7",
    languageCode: "de",
    levelCode: "A1",
    skill: "listening",
    questionType: "single_choice",
    difficulty: "medium",
    mediaUrl: "https://actions.google.com/sounds/v1/speech/announcement.ogg",
    promptVi: "Nghe thông báo nhà ga và cho biết: Tàu đi München xuất phát tại đường ray số mấy?",
    passageText: "Durchsage: 'Achtung an Gleis 4: Der ICE nach München fährt um 14 Uhr 30 ab.'",
    options: ["Gleis 2 (Đường ray 2)", "Gleis 4 (Đường ray 4)", "Gleis 6 (Đường ray 6)", "Gleis 8 (Đường ray 8)"],
    correctAnswer: "Gleis 4 (Đường ray 4)",
    explanationVi: "Thông báo nêu rõ: 'Achtung an Gleis 4' (Chú ý tại đường ray số 4: Tàu ICE đi Munich khởi hành lúc 14:30).",
    defaultPoints: 1.5,
    tags: ["Listening", "GoetheA1"],
    isPublished: true,
    materialOrigin: "official_specification",
  },
  // 8. German A2 Grammar (Dativ with helfen)
  {
    id: "q_de_8",
    languageCode: "de",
    levelCode: "A2",
    skill: "grammar",
    questionType: "single_choice",
    difficulty: "medium",
    promptVi: "Điền quán từ thích hợp vào chỗ trống: 'Ich helfe ___ alten Frau.' (Tôi giúp đỡ người phụ nữ lớn tuổi.)",
    options: ["die", "der", "den", "dem"],
    correctAnswer: "der",
    explanationVi: "Động từ 'helfen' đòi hỏi tân ngữ ở cách 3 (Dativ). Danh từ 'Frau' là giống cái (die), trong Dativ biến thành 'der'.",
    defaultPoints: 1.5,
    tags: ["Dativ", "A2", "telc"],
    isPublished: true,
    materialOrigin: "official_specification",
  },
  // 9. German A2 Grammar (Wechselpräpositionen Wo vs. Wohin)
  {
    id: "q_de_9",
    languageCode: "de",
    levelCode: "A2",
    skill: "grammar",
    questionType: "single_choice",
    difficulty: "medium",
    promptVi: "Chọn đáp án đúng diễn tả vị trí tĩnh (Wo?): 'Das Bild hängt an ___ Wand.' (Bức tranh đang treo trên tường.)",
    options: ["die", "der", "den", "dem"],
    correctAnswer: "der",
    explanationVi: "Động từ 'hängen' (ở trạng thái tĩnh - Wo?) đi với giới từ 'an' đòi hỏi cách Dativ. 'die Wand' (bức tường - giống cái) đổi thành 'der Wand'.",
    defaultPoints: 1.5,
    tags: ["Wechselpräpositionen", "A2"],
    isPublished: true,
    materialOrigin: "official_specification",
  },
  // 10. German A2 Grammar (Perfekt Auxiliary Selection)
  {
    id: "q_de_10",
    languageCode: "de",
    levelCode: "A2",
    skill: "grammar",
    questionType: "single_choice",
    difficulty: "medium",
    promptVi: "Chọn trợ động từ thích hợp trong thì quá khứ Perfekt: 'Am Wochenende ___ wir nach Hamburg gefahren.'",
    options: ["haben", "sind", "werden", "hatten"],
    correctAnswer: "sind",
    explanationVi: "Động từ 'fahren' là động từ chỉ sự chuyển dịch vị trí có hướng đích, do đó trong thì Perfekt bắt buộc phải đi với trợ động từ 'sein' (ngôi wir -> sind).",
    defaultPoints: 1.5,
    tags: ["Perfekt", "A2"],
    isPublished: true,
    materialOrigin: "official_specification",
  },
  // 11. German A2 Listening (Doctor's Office)
  {
    id: "q_de_11",
    languageCode: "de",
    levelCode: "A2",
    skill: "listening",
    questionType: "single_choice",
    difficulty: "medium",
    mediaUrl: "https://actions.google.com/sounds/v1/speech/greeting.ogg",
    promptVi: "Nghe đoạn đối thoại tại phòng khám và cho biết: Bác sĩ khuyên bệnh nhân điều gì?",
    passageText: "Arzt: 'Nehmen Sie diese Tabletten dreimal täglich nach dem Essen und trinken Sie viel warmen Tee.'",
    options: [
      "Uống thuốc 3 lần mỗi ngày sau bữa ăn và uống nhiều trà ấm",
      "Đi tập thể dục ngoài trời và bơi lội",
      "Uống thuốc trước khi đi ngủ một lần duy nhất",
      "Không được uống nước ấm",
    ],
    correctAnswer: "Uống thuốc 3 lần mỗi ngày sau bữa ăn và uống nhiều trà ấm",
    explanationVi: "Bác sĩ dặn: 'dreimal täglich nach dem Essen' (3 lần mỗi ngày sau khi ăn) và 'trinken Sie viel warmen Tee' (uống nhiều trà ấm).",
    defaultPoints: 2.0,
    tags: ["Listening", "telcA2"],
    isPublished: true,
    materialOrigin: "official_specification",
  },

  // 12. Chinese HSK 1 Reading Comprehension (Self Introduction)
  {
    id: "q_zh_1",
    languageCode: "zh",
    levelCode: "HSK 1",
    skill: "reading",
    questionType: "single_choice",
    difficulty: "easy",
    passageText: "短文：今天是我朋友的生日，他送给我一件漂亮的礼物。我非常高兴，笑着对他说：'谢谢！'",
    promptVi: "Trong đoạn văn trên, người nói đã nói từ gì khi nhận được quà sinh nhật?",
    options: ["再见 (zàijiàn)", "谢谢 (xièxie)", "你好 (nǐhǎo)", "对不起 (duìbuqǐ)"],
    correctAnswer: "谢谢 (xièxie)",
    explanationVi: "Trong ngữ cảnh nhận quà, người nói nói: '谢谢' (xièxie - cảm ơn). 再见 = tạm biệt; 你好 = xin chào; 对不起 = xin lỗi.",
    defaultPoints: 1.0,
    tags: ["HSK1", "Reading", "Pinyin"],
    isPublished: true,
    materialOrigin: "official_specification",
  },
  // 13. Chinese HSK 1 Listening (Dialogue Choice)
  {
    id: "q_zh_2",
    languageCode: "zh",
    levelCode: "HSK 1",
    skill: "listening",
    questionType: "single_choice",
    difficulty: "easy",
    promptVi: "Nghe đoạn hội thoại và chọn đáp án chính xác: Người nói đang muốn uống gì?",
    passageText: "你想喝什么？我想喝茶。",
    options: ["Uống nước (喝水)", "Uống trà (喝茶)", "Ăn cơm (吃饭)", "Uống cà phê (喝咖啡)"],
    correctAnswer: "Uống trà (喝茶)",
    explanationVi: "Trong đoạn băng, người B nói rõ: '我想喝茶' (Tôi muốn uống trà).",
    defaultPoints: 1.5,
    tags: ["HSK1", "Listening"],
    isPublished: true,
    materialOrigin: "official_specification",
  },
  // 14. Chinese HSK 1 Measure Words (Single Choice)
  {
    id: "q_zh_3",
    languageCode: "zh",
    levelCode: "HSK 1",
    skill: "grammar",
    questionType: "single_choice",
    difficulty: "easy",
    promptVi: "Chọn lượng từ thích hợp điền vào chỗ trống: '我买一___红苹果。'",
    options: ["个 (gè)", "本 (běn)", "张 (zhāng)", "位 (wèi)"],
    correctAnswer: "个 (gè)",
    explanationVi: "Lượng từ phổ biến dùng cho các loại quả như quả táo (苹果) là '个' (gè). '本' dùng cho sách, '张' dùng cho giấy/bàn/vé.",
    defaultPoints: 1.0,
    tags: ["HSK1", "MeasureWords"],
    isPublished: true,
    materialOrigin: "original_practice",
  },
  // 15. Chinese HSK 2 Comparison sentence with 比 (Single Choice)
  {
    id: "q_zh_4",
    languageCode: "zh",
    levelCode: "HSK 2",
    skill: "grammar",
    questionType: "single_choice",
    difficulty: "medium",
    promptVi: "Chọn từ điền vào chỗ trống câu so sánh: '今天的天气___昨天好得多。'",
    options: ["比 (bǐ)", "很 (hěn)", "非常 (fēicháng)", "和 (hé)"],
    correctAnswer: "比 (bǐ)",
    explanationVi: "Cấu trúc so sánh: A + 比 + B + Tính từ + 得多. Không dùng '很' hay '非常' trong câu so sánh trực tiếp chữ 比.",
    defaultPoints: 1.5,
    tags: ["HSK2", "Comparison"],
    isPublished: true,
    materialOrigin: "official_specification",
  },
  // 16. Chinese HSK 2 Conjunction Pair (Single Choice)
  {
    id: "q_zh_5",
    languageCode: "zh",
    levelCode: "HSK 2",
    skill: "grammar",
    questionType: "single_choice",
    difficulty: "medium",
    promptVi: "Chọn cặp liên từ thích hợp: '___生病了，___他今天没去上学。'",
    options: [
      "因为...所以... (yīnwèi... suǒyǐ...)",
      "虽然...但是... (suīrán... dànshì...)",
      "不仅...而且... (bùjǐn... érqiě...)",
      "如果...就... (rúguǒ... jiù...)",
    ],
    correctAnswer: "因为...所以... (yīnwèi... suǒyǐ...)",
    explanationVi: "Câu biểu thị quan hệ nguyên nhân - kết quả (Bởi vì bị ốm nên hôm nay anh ấy không đi học). Cặp liên từ chính xác là '因为...所以...'.",
    defaultPoints: 1.5,
    tags: ["HSK2", "Conjunctions"],
    isPublished: true,
    materialOrigin: "official_specification",
  },
  // 17. Chinese HSK 2 Experience particle 过 (Single Choice)
  {
    id: "q_zh_6",
    languageCode: "zh",
    levelCode: "HSK 2",
    skill: "reading",
    questionType: "single_choice",
    difficulty: "medium",
    passageText: "小王以前在中国北京留学了两年，他去过长城、故宫，也吃过很多正宗的中国菜。",
    promptVi: "Theo đoạn văn trên, nhận định nào sau đây là đúng về Tiểu Vương?",
    options: [
      "Tiểu Vương chưa từng đến Bắc Kinh",
      "Tiểu Vương đã từng đi Vạn Lý Trường Thành (去过长城)",
      "Tiểu Vương không thích ăn món Trung Quốc",
      "Tiểu Vương đang chuẩn bị đi Trung Quốc",
    ],
    correctAnswer: "Tiểu Vương đã từng đi Vạn Lý Trường Thành (去过长城)",
    explanationVi: "Đoạn văn nêu rõ: '他去过长城' (Anh ấy đã từng đi Vạn Lý Trường Thành).",
    defaultPoints: 1.5,
    tags: ["HSK2", "Reading"],
    isPublished: true,
    materialOrigin: "official_specification",
  },
  // 18. Chinese TOCFL Band A (Traditional Chinese & Lexicon)
  {
    id: "q_zh_7",
    languageCode: "zh",
    levelCode: "Band A (Level 1-2)",
    skill: "reading",
    questionType: "single_choice",
    difficulty: "medium",
    passageText: "台北大眾捷運公告：搭乘捷運時請主動感應悠遊卡進出閘門。車廂內全區嚴禁飲食、嚼食口香糖與吸菸。搭乘手扶梯時請站穩踏階。",
    promptVi: "Ở Đài Loan, phương tiện giao thông công cộng tàu điện ngầm cao tốc MRT được gọi là gì bằng chữ Phồn thể?",
    options: ["捷運 (jiéyùn)", "地鐵 (dìtiě)", "出租車 (chūzūchē)", "火車 (huǒchē)"],
    correctAnswer: "捷運 (jiéyùn)",
    explanationVi: "Tại Đài Loan, hệ thống tàu điện ngầm đô thị được gọi chuẩn mực là '捷運' (jiéyùn). '地鐵' là cách gọi của Trung Quốc đại lục.",
    defaultPoints: 1.5,
    tags: ["TOCFL", "TraditionalChinese", "Reading"],
    isPublished: true,
    materialOrigin: "official_specification",
  },
  // 19. Chinese TOCFL Band A (Night market dialogue)
  {
    id: "q_zh_8",
    languageCode: "zh",
    levelCode: "Band A (Level 1-2)",
    skill: "listening",
    questionType: "single_choice",
    difficulty: "medium",
    mediaUrl: "https://actions.google.com/sounds/v1/speech/announcement.ogg",
    promptVi: "Nghe đoạn thông báo trên tàu điện ngầm MRT Đài Bắc và cho biết: Ga sắp tới là ga nào?",
    passageText: "捷運廣播：'下一站，台北車站。往淡水信義線的旅客，請在此站換車。'",
    options: ["台北車站 (Ga Đài Bắc)", "大安站 (Ga Đại An)", "西門站 (Ga Tây Môn)", "市政府站 (Ga Tòa thị chính)"],
    correctAnswer: "台北車站 (Ga Đài Bắc)",
    explanationVi: "Thông báo phát âm rõ ràng: '下一站，台北車站' (Trạm tiếp theo: Ga Đài Bắc / Taipei Main Station).",
    defaultPoints: 2.0,
    tags: ["TOCFL", "Listening"],
    isPublished: true,
    materialOrigin: "official_specification",
  },

  // 20. German B1 Passiv (Pro)
  {
    id: "q_de_b1_1",
    languageCode: "de",
    levelCode: "B1",
    skill: "grammar",
    questionType: "single_choice",
    difficulty: "medium",
    promptVi: "Chọn dạng đúng của thể bị động thì quá khứ (Präteritum Passiv): 'Das alte Rathaus _____ im Jahre 1920 erbaut.'",
    options: ["wurde", "worden", "wird", "waren"],
    correctAnswer: "wurde",
    explanationVi: "Chủ ngữ 'Das alte Rathaus' là số ít, thì quá khứ Präteritum của 'werden' là 'wurde'. Cấu trúc: wurde + Partizip II (erbaut).",
    defaultPoints: 2.0,
    tags: ["B1", "Passiv", "Präteritum"],
    isPublished: true,
    materialOrigin: "official_specification",
  },
  // 21. German B1 Reading (Ausbildung & Beruf)
  {
    id: "q_de_b1_2",
    languageCode: "de",
    levelCode: "B1",
    skill: "reading",
    questionType: "single_choice",
    difficulty: "medium",
    promptVi: "Đọc đoạn thông tin tuyển sinh du học nghề tại Đức và cho biết: Yêu cầu bắt buộc đối với ứng viên là gì?",
    passageText: "Anzeige: Für unsere modernen Kliniken in Frankfurt suchen wir engagierte Auszubildende zur Pflegefachkraft (m/w/d). Voraussetzung ist ein mittlerer Bildungsabschluss sowie ein B2-Goethe-Zertifikat. Ein vorheriges Praktikum ist von Vorteil, aber nicht zwingend erforderlich.",
    options: [
      "Bằng tốt nghiệp THPT/tương đương và chứng chỉ tiếng Đức B2",
      "Phải có ít nhất 2 năm kinh nghiệm làm việc thực tế",
      "Bắt buộc đã hoàn thành khóa thực tập 1 năm",
      "Chỉ tuyển ứng viên có quốc tịch Đức",
    ],
    correctAnswer: "Bằng tốt nghiệp THPT/tương đương và chứng chỉ tiếng Đức B2",
    explanationVi: "Đoạn văn nêu rõ: 'Voraussetzung ist ein mittlerer Bildungsabschluss sowie ein B2-Goethe-Zertifikat' (Điều kiện tiên quyết là bằng cấp tương đương THPT và chứng chỉ Goethe B2).",
    defaultPoints: 2.5,
    tags: ["B1", "Lesen", "Ausbildung"],
    isPublished: true,
    materialOrigin: "official_specification",
  },
  // 22. German B2 Zweiteilige Konnektoren (Pro)
  {
    id: "q_de_b2_1",
    languageCode: "de",
    levelCode: "B2",
    skill: "grammar",
    questionType: "single_choice",
    difficulty: "hard",
    promptVi: "Điền liên từ kép phù hợp: 'Das duale Studium bietet _____ theoretisches Wissen, _____ auch praktische Berufserfahrung.'",
    options: [
      "nicht nur ... sondern",
      "sowohl ... oder",
      "weder ... und",
      "entweder ... aber",
    ],
    correctAnswer: "nicht nur ... sondern",
    explanationVi: "Cặp liên từ chuẩn là 'nicht nur... sondern auch' (không những... mà còn).",
    defaultPoints: 2.5,
    tags: ["B2", "Konnektoren", "Grammatik"],
    isPublished: true,
    materialOrigin: "official_specification",
  },
  // 23. Chinese HSK 3 Ba Sentence (Pro)
  {
    id: "q_zh_hsk3_1",
    languageCode: "zh",
    levelCode: "HSK 3",
    skill: "grammar",
    questionType: "single_choice",
    difficulty: "medium",
    promptVi: "Chọn câu viết đúng ngữ pháp câu chữ 把 (Bǎ Sentence):",
    options: [
      "请把这本书借给我。(Qǐng bǎ zhè běn shū jiè gěi wǒ.)",
      "请把给我借这本书。(Qǐng bǎ gěi wǒ jiè zhè běn shū.)",
      "我把喜欢这本书。(Wǒ bǎ xǐhuan zhè běn shū.)",
      "这本书把借给我。(Zhè běn shū bǎ jiè gěi wǒ.)",
    ],
    correctAnswer: "请把这本书借给我。(Qǐng bǎ zhè běn shū jiè gěi wǒ.)",
    explanationVi: "Công thức câu chữ 把: Chủ ngữ (ngầm hiểu: bạn) + 把 + Tân ngữ (这本书) + Động từ (借) + Thành phần bổ ngữ (给我).",
    defaultPoints: 2.0,
    tags: ["HSK3", "把字句", "Grammar"],
    isPublished: true,
    materialOrigin: "official_specification",
  },
  // 24. Chinese HSK 4 Bei Sentence (Pro)
  {
    id: "q_zh_hsk4_1",
    languageCode: "zh",
    levelCode: "HSK 4",
    skill: "grammar",
    questionType: "single_choice",
    difficulty: "medium",
    promptVi: "Chọn câu bị động chữ 被 (Bèi Passive Sentence) chính xác:",
    options: [
      "桌子上的蛋糕被小猫吃了。(Zhuōzi shàng de dàngāo bèi xiǎomāo chī le.)",
      "小猫被蛋糕吃了。(Xiǎomāo bèi dàngāo chī le.)",
      "蛋糕被小猫在桌子上。(Dàngāo bèi xiǎomāo zài zhuōzi shàng.)",
      "桌子被蛋糕和小猫。(Zhuōzi bèi dàngāo hé xiǎomāo.)",
    ],
    correctAnswer: "桌子上的蛋糕被小猫吃了。(Zhuōzi shàng de dàngāo bèi xiǎomāo chī le.)",
    explanationVi: "Cấu trúc: Đối tượng chịu tác động (bánh gato) + 被 + Chủ thể gây ra (mèo con) + Động từ + Kết quả (吃了).",
    defaultPoints: 2.0,
    tags: ["HSK4", "被字句", "Grammar"],
    isPublished: true,
    materialOrigin: "official_specification",
  },
  // 25. Chinese TOCFL Band B Academic Reading (Traditional Chinese)
  {
    id: "q_zh_tocfl_b_1",
    languageCode: "zh",
    levelCode: "Band B (Level 3-4)",
    skill: "reading",
    questionType: "single_choice",
    difficulty: "hard",
    promptVi: "Đọc đoạn thông báo của Phòng Đào tạo Đại học Quốc gia Đài Loan và trả lời: Sinh viên muốn xin cấp học bổng cần đáp ứng điều kiện gì?",
    passageText: "公告：本學期外國研究生傑出獎學金自即日起開放申請。申請者前一學期學業平均成績須達85分以上，並檢附指導教授推薦函及研究計畫書。審查結果將於次月十五日公告於教務處網頁。",
    options: [
      "Điểm trung bình học kỳ trước từ 85 trở lên, thư giới thiệu của giáo sư và đề cương nghiên cứu",
      "Chỉ cần có điểm số đạt từ 70 điểm trở lên",
      "Bắt buộc phải là sinh viên mang quốc tịch Đài Loan",
      "Phải nộp trực tiếp tại văn phòng giáo sư trong vòng 3 ngày",
    ],
    correctAnswer: "Điểm trung bình học kỳ trước từ 85 trở lên, thư giới thiệu của giáo sư và đề cương nghiên cứu",
    explanationVi: "Văn bản nêu: '前一學期學業平均成績須達85分以上，並檢附指導教授推薦函及研究計畫書' (Điểm TB kỳ trước từ 85 trở lên, đính kèm thư giới thiệu của giáo sư hướng dẫn và kế hoạch nghiên cứu).",
    defaultPoints: 2.5,
    tags: ["TOCFL", "BandB", "Reading", "Academic"],
    isPublished: true,
    materialOrigin: "official_specification",
  },

  // 26. German A2 Reading (Doctor Clinic Confirmation)
  {
    id: "q_de_reading_a2",
    languageCode: "de",
    levelCode: "A2",
    skill: "reading",
    questionType: "single_choice",
    difficulty: "medium",
    passageText: "E-Mail von der Arztpraxis Dr. Weber:\n'Sehr geehrte Frau Müller, hiermit bestätigen wir Ihren Termin am Donnerstag, den 12. November um 10:15 Uhr. Bitte bringen Sie Ihre Versichertenkarte und Ihren Impfpass mit. Falls Sie den Termin nicht wahrnehmen können, sagen Sie bitte mindestens 24 Stunden vorher telefonisch ab.'",
    promptVi: "Đọc email xác nhận lịch khám bệnh và cho biết: Bệnh nhân cần mang theo những giấy tờ gì khi đến khám?",
    options: [
      "Thẻ bảo hiểm y tế và sổ tiêm chủng (Versichertenkarte und Impfpass)",
      "Hộ chiếu và giấy đăng ký tạm trú",
      "Đơn thuốc cũ và kết quả xét nghiệm máu",
      "Tiền mặt 100 Euro và căn cước công dân",
    ],
    correctAnswer: "Thẻ bảo hiểm y tế và sổ tiêm chủng (Versichertenkarte und Impfpass)",
    explanationVi: "Email ghi rõ: 'Bitte bringen Sie Ihre Versichertenkarte und Ihren Impfpass mit' (Xin vui lòng mang theo thẻ bảo hiểm và sổ tiêm chủng của bạn).",
    defaultPoints: 2.0,
    tags: ["A2", "Reading", "Doctor"],
    isPublished: true,
    materialOrigin: "official_specification",
  },

  // 27. German A1 Reading (Birthday Party Invitation)
  {
    id: "q_de_reading_a1_party",
    languageCode: "de",
    levelCode: "A1",
    skill: "reading",
    questionType: "single_choice",
    difficulty: "easy",
    passageText: "Einladung:\n'Liebe Freunde, am Samstag feiere ich meinen 25. Geburtstag im Park am Wannsee. Wir grillen Fleisch und Würstchen ab 18:00 Uhr. Getränke habe ich schon gekauft. Bringt bitte gute Laune und vielleicht einen Salat mit! Euer Thomas.'",
    promptVi: "Theo thư mời tiệc sinh nhật của Thomas, buổi tiệc bắt đầu lúc mấy giờ?",
    options: ["18:00 tối thứ Bảy", "12:00 trưa Chủ nhật", "20:00 tối thứ Sáu", "15:00 chiều thứ Bảy"],
    correctAnswer: "18:00 tối thứ Bảy",
    explanationVi: "Thomas viết: 'am Samstag... Wir grillen Fleisch und Würstchen ab 18:00 Uhr' (vào thứ Bảy... chúng mình nướng thịt từ 18:00).",
    defaultPoints: 1.5,
    tags: ["A1", "Reading", "Party"],
    isPublished: true,
    materialOrigin: "official_specification",
  },

  // 28. German A1 Listening (Supermarket Closing Announcement)
  {
    id: "q_de_listening_a1_supermarket",
    languageCode: "de",
    levelCode: "A1",
    skill: "listening",
    questionType: "single_choice",
    difficulty: "easy",
    mediaUrl: "https://actions.google.com/sounds/v1/speech/announcement.ogg",
    promptVi: "Nghe thông báo trong siêu thị và cho biết: Siêu thị sẽ đóng cửa sau bao nhiêu phút nữa?",
    passageText: "Supermarkt-Durchsage: 'Verehrte Kundinnen und Kunden, unser Markt schließt in 15 Minuten. Bitte begeben Sie sich nun zu den Kassen. Wir danken für Ihren Einkauf!'",
    options: [
      "15 phút nữa siêu thị đóng cửa",
      "30 phút nữa siêu thị đóng cửa",
      "Siêu thị mở cửa suốt đêm",
      "Siêu thị đóng cửa ngay lập tức",
    ],
    correctAnswer: "15 phút nữa siêu thị đóng cửa",
    explanationVi: "Thông báo nêu rõ: 'unser Markt schließt in 15 Minuten' (siêu thị của chúng tôi đóng cửa trong 15 phút nữa).",
    defaultPoints: 1.5,
    tags: ["A1", "Listening", "Supermarket"],
    isPublished: true,
    materialOrigin: "official_specification",
  },

  // 29. Chinese HSK 2 Reading (Travel Plan to Shanghai)
  {
    id: "q_zh_reading_hsk2_travel",
    languageCode: "zh",
    levelCode: "HSK 2",
    skill: "reading",
    questionType: "single_choice",
    difficulty: "medium",
    passageText: "短文：这个周末天气很好，我和姐姐打算坐高铁去上海旅游。我们已经买好了星期六早上的火车票，只需要四个小时就能到。我们计划去外滩散步，晚上吃小笼包。",
    promptVi: "Đọc đoạn văn trên và cho biết: Hai chị em sẽ đi Thượng Hải bằng phương tiện gì?",
    options: ["Tàu cao tốc (高铁 - Gāotiě)", "Máy bay (飞机 - Fēijī)", "Xe buýt (公共汽车 - Gōnggòng qìchē)", "Tự lái ô tô (开车 - Kāichē)"],
    correctAnswer: "Tàu cao tốc (高铁 - Gāotiě)",
    explanationVi: "Đoạn văn viết: '打算坐高铁去上海旅游' (dự định đi tàu cao tốc đến Thượng Hải du lịch).",
    defaultPoints: 2.0,
    tags: ["HSK2", "Reading", "Travel"],
    isPublished: true,
    materialOrigin: "official_specification",
  },

  // 30. Chinese HSK 1 Listening (Meeting Friend at 3 PM)
  {
    id: "q_zh_listening_hsk1_time",
    languageCode: "zh",
    levelCode: "HSK 1",
    skill: "listening",
    questionType: "single_choice",
    difficulty: "easy",
    mediaUrl: "https://actions.google.com/sounds/v1/speech/greeting.ogg",
    promptVi: "Nghe đoạn hội thoại và cho biết: Hai người hẹn gặp nhau lúc mấy giờ?",
    passageText: "对话：A: '请问，我们今天下午几点在学校门口见面？' B: '下午三点，好吗？' A: '好的，下午三点见！'",
    options: ["3 giờ chiều (下午三点)", "10 giờ sáng (上午十点)", "5 giờ chiều (下午五点)", "12 giờ trưa (中午十二点)"],
    correctAnswer: "3 giờ chiều (下午三点)",
    explanationVi: "Người B đề xuất: '下午三点，好吗？' và người A đồng ý: '好的，下午三点见！' (3 giờ chiều gặp).",
    defaultPoints: 1.5,
    tags: ["HSK1", "Listening", "Time"],
    isPublished: true,
    materialOrigin: "official_specification",
  },

  // 31. Chinese TOCFL Band A Reading (Taiwan Bubble Tea Customization)
  {
    id: "q_zh_reading_tocfl_tea",
    languageCode: "zh",
    levelCode: "Band A (Level 1-2)",
    skill: "reading",
    questionType: "single_choice",
    difficulty: "medium",
    passageText: "手搖飲料店公告：歡迎光臨！點購珍珠奶茶時，請選擇甜度與冰塊。甜度可選：全糖、半糖或微糖；冰塊可選：正常冰、少冰或去冰。外帶請自備環保杯，可享折扣五元。",
    promptVi: "Đọc thông báo của quán trà sữa Đài Loan và cho biết: Khách hàng mang theo ly bảo vệ môi trường (環保杯) sẽ được hưởng ưu đãi gì?",
    options: ["Giảm giá 5 Đài tệ (折扣五元)", "Tặng thêm 1 ly miễn phí", "Được miễn phí trân châu", "Không phải xếp hàng"],
    correctAnswer: "Giảm giá 5 Đài tệ (折扣五元)",
    explanationVi: "Thông báo nêu: '外帶請自備環保杯，可享折扣五元' (Mang về tự mang ly bảo vệ môi trường được giảm giá 5 NTD).",
    defaultPoints: 2.0,
    tags: ["TOCFL", "Reading", "TaiwanCulture"],
    isPublished: true,
    materialOrigin: "official_specification",
  },
  {
    id: "q_zh_hsk2_listening_1",
    languageCode: "zh",
    levelCode: "HSK 2",
    skill: "listening",
    questionType: "single_choice",
    difficulty: "easy",
    promptVi: "Nghe đoạn hội thoại và cho biết người trả lời đã đến đâu.",
    passageText: "你去过北京吗？去过，我去年和家人一起去的。",
    options: ["北京 (Běijīng)", "上海 (Shànghǎi)", "广州 (Guǎngzhōu)", "台北 (Táiběi)"],
    correctAnswer: "北京 (Běijīng)",
    explanationVi: "Người trả lời nói “去过北京” (đã từng đến Bắc Kinh), nên đáp án là 北京.",
    defaultPoints: 1.5,
    tags: ["HSK2", "Listening", "Travel", "过"],
    isPublished: true,
    materialOrigin: "original_practice",
  },
];

function seedQuestion(id: string): QuestionBankItem {
  const question = SEED_QUESTIONS.find((item) => item.id === id);
  if (!question) throw new Error(`Missing seed question: ${id}`);
  return question;
}

// ==========================================
// 8. EXAMINATIONS
// ==========================================
export const SEED_EXAMINATIONS: Examination[] = [
  // 1. Goethe-Zertifikat A1 (Start Deutsch 1)
  {
    id: "exam_goethe_a1_mock",
    languageCode: "de",
    examFramework: "goethe",
    levelCode: "A1",
    title: "Bài luyện ngắn Goethe A1 (7 câu)",
    descriptionVi:
      "7 câu thực hành nguyên bản gồm 2 câu nghe, 4 câu đọc/ngữ pháp và 1 bài viết. Thời gian gợi ý 60 phút; đây không phải đề thi đầy đủ.",
    durationMinutes: 60,
    passingScore: 60,
    totalScore: 100,
    isPublished: true,
    materialOrigin: "original_practice",
    disclaimerVi:
      "Bài luyện do ChMany biên soạn để thực hành một số mục tiêu CEFR A1. Đây không phải đề thi chính thức hoặc mô phỏng đầy đủ kỳ thi Goethe-Zertifikat A1.",
    sections: [
      {
        id: "sec_de_hoeren_a1",
        examinationId: "exam_goethe_a1_mock",
        titleVi: "Phần 1: Nghe hiểu (Hören - 20 phút)",
        skill: "listening",
        durationMinutes: 20,
        sectionOrder: 1,
        weightPercentage: 35.0,
        questions: [
          { ...SEED_QUESTIONS[6], points: 20.0, orderIndex: 1 },
          { ...SEED_QUESTIONS[3], points: 15.0, orderIndex: 2 },
        ],
      },
      {
        id: "sec_de_lesen_a1",
        examinationId: "exam_goethe_a1_mock",
        titleVi: "Phần 2: Đọc hiểu & Ngữ pháp (Lesen & Sprachbausteine - 25 phút)",
        skill: "reading",
        durationMinutes: 25,
        sectionOrder: 2,
        weightPercentage: 40.0,
        questions: [
          { ...SEED_QUESTIONS[0], points: 10.0, orderIndex: 1 },
          { ...SEED_QUESTIONS[1], points: 10.0, orderIndex: 2 },
          { ...SEED_QUESTIONS[2], points: 10.0, orderIndex: 3 },
          { ...SEED_QUESTIONS[5], points: 10.0, orderIndex: 4 },
        ],
      },
      {
        id: "sec_de_schreiben_a1",
        examinationId: "exam_goethe_a1_mock",
        titleVi: "Phần 3: Viết thư ngắn (Schreiben - 15 phút)",
        skill: "writing",
        durationMinutes: 15,
        sectionOrder: 3,
        weightPercentage: 25.0,
        questions: [
          {
            id: "q_de_writing_1",
            languageCode: "de",
            levelCode: "A1",
            skill: "writing",
            questionType: "short_response",
            difficulty: "medium",
            promptVi: "Bạn muốn đăng ký một khóa học tiếng Đức tại Berlin. Hãy viết một email ngắn (khoảng 30-40 từ) cho trung tâm ngôn ngữ:",
            passageText: "Gợi ý nội dung: 1. Lý do viết thư; 2. Trình độ hiện tại của bạn; 3. Hỏi về thời gian và học phí khóa học.",
            correctAnswer: { rubric: "Rubric A1 Schreiben: Hoàn thành đủ 3 ý, ngữ pháp V2 chính xác, chia động từ đúng." },
            defaultPoints: 25.0,
            tags: ["Writing", "Email"],
            isPublished: true,
            materialOrigin: "official_specification",
            points: 25.0,
            orderIndex: 1,
          },
        ],
      },
    ],
  },

  // 2. telc Deutsch A2 Mock Examination
  {
    id: "exam_telc_a2_mock",
    languageCode: "de",
    examFramework: "telc",
    levelCode: "A2",
    title: "Bài luyện ngắn telc A2 (7 câu)",
    descriptionVi:
      "7 câu thực hành nguyên bản gồm 2 câu nghe, 4 câu đọc/ngữ pháp và 1 bài viết. Thời gian gợi ý 70 phút; đây không phải đề thi đầy đủ.",
    durationMinutes: 70,
    passingScore: 60,
    totalScore: 100,
    isPublished: true,
    materialOrigin: "original_practice",
    disclaimerVi:
      "Bài luyện do ChMany biên soạn để thực hành một số mục tiêu CEFR A2. Đây không phải đề thi chính thức hoặc mô phỏng đầy đủ kỳ thi telc Deutsch A2.",
    sections: [
      {
        id: "sec_de_hoeren_a2",
        examinationId: "exam_telc_a2_mock",
        titleVi: "Phần 1: Nghe hiểu thực tế (Hören - 20 phút)",
        skill: "listening",
        durationMinutes: 20,
        sectionOrder: 1,
        weightPercentage: 35.0,
        questions: [
          { ...SEED_QUESTIONS[10], points: 20.0, orderIndex: 1 },
          { ...SEED_QUESTIONS[6], points: 15.0, orderIndex: 2 },
        ],
      },
      {
        id: "sec_de_lesen_a2",
        examinationId: "exam_telc_a2_mock",
        titleVi: "Phần 2: Đọc hiểu & Ngữ pháp A2 (Lesen & Grammatik - 35 phút)",
        skill: "reading",
        durationMinutes: 35,
        sectionOrder: 2,
        weightPercentage: 40.0,
        questions: [
          { ...SEED_QUESTIONS[7], points: 10.0, orderIndex: 1 },
          { ...SEED_QUESTIONS[8], points: 10.0, orderIndex: 2 },
          { ...SEED_QUESTIONS[9], points: 10.0, orderIndex: 3 },
          { ...SEED_QUESTIONS[2], points: 10.0, orderIndex: 4 },
        ],
      },
      {
        id: "sec_de_schreiben_a2",
        examinationId: "exam_telc_a2_mock",
        titleVi: "Phần 3: Viết thông điệp ngắn (Schreiben - 15 phút)",
        skill: "writing",
        durationMinutes: 15,
        sectionOrder: 3,
        weightPercentage: 25.0,
        questions: [
          {
            id: "q_de_writing_a2",
            languageCode: "de",
            levelCode: "A2",
            skill: "writing",
            questionType: "short_response",
            difficulty: "medium",
            promptVi: "Bạn không thể đến tham dự cuộc họp vào ngày mai. Hãy viết một email ngắn cho đồng nghiệp:",
            passageText: "Gợi ý: 1. Lý do vắng mặt (dùng weil); 2. Đề xuất thời gian hẹn mới; 3. Lời xin lỗi lịch sự.",
            correctAnswer: { rubric: "Rubric A2 Schreiben: Dùng đúng cấu trúc weil, thì Perfekt hoặc Modalverb, bố cục thư lịch sự." },
            defaultPoints: 25.0,
            tags: ["Writing", "Email", "A2"],
            isPublished: true,
            materialOrigin: "official_specification",
            points: 25.0,
            orderIndex: 1,
          },
        ],
      },
    ],
  },

  // 3. Chinese HSK 1 Mock Examination
  {
    id: "exam_hsk1_mock",
    languageCode: "zh",
    examFramework: "hsk_legacy",
    levelCode: "HSK 1",
    title: "Luyện tập ngắn HSK 1 truyền thống (2 câu)",
    descriptionVi: "2 câu luyện tập chọn lọc theo khung HSK truyền thống 2.0: 1 câu nghe và 1 câu đọc. Đây không phải đề thi đầy đủ.",
    durationMinutes: 5,
    passingScore: 60,
    totalScore: 100,
    isPublished: true,
    materialOrigin: "original_practice",
    disclaimerVi:
      "Bài luyện ngắn gồm 2 câu do ChMany biên soạn theo khung HSK truyền thống 2.0. Không phải đề thi chính thức hoặc đề mô phỏng đầy đủ.",
    sections: [
      {
        id: "sec_zh_listen_hsk1",
        examinationId: "exam_hsk1_mock",
        titleVi: "Phần 1: Nghe hiểu (1 câu)",
        skill: "listening",
        durationMinutes: 3,
        sectionOrder: 1,
        weightPercentage: 50.0,
        questions: [{ ...seedQuestion("q_zh_2"), points: 50.0, orderIndex: 1 }],
      },
      {
        id: "sec_zh_reading_hsk1",
        examinationId: "exam_hsk1_mock",
        titleVi: "Phần 2: Đọc hiểu (1 câu)",
        skill: "reading",
        durationMinutes: 2,
        sectionOrder: 2,
        weightPercentage: 50.0,
        questions: [{ ...seedQuestion("q_zh_1"), points: 50.0, orderIndex: 1 }],
      },
    ],
  },

  // 4. Chinese HSK 2 Mock Examination
  {
    id: "exam_hsk2_mock",
    languageCode: "zh",
    examFramework: "hsk_legacy",
    levelCode: "HSK 2",
    title: "Luyện tập ngắn HSK 2 truyền thống (2 câu)",
    descriptionVi: "2 câu luyện tập chọn lọc theo khung HSK truyền thống 2.0: 1 câu nghe và 1 câu đọc. Đây không phải đề thi đầy đủ.",
    durationMinutes: 10,
    passingScore: 60,
    totalScore: 100,
    isPublished: true,
    materialOrigin: "original_practice",
    disclaimerVi:
      "Bài luyện ngắn gồm 2 câu do ChMany biên soạn theo khung HSK truyền thống 2.0. Không phải đề thi chính thức hoặc đề mô phỏng đầy đủ.",
    sections: [
      {
        id: "sec_zh_listen_hsk2",
        examinationId: "exam_hsk2_mock",
        titleVi: "Phần 1: Nghe hiểu HSK 2 (1 câu)",
        skill: "listening",
        durationMinutes: 5,
        sectionOrder: 1,
        weightPercentage: 50.0,
        questions: [{ ...seedQuestion("q_zh_hsk2_listening_1"), points: 50.0, orderIndex: 1 }],
      },
      {
        id: "sec_zh_reading_hsk2",
        examinationId: "exam_hsk2_mock",
        titleVi: "Phần 2: Đọc hiểu HSK 2 (1 câu)",
        skill: "reading",
        durationMinutes: 5,
        sectionOrder: 2,
        weightPercentage: 50.0,
        questions: [{ ...seedQuestion("q_zh_6"), points: 50.0, orderIndex: 1 }],
      },
    ],
  },

  // 5. Chinese TOCFL Band A (Level 1-2) Mock Examination
  {
    id: "exam_tocfl_band_a_mock",
    languageCode: "zh",
    examFramework: "tocfl",
    levelCode: "Band A (Level 1-2)",
    title: "Bài luyện ngắn TOCFL Band A (3 câu) - Chữ Phồn Thể",
    descriptionVi:
      "Bài luyện ngắn 3 câu (1 Nghe, 2 Đọc) theo ngữ cảnh chữ Phồn thể Đài Loan (SC-TOP), phù hợp kiểm tra nhanh trước khi thi chính thức.",
    durationMinutes: 15,
    passingScore: 60,
    totalScore: 100,
    isPublished: true,
    materialOrigin: "official_specification",
    disclaimerVi:
      "Định dạng bám sát quy chuẩn Ủy ban Chỉ đạo Kỳ thi Năng lực Hoa ngữ Đài Loan (SC-TOP), hỗ trợ đầy đủ chữ Hán Phồn thể và ngữ cảnh đời sống Đài Loan.",
    sections: [
      {
        id: "sec_tocfl_listen",
        examinationId: "exam_tocfl_band_a_mock",
        titleVi: "Phần 1: Nghe hiểu giọng Đài Loan (聽力測驗 - 25 phút)",
        skill: "listening",
        durationMinutes: 25,
        sectionOrder: 1,
        weightPercentage: 50.0,
        questions: [
          { ...SEED_QUESTIONS[18], points: 50.0, orderIndex: 1 },
        ],
      },
      {
        id: "sec_tocfl_reading",
        examinationId: "exam_tocfl_band_a_mock",
        titleVi: "Phần 2: Đọc hiểu chữ Phồn thể (閱讀測驗 - 35 phút)",
        skill: "reading",
        durationMinutes: 35,
        sectionOrder: 2,
        weightPercentage: 50.0,
        questions: [
          { ...SEED_QUESTIONS[17], points: 25.0, orderIndex: 1 },
          { ...SEED_QUESTIONS[14], points: 25.0, orderIndex: 2 },
        ],
      },
    ],
  },

  // ==========================================
  // ADVANCED PRO EXAMINATIONS (GERMAN B1, B2 & CHINESE HSK 3, 4, TOCFL BAND B)
  // ==========================================
  // 6. Goethe-Zertifikat B1 (Pro)
  {
    id: "exam_goethe_b1_mock",
    languageCode: "de",
    examFramework: "goethe",
    levelCode: "B1",
    title: "Bài luyện ngắn Goethe-Zertifikat B1 (5 câu: Nghe - Đọc - Viết)",
    descriptionVi:
      "Bài luyện ngắn 5 câu (2 Nghe, 2 Đọc, 1 Viết tự luận chờ chấm) định dạng Goethe-Zertifikat B1, không phải đề thi đủ độ dài chính thức.",
    durationMinutes: 25,
    passingScore: 60,
    totalScore: 100,
    isPublished: true,
    isPro: true,
    materialOrigin: "official_specification",
    disclaimerVi:
      "Đề thi mô phỏng theo chuẩn quy cách Viện Goethe dành cho thí sinh chuẩn bị thi B1 du học Đức. Bản quyền câu hỏi thuộc về ChMany.",
    sections: [
      {
        id: "sec_de_hoeren_b1",
        examinationId: "exam_goethe_b1_mock",
        titleVi: "Phần 1: Nghe hiểu hội thoại B1 (Hören - 30 phút)",
        skill: "listening",
        durationMinutes: 30,
        sectionOrder: 1,
        weightPercentage: 35.0,
        questions: [
          { ...SEED_QUESTIONS[10], points: 20.0, orderIndex: 1 },
          { ...SEED_QUESTIONS[6], points: 15.0, orderIndex: 2 },
        ],
      },
      {
        id: "sec_de_lesen_b1",
        examinationId: "exam_goethe_b1_mock",
        titleVi: "Phần 2: Đọc hiểu văn bản & Ngữ pháp (Lesen - 40 phút)",
        skill: "reading",
        durationMinutes: 40,
        sectionOrder: 2,
        weightPercentage: 40.0,
        questions: [
          { ...SEED_QUESTIONS[20], points: 20.0, orderIndex: 1 },
          { ...SEED_QUESTIONS[19], points: 20.0, orderIndex: 2 },
        ],
      },
      {
        id: "sec_de_schreiben_b1",
        examinationId: "exam_goethe_b1_mock",
        titleVi: "Phần 3: Viết thư bày tỏ quan điểm (Schreiben - 20 phút)",
        skill: "writing",
        durationMinutes: 20,
        sectionOrder: 3,
        weightPercentage: 25.0,
        questions: [
          {
            id: "q_de_writing_b1",
            languageCode: "de",
            levelCode: "B1",
            skill: "writing",
            questionType: "short_response",
            difficulty: "hard",
            promptVi: "Bạn nhận được email từ một trường đào tạo nghề tại Đức mời phỏng vấn. Hãy viết thư hồi âm (khoảng 80 từ):",
            passageText: "Gợi ý: 1. Cảm ơn vì lời mời; 2. Xác nhận thời gian tham dự; 3. Hỏi thêm về các giấy tờ cần mang theo.",
            correctAnswer: { rubric: "Rubric B1 Schreiben: Hoàn thành đủ 3 ý, cấu trúc câu phức (weil, dass, obwohl), chia động từ và thể bị động chính xác." },
            defaultPoints: 25.0,
            tags: ["Writing", "Email", "B1"],
            isPublished: true,
            materialOrigin: "official_specification",
            points: 25.0,
            orderIndex: 1,
          },
        ],
      },
    ],
  },

  // 7. telc Deutsch B2 / TestDaF (Pro)
  {
    id: "exam_telc_b2_mock",
    languageCode: "de",
    examFramework: "telc",
    levelCode: "B2",
    title: "Bài luyện ngắn telc Deutsch B2 (4 câu: Nghe & Đọc)",
    descriptionVi:
      "Bài luyện ngắn 4 câu (2 Nghe, 2 Đọc học thuật & ngữ pháp B2) chấm điểm tự động ngay trên máy chủ.",
    durationMinutes: 20,
    passingScore: 60,
    totalScore: 100,
    isPublished: true,
    isPro: true,
    materialOrigin: "official_specification",
    disclaimerVi:
      "Mô phỏng quy cách telc Deutsch B2 quốc tế, hỗ trợ kiểm tra chuyên sâu các cấu trúc ngữ pháp học thuật điểm cao.",
    sections: [
      {
        id: "sec_de_hoeren_b2",
        examinationId: "exam_telc_b2_mock",
        titleVi: "Phần 1: Nghe hiểu hội thảo & thời sự (Hören - 30 phút)",
        skill: "listening",
        durationMinutes: 30,
        sectionOrder: 1,
        weightPercentage: 35.0,
        questions: [
          { ...SEED_QUESTIONS[10], points: 20.0, orderIndex: 1 },
          { ...SEED_QUESTIONS[6], points: 15.0, orderIndex: 2 },
        ],
      },
      {
        id: "sec_de_lesen_b2",
        examinationId: "exam_telc_b2_mock",
        titleVi: "Phần 2: Đọc hiểu học thuật & Sprachbausteine (Lesen - 60 phút)",
        skill: "reading",
        durationMinutes: 60,
        sectionOrder: 2,
        weightPercentage: 65.0,
        questions: [
          { ...SEED_QUESTIONS[21], points: 30.0, orderIndex: 1 },
          { ...SEED_QUESTIONS[20], points: 35.0, orderIndex: 2 },
        ],
      },
    ],
  },

  // 8. Chinese HSK 3 Mock Examination (Pro)
  {
    id: "exam_hsk3_mock",
    languageCode: "zh",
    examFramework: "hsk_legacy",
    levelCode: "HSK 3",
    title: "Bản nháp chưa phát hành - HSK 3 (cần biên tập)",
    descriptionVi:
      "Chưa sẵn sàng cho học viên: số lượng câu và cấp độ câu hỏi hiện không khớp với mô tả. Cần biên tập và thẩm định trước khi phát hành.",
    durationMinutes: 70,
    passingScore: 180,
    totalScore: 300,
    isPublished: false,
    isPro: true,
    materialOrigin: "official_specification",
    disclaimerVi:
      "Bản nháp nội bộ; không được hiển thị cho học viên trước khi hoàn tất biên tập và thẩm định.",
    sections: [
      {
        id: "sec_zh_listen_hsk3",
        examinationId: "exam_hsk3_mock",
        titleVi: "Phần 1: Nghe hiểu HSK 3 (听力部分 - 40 câu)",
        skill: "listening",
        durationMinutes: 30,
        sectionOrder: 1,
        weightPercentage: 33.3,
        questions: [
          { ...SEED_QUESTIONS[12], points: 50.0, orderIndex: 1 },
          { ...SEED_QUESTIONS[16], points: 50.0, orderIndex: 2 },
        ],
      },
      {
        id: "sec_zh_reading_hsk3",
        examinationId: "exam_hsk3_mock",
        titleVi: "Phần 2: Đọc hiểu HSK 3 (阅读部分 - 30 câu)",
        skill: "reading",
        durationMinutes: 30,
        sectionOrder: 2,
        weightPercentage: 33.3,
        questions: [
          { ...SEED_QUESTIONS[22], points: 50.0, orderIndex: 1 },
          { ...SEED_QUESTIONS[15], points: 50.0, orderIndex: 2 },
        ],
      },
      {
        id: "sec_zh_writing_hsk3",
        examinationId: "exam_hsk3_mock",
        titleVi: "Phần 3: Viết câu hoàn chỉnh (书写部分 - 10 câu)",
        skill: "writing",
        durationMinutes: 10,
        sectionOrder: 3,
        weightPercentage: 33.4,
        questions: [
          { ...SEED_QUESTIONS[22], points: 100.0, orderIndex: 1 },
        ],
      },
    ],
  },

  // 9. Chinese HSK 4 Mock Examination (Pro)
  {
    id: "exam_hsk4_mock",
    languageCode: "zh",
    examFramework: "hsk_legacy",
    levelCode: "HSK 4",
    title: "Bản nháp chưa phát hành - HSK 4 (cần biên tập)",
    descriptionVi:
      "Chưa sẵn sàng cho học viên: số lượng câu và cấp độ câu hỏi hiện không khớp với mô tả. Cần biên tập và thẩm định trước khi phát hành.",
    durationMinutes: 85,
    passingScore: 180,
    totalScore: 300,
    isPublished: false,
    isPro: true,
    materialOrigin: "official_specification",
    disclaimerVi:
      "Bản nháp nội bộ; không được hiển thị cho học viên trước khi hoàn tất biên tập và thẩm định.",
    sections: [
      {
        id: "sec_zh_listen_hsk4",
        examinationId: "exam_hsk4_mock",
        titleVi: "Phần 1: Nghe hiểu HSK 4 (听力部分 - 45 câu)",
        skill: "listening",
        durationMinutes: 30,
        sectionOrder: 1,
        weightPercentage: 33.3,
        questions: [
          { ...SEED_QUESTIONS[12], points: 50.0, orderIndex: 1 },
          { ...SEED_QUESTIONS[16], points: 50.0, orderIndex: 2 },
        ],
      },
      {
        id: "sec_zh_reading_hsk4",
        examinationId: "exam_hsk4_mock",
        titleVi: "Phần 2: Đọc hiểu văn bản xã hội (阅读部分 - 40 câu)",
        skill: "reading",
        durationMinutes: 40,
        sectionOrder: 2,
        weightPercentage: 33.3,
        questions: [
          { ...SEED_QUESTIONS[23], points: 50.0, orderIndex: 1 },
          { ...SEED_QUESTIONS[15], points: 50.0, orderIndex: 2 },
        ],
      },
      {
        id: "sec_zh_writing_hsk4",
        examinationId: "exam_hsk4_mock",
        titleVi: "Phần 3: Viết & Sắp xếp câu (书写部分 - 15 câu)",
        skill: "writing",
        durationMinutes: 15,
        sectionOrder: 3,
        weightPercentage: 33.4,
        questions: [
          { ...SEED_QUESTIONS[23], points: 100.0, orderIndex: 1 },
        ],
      },
    ],
  },

  // 10. Chinese TOCFL Band B (Level 3-4) Mock Examination (Pro)
  {
    id: "exam_tocfl_band_b_mock",
    languageCode: "zh",
    examFramework: "tocfl",
    levelCode: "Band B (Level 3-4)",
    title: "Bài luyện ngắn TOCFL Band B (3 câu) - Chữ Phồn Thể",
    descriptionVi:
      "Bài luyện ngắn 3 câu (1 Nghe, 2 Đọc học thuật chữ Phồn thể) theo chủ đề du học và đại học Đài Loan.",
    durationMinutes: 15,
    passingScore: 60,
    totalScore: 100,
    isPublished: true,
    isPro: true,
    materialOrigin: "official_specification",
    disclaimerVi:
      "Mô phỏng định dạng TOCFL Band B chính quy (SC-TOP) với các chủ đề du học, tuyển sinh và đời sống học thuật tại các trường Đại học Đài Loan.",
    sections: [
      {
        id: "sec_tocfl_b_listen",
        examinationId: "exam_tocfl_band_b_mock",
        titleVi: "Phần 1: Nghe hiểu đối thoại học thuật (聽力測驗 - 35 phút)",
        skill: "listening",
        durationMinutes: 35,
        sectionOrder: 1,
        weightPercentage: 50.0,
        questions: [
          { ...SEED_QUESTIONS[18], points: 50.0, orderIndex: 1 },
        ],
      },
      {
        id: "sec_tocfl_b_reading",
        examinationId: "exam_tocfl_band_b_mock",
        titleVi: "Phần 2: Đọc hiểu thông báo & Chuyên đề (閱讀測驗 - 45 phút)",
        skill: "reading",
        durationMinutes: 45,
        sectionOrder: 2,
        weightPercentage: 50.0,
        questions: [
          { ...SEED_QUESTIONS[24], points: 30.0, orderIndex: 1 },
          { ...SEED_QUESTIONS[17], points: 20.0, orderIndex: 2 },
        ],
      },
    ],
  },
];
