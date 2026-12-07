import type { Examination, QuestionBankItem } from "@/types";
import { SEED_QUESTIONS } from "./questions";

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

