import type { LanguageCode, VocabularyDifficultyTier } from "@/types";
import { validateSentenceOrderAnswer } from "@/lib/grammar/german-word-order";

export type PracticeExerciseMode =
  | "mixed"
  | "sentence_order"
  | "fill_in_blank"
  | "listening_dictation"
  | "dialogue_order"
  | "reading_cloze"
  | "translation"
  | "vocab_recognition"
  | "grammar_choice"
  | "listening_comprehension"
  | "sentence_construction"
  | "true_false"
  | "vocab_matching";

export type PracticeSkillFilter =
  | "all"
  | "vocabulary"
  | "grammar"
  | "listening"
  | "reading"
  | "writing";

export interface PracticeModeMeta {
  id: PracticeExerciseMode;
  titleVi: string;
  descriptionVi: string;
  skill: "vocabulary" | "grammar" | "listening" | "reading" | "writing" | "mixed";
}

export const PRACTICE_MODES: PracticeModeMeta[] = [
  {
    id: "mixed",
    titleVi: "Luyện tập tổng hợp (Đa dạng)",
    descriptionVi: "Kết hợp ngẫu nhiên từ vựng, ngữ pháp, sắp xếp câu và nghe hiểu theo cấp độ.",
    skill: "mixed",
  },
  {
    id: "sentence_order",
    titleVi: "1. Sắp xếp từ thành câu",
    descriptionVi: "Ghép các mảnh từ lộn xộn thành câu chuẩn trật tự ngữ pháp (V2 / SVO).",
    skill: "grammar",
  },
  {
    id: "fill_in_blank",
    titleVi: "2. Điền từ vào chỗ trống",
    descriptionVi: "Gõ hoặc chọn từ thích hợp để hoàn chỉnh câu giao tiếp thực tế.",
    skill: "vocabulary",
  },
  {
    id: "listening_dictation",
    titleVi: "3. Nghe chép chính tả (Dictation)",
    descriptionVi: "Nghe câu mẫu tốc độ chuẩn/chậm và gõ lại chính xác nội dung nghe được.",
    skill: "listening",
  },
  {
    id: "dialogue_order",
    titleVi: "4. Sắp xếp đoạn hội thoại",
    descriptionVi: "Sắp xếp các lượt thoại theo đúng logic tình huống giao tiếp.",
    skill: "reading",
  },
  {
    id: "reading_cloze",
    titleVi: "5. Đọc hiểu & Cloze",
    descriptionVi: "Đọc đoạn văn ngắn thực tế và trả lời câu hỏi nắm ý chính.",
    skill: "reading",
  },
  {
    id: "translation",
    titleVi: "6. Dịch câu Việt → Ngoại ngữ",
    descriptionVi: "Chuyển đổi câu tiếng Việt sang tiếng Đức hoặc tiếng Trung chuẩn ngữ cảnh.",
    skill: "writing",
  },
  {
    id: "vocab_recognition",
    titleVi: "7. Nhận diện từ vựng & Quán từ / Pinyin",
    descriptionVi: "Kiểm tra nhanh nghĩa từ, giống der/die/das hoặc phiên âm Pinyin.",
    skill: "vocabulary",
  },
  {
    id: "grammar_choice",
    titleVi: "8. Bài tập ngữ pháp chuyên sâu",
    descriptionVi: "Vận dụng công thức ngữ pháp trọng điểm kèm giải thích tiếng Việt.",
    skill: "grammar",
  },
  {
    id: "listening_comprehension",
    titleVi: "9. Nghe hiểu chọn đáp án",
    descriptionVi: "Nghe câu/đoạn thoại và xác định chính xác ý nghĩa hoặc thông tin then chốt.",
    skill: "listening",
  },
  {
    id: "sentence_construction",
    titleVi: "10. Đặt câu theo gợi ý",
    descriptionVi: "Lắp ráp câu hoàn chỉnh từ các cụm từ cho sẵn theo ngữ cảnh tiếng Việt.",
    skill: "writing",
  },
  {
    id: "true_false",
    titleVi: "11. Đúng / Sai (Richtig / Falsch)",
    descriptionVi: "Kiểm tra nhanh độ chính xác của nghĩa từ, quán từ hoặc câu ví dụ thực tế.",
    skill: "reading",
  },
  {
    id: "vocab_matching",
    titleVi: "12. Ghép từ với nghĩa chuẩn",
    descriptionVi: "Liên kết nhanh từ vựng mục tiêu (kèm IPA/Pinyin) với định nghĩa tiếng Việt tương ứng.",
    skill: "vocabulary",
  },
];

export interface GeneratedPracticeItem {
  id: string;
  languageCode?: LanguageCode;
  difficultyTier?: VocabularyDifficultyTier;
  levelCode?: string;
  mode: Exclude<PracticeExerciseMode, "mixed">;
  skill: "vocabulary" | "grammar" | "listening" | "reading" | "writing";
  topicLabel: string;
  promptVi: string;
  passageText?: string;
  audioText?: string;
  inputType: "choice" | "text" | "tiles";
  options?: string[];
  tiles?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  explanationVi: string;
}

export function normalizePracticeAnswer(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFC")
    .replace(/[.,!?;:"'()—–\-。，！？、；：“”‘’（）]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function evaluatePracticeAnswer(item: GeneratedPracticeItem, userAnswer: string): boolean {
  const normUser = normalizePracticeAnswer(userAnswer);
  if (!normUser) return false;
  const accepted = [item.correctAnswer, ...(item.acceptedAnswers ?? [])].map(normalizePracticeAnswer);
  if (accepted.includes(normUser)) return true;

  if (
    (item.mode === "sentence_order" || item.mode === "sentence_construction") &&
    item.languageCode
  ) {
    const validation = validateSentenceOrderAnswer({
      studentAnswer: userAnswer,
      correctAnswer: item.correctAnswer,
      acceptedAnswers: item.acceptedAnswers,
      languageCode: item.languageCode,
    });
    if (validation.isCorrect) return true;
  }

  // For Chinese without spaces between characters
  const compactUser = normUser.replace(/\s+/g, "");
  return accepted.some((ans) => ans.replace(/\s+/g, "") === compactUser);
}
