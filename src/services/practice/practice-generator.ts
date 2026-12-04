import {
  SEED_VOCABULARY,
  SEED_GRAMMAR,
  SEED_QUESTIONS,
  SEED_LESSONS,
} from "@/lib/db/seed-data";
import { ALL_CENTRAL_PUBLISHED_VOCABULARY } from "@/lib/db/central-vocabulary-data";
import { PHASE2_EXPANSION_LESSONS } from "@/lib/db/phase2-curriculum-data";
import { inferVocabularyDifficultyTier } from "@/lib/vocabulary/vocab-quality-validator";
import type { LanguageCode, VocabularyDifficultyTier, VocabularyItem } from "@/types";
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

function getUnifiedPracticeVocabulary(language: LanguageCode): VocabularyItem[] {
  const seen = new Set<string>();
  const merged: VocabularyItem[] = [];
  for (const item of [...ALL_CENTRAL_PUBLISHED_VOCABULARY, ...SEED_VOCABULARY]) {
    if (item.languageCode !== language || item.isPublished === false) continue;
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    merged.push({
      ...item,
      difficultyTier: inferVocabularyDifficultyTier(item),
    });
  }
  return merged;
}

export function getAvailablePracticeTopics(
  language: LanguageCode,
  levelCode?: string
): { topic: string; count: number }[] {
  const counts = new Map<string, number>();
  const vocab = getUnifiedPracticeVocabulary(language);
  for (const v of vocab) {
    if (levelCode && levelCode !== "all" && !matchesLevel(v.levelCode, levelCode)) continue;
    const topic = v.topic?.trim();
    if (!topic) continue;
    counts.set(topic, (counts.get(topic) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic, "vi"));
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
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

function tokenizeSentence(sentence: string, language: LanguageCode): string[] {
  const cleaned = sentence.replace(/[.,!?;。，！？]/g, "").trim();
  if (language === "zh") {
    const chars = Array.from(cleaned.replace(/\s+/g, ""));
    // Group into natural 1-2 character tiles so sentences are fun to assemble
    const tiles: string[] = [];
    let i = 0;
    while (i < chars.length) {
      if (i + 1 < chars.length && tiles.length < 5 && chars.length > 4) {
        tiles.push(chars[i] + chars[i + 1]);
        i += 2;
      } else {
        tiles.push(chars[i]);
        i += 1;
      }
    }
    return tiles;
  }
  return cleaned.split(/\s+/).filter(Boolean);
}

function matchesLevel(itemLevel: string | undefined, targetLevel: string): boolean {
  if (!targetLevel || targetLevel === "all") return true;
  if (!itemLevel) return true;
  const a = itemLevel.toUpperCase().trim().replace(/^HSK\s*/i, "");
  const b = targetLevel.toUpperCase().trim().replace(/^HSK\s*/i, "");
  return a === b || a.startsWith(b) || b.startsWith(a);
}

export function generatePracticeSession(params: {
  language: LanguageCode;
  levelCode: string;
  mode: PracticeExerciseMode;
  count: number;
  topic?: string;
  skill?: PracticeSkillFilter;
  difficulty?: VocabularyDifficultyTier | "all";
  prioritizeTopics?: string[];
}): GeneratedPracticeItem[] {
  const { language, levelCode, mode, count, topic, skill = "all", difficulty = "all", prioritizeTopics = [] } = params;

  const allLangVocab = getUnifiedPracticeVocabulary(language);
  let filteredVocab = allLangVocab.filter((v) => matchesLevel(v.levelCode, levelCode));
  if (topic && topic !== "all") {
    const topicMatched = filteredVocab.filter(
      (v) => (v.topic || "").trim().toLowerCase() === topic.trim().toLowerCase()
    );
    if (topicMatched.length >= 3) {
      filteredVocab = topicMatched;
    } else {
      const allTopicMatched = allLangVocab.filter(
        (v) => (v.topic || "").trim().toLowerCase() === topic.trim().toLowerCase()
      );
      if (allTopicMatched.length >= 3) filteredVocab = allTopicMatched;
    }
  }
  if (difficulty && difficulty !== "all") {
    const diffMatched = filteredVocab.filter((v) => inferVocabularyDifficultyTier(v) === difficulty);
    if (diffMatched.length >= 4) {
      filteredVocab = diffMatched;
    }
  }
  if (prioritizeTopics.length > 0) {
    const weakSet = new Set(prioritizeTopics.map((t) => t.toLowerCase()));
    const weakMatched = filteredVocab.filter((v) => weakSet.has((v.topic || "").toLowerCase()));
    if (weakMatched.length >= 3) {
      const rest = filteredVocab.filter((v) => !weakSet.has((v.topic || "").toLowerCase()));
      filteredVocab = [...weakMatched, ...rest];
    }
  }
  const vocabPool = filteredVocab.length >= 4 ? filteredVocab : allLangVocab;

  const allLangGrammar = SEED_GRAMMAR.filter((g) => g.languageCode === language);
  const levelGrammar = allLangGrammar.filter((g) => matchesLevel(g.levelCode, levelCode));
  const grammarPool = levelGrammar.length >= 2 ? levelGrammar : allLangGrammar;

  const allLangQuestions = SEED_QUESTIONS.filter((q) => q.languageCode === language);
  const levelQuestions = allLangQuestions.filter((q) => matchesLevel(q.levelCode, levelCode));
  const questionPool = levelQuestions.length >= 3 ? levelQuestions : allLangQuestions;

  const langLessons = [...SEED_LESSONS, ...PHASE2_EXPANSION_LESSONS].filter(
    (l) => l.languageCode === language || l.id.includes(language === "de" ? "_de_" : "_zh_")
  );

  const candidates: GeneratedPracticeItem[] = [];

  // 1. Vocabulary recognition
  const makeVocabRecognition = () => {
    const picked = shuffle(vocabPool).slice(0, count + 2);
    picked.forEach((v, idx) => {
      const distractors = shuffle(
        vocabPool.filter((other) => other.id !== v.id && other.translationVi !== v.translationVi)
      )
        .slice(0, 3)
        .map((d) => d.translationVi);
      if (distractors.length < 3) return;
      const options = shuffle([v.translationVi, ...distractors]);
      candidates.push({
        id: `prac_vr_${v.id}_${idx}`,
        mode: "vocab_recognition",
        skill: "vocabulary",
        topicLabel: v.topic || "Từ vựng trọng tâm",
        promptVi: `Chọn nghĩa tiếng Việt đúng của từ "${v.word}"${
          v.zhPinyin ? ` (${v.zhPinyin})` : v.pronunciation ? ` (${v.pronunciation})` : ""
        }:`,
        audioText: v.word,
        inputType: "choice",
        options,
        correctAnswer: v.translationVi,
        explanationVi: `"${v.word}" có nghĩa là "${v.translationVi}".${
          v.exampleSentence ? ` Ví dụ: ${v.exampleSentence} (${v.exampleTranslationVi || ""})` : ""
        }`,
      });
    });
  };

  // 2. Fill in the blank (from vocab with examples)
  const makeFillInBlank = () => {
    const withEx = shuffle(
      vocabPool.filter((v) => v.exampleSentence && v.exampleSentence.length > 6)
    ).slice(0, count + 2);
    withEx.forEach((v, idx) => {
      const baseWord = v.word.replace(/^(der|die|das)\s+/i, "").trim();
      const sentence = v.exampleSentence!;
      const masked = sentence.includes(baseWord)
        ? sentence.replace(baseWord, "_____")
        : `${sentence} (Từ cần điền: _____)`;
      candidates.push({
        id: `prac_fb_${v.id}_${idx}`,
        mode: "fill_in_blank",
        skill: "vocabulary",
        topicLabel: v.topic || "Điền từ ngữ cảnh",
        promptVi: `Điền từ còn thiếu vào chỗ trống để hoàn thiện câu (Nghĩa: "${
          v.exampleTranslationVi || v.translationVi
        }"):`,
        passageText: masked,
        audioText: sentence,
        inputType: "text",
        correctAnswer: baseWord,
        acceptedAnswers: [v.word, baseWord],
        explanationVi: `Từ cần điền là "${v.word}" (${v.translationVi}). Câu hoàn chỉnh: "${sentence}".`,
      });
    });
  };

  // 3. Sentence order & 10. Sentence construction
  const makeSentenceTiles = (targetMode: "sentence_order" | "sentence_construction") => {
    const withEx = shuffle(
      vocabPool.filter((v) => v.exampleSentence && v.exampleTranslationVi)
    ).slice(0, count + 2);
    withEx.forEach((v, idx) => {
      const sentence = v.exampleSentence!.replace(/[.,!?;。，！？]+$/g, "").trim();
      const tiles = tokenizeSentence(sentence, language);
      if (tiles.length < 3) return;
      candidates.push({
        id: `prac_${targetMode}_${v.id}_${idx}`,
        mode: targetMode,
        skill: targetMode === "sentence_order" ? "grammar" : "writing",
        topicLabel: v.topic || "Cấu trúc câu",
        promptVi:
          targetMode === "sentence_order"
            ? `Sắp xếp các từ sau thành câu ${language === "de" ? "tiếng Đức" : "tiếng Trung"} đúng ngữ pháp (Nghĩa: "${v.exampleTranslationVi}"):`
            : `Ghép các cụm từ dưới đây để đặt câu diễn đạt: "${v.exampleTranslationVi}"`,
        audioText: v.exampleSentence,
        inputType: "tiles",
        tiles: shuffle(tiles),
        correctAnswer: language === "zh" ? tiles.join("") : tiles.join(" "),
        acceptedAnswers: [sentence, tiles.join(" "), tiles.join("")],
        explanationVi: `Câu chuẩn là: "${v.exampleSentence}" — Nghĩa: "${v.exampleTranslationVi}".`,
      });
    });
  };

  // 4. Listening dictation
  const makeListeningDictation = () => {
    const withEx = shuffle(
      vocabPool.filter((v) => v.exampleSentence && v.exampleSentence.length <= 65)
    ).slice(0, count + 2);
    withEx.forEach((v, idx) => {
      const sentence = v.exampleSentence!.trim();
      candidates.push({
        id: `prac_ld_${v.id}_${idx}`,
        mode: "listening_dictation",
        skill: "listening",
        topicLabel: "Nghe chép chính tả",
        promptVi: `Bấm nghe âm thanh và gõ lại chính xác câu ${
          language === "de" ? "tiếng Đức" : "tiếng Trung"
        } bạn nghe được:`,
        audioText: sentence,
        inputType: "text",
        correctAnswer: sentence,
        acceptedAnswers: [sentence, v.word],
        explanationVi: `Nội dung chuẩn: "${sentence}" — Nghĩa tiếng Việt: "${
          v.exampleTranslationVi || v.translationVi
        }".`,
      });
    });
  };

  // 5. Dialogue order (from lesson dialogue blocks)
  const makeDialogueOrder = () => {
    const dialogueBlocks: { lessonTitle: string; lines: { speaker: string; text: string; translationVi: string }[] }[] = [];
    for (const l of langLessons) {
      for (const b of l.blocks || []) {
        if (b.blockType === "dialogue" && Array.isArray(b.content?.lines) && b.content.lines.length >= 3) {
          dialogueBlocks.push({
            lessonTitle: l.titleVi,
            lines: b.content.lines.slice(0, 4),
          });
        }
      }
    }
    shuffle(dialogueBlocks)
      .slice(0, count + 1)
      .forEach((d, idx) => {
        const orderedLines = d.lines.map((line) => `${line.speaker}: ${line.text}`);
        candidates.push({
          id: `prac_do_${idx}`,
          mode: "dialogue_order",
          skill: "reading",
          topicLabel: `Hội thoại · ${d.lessonTitle}`,
          promptVi: "Sắp xếp các lượt thoại sau theo đúng trình tự tự nhiên của cuộc hội thoại:",
          inputType: "tiles",
          tiles: shuffle(orderedLines),
          correctAnswer: orderedLines.join(" | "),
          acceptedAnswers: [orderedLines.join(" "), orderedLines.join(" | ")],
          explanationVi: `Trình tự chuẩn:\n${d.lines
            .map((l, i) => `${i + 1}. ${l.speaker}: ${l.text} (${l.translationVi})`)
            .join(" · ")}`,
        });
      });
  };

  // 6. Reading cloze & comprehension
  const makeReadingCloze = () => {
    const readingQs = shuffle(
      questionPool.filter((q) => q.skill === "reading" && q.passageText && Array.isArray(q.options))
    );
    readingQs.slice(0, count + 2).forEach((q, idx) => {
      const opts = (q.options as { id?: string; text?: string }[] | string[]).map((o) =>
        typeof o === "string" ? o : o.text || o.id || ""
      );
      const ansText =
        typeof q.correctAnswer === "string"
          ? (() => {
              const found = (q.options as { id?: string; text?: string }[]).find(
                (o) => typeof o !== "string" && o.id === q.correctAnswer
              );
              return found?.text || q.correctAnswer;
            })()
          : String(q.correctAnswer);

      candidates.push({
        id: `prac_rc_${q.id}_${idx}`,
        mode: "reading_cloze",
        skill: "reading",
        topicLabel: "Đọc hiểu thực tế",
        promptVi: q.promptVi,
        passageText: q.passageText,
        inputType: "choice",
        options: opts.filter(Boolean),
        correctAnswer: ansText,
        explanationVi: q.explanationVi || `Đáp án đúng là: ${ansText}.`,
      });
    });
  };

  // 7. Translation (Vietnamese -> Target language)
  const makeTranslation = () => {
    const withEx = shuffle(
      vocabPool.filter((v) => v.exampleSentence && v.exampleTranslationVi)
    ).slice(0, count + 2);
    withEx.forEach((v, idx) => {
      const distractors = shuffle(
        vocabPool.filter((o) => o.id !== v.id && o.exampleSentence && o.exampleSentence !== v.exampleSentence)
      )
        .slice(0, 3)
        .map((o) => o.exampleSentence!);
      if (distractors.length < 3) return;
      candidates.push({
        id: `prac_tr_${v.id}_${idx}`,
        mode: "translation",
        skill: "writing",
        topicLabel: v.topic || "Dịch câu ứng dụng",
        promptVi: `Chọn bản dịch ${language === "de" ? "tiếng Đức" : "tiếng Trung"} chuẩn nhất cho câu: "${
          v.exampleTranslationVi
        }"`,
        inputType: "choice",
        options: shuffle([v.exampleSentence!, ...distractors]),
        correctAnswer: v.exampleSentence!,
        explanationVi: `Bản dịch chuẩn: "${v.exampleSentence}" (từ khóa: ${v.word} = ${v.translationVi}).`,
      });
    });
  };

  // 8. Grammar choice
  const makeGrammarChoice = () => {
    const withPractice = shuffle(grammarPool.filter((g) => g.practiceItem));
    withPractice.slice(0, count + 2).forEach((g, idx) => {
      const p = g.practiceItem!;
      candidates.push({
        id: `prac_gr_${g.id}_${idx}`,
        mode: "grammar_choice",
        skill: "grammar",
        topicLabel: g.titleVi,
        promptVi: `[${g.levelCode}] ${p.prompt}`,
        inputType: "choice",
        options: p.options,
        correctAnswer: p.answer,
        explanationVi: `${p.explanation}${g.formula ? ` · Công thức: ${g.formula}` : ""}`,
      });
    });

    // Supplement with grammar questions from SEED_QUESTIONS
    const gramQs = shuffle(
      questionPool.filter((q) => q.skill === "grammar" && Array.isArray(q.options))
    );
    gramQs.slice(0, count).forEach((q, idx) => {
      const opts = (q.options as { id?: string; text?: string }[] | string[]).map((o) =>
        typeof o === "string" ? o : o.text || o.id || ""
      );
      const ansText =
        typeof q.correctAnswer === "string"
          ? (() => {
              const found = (q.options as { id?: string; text?: string }[]).find(
                (o) => typeof o !== "string" && o.id === q.correctAnswer
              );
              return found?.text || q.correctAnswer;
            })()
          : String(q.correctAnswer);

      candidates.push({
        id: `prac_gq_${q.id}_${idx}`,
        mode: "grammar_choice",
        skill: "grammar",
        topicLabel: "Ngữ pháp ứng dụng",
        promptVi: q.promptVi,
        inputType: "choice",
        options: opts.filter(Boolean),
        correctAnswer: ansText,
        explanationVi: q.explanationVi || `Đáp án đúng là: ${ansText}.`,
      });
    });
  };

  // 9. Listening comprehension
  const makeListeningComprehension = () => {
    const listenQs = shuffle(
      questionPool.filter((q) => q.skill === "listening" && q.passageText && Array.isArray(q.options))
    );
    listenQs.slice(0, count).forEach((q, idx) => {
      const opts = (q.options as { id?: string; text?: string }[] | string[]).map((o) =>
        typeof o === "string" ? o : o.text || o.id || ""
      );
      const ansText =
        typeof q.correctAnswer === "string"
          ? (() => {
              const found = (q.options as { id?: string; text?: string }[]).find(
                (o) => typeof o !== "string" && o.id === q.correctAnswer
              );
              return found?.text || q.correctAnswer;
            })()
          : String(q.correctAnswer);

      candidates.push({
        id: `prac_lc_${q.id}_${idx}`,
        mode: "listening_comprehension",
        skill: "listening",
        topicLabel: "Nghe hiểu tình huống",
        promptVi: q.promptVi,
        audioText: q.passageText,
        inputType: "choice",
        options: opts.filter(Boolean),
        correctAnswer: ansText,
        explanationVi: `${q.explanationVi || ""} (Nội dung nghe: "${q.passageText}")`,
      });
    });

    // Supplement with audio-to-meaning from vocabPool
    shuffle(vocabPool)
      .slice(0, count)
      .forEach((v, idx) => {
        const distractors = shuffle(
          vocabPool.filter((o) => o.id !== v.id && o.translationVi !== v.translationVi)
        )
          .slice(0, 3)
          .map((o) => o.translationVi);
        if (distractors.length < 3) return;
        candidates.push({
          id: `prac_lcv_${v.id}_${idx}`,
          mode: "listening_comprehension",
          skill: "listening",
          topicLabel: "Nghe nhận diện nghĩa",
          promptVi: "Bấm nút nghe âm thanh và chọn đúng nghĩa tiếng Việt của câu/từ vừa nghe:",
          audioText: v.exampleSentence || v.word,
          inputType: "choice",
          options: shuffle([v.exampleTranslationVi || v.translationVi, ...distractors]),
          correctAnswer: v.exampleTranslationVi || v.translationVi,
          explanationVi: `Bạn vừa nghe: "${v.exampleSentence || v.word}" → Nghĩa: "${
            v.exampleTranslationVi || v.translationVi
          }".`,
        });
      });
  };

  // 11. True / False (Richtig / Falsch)
  const makeTrueFalse = () => {
    const picked = shuffle(vocabPool).slice(0, count + 2);
    picked.forEach((v, idx) => {
      const isTrueStatement = idx % 2 === 0;
      let shownMeaning = v.translationVi;
      if (!isTrueStatement) {
        const fake = shuffle(
          allLangVocab.filter((o) => o.id !== v.id && o.translationVi !== v.translationVi)
        )[0];
        if (!fake) return;
        shownMeaning = fake.translationVi;
      }
      const correctLabel = isTrueStatement ? "Đúng" : "Sai";
      candidates.push({
        id: `prac_tf_${v.id}_${idx}`,
        mode: "true_false",
        skill: "reading",
        difficultyTier: inferVocabularyDifficultyTier(v),
        levelCode: v.levelCode,
        topicLabel: v.topic || "Đúng / Sai",
        promptVi: `Nhận định sau Đúng hay Sai? "${v.word}"${
          v.zhPinyin ? ` (${v.zhPinyin})` : v.pronunciation ? ` (${v.pronunciation})` : ""
        } có nghĩa là "${shownMeaning}".`,
        passageText: v.exampleSentence ? `Ví dụ: ${v.exampleSentence}` : undefined,
        audioText: v.word,
        inputType: "choice",
        options: ["Đúng", "Sai"],
        correctAnswer: correctLabel,
        explanationVi: isTrueStatement
          ? `Chính xác! "${v.word}" nghĩa là "${v.translationVi}".`
          : `Sai! "${v.word}" thực tế có nghĩa là "${v.translationVi}", không phải "${shownMeaning}".`,
      });
    });
  };

  // 12. Vocabulary Matching (Pair matching with context)
  const makeVocabMatching = () => {
    const picked = shuffle(vocabPool).slice(0, count + 2);
    picked.forEach((v, idx) => {
      const distractors = shuffle(
        allLangVocab.filter((o) => o.id !== v.id && o.word !== v.word && o.translationVi !== v.translationVi)
      ).slice(0, 3);
      if (distractors.length < 3) return;
      const targetWordFormatted = `${v.word}${v.zhPinyin ? ` (${v.zhPinyin})` : v.pronunciationIpa ? ` ${v.pronunciationIpa}` : ""}`;
      const options = shuffle([
        targetWordFormatted,
        ...distractors.map(
          (d) =>
            `${d.word}${d.zhPinyin ? ` (${d.zhPinyin})` : d.pronunciationIpa ? ` ${d.pronunciationIpa}` : ""}`
        ),
      ]);
      candidates.push({
        id: `prac_vm_${v.id}_${idx}`,
        mode: "vocab_matching",
        skill: "vocabulary",
        difficultyTier: inferVocabularyDifficultyTier(v),
        levelCode: v.levelCode,
        topicLabel: v.topic || "Ghép từ với nghĩa",
        promptVi: `Ghép nghĩa tiếng Việt "${v.translationVi}" với từ ${
          language === "de" ? "tiếng Đức" : "tiếng Trung"
        } tương ứng:`,
        audioText: v.word,
        inputType: "choice",
        options,
        correctAnswer: targetWordFormatted,
        explanationVi: `"${v.translationVi}" ghép đúng với ${targetWordFormatted}.${
          v.exampleSentence ? ` Ví dụ: ${v.exampleSentence}` : ""
        }`,
      });
    });
  };

  if (mode === "mixed") {
    if (skill === "all" || skill === "vocabulary") {
      makeVocabRecognition();
      makeVocabMatching();
      makeFillInBlank();
    }
    if (skill === "all" || skill === "grammar") {
      makeGrammarChoice();
      makeSentenceTiles("sentence_order");
    }
    if (skill === "all" || skill === "listening") {
      makeListeningComprehension();
      if (skill === "listening") makeListeningDictation();
    }
    if (skill === "all" || skill === "writing") {
      makeTranslation();
      if (skill === "writing") makeSentenceTiles("sentence_construction");
    }
    if (skill === "all" || skill === "reading") {
      makeReadingCloze();
      makeTrueFalse();
    }
  } else if (mode === "vocab_recognition") {
    makeVocabRecognition();
  } else if (mode === "vocab_matching") {
    makeVocabMatching();
  } else if (mode === "true_false") {
    makeTrueFalse();
  } else if (mode === "fill_in_blank") {
    makeFillInBlank();
  } else if (mode === "sentence_order") {
    makeSentenceTiles("sentence_order");
  } else if (mode === "sentence_construction") {
    makeSentenceTiles("sentence_construction");
  } else if (mode === "listening_dictation") {
    makeListeningDictation();
  } else if (mode === "dialogue_order") {
    makeDialogueOrder();
  } else if (mode === "reading_cloze") {
    makeReadingCloze();
    makeTrueFalse();
  } else if (mode === "translation") {
    makeTranslation();
  } else if (mode === "grammar_choice") {
    makeGrammarChoice();
  } else if (mode === "listening_comprehension") {
    makeListeningComprehension();
  }

  return shuffle(candidates)
    .slice(0, count)
    .map((item) => ({ ...item, languageCode: item.languageCode ?? language }));
}
