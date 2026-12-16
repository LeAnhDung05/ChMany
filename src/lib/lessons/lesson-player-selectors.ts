import type { Course, LanguageCode, Lesson, LessonBlock } from "@/types";

export type StudyMode = "all" | "focus" | "roleplay" | "mastery";

export interface DialogueLineItem {
  speaker: string;
  text: string;
  traditional?: string;
  pinyin?: string;
  translationVi: string;
  clozeWord?: string;
  clozeWordTraditional?: string;
}

export interface VocabRelatedWord {
  word: string;
  traditional?: string;
  pinyin?: string;
  meaningVi: string;
}

export interface VocabSpotlightWord {
  word: string;
  pronunciation?: string;
  simplified?: string;
  traditional?: string;
  translation: string;
  partOfSpeech?: string;
  article?: "der" | "die" | "das";
  plural?: string;
  collocations?: string[];
  memoryTipVi?: string;
  zhuyin?: string;
  tonePattern?: string;
  radicalBreakdownVi?: string;
  strokeCount?: number;
  relatedWords?: VocabRelatedWord[];
  taiwanVariant?: {
    word: string;
    pinyin?: string;
    noteVi: string;
  };
  example?: string;
  examplePinyin?: string;
  exampleTranslationVi?: string;
}

export interface KeyPhraseItem {
  native: string;
  traditional?: string;
  pronunciation?: string;
  meaningVi: string;
  contextTag: string;
  noteVi?: string;
}

export interface GrammarSlotToken {
  text: string;
  roleVi: string;
  highlight?: "verb" | "subject" | "time" | "object" | "particle";
}

export interface InteractiveGrammarVariant {
  id: string;
  labelVi: string;
  translationVi: string;
  noteVi: string;
  slots: GrammarSlotToken[];
}

export interface GrammarCommonMistake {
  tag?: string;
  wrong: string;
  right: string;
  explanationVi: string;
}

export interface PronunciationLabItem {
  soundLabel: string;
  ipaOrTone: string;
  difficultyTag: string;
  tipVi: string;
  examples: Array<{
    text: string;
    traditional?: string;
    pronunciation: string;
    meaningVi: string;
  }>;
  contrastPair?: {
    left: string;
    leftInfo: string;
    right: string;
    rightInfo: string;
  };
}

export interface RealLifeMissionSpec {
  scenarioTitle: string;
  partnerName: string;
  partnerRole: string;
  contextVi: string;
  tasks: string[];
  freeProductionPromptVi: string;
  expectedKeywords: string[];
  sampleResponseNative: string;
  sampleResponseTraditional?: string;
  sampleResponsePinyin?: string;
  sampleResponseVi: string;
  roleplayScenarioId?: string;
}

export interface FinalRecallCardSpec {
  id: string;
  promptVi: string;
  answerNative: string;
  traditional?: string;
  acceptedAnswers?: string[];
  pronunciation?: string;
  grammarNoteVi?: string;
}

export interface ReviewScheduleMilestone {
  interval: string;
  focusVi: string;
}

export interface GrammarTableRow {
  gender?: string;
  question?: string;
  article?: string;
  structure?: string;
  example?: string;
  plural?: string;
  note?: string;
}

export interface MasteryQuizItem {
  id: string;
  title: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanationVi: string;
}

export interface SiblingLessonRef {
  id: string;
  titleVi: string;
  orderIndex: number;
}

export type LessonLoadOutcome =
  | {
      status: "ready";
      lesson: Lesson;
      course: Course | null;
      siblingLessons: SiblingLessonRef[];
    }
  | {
      status: "pro_required";
      message: string;
    }
  | {
      status: "unauthorized";
      message: string;
    }
  | {
      status: "not_found";
      message: string;
    }
  | {
      status: "error";
      message: string;
    };

export function getBlockTypeLabelVi(blockType: LessonBlock["blockType"]): string {
  switch (blockType) {
    case "rich_text":
      return "Kiến thức cốt lõi";
    case "dialogue":
      return "Hội thoại tình huống";
    case "vocabulary_spotlight":
      return "Từ vựng trọng tâm";
    case "grammar_breakdown":
      return "Phân tích ngữ pháp";
    case "exercise_embed":
      return "Bài tập tương tác";
    case "audio":
      return "Luyện phát âm & Ngữ điệu";
    case "flashcard":
      return "Nhiệm vụ thực chiến & Tự nhớ";
    case "tip":
    default:
      return "Mẹo ghi nhớ";
  }
}

export function getBlockDisplayTitle(block: LessonBlock, index: number): string {
  const rawTitle =
    typeof block.content?.title === "string" ? block.content.title.trim() : "";
  return rawTitle || `${getBlockTypeLabelVi(block.blockType)} #${index + 1}`;
}

export function extractDialogueBlocks(blocks: LessonBlock[]): LessonBlock[] {
  return blocks.filter((b) => b.blockType === "dialogue");
}

export function extractDialogueSpeakers(dialogueBlocks: LessonBlock[]): string[] {
  const speakerSet = new Set<string>();
  for (const block of dialogueBlocks) {
    const lines = (block.content?.lines as DialogueLineItem[] | undefined) ?? [];
    for (const line of lines) {
      if (line.speaker?.trim()) {
        speakerSet.add(line.speaker.trim());
      }
    }
  }
  return Array.from(speakerSet);
}

export function extractVocabSpotlightWords(blocks: LessonBlock[]): VocabSpotlightWord[] {
  const list: VocabSpotlightWord[] = [];
  for (const block of blocks) {
    if (block.blockType !== "vocabulary_spotlight") continue;
    const words = (block.content?.words as VocabSpotlightWord[] | undefined) ?? [];
    for (const w of words) {
      if (w?.word) list.push(w);
    }
  }
  return list;
}

export function buildMasteryQuizItems(
  blocks: LessonBlock[],
  vocabWords: VocabSpotlightWord[]
): MasteryQuizItem[] {
  const items: MasteryQuizItem[] = [];

  blocks
    .filter((b) => b.blockType === "exercise_embed" && b.content?.questionType !== "sentence_builder")
    .forEach((b, idx) => {
      const promptText = String(b.content?.prompt || b.content?.question || "");
      const options = Array.isArray(b.content?.options) ? (b.content.options as string[]) : [];
      const correctAnswer = String(b.content?.correctAnswer || "");
      const explanationVi = String(b.content?.explanationVi || "");
      if (promptText && options.length > 0 && correctAnswer) {
        items.push({
          id: `ex_${b.id}_${idx}`,
          title: String(b.content?.title || `Câu hỏi bài tập #${idx + 1}`),
          prompt: promptText,
          options,
          correctAnswer,
          explanationVi,
        });
      }
    });

  if (vocabWords.length >= 2) {
    vocabWords.slice(0, 4).forEach((targetWord, idx) => {
      const distractors = vocabWords
        .filter((w) => w.word !== targetWord.word)
        .map((w) => w.translation)
        .filter((t, i, arr) => Boolean(t) && t !== targetWord.translation && arr.indexOf(t) === i)
        .slice(0, 3);

      const fallbackDistractors = [
        "tạm biệt / hẹn gặp lại",
        "nhà ga trung tâm",
        "hóa đơn thanh toán",
      ];
      for (const candidate of fallbackDistractors) {
        if (distractors.length >= 3) break;
        if (candidate !== targetWord.translation && !distractors.includes(candidate)) {
          distractors.push(candidate);
        }
      }

      const options = [...distractors];
      const insertPos = idx % (options.length + 1);
      options.splice(insertPos, 0, targetWord.translation);

      items.push({
        id: `voc_recall_${idx}_${targetWord.word}`,
        title: `Phản xạ từ vựng #${idx + 1}`,
        prompt: `Từ/cụm từ "${targetWord.word}" có nghĩa tiếng Việt chính xác là gì?`,
        options,
        correctAnswer: targetWord.translation,
        explanationVi: `"${targetWord.word}" nghĩa là "${targetWord.translation}".${
          targetWord.example ? ` Ví dụ: ${targetWord.example}` : ""
        }`,
      });
    });
  }

  return items;
}

export function resolveSiblingNavigation(
  siblingLessons: SiblingLessonRef[],
  currentLessonId: string
): {
  currentIndex: number;
  prevLesson: SiblingLessonRef | null;
  nextLesson: SiblingLessonRef | null;
} {
  const currentIndex = siblingLessons.findIndex((l) => l.id === currentLessonId);
  if (currentIndex < 0) {
    return { currentIndex: -1, prevLesson: null, nextLesson: null };
  }
  return {
    currentIndex,
    prevLesson: currentIndex > 0 ? siblingLessons[currentIndex - 1] : null,
    nextLesson:
      currentIndex < siblingLessons.length - 1 ? siblingLessons[currentIndex + 1] : null,
  };
}

export function computeLessonProgressStats(params: {
  blocks: LessonBlock[];
  completedBlockIds: Record<string, boolean>;
  isCompleted: boolean;
}): {
  completedBlocksCount: number;
  totalBlocksCount: number;
  progressPercent: number;
  highestCompletedIndex: number;
} {
  const { blocks, completedBlockIds, isCompleted } = params;
  const totalBlocksCount = blocks.length;
  if (isCompleted) {
    return {
      completedBlocksCount: totalBlocksCount,
      totalBlocksCount,
      progressPercent: 100,
      highestCompletedIndex: Math.max(0, totalBlocksCount - 1),
    };
  }

  let completedBlocksCount = 0;
  let highestCompletedIndex = 0;
  blocks.forEach((b, idx) => {
    if (completedBlockIds[b.id]) {
      completedBlocksCount += 1;
      highestCompletedIndex = idx;
    }
  });

  const progressPercent =
    totalBlocksCount > 0 ? Math.round((completedBlocksCount / totalBlocksCount) * 100) : 0;

  return {
    completedBlocksCount,
    totalBlocksCount,
    progressPercent,
    highestCompletedIndex,
  };
}

/**
 * Restores completed block checkboxes cleanly from persisted `completionPercent` / `lastBlockIndex`
 * when a learner resumes an in-progress lesson.
 */
export function hydrateCompletedBlocksFromProgress(
  blocks: LessonBlock[],
  detail: { isCompleted: boolean; completionPercent: number; lastBlockIndex: number } | null
): {
  completedMap: Record<string, boolean>;
  initialFocusIndex: number;
} {
  if (!detail || blocks.length === 0) {
    return { completedMap: {}, initialFocusIndex: 0 };
  }

  if (detail.isCompleted) {
    const allDone: Record<string, boolean> = {};
    for (const b of blocks) allDone[b.id] = true;
    return { completedMap: allDone, initialFocusIndex: 0 };
  }

  if (detail.completionPercent <= 0) {
    return { completedMap: {}, initialFocusIndex: 0 };
  }

  const inferredDoneCount = Math.min(
    blocks.length,
    Math.max(
      detail.lastBlockIndex >= 0 ? Math.min(blocks.length, detail.lastBlockIndex + 1) : 0,
      Math.round((detail.completionPercent / 100) * blocks.length)
    )
  );

  const completedMap: Record<string, boolean> = {};
  for (let i = 0; i < inferredDoneCount; i++) {
    completedMap[blocks[i].id] = true;
  }

  const initialFocusIndex = Math.min(
    Math.max(0, blocks.length - 1),
    inferredDoneCount < blocks.length ? inferredDoneCount : blocks.length - 1
  );

  return { completedMap, initialFocusIndex };
}

export function resolveLessonLanguage(
  lesson: Lesson | null,
  course: Course | null,
  fallback: LanguageCode
): LanguageCode {
  if (lesson?.languageCode === "de" || lesson?.languageCode === "zh") {
    return lesson.languageCode;
  }
  if (course?.languageCode === "de" || course?.languageCode === "zh") {
    return course.languageCode;
  }
  return fallback;
}
