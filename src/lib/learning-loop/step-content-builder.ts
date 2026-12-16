import type { LanguageCode, Lesson, LessonBlock } from "@/types";
import { getBeginnerSteps, type BeginnerStep } from "@/lib/curriculum/beginner-path";
import { sceneFor } from "@/lib/learning/scenes";
import type { GuidedContentType } from "./types";

export interface GuidedLearnItem {
  id: string;
  text: string;
  traditional?: string;
  pronunciation?: string;
  article?: "der" | "die" | "das";
  plural?: string;
  meaningVi: string;
  example?: string;
  noteVi?: string;
}

export interface GuidedListenLine {
  id: string;
  speaker?: string;
  text: string;
  traditional?: string;
  pronunciation?: string;
  translationVi: string;
}

export interface GuidedPracticeQuestion {
  id: string;
  promptVi: string;
  options: string[];
  correctAnswer: string;
  explanationVi: string;
}

export interface GuidedUnderstandContent {
  titleVi: string;
  coreRuleVi: string;
  keyPointsVi: string[];
  commonMistakeVi?: string;
  deepDiveVi?: string;
  checkQuestion?: GuidedPracticeQuestion;
}

export interface GuidedRecallFallbackCard {
  id: string;
  promptFront: string;
  traditional?: string;
  pronunciation?: string;
  answerVi: string;
  example?: string;
}

export interface GuidedStepPayload {
  languageCode: LanguageCode;
  contentType: GuidedContentType;
  contentRef: string;
  titleVi: string;
  subtitleVi: string;
  freeLearningHref: string;
  learn: {
    titleVi: string;
    items: GuidedLearnItem[];
  };
  listen: {
    titleVi: string;
    lines: GuidedListenLine[];
  };
  understand: GuidedUnderstandContent;
  practice: {
    titleVi: string;
    questions: GuidedPracticeQuestion[];
  };
  recall: {
    titleVi: string;
    fallbackCards: GuidedRecallFallbackCard[];
  };
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((v) => asString(v)).filter(Boolean);
}

function extractArticleFromGermanWord(word: string): "der" | "die" | "das" | undefined {
  const lower = word.trim().toLowerCase();
  if (lower.startsWith("der ")) return "der";
  if (lower.startsWith("die ")) return "die";
  if (lower.startsWith("das ")) return "das";
  return undefined;
}

function buildFallbackRecallCards(items: GuidedLearnItem[]): GuidedRecallFallbackCard[] {
  return items.slice(0, 4).map((item, idx) => ({
    id: `recall_${item.id || idx}`,
    promptFront: item.text,
    traditional: item.traditional,
    pronunciation: item.pronunciation,
    answerVi: item.meaningVi,
    example: item.example,
  }));
}

function buildLessonVocabRecognitionQuestions(
  items: GuidedLearnItem[],
  existingCount: number
): GuidedPracticeQuestion[] {
  const needed = Math.max(0, 3 - existingCount);
  if (needed === 0 || items.length < 2) return [];

  const questions: GuidedPracticeQuestion[] = [];
  for (let i = 0; i < Math.min(needed, items.length); i++) {
    const target = items[i];
    const distractors = items
      .filter((_, idx) => idx !== i)
      .map((item) => item.meaningVi)
      .filter((m, idx, arr) => m !== target.meaningVi && arr.indexOf(m) === idx)
      .slice(0, 3);

    if (distractors.length === 0) continue;
    const options = [target.meaningVi, ...distractors];
    // Deterministic rotate based on index so correct answer isn't always first
    const shift = (i + 1) % options.length;
    const rotated = [...options.slice(shift), ...options.slice(0, shift)];

    questions.push({
      id: `lesson_rec_${target.id}_${i}`,
      promptVi: `Nghĩa tiếng Việt đúng của "${target.text}" là gì?`,
      options: rotated,
      correctAnswer: target.meaningVi,
      explanationVi: `"${target.text}" có nghĩa là "${target.meaningVi}"${target.example ? ` (Ví dụ: ${target.example})` : ""}.`,
    });
  }
  return questions;
}

export function buildPayloadFromBeginnerStep(step: BeginnerStep): GuidedStepPayload {
  const learnItems: GuidedLearnItem[] = step.examples.slice(0, 6).map((ex, idx) => ({
    id: `${step.id}_ex_${idx}`,
    text: ex.source,
    traditional: ex.traditional,
    pronunciation: ex.pronunciation,
    article: ex.article ?? (step.languageCode === "de" ? extractArticleFromGermanWord(ex.source) : undefined),
    meaningVi: ex.meaningVi,
    noteVi: ex.noteVi,
  }));

  const listenLines: GuidedListenLine[] = step.examples.slice(0, 4).map((ex, idx) => ({
    id: `${step.id}_listen_${idx}`,
    text: ex.source,
    traditional: ex.traditional,
    pronunciation: ex.pronunciation,
    translationVi: ex.meaningVi,
  }));

  const scene = sceneFor(step.languageCode, step.id);
  if (scene) {
    const alt = step.languageCode === "zh" ? sceneFor("zh", step.id, true) : undefined;
    const pair = [
      { id: step.id + "_ask", text: scene.question, pronunciation: scene.pronunciation?.[0], traditional: alt?.question, meaningVi: scene.questionVi },
      { id: step.id + "_reply", text: scene.answer, pronunciation: scene.pronunciation?.[1], traditional: alt?.answer, meaningVi: scene.answerVi },
    ];
    learnItems.unshift(...pair);
    listenLines.unshift(...pair.map(item => ({ ...item, translationVi: item.meaningVi })));
  }

  const primaryRule = step.keyRulesVi[0] ?? step.summaryVi;
  const remainingRules = step.keyRulesVi.slice(1);
  const deepDiveParts: string[] = [];
  if (remainingRules.length > 0) {
    deepDiveParts.push(remainingRules.map((r, i) => `${i + 1}. ${r}`).join("\n"));
  }

  const checkQuestion = step.quiz[0]
    ? {
        id: `${step.id}_understand_check`,
        promptVi: step.quiz[0].promptVi,
        options: step.quiz[0].options,
        correctAnswer: step.quiz[0].correctAnswer,
        explanationVi: step.quiz[0].explanationVi,
      }
    : undefined;

  const practiceQuestions: GuidedPracticeQuestion[] = step.quiz.slice(1, 6).map((q) => ({
    id: q.id,
    promptVi: q.promptVi,
    options: q.options,
    correctAnswer: q.correctAnswer,
    explanationVi: q.explanationVi,
  }));

  const augmentedPractice = [
    ...practiceQuestions,
    ...buildLessonVocabRecognitionQuestions(learnItems, practiceQuestions.length),
  ].slice(0, 5);

  return {
    languageCode: step.languageCode,
    contentType: "beginner_step",
    contentRef: step.id,
    titleVi: `Bước ${step.stepNumber}/12: ${step.titleVi}`,
    subtitleVi: step.subtitleVi,
    freeLearningHref: `/beginner?lang=${step.languageCode}`,
    learn: {
      titleVi: scene?.title ?? "Làm quen với từ mới",
      items: learnItems,
    },
    listen: {
      titleVi: "Nghe phát âm chuẩn & lặp lại theo nhịp",
      lines: listenLines,
    },
    understand: {
      titleVi: "Nắm 1 quy tắc trọng tâm",
      coreRuleVi: step.summaryVi,
      keyPointsVi: [primaryRule],
      commonMistakeVi: step.commonMistakeVi,
      deepDiveVi: deepDiveParts.length > 0 ? deepDiveParts.join("\n\n") : undefined,
      checkQuestion,
    },
    practice: {
      titleVi: "Luyện tập ngắn có giải thích ngay",
      questions: augmentedPractice,
    },
    recall: {
      titleVi: "Tự nhớ lại câu vừa học",
      fallbackCards: buildFallbackRecallCards(learnItems),
    },
  };
}

export function buildPayloadFromLesson(
  lesson: Lesson,
  languageCode: LanguageCode
): GuidedStepPayload {
  const blocks: LessonBlock[] = [...(lesson.blocks ?? [])].sort(
    (a, b) => a.orderIndex - b.orderIndex
  );

  // 1. Learn: vocabulary_spotlight -> fallback to dialogue phrases -> fallback to grammar table examples
  const vocabBlock = blocks.find((b) => b.blockType === "vocabulary_spotlight");
  const rawWords = Array.isArray(vocabBlock?.content?.words)
    ? (vocabBlock.content.words as Array<Record<string, unknown>>)
    : [];

  let learnItems: GuidedLearnItem[] = rawWords.slice(0, 6).map((w, idx) => {
    const wordText = asString(w.word) || asString(w.simplified) || asString(w.term);
    return {
      id: `${lesson.id}_v_${idx}`,
      text: wordText,
      traditional: asString(w.traditional) || undefined,
      pronunciation: asString(w.pinyin) || asString(w.ipa) || asString(w.pronunciation) || undefined,
      article:
        (w.article === "der" || w.article === "die" || w.article === "das"
          ? w.article
          : languageCode === "de"
            ? extractArticleFromGermanWord(wordText)
            : undefined),
      plural: asString(w.plural) || undefined,
      meaningVi: asString(w.translation) || asString(w.meaningVi) || asString(w.meaning) || "",
      example: asString(w.example) || undefined,
    };
  }).filter((item) => item.text && item.meaningVi);

  // 2. Listen: dialogue lines -> fallback to learnItems examples
  const dialogueBlock = blocks.find((b) => b.blockType === "dialogue");
  const rawLines = Array.isArray(dialogueBlock?.content?.lines)
    ? (dialogueBlock.content.lines as Array<Record<string, unknown>>)
    : [];

  let listenLines: GuidedListenLine[] = rawLines.slice(0, 4).map((line, idx) => ({
    id: `${lesson.id}_d_${idx}`,
    speaker: asString(line.speaker) || undefined,
    text: asString(line.text) || asString(line.line),
    traditional: asString(line.traditional) || undefined,
    pronunciation: asString(line.pinyin) || asString(line.pronunciation) || undefined,
    translationVi: asString(line.translationVi) || asString(line.translation) || "",
  })).filter((line) => line.text);

  if (learnItems.length === 0 && listenLines.length > 0) {
    learnItems = listenLines.slice(0, 4).map((l, idx) => ({
      id: `${lesson.id}_dl_${idx}`,
      text: l.text,
      traditional: l.traditional,
      pronunciation: l.pronunciation,
      meaningVi: l.translationVi || "Câu giao tiếp mẫu",
    }));
  }

  if (listenLines.length === 0 && learnItems.length > 0) {
    listenLines = learnItems.slice(0, 4).map((item, idx) => ({
      id: `${lesson.id}_vl_${idx}`,
      text: item.example || item.text,
      traditional: item.traditional,
      pronunciation: item.pronunciation,
      translationVi: item.meaningVi,
    }));
  }

  // 3. Understand: grammar_breakdown -> rich_text -> tip
  const grammarBlock = blocks.find((b) => b.blockType === "grammar_breakdown");
  const richTextBlock = blocks.find((b) => b.blockType === "rich_text");
  const tipBlock = blocks.find((b) => b.blockType === "tip");

  const grammarExplanation =
    asString(grammarBlock?.content?.explanation) ||
    asString(grammarBlock?.content?.summary) ||
    asString(richTextBlock?.content?.body) ||
    asString(richTextBlock?.content?.text) ||
    `Trọng tâm của bài "${lesson.titleVi}" là nắm chắc mẫu câu và từ vựng cốt lõi để áp dụng ngay trong giao tiếp.`;

  const keyPoints: string[] = [];
  if (Array.isArray(grammarBlock?.content?.table)) {
    for (const row of (grammarBlock.content.table as Array<Record<string, unknown>>).slice(0, 3)) {
      const parts = Object.values(row)
        .map((v) => asString(v))
        .filter(Boolean);
      if (parts.length > 0) keyPoints.push(parts.join(" · "));
    }
  }
  if (keyPoints.length === 0 && Array.isArray(grammarBlock?.content?.rules)) {
    keyPoints.push(...asStringArray(grammarBlock.content.rules).slice(0, 3));
  }
  if (keyPoints.length === 0 && learnItems.length > 0) {
    keyPoints.push(
      ...learnItems.slice(0, 2).map((item) => `${item.text}: ${item.meaningVi}`)
    );
  }

  const deepDiveText = [
    richTextBlock && grammarBlock
      ? asString(richTextBlock.content?.body) || asString(richTextBlock.content?.text)
      : "",
    tipBlock ? asString(tipBlock.content?.text) : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  // 4. Practice: all exercise_embed blocks (+ derived recognition questions from this lesson's vocab if < 3)
  const exerciseBlocks = blocks.filter(
    (b) => b.blockType === "exercise_embed" && b.content?.questionType !== "sentence_builder"
  );
  const embedQuestions: GuidedPracticeQuestion[] = exerciseBlocks
    .map((b, idx) => {
      const options = asStringArray(b.content?.options);
      const correctAnswer = asString(b.content?.correctAnswer);
      const promptVi = asString(b.content?.prompt) || asString(b.content?.question);
      if (!promptVi || options.length < 2 || !correctAnswer) return null;
      return {
        id: b.id || `${lesson.id}_ex_${idx}`,
        promptVi,
        options,
        correctAnswer,
        explanationVi:
          asString(b.content?.explanationVi) ||
          `Đáp án chính xác là "${correctAnswer}".`,
      };
    })
    .filter((q): q is GuidedPracticeQuestion => q !== null);

  const practiceEmbeds = embedQuestions.length > 1 ? embedQuestions.slice(1) : embedQuestions;
  const practiceQuestions = [
    ...practiceEmbeds,
    ...buildLessonVocabRecognitionQuestions(learnItems, practiceEmbeds.length),
  ].slice(0, 5);

  return {
    languageCode,
    contentType: "lesson",
    contentRef: lesson.id,
    titleVi: lesson.titleVi,
    subtitleVi:
      asString(vocabBlock?.content?.title) ||
      asString(dialogueBlock?.content?.title) ||
      "Phiên học 5 bước có hướng dẫn",
    freeLearningHref: `/lessons/${lesson.id}`,
    learn: {
      titleVi: asString(vocabBlock?.content?.title) || "Từ vựng & mẫu câu trọng tâm",
      items: learnItems,
    },
    listen: {
      titleVi: asString(dialogueBlock?.content?.title) || "Nghe hội thoại & ngữ điệu",
      lines: listenLines,
    },
    understand: {
      titleVi:
        asString(grammarBlock?.content?.title) ||
        asString(richTextBlock?.content?.title) ||
        "Điểm ngữ pháp & cách dùng cốt lõi",
      coreRuleVi: grammarExplanation,
      keyPointsVi: keyPoints,
      commonMistakeVi: asString(tipBlock?.content?.text) || undefined,
      deepDiveVi: deepDiveText || undefined,
      checkQuestion: embedQuestions.length > 1 ? embedQuestions[0] : undefined,
    },
    practice: {
      titleVi: "Luyện tập áp dụng ngay",
      questions: practiceQuestions,
    },
    recall: {
      titleVi: "Ôn nhớ chủ động (SRS / Active Recall)",
      fallbackCards: buildFallbackRecallCards(learnItems),
    },
  };
}

export function findBeginnerStepById(
  languageCode: LanguageCode,
  stepId: string
): BeginnerStep | undefined {
  return getBeginnerSteps(languageCode).find((s) => s.id === stepId);
}
