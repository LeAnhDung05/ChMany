import { z } from "zod";
import source from "../../../content/wave-1/curriculum.json";
import type {
  Course,
  CourseUnit,
  GrammarTopic,
  LanguageCode,
  Lesson,
  LessonBlock,
  ProficiencyLevel,
  QuestionBankItem,
  VocabularyItem,
} from "@/types";

const id = z.string().uuid();
const stringList = z.array(z.string());
const exerciseSchema = z.object({
  id,
  skill: z.enum(["listening", "reading", "writing", "speaking", "grammar", "vocabulary"]),
  title: z.string().min(1),
  prompt: z.string().min(1),
  options: z.array(z.string()).min(2),
  answer: z.string().min(1),
  explanation: z.string().min(1),
}).passthrough();
const vocabularySchema = z.object({
  id,
  word: z.string().min(1),
  translationVi: z.string().min(1),
  pronunciation: z.string().optional(),
  pinyin: z.string().optional(),
  pinyinNumber: z.string().optional(),
  partOfSpeech: z.string().optional(),
  topic: z.string().optional(),
  deArticle: z.enum(["der", "die", "das"]).optional(),
  dePlural: z.string().optional(),
  collocation: z.string().optional(),
  simplified: z.string().optional(),
  traditional: z.string().optional(),
  zhuyin: z.string().optional(),
  classifier: z.string().optional(),
  exampleSentence: z.string().optional(),
  exampleTranslationVi: z.string().optional(),
}).passthrough();
const grammarSchema = z.object({
  id,
  titleVi: z.string().min(1),
  summaryVi: z.string().min(1),
  ruleExplanationVi: z.string().min(1),
  formula: z.string().min(1),
  examples: z.array(z.object({ source: z.string().min(1), translationVi: z.string().min(1), note: z.string().optional() })).min(1),
  commonErrorsVi: z.string().min(1),
  exercise: z.object({ id: id.optional(), title: z.string(), prompt: z.string(), options: z.array(z.string()).min(2), answer: z.string(), explanation: z.string() }),
}).passthrough();
const lessonSchema = z.object({
  id,
  titleVi: z.string().min(1),
  estimatedMinutes: z.number().positive(),
  objectives: stringList.min(2),
  introVi: z.string().min(1),
  vocabulary: z.array(vocabularySchema).min(1),
  grammar: grammarSchema,
  dialogue: z.object({
    title: z.string(),
    lines: z.array(z.object({ speaker: z.string(), text: z.string(), translationVi: z.string() })).min(2),
    audioStatus: z.enum(["available", "audio_pending"]).optional(),
    audioNoteVi: z.string().optional(),
    transcript: z.string().optional(),
  }),
  reading: z.object({
    title: z.string(),
    body: z.string().min(1),
    translationVi: z.string().optional(),
    grammarNotes: stringList.optional(),
    vocabularyIds: stringList.optional(),
    questionIds: stringList.optional(),
  }),
  exercises: z.array(exerciseSchema).min(2),
  writingPromptVi: z.string().min(1),
  speakingPromptVi: z.string().min(1),
  summaryVi: z.string().min(1),
  reviewVocabularyIds: stringList.min(1),
}).passthrough();
const catalogSchema = z.object({
  version: z.string(),
  sources: z.array(z.object({ id: z.string(), frameworkId: z.string(), title: z.string(), url: z.string().url(), version: z.string(), use: z.string() }).passthrough()),
  courses: z.array(z.object({
    id,
    levelId: z.string(),
    levelCode: z.string(),
    languageCode: z.enum(["de", "zh"]),
    frameworkId: z.enum(["cefr", "hsk_3_0", "tocfl"]),
    titleVi: z.string(),
    descriptionVi: z.string(),
    learningObjectivesVi: stringList.min(2),
    sourceIds: stringList.min(1),
    units: z.array(z.object({ id, titleVi: z.string(), lessons: z.array(lessonSchema).min(1) })).min(1),
  }).passthrough()).length(6),
}).passthrough();

const authored = catalogSchema.parse(source);

function makeBlock(lessonId: string, orderIndex: number, blockType: LessonBlock["blockType"], content: unknown): LessonBlock {
  const [first, second, third, , last] = lessonId.split("-");
  const blockUuid = `${first}-${second}-${third}-${(0x8000 + orderIndex).toString(16)}-${last}`;
  return { id: blockUuid, lessonId, blockType, content, orderIndex };
}

function getGrammarQuestionId(grammarId: string): string {
  return grammarId.replace(/^66000000/, "88000000");
}

const courses: Course[] = authored.courses.map((course, index) => ({
  id: course.id,
  levelId: course.levelId,
  languageCode: course.languageCode as LanguageCode,
  frameworkId: course.frameworkId,
  levelCode: course.levelCode,
  titleVi: course.titleVi,
  descriptionVi: course.descriptionVi,
  learningObjectivesVi: course.learningObjectivesVi,
  sourceIds: course.sourceIds,
  sourceOrigin: "original_chmany",
  rightsStatus: "original_chmany_content",
  editorialStatus: "needs_human_review",
  contentVersion: authored.version,
  orderIndex: index + 1,
  isPublished: false,
  totalLessons: course.units.reduce((total, unit) => total + unit.lessons.length, 0),
  completedLessons: 0,
}));

const units: CourseUnit[] = authored.courses.flatMap((course) => course.units.map((unit, index) => ({
  id: unit.id,
  courseId: course.id,
  titleVi: unit.titleVi,
  orderIndex: index + 1,
  frameworkId: course.frameworkId,
  editorialStatus: "needs_human_review",
})));

const lessons: Lesson[] = authored.courses.flatMap((course) => course.units.flatMap((unit, unitIndex) => unit.lessons.map((lesson, lessonIndex) => {
  const words = lesson.vocabulary.map((item) => ({
    word: item.word,
    translation: item.translationVi,
    pronunciation: item.pronunciation || item.pinyin,
    simplified: item.simplified,
    traditional: item.traditional,
    example: item.exampleSentence ? `${item.exampleSentence} — ${item.exampleTranslationVi || ""}` : undefined,
  }));
  const blocks: LessonBlock[] = [];
  let blockOrder = 0;
  const addBlock = (blockType: LessonBlock["blockType"], content: unknown) => {
    blocks.push(makeBlock(lesson.id, ++blockOrder, blockType, content));
  };
  addBlock("rich_text", { title: "Mục tiêu và nhập đề", body: `${lesson.objectives.join(" ")} ${lesson.introVi}` });
  addBlock("vocabulary_spotlight", { title: "Từ vựng mục tiêu", words });
  addBlock("grammar_breakdown", {
      title: lesson.grammar.titleVi,
      explanation: `${lesson.grammar.summaryVi} ${lesson.grammar.ruleExplanationVi} Công thức: ${lesson.grammar.formula} Lỗi thường gặp: ${lesson.grammar.commonErrorsVi}`,
    });
  addBlock("exercise_embed", {
      title: lesson.grammar.exercise.title,
      prompt: lesson.grammar.exercise.prompt,
      options: lesson.grammar.exercise.options,
      correctAnswer: lesson.grammar.exercise.answer,
      explanationVi: lesson.grammar.exercise.explanation,
      questionType: "single_choice",
    });
  addBlock("dialogue", lesson.dialogue);
  addBlock("rich_text", { ...lesson.reading, contentType: "reading" });
  for (const exercise of lesson.exercises) {
    addBlock("exercise_embed", {
      title: exercise.title,
      prompt: exercise.prompt,
      options: exercise.options,
      correctAnswer: exercise.answer,
      explanationVi: exercise.explanation,
      questionType: "single_choice",
    });
  }
  addBlock("rich_text", {
      title: "Luyện viết và nói",
      body: `Viết: ${lesson.writingPromptVi} Nói: ${lesson.speakingPromptVi}`,
      writingAssessment: lesson.writingAssessment,
      speakingAssessment: lesson.speakingAssessment,
    });
  addBlock("tip", { title: "Tóm tắt và ôn tập", text: `${lesson.summaryVi} Từ cần ôn: ${lesson.reviewVocabularyIds.length}.` });
  return {
    id: lesson.id,
    unitId: unit.id,
    languageCode: course.languageCode as LanguageCode,
    frameworkId: course.frameworkId,
    levelCode: course.levelCode,
    titleVi: lesson.titleVi,
    objectives: lesson.objectives,
    estimatedMinutes: lesson.estimatedMinutes,
    orderIndex: unitIndex * 100 + lessonIndex + 1,
    isPublished: false,
    editorialStatus: "needs_human_review",
    sourceOrigin: "original_chmany",
    rightsStatus: "original_chmany_content",
    contentVersion: authored.version,
    blocks,
  };
})));

const vocabulary: VocabularyItem[] = authored.courses.flatMap((course) => course.units.flatMap((unit) => unit.lessons.flatMap((lesson) => lesson.vocabulary.map((item) => ({
  id: item.id,
  languageCode: course.languageCode as LanguageCode,
  frameworkId: course.frameworkId,
  levelCode: course.levelCode,
  word: item.word,
  translationVi: item.translationVi,
  pronunciation: item.pronunciation || item.pinyin,
  pronunciationIpa: item.pronunciation,
  pinyinNumber: item.pinyinNumber,
  partOfSpeech: item.partOfSpeech,
  topic: item.topic,
  deArticle: item.deArticle,
  dePlural: item.dePlural,
  deCollocation: item.collocation,
  zhSimplified: item.simplified || (course.frameworkId === "hsk_3_0" ? item.word : undefined),
  zhTraditional: item.traditional || (course.frameworkId === "tocfl" ? item.word : undefined),
  zhPinyin: item.pinyin,
  zhZhuyin: item.zhuyin,
  zhClassifier: item.classifier,
  exampleSentence: item.exampleSentence,
  exampleTranslationVi: item.exampleTranslationVi,
  sourceOrigin: course.frameworkId === "cefr"
    ? "original_chmany"
    : course.frameworkId === "hsk_3_0"
      ? "official_syllabus_mapping"
      : "reference_mapping_pending_review",
  rightsStatus: course.frameworkId === "cefr"
    ? "original_chmany_content"
    : course.frameworkId === "hsk_3_0"
      ? "rights_review_required_official_syllabus_mapping"
      : "rights_review_required_current_standard_mapping",
  editorialStatus: "needs_human_review",
  contentVersion: authored.version,
})))));

const grammar: GrammarTopic[] = authored.courses.flatMap((course) => course.units.flatMap((unit) => unit.lessons.map((lesson) => ({
  id: lesson.grammar.id,
  languageCode: course.languageCode as LanguageCode,
  frameworkId: course.frameworkId,
  levelCode: course.levelCode,
  titleVi: lesson.grammar.titleVi,
  summaryVi: lesson.grammar.summaryVi,
  ruleExplanationVi: lesson.grammar.ruleExplanationVi,
  formula: lesson.grammar.formula,
  commonErrorsVi: lesson.grammar.commonErrorsVi,
  practiceItem: {
    title: lesson.grammar.exercise.title,
    prompt: lesson.grammar.exercise.prompt,
    options: lesson.grammar.exercise.options,
    answer: lesson.grammar.exercise.answer,
    explanation: lesson.grammar.exercise.explanation,
  },
  examples: lesson.grammar.examples,
  orderIndex: unit.lessons.indexOf(lesson) + 1,
  editorialStatus: "needs_human_review",
  sourceOrigin: "original_chmany",
  rightsStatus: "original_chmany_content",
  contentVersion: authored.version,
}))));

const questions: QuestionBankItem[] = authored.courses.flatMap((course) => course.units.flatMap((unit) => unit.lessons.flatMap((lesson) => [
  { id: lesson.grammar.exercise.id || getGrammarQuestionId(lesson.grammar.id), skill: "grammar" as const, title: lesson.grammar.exercise.title, prompt: lesson.grammar.exercise.prompt, options: lesson.grammar.exercise.options, answer: lesson.grammar.exercise.answer, explanation: lesson.grammar.exercise.explanation },
  ...lesson.exercises,
].map((exercise) => ({
  id: exercise.id,
  languageCode: course.languageCode as LanguageCode,
  frameworkId: course.frameworkId,
  levelCode: course.levelCode,
  lessonId: lesson.id,
  skill: exercise.skill,
  questionType: "single_choice" as const,
  difficulty: "easy" as const,
  promptVi: exercise.prompt,
  passageText: exercise.skill === "listening"
    ? lesson.dialogue.lines.map((line) => line.text).join(" ")
    : lesson.reading.body,
  options: exercise.options,
  correctAnswer: exercise.answer,
  explanationVi: exercise.explanation,
  defaultPoints: 1,
  tags: [course.frameworkId, course.levelCode, lesson.titleVi],
  isPublished: false,
  sourceOrigin: "original_chmany",
  rightsStatus: "original_chmany_content",
  editorialStatus: "needs_human_review",
  contentVersion: authored.version,
})))));

const levels: ProficiencyLevel[] = authored.courses.filter((course) => course.languageCode === "zh").map((course, index) => ({
  id: course.levelId,
  frameworkId: course.frameworkId,
  levelCode: course.languageCode === "de" ? course.levelCode : `${course.frameworkId === "hsk_3_0" ? "HSK 3.0 " : "TOCFL "}${course.levelCode}`,
  titleVi: course.frameworkId === "hsk_3_0"
    ? `中文 HSK 3.0 Level ${course.levelCode}`
    : course.titleVi.split("·")[0].trim(),
  descriptionVi: course.descriptionVi,
  orderIndex: index + 1,
  estimatedStudyHours: course.frameworkId === "cefr" ? (course.levelCode === "A1" ? 80 : 120) : 0,
}));

export interface Wave1Catalog {
  levels: ProficiencyLevel[];
  courses: Course[];
  units: CourseUnit[];
  lessons: Lesson[];
  vocabulary: VocabularyItem[];
  grammar: GrammarTopic[];
  questions: QuestionBankItem[];
}

const catalog: Wave1Catalog = { levels, courses, units, lessons, vocabulary, grammar, questions };

export function getWave1Catalog(): Wave1Catalog {
  return catalog;
}

export function getWave1Courses(filter: { languageCode?: LanguageCode; frameworkId?: string; levelCode?: string } = {}): Course[] {
  return courses.filter((course) =>
    (!filter.languageCode || course.languageCode === filter.languageCode) &&
    (!filter.frameworkId || course.frameworkId === filter.frameworkId) &&
    (!filter.levelCode || course.levelCode === filter.levelCode)
  );
}
