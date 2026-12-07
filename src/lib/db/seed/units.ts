import type { CourseUnit } from "@/types";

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
