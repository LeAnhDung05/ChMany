import type { LanguageCode, LessonBlock } from "@/types";
import type {
  GuidedLearnItem,
  GuidedListenLine,
} from "@/lib/learning-loop/step-content-builder";

export type ActiveDrillType =
  | "sentence_builder"
  | "blind_audio"
  | "quick_response"
  | "spot_fix";

export interface ActiveDrillItem {
  id: string;
  type: ActiveDrillType;
  languageCode: LanguageCode;
  badgeVi: string;
  instructionVi: string;
  /** Target sentence/word in DE or ZH */
  targetNative: string;
  targetTraditional?: string;
  targetPinyin?: string;
  /** Vietnamese meaning / cue */
  translationVi: string;
  /** Prompt shown or spoken by the native partner (used by quick_response / blind_audio) */
  promptNative?: string;
  promptTranslationVi?: string;
  /** Shuffled word/character chunks for sentence_builder */
  shuffledTokens?: string[];
  /** Exact ordered tokens expected for sentence_builder */
  expectedTokens?: string[];
  /** Options for blind_audio / quick_response / spot_fix */
  options?: string[];
  correctAnswer: string;
  explanationVi: string;
  /** Optional reflex timer in seconds (e.g. 8 for quick_response) */
  timerSeconds?: number;
}

const GERMAN_DISTRACTOR_MEANINGS = [
  "Xin lỗi, tôi không hiểu rõ câu này.",
  "Hẹn gặp lại bạn vào cuối tuần nhé.",
  "Nhà ga trung tâm nằm ở phía bên trái.",
  "Tôi đang học tiếng Đức để làm việc tại Đức.",
];

const CHINESE_DISTRACTOR_MEANINGS = [
  "Xin lỗi, tôi chưa nghe rõ câu vừa rồi.",
  "Cuối tuần này tôi dự định đi thư viện đọc sách.",
  "Ga tàu điện ngầm cách đây khoảng năm phút đi bộ.",
  "Cảm ơn sự giúp đỡ nhiệt tình của bạn.",
];

const GERMAN_FALLBACK_REPLIES = [
  "Entschuldigung, ich habe leider keine Zeit.",
  "Nein danke, das brauche ich heute nicht.",
  "Es tut mir leid, ich weiß es nicht genau.",
];

const CHINESE_FALLBACK_REPLIES = [
  "不好意思，我现在有点忙。",
  "不用了，谢谢你的好意。",
  "对不起，我也不太清楚。",
];

/**
 * Deterministic shuffle using a simple string hash seed so SSR/CSR & unit tests stay predictable.
 */
function deterministicShuffle<T>(items: T[], seedText: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedText.length; i++) {
    seed = (seed * 31 + seedText.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Ensure shuffled order differs from original when length >= 2
  if (arr.length >= 2 && arr.every((val, idx) => val === items[idx])) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

/**
 * Tokenizes a German or Chinese sentence into practical interactive builder tiles (3–8 chunks).
 */
export function tokenizeSentenceForBuilder(
  sentence: string,
  languageCode: LanguageCode
): string[] {
  const clean = sentence.trim().replace(/\s+/g, " ");
  if (!clean) return [];

  if (languageCode === "de") {
    const words = clean.split(" ").filter(Boolean);
    if (words.length <= 7) return words;
    // Merge long sentences into 5–6 meaningful 2-word chunks so UI stays snappy
    const chunks: string[] = [];
    for (let i = 0; i < words.length; i += 2) {
      chunks.push(words.slice(i, i + 2).join(" "));
    }
    return chunks;
  }

  // Chinese: strip outer punctuation for clean assembly, segment on natural word boundaries
  const stripped = clean.replace(/[，。！？、；：“”‘’（）().,!?]/g, "").replace(/\s+/g, "");
  if (!stripped) return [];

  if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter("zh-CN", { granularity: "word" });
    const rawWords: string[] = [];
    for (const seg of segmenter.segment(stripped)) {
      if (seg.segment.trim()) rawWords.push(seg.segment);
    }
    if (rawWords.length >= 2) {
      if (rawWords.length <= 8) return rawWords;
      const merged: string[] = [];
      for (let i = 0; i < rawWords.length; i++) {
        const word = rawWords[i];
        const remainingAfter = rawWords.length - 1 - i;
        if (
          merged.length > 0 &&
          merged.length + remainingAfter + 1 > 8 &&
          merged[merged.length - 1].length === 1 &&
          word.length <= 2
        ) {
          merged[merged.length - 1] += word;
        } else {
          merged.push(word);
        }
      }
      return merged;
    }
  }

  const chars = Array.from(stripped);
  if (chars.length <= 6) return chars;
  const chunks: string[] = [];
  for (let i = 0; i < chars.length; i += 2) {
    chunks.push(chars.slice(i, i + 2).join(""));
  }
  return chunks;
}

export function normalizeBuilderResult(tokens: string[], languageCode: LanguageCode): string {
  const joined = languageCode === "de" ? tokens.join(" ") : tokens.join("");
  return joined
    .trim()
    .toLowerCase()
    .replace(/[，。！？、；：“”‘’.,!?]/g, "")
    .replace(/\s+/g, " ");
}

export function isSentenceBuilderMatch(
  selectedTokens: string[],
  expectedTokens: string[],
  languageCode: LanguageCode
): boolean {
  return (
    normalizeBuilderResult(selectedTokens, languageCode) ===
    normalizeBuilderResult(expectedTokens, languageCode)
  );
}

interface ExtractedSentence {
  id: string;
  native: string;
  traditional?: string;
  pinyin?: string;
  translationVi: string;
  speaker?: string;
}

interface ExtractedWord {
  id: string;
  word: string;
  article?: string;
  meaningVi: string;
  pinyin?: string;
  example?: string;
}

function extractMaterialsFromBlocks(blocks: LessonBlock[]): {
  sentences: ExtractedSentence[];
  words: ExtractedWord[];
} {
  const sentences: ExtractedSentence[] = [];
  const words: ExtractedWord[] = [];

  for (const block of blocks) {
    if (block.blockType === "dialogue" && Array.isArray(block.content?.lines)) {
      const lines = block.content.lines as Array<{
        speaker?: string;
        text?: string;
        traditional?: string;
        pinyin?: string;
        translationVi?: string;
      }>;
      lines.forEach((line, idx) => {
        if (line.text?.trim() && line.translationVi?.trim()) {
          sentences.push({
            id: `${block.id}_line_${idx}`,
            native: line.text.trim(),
            traditional: line.traditional?.trim(),
            pinyin: line.pinyin?.trim(),
            translationVi: line.translationVi.trim(),
            speaker: line.speaker,
          });
        }
      });
    }

    if (block.blockType === "vocabulary_spotlight" && Array.isArray(block.content?.words)) {
      const rawWords = block.content.words as Array<{
        word?: string;
        text?: string;
        deArticle?: string;
        article?: string;
        meaningVi?: string;
        translationVi?: string;
        meaning?: string;
        pinyin?: string;
        example?: string;
        exampleSentence?: string;
      }>;
      rawWords.forEach((w, idx) => {
        const text = (w.word ?? w.text ?? "").trim();
        const meaning = (w.meaningVi ?? w.translationVi ?? w.meaning ?? "").trim();
        if (!text || !meaning) return;
        let article = (w.deArticle ?? w.article ?? "").trim().toLowerCase();
        if (!article) {
          const m = text.match(/^(der|die|das)\s+/i);
          if (m) article = m[1].toLowerCase();
        }
        words.push({
          id: `${block.id}_w_${idx}`,
          word: text,
          article: article || undefined,
          meaningVi: meaning,
          pinyin: w.pinyin?.trim(),
          example: (w.example ?? w.exampleSentence ?? "").trim() || undefined,
        });
      });
    }
  }

  return { sentences, words };
}

function buildDrillsFromMaterials(
  languageCode: LanguageCode,
  sentences: ExtractedSentence[],
  words: ExtractedWord[],
  maxDrills = 6
): ActiveDrillItem[] {
  const drills: ActiveDrillItem[] = [];
  const isGerman = languageCode === "de";

  // 1. Sentence Builder drills (up to 2) — directly forces word-order active production
  const builderCandidates = sentences.filter((s) => {
    const tokens = tokenizeSentenceForBuilder(s.native, languageCode);
    return tokens.length >= 3 && tokens.length <= 8;
  });

  for (const s of builderCandidates.slice(0, 2)) {
    const expectedTokens = tokenizeSentenceForBuilder(s.native, languageCode);
    const shuffledTokens = deterministicShuffle(expectedTokens, `sb_${s.id}_${s.native}`);
    drills.push({
      id: `drill_sb_${s.id}`,
      type: "sentence_builder",
      languageCode,
      badgeVi: "Ghép câu thực chiến",
      instructionVi: isGerman
        ? "Chạm ghép các mảnh từ theo đúng trật tự câu tiếng Đức (chú ý vị trí động từ V2):"
        : "Chạm ghép các mảnh chữ theo đúng trật tự câu tiếng Trung tự nhiên:",
      targetNative: s.native,
      targetTraditional: s.traditional,
      targetPinyin: s.pinyin,
      translationVi: s.translationVi,
      expectedTokens,
      shuffledTokens,
      correctAnswer: s.native,
      explanationVi: `Câu chuẩn: "${s.native}" — Nghĩa: ${s.translationVi}.`,
    });
  }

  // 2. Blind Audio Listening Comprehension (1–2 drills) — hides text completely until answered
  const audioCandidates = sentences.slice(0, 3);
  const allMeanings = Array.from(
    new Set([
      ...sentences.map((s) => s.translationVi),
      ...words.map((w) => w.meaningVi),
      ...(isGerman ? GERMAN_DISTRACTOR_MEANINGS : CHINESE_DISTRACTOR_MEANINGS),
    ])
  );

  for (const s of audioCandidates.slice(0, 1)) {
    const distractors = allMeanings
      .filter((m) => m !== s.translationVi)
      .slice(0, 2);
    const options = deterministicShuffle([s.translationVi, ...distractors], `ba_${s.id}`);
    drills.push({
      id: `drill_ba_${s.id}`,
      type: "blind_audio",
      languageCode,
      badgeVi: "Nghe mù · Không hiện chữ",
      instructionVi: "Bấm nghe âm thanh bản xứ (chưa xem chữ) và chọn đúng ý nghĩa câu nói:",
      targetNative: s.native,
      targetTraditional: s.traditional,
      targetPinyin: s.pinyin,
      translationVi: s.translationVi,
      options,
      correctAnswer: s.translationVi,
      explanationVi: `Nội dung nghe được: "${s.native}" (${s.translationVi}).`,
    });
  }

  // 3. 8-Second Conversational Quick Response (1–2 drills) from real dialogue pairs
  if (sentences.length >= 2) {
    const promptLine = sentences[0];
    const replyLine = sentences[1];
    const otherReplies = sentences
      .slice(2)
      .map((s) => s.native)
      .filter((t) => t !== replyLine.native && t !== promptLine.native);
    const fallbackPool = isGerman ? GERMAN_FALLBACK_REPLIES : CHINESE_FALLBACK_REPLIES;
    const distractors = [...otherReplies, ...fallbackPool]
      .filter((d) => d !== replyLine.native)
      .slice(0, 2);
    const options = deterministicShuffle([replyLine.native, ...distractors], `qr_${promptLine.id}`);

    drills.push({
      id: `drill_qr_${promptLine.id}`,
      type: "quick_response",
      languageCode,
      badgeVi: "Phản xạ 8 giây",
      instructionVi: "Người bản xứ vừa nói câu dưới đây — chọn câu đáp lại tự nhiên nhất trong 8 giây:",
      promptNative: promptLine.native,
      promptTranslationVi: promptLine.translationVi,
      targetNative: replyLine.native,
      targetTraditional: replyLine.traditional,
      targetPinyin: replyLine.pinyin,
      translationVi: replyLine.translationVi,
      options,
      correctAnswer: replyLine.native,
      explanationVi: `Đáp tự nhiên: "${replyLine.native}" (${replyLine.translationVi}).`,
      timerSeconds: 8,
    });
  }

  // 4. Spot & Fix Practical Drill (German der/die/das OR Chinese Hanzi/Meaning active recall)
  if (isGerman) {
    const nounWords = words.filter(
      (w) => w.article === "der" || w.article === "die" || w.article === "das"
    );
    for (const w of nounWords.slice(0, 2)) {
      const bareNoun = w.word.replace(/^(der|die|das)\s+/i, "").trim();
      drills.push({
        id: `drill_art_${w.id}`,
        type: "spot_fix",
        languageCode: "de",
        badgeVi: "Thực chiến der / die / das",
        instructionVi: `Chọn quán từ chính xác cho danh từ "${bareNoun}" (${w.meaningVi}):`,
        targetNative: `${w.article} ${bareNoun}`,
        translationVi: w.meaningVi,
        options: ["der", "die", "das"],
        correctAnswer: w.article!,
        explanationVi: `Danh từ đúng là "${w.article} ${bareNoun}" (${w.meaningVi}). Luôn học danh từ tiếng Đức kèm quán từ!`,
      });
    }
  } else {
    const vocabPool = words.slice(0, 2);
    for (const w of vocabPool) {
      const distractors = allMeanings.filter((m) => m !== w.meaningVi).slice(0, 2);
      const options = deterministicShuffle([w.meaningVi, ...distractors], `zh_rec_${w.id}`);
      drills.push({
        id: `drill_zh_${w.id}`,
        type: "spot_fix",
        languageCode: "zh",
        badgeVi: "Nhận diện Hán tự nhanh",
        instructionVi: "Đọc mặt chữ Hán (thử ẩn Pinyin) và chọn đúng nghĩa tiếng Việt:",
        targetNative: w.word,
        targetPinyin: w.pinyin,
        translationVi: w.meaningVi,
        options,
        correctAnswer: w.meaningVi,
        explanationVi: `"${w.word}"${w.pinyin ? ` (${w.pinyin})` : ""} nghĩa là: ${w.meaningVi}.`,
      });
    }
  }

  // Fallback sentence builder from words if lesson had no dialogue blocks
  if (drills.length === 0 && words.length > 0) {
    for (const w of words.slice(0, 3)) {
      const distractors = allMeanings.filter((m) => m !== w.meaningVi).slice(0, 2);
      const options = deterministicShuffle([w.meaningVi, ...distractors], `fb_${w.id}`);
      drills.push({
        id: `drill_fb_${w.id}`,
        type: "blind_audio",
        languageCode,
        badgeVi: "Nghe mù từ trọng tâm",
        instructionVi: "Nghe phát âm bản xứ và chọn đúng nghĩa tiếng Việt:",
        targetNative: w.word,
        targetPinyin: w.pinyin,
        translationVi: w.meaningVi,
        options,
        correctAnswer: w.meaningVi,
        explanationVi: `"${w.word}" — ${w.meaningVi}.`,
      });
    }
  }

  return drills.slice(0, maxDrills);
}

export function buildActiveDrillsFromLesson(
  blocks: LessonBlock[],
  languageCode: LanguageCode,
  maxDrills = 6
): ActiveDrillItem[] {
  const { sentences, words } = extractMaterialsFromBlocks(blocks);
  return buildDrillsFromMaterials(languageCode, sentences, words, maxDrills);
}

export function buildActiveDrillsFromGuidedLoop(
  languageCode: LanguageCode,
  learnItems: GuidedLearnItem[],
  listenLines: GuidedListenLine[],
  maxDrills = 5
): ActiveDrillItem[] {
  const sentences: ExtractedSentence[] = listenLines.map((line) => ({
    id: line.id,
    native: line.text,
    traditional: line.traditional,
    pinyin: line.pronunciation,
    translationVi: line.translationVi,
    speaker: line.speaker,
  }));

  const words: ExtractedWord[] = learnItems.map((item) => ({
    id: item.id,
    word: item.text,
    article: item.article?.toLowerCase(),
    meaningVi: item.meaningVi,
    pinyin: item.pronunciation,
    example: item.example,
  }));

  return buildDrillsFromMaterials(languageCode, sentences, words, maxDrills);
}
