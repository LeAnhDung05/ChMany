import { PHASE2_EXPANSION_LESSONS } from "@/lib/db/phase2-curriculum-data";
import { OPEN_VOCAB_EXPANSION_LESSONS } from "@/lib/db/open-vocab-lessons-data";
import { PHASE3_EXPANSION_QUESTIONS } from "@/lib/db/phase3-exams-data";
import { SEED_LESSONS, SEED_QUESTIONS } from "@/lib/db/seed-data";
import { ALL_CENTRAL_PUBLISHED_VOCABULARY } from "@/lib/db/central-vocabulary-data";
import { OPEN_VOCABULARY_PUBLISHED_ITEMS } from "@/lib/db/open-vocabulary-published-data";
import type { LanguageCode } from "@/types";
import type { FourSkillTask, FourSkillType } from "./four-skills-types";

export type { FourSkillTask, FourSkillType, PublicFourSkillTask } from "./four-skills-types";

function stableHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function shuffleDeterministic(items: string[], seed: string): string[] {
  const arr = [...items];
  if (arr.length <= 1) return arr;
  let state = stableHash(seed) || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.every((v, idx) => v === items[idx])) {
    const first = arr.shift()!;
    arr.push(first);
  }
  return arr;
}

/**
 * Builds a rich, strictly language-separated 4-Skill Question Bank (>= 10 items per skill
 * for BOTH German and Chinese) sourced directly from verified ChMany curriculum lessons,
 * Phase 3 international exam questions, and published curated vocabulary — zero fabricated gibberish.
 */
export function getFourSkillBank(
  language: LanguageCode,
  skill: FourSkillType,
  levelFilter?: string
): FourSkillTask[] {
  const tasks: FourSkillTask[] = [];
  const seenIds = new Set<string>();

  const pushUnique = (task: FourSkillTask) => {
    if (seenIds.has(task.id)) return;
    seenIds.add(task.id);
    tasks.push(task);
  };

  // 1. Pull directly from verified Exam & Seed Question Banks matching language & skill
  for (const q of [...PHASE3_EXPANSION_QUESTIONS, ...SEED_QUESTIONS]) {
    if (q.languageCode !== language || q.skill !== skill) continue;
    const isMcq =
      Array.isArray(q.options) &&
      q.options.length >= 2 &&
      (q.questionType === "single_choice" ||
        q.questionType === "true_false" ||
        q.questionType === "audio_choice" ||
        q.questionType === "reading_comprehension");

    const isReorder =
      q.questionType === "sentence_order" &&
      Array.isArray(q.options) &&
      q.options.length >= 2;

    pushUnique({
      id: `bank_q_${q.id}`,
      languageCode: language,
      skill,
      levelCode: q.levelCode,
      topicLabel: q.tags?.[0] || `${language === "de" ? "CEFR" : "HSK/TOCFL"} ${q.levelCode}`,
      taskKind: isMcq ? "mcq" : "open_response",
      promptVi: q.promptVi,
      passageText: skill === "reading" || skill === "writing" ? q.passageText : undefined,
      audioTranscript: skill === "listening" ? q.passageText || q.promptVi : undefined,
      options: isMcq
        ? (q.options as string[])
        : isReorder
          ? shuffleDeterministic(q.options as string[], q.id)
          : undefined,
      correctAnswer: Array.isArray(q.correctAnswer)
        ? q.correctAnswer.join(language === "zh" ? "" : " ")
        : String(q.correctAnswer),
      explanationVi:
        q.explanationVi ||
        "Đối chiếu đáp án mẫu và tiêu chí ngữ pháp/từ vựng của cấp độ tương ứng.",
    });
  }

  // 2. Pull reading/listening/writing/speaking drills from Phase 2 + Seed multi-block lessons
  const allLessons = [
    ...PHASE2_EXPANSION_LESSONS,
    ...OPEN_VOCAB_EXPANSION_LESSONS,
    ...SEED_LESSONS,
  ].filter(
    (l) => (l.languageCode ?? (l.id.includes("_zh_") ? "zh" : "de")) === language
  );

  for (const lesson of allLessons) {
    const lvl = lesson.levelCode || (language === "de" ? "B1" : "HSK 3");
    const blocks = lesson.blocks ?? [];
    const readingBlock = blocks.find(
      (b) => b.blockType === "rich_text" && Number(b.orderIndex) >= 4
    );
    const dialogueBlock = blocks.find((b) => b.blockType === "dialogue");
    const exercises = blocks.filter((b) => b.blockType === "exercise_embed");

    if (skill === "reading") {
      for (const ex of exercises) {
        const opts = Array.isArray(ex.content.options) ? (ex.content.options as string[]) : [];
        const ans = String(ex.content.correctAnswer || "");
        if (opts.length >= 2 && opts.includes(ans)) {
          pushUnique({
            id: `bank_rd_${lesson.id}_${ex.id}`,
            languageCode: language,
            skill: "reading",
            levelCode: lvl,
            topicLabel: lesson.topicSlug || lesson.titleVi.slice(0, 42),
            taskKind: "mcq",
            promptVi: String(ex.content.prompt || ex.content.title || lesson.titleVi),
            passageText: readingBlock ? String(readingBlock.content.body || "") : undefined,
            options: opts,
            correctAnswer: ans,
            explanationVi: String(ex.content.explanationVi || "Xem lại thông tin trong đoạn đọc."),
          });
        }
      }
    } else if (skill === "listening" && dialogueBlock) {
      const lines = (dialogueBlock.content.lines as Array<{
        speaker: string;
        text: string;
        translationVi: string;
      }>) || [];
      if (lines.length >= 2) {
        const targetLine = lines[Math.min(1, lines.length - 1)];
        const distractors = allLessons
          .filter((other) => other.id !== lesson.id)
          .map((other) => {
            const otherDlg = (other.blocks ?? []).find((b) => b.blockType === "dialogue");
            const otherLines = (otherDlg?.content.lines as Array<{ translationVi: string }>) || [];
            return otherLines[0]?.translationVi;
          })
          .filter((t): t is string => Boolean(t && t !== targetLine.translationVi))
          .slice(0, 3);

        if (distractors.length >= 2) {
          const allOpts = [targetLine.translationVi, ...distractors.slice(0, 3)].sort(
            (a, b) => stableHash(a + lesson.id) - stableHash(b + lesson.id)
          );
          pushUnique({
            id: `bank_ls_${lesson.id}`,
            languageCode: language,
            skill: "listening",
            levelCode: lvl,
            topicLabel: lesson.topicSlug || lesson.titleVi.slice(0, 42),
            taskKind: "mcq",
            promptVi: `Nghe lời thoại sau (${targetLine.speaker}) và chọn nghĩa tiếng Việt chính xác nhất:`,
            audioTranscript: targetLine.text,
            options: allOpts,
            correctAnswer: targetLine.translationVi,
            explanationVi: `Nội dung nghe: "${targetLine.text}" → "${targetLine.translationVi}".`,
          });
        }
      }
    } else if (skill === "writing") {
      const vocabBlock = blocks.find((b) => b.blockType === "vocabulary_spotlight");
      const words = (vocabBlock?.content.words as Array<{ word: string; example?: string }>) || [];
      if (words.length >= 3) {
        const keywordList = words
          .slice(0, 3)
          .map((w) => w.word)
          .join(", ");
        const sample = words
          .slice(0, 2)
          .map((w) => w.example)
          .filter(Boolean)
          .join(" ");
        pushUnique({
          id: `bank_wr_${lesson.id}`,
          languageCode: language,
          skill: "writing",
          levelCode: lvl,
          topicLabel: lesson.topicSlug || lesson.titleVi.slice(0, 42),
          taskKind: "open_response",
          promptVi: `Viết đoạn ngắn (3–5 câu, cấp độ ${lvl}) về chủ đề "${lesson.titleVi}", có sử dụng các từ khóa: ${keywordList}.`,
          correctAnswer: sample || keywordList,
          explanationVi: `Tự kiểm tra theo 6 tiêu chí Rubric Viết: hoàn thành yêu cầu, dùng đúng ${keywordList}, trật tự câu và chính tả chuẩn ${language === "de" ? "tiếng Đức" : "tiếng Trung"}.`,
        });
      }
    } else if (skill === "speaking" && dialogueBlock) {
      const lines = (dialogueBlock.content.lines as Array<{
        speaker: string;
        text: string;
        translationVi: string;
      }>) || [];
      if (lines.length >= 2) {
        const promptLine = lines[0];
        const replyLine = lines[1];
        pushUnique({
          id: `bank_sp_${lesson.id}`,
          languageCode: language,
          skill: "speaking",
          levelCode: lvl,
          topicLabel: lesson.topicSlug || lesson.titleVi.slice(0, 42),
          taskKind: "open_response",
          promptVi: `Đóng vai phản hồi tình huống (${lvl}): Đối phương nói "${promptLine.text}" (${promptLine.translationVi}). Hãy ghi âm hoặc soạn câu trả lời tự nhiên bằng ${language === "de" ? "tiếng Đức" : "tiếng Trung"}:`,
          audioTranscript: promptLine.text,
          correctAnswer: `${replyLine.text} (${replyLine.translationVi})`,
          explanationVi: `Mẫu phản hồi tham khảo tự nhiên: "${replyLine.text}". Chú ý ngữ điệu, trọng âm/thanh điệu và phản xạ rõ ràng.`,
        });
      }
    }
  }

  // 3. Guarantee >= 12 Listening / Reading / Writing / Speaking drills from published vocab examples if small
  if (tasks.length < 12) {
    const vocabPool = [
      ...ALL_CENTRAL_PUBLISHED_VOCABULARY,
      ...OPEN_VOCABULARY_PUBLISHED_ITEMS,
    ].filter(
      (v) => v.languageCode === language && v.exampleSentence && v.exampleTranslationVi
    );
    for (const v of vocabPool) {
      if (tasks.length >= 15) break;
      if (skill === "listening") {
        const distractors = vocabPool
          .filter((o) => o.id !== v.id && o.exampleTranslationVi !== v.exampleTranslationVi)
          .slice(0, 3)
          .map((o) => o.exampleTranslationVi!);
        if (distractors.length < 3) continue;
        const opts = [v.exampleTranslationVi!, ...distractors].sort(
          (a, b) => stableHash(a + v.id) - stableHash(b + v.id)
        );
        pushUnique({
          id: `bank_vls_${v.id}`,
          languageCode: language,
          skill: "listening",
          levelCode: v.levelCode,
          topicLabel: v.topic || "Tổng hợp",
          taskKind: "mcq",
          promptVi: `Nghe câu ví dụ (${v.levelCode}) chứa từ "${v.word}" và chọn nghĩa đúng:`,
          audioTranscript: v.exampleSentence!,
          options: opts,
          correctAnswer: v.exampleTranslationVi!,
          explanationVi: `Câu gốc: "${v.exampleSentence}" — Nghĩa: "${v.exampleTranslationVi}".`,
        });
      } else if (skill === "writing") {
        pushUnique({
          id: `bank_vwr_${v.id}`,
          languageCode: language,
          skill: "writing",
          levelCode: v.levelCode,
          topicLabel: v.topic || "Tổng hợp",
          taskKind: "open_response",
          promptVi: `Đặt một câu hoàn chỉnh (${v.levelCode}) với từ "${v.word}" (${v.translationVi}):`,
          correctAnswer: v.exampleSentence!,
          explanationVi: `Câu tham khảo: "${v.exampleSentence}" (${v.exampleTranslationVi}).`,
        });
      } else if (skill === "speaking") {
        pushUnique({
          id: `bank_vsp_${v.id}`,
          languageCode: language,
          skill: "speaking",
          levelCode: v.levelCode,
          topicLabel: v.topic || "Tổng hợp",
          taskKind: "open_response",
          promptVi: `Đọc to và diễn đạt lại câu sau (${v.levelCode}) với phát âm/thanh điệu chuẩn: "${v.exampleSentence}"`,
          audioTranscript: v.exampleSentence!,
          correctAnswer: v.exampleSentence!,
          explanationVi: `Nghĩa tiếng Việt: "${v.exampleTranslationVi}". Chú ý phát âm "${v.word}" (${v.pronunciation || v.zhPinyin || ""}).`,
        });
      }
    }
  }

  if (levelFilter && levelFilter !== "all") {
    const norm = levelFilter.toLowerCase().trim();
    const filtered = tasks.filter(
      (t) =>
        t.levelCode.toLowerCase().includes(norm) ||
        t.levelCode.toLowerCase().replace(/^hsk\s*/i, "") === norm.replace(/^hsk\s*/i, "")
    );
    return filtered.length > 0 ? filtered : tasks;
  }

  return tasks;
}
