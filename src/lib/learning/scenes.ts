import type { LanguageCode } from "@/types";

export interface SpeakingScene {
  id: string;
  language: LanguageCode;
  title: string;
  question: string;
  questionVi: string;
  answer: string;
  answerVi: string;
  prompt: string;
  options: [string, string];
  correct: 0 | 1;
  explanation: string;
  hint: string;
  task: string;
  pronunciation?: [string, string, string, string];
}

const scenes: SpeakingScene[] = [
  {
    id: "de_b01_alphabet", language: "de", title: "Lần đầu gặp bạn cùng lớp",
    question: "Hallo! Wie heißt du?", questionVi: "Chào bạn! Bạn tên là gì?",
    answer: "Hallo! Ich heiße Mai.", answerVi: "Chào bạn! Mình tên là Mai.",
    prompt: "Bạn là Linh. Điền vào câu “Ich ___ Linh.”", options: ["heißt", "heiße"], correct: 1,
    explanation: "Với “ich” dùng “heiße”. Với “du” dùng “heißt”. Chữ ß ở đây đọc là /s/.",
    hint: "Bắt đầu bằng “Ich heiße…”", task: "Hãy thay Mai bằng tên của bạn.",
  },
  {
    id: "de_b02_pronunciation", language: "de", title: "Chọn đồ uống giờ nghỉ",
    question: "Tee oder Kaffee?", questionVi: "Trà hay cà phê?",
    answer: "Einen Tee, bitte.", answerVi: "Cho mình một trà nhé.",
    prompt: "Bạn muốn uống trà. Hãy chọn cách gọi món.", options: ["Einen Tee, bitte.", "Einen Kaffee, bitte."], correct: 0,
    explanation: "Tee là trà, Kaffee là cà phê. Đọc kéo dài âm e cuối ở cả hai từ.",
    hint: "Einen …, bitte.", task: "Hãy gọi một ly trà thật lịch sự.",
  },
  {
    id: "de_b03_greetings", language: "de", title: "Chào cô giáo buổi sáng",
    question: "Guten Morgen! Wie geht es Ihnen?", questionVi: "Chào buổi sáng! Em khỏe không?",
    answer: "Gut, danke. Und Ihnen?", answerVi: "Em khỏe, cảm ơn cô. Còn cô ạ?",
    prompt: "Bạn muốn hỏi lại một cách trang trọng.", options: ["Und dir?", "Und Ihnen?"], correct: 1,
    explanation: "“Ihnen” đi với cách xưng hô trang trọng Sie. “Dir” dùng với bạn bè.",
    hint: "Gut, danke. Und …?", task: "Hãy cảm ơn và hỏi lại cô giáo.",
  },
  {
    id: "zh_b01_initials", language: "zh", title: "Lần đầu gặp bạn cùng lớp",
    question: "你叫什么名字？", questionVi: "Bạn tên là gì?",
    answer: "我叫小安。", answerVi: "Mình tên là Tiểu An.",
    prompt: "Bạn là Tiểu An. Bạn sẽ đáp lại thế nào?", options: ["我叫小安。", "谢谢。"], correct: 0,
    pronunciation: ["Nǐ jiào shénme míngzi?", "Wǒ jiào Xiǎo’ān.", "Wǒ jiào Xiǎo’ān.", "Xièxie."],
    explanation: "“我叫” đứng trước tên của bạn. “谢谢” dùng để cảm ơn.",
    hint: "Bắt đầu bằng “我叫…” (Wǒ jiào…)", task: "Hãy thay Tiểu An bằng tên của bạn.",
  },
  {
    id: "zh_b02_finals", language: "zh", title: "Chọn đồ uống giờ nghỉ",
    question: "你喝茶吗？", questionVi: "Bạn uống trà không?",
    answer: "我喝茶。", answerVi: "Mình uống trà.",
    prompt: "Bạn muốn uống trà. Hãy chọn câu trả lời.", options: ["我喝水。", "我喝茶。"], correct: 1,
    pronunciation: ["Nǐ hē chá ma?", "Wǒ hē chá.", "Wǒ hē shuǐ.", "Wǒ hē chá."],
    explanation: "茶 (chá) là trà, có vần a. 水 (shuǐ) là nước.",
    hint: "我喝… (Wǒ hē…)", task: "Hãy nói bạn uống trà.",
  },
  {
    id: "zh_b03_tones", language: "zh", title: "Giới thiệu người trong ảnh",
    question: "她是谁？", questionVi: "Cô ấy là ai?",
    answer: "她是我妈妈。", answerVi: "Đó là mẹ mình.",
    prompt: "Bạn muốn nói “mẹ”. Hãy chọn đúng thanh điệu.", options: ["妈妈", "马"], correct: 0,
    pronunciation: ["Tā shì shéi?", "Tā shì wǒ māma.", "Māma", "Mǎ"],
    explanation: "妈妈 (māma) là mẹ, âm thứ hai đọc nhẹ. 马 (mǎ) là ngựa.",
    hint: "她是我… (Tā shì wǒ…)", task: "Hãy giới thiệu mẹ bạn trong ảnh.",
  },
];

const traditionalForms: Record<string, string> = {
  "么":"麼", "谢":"謝", "吗":"嗎", "谁":"誰", "妈":"媽", "马":"馬",
};

function toTraditionalSceneText(text: string): string {
  return text.replace(/[么谢吗谁妈马]/g, (c) => traditionalForms[c]);
}

function normalizeTrialTtsText(text: string): string {
  return text.trim().normalize("NFKC").replace(/\s+/g, " ");
}

const PUBLIC_TRIAL_EXTRA_PHRASES: Record<LanguageCode, readonly string[]> = {
  de: [
    "Willkommen im Club! Wie heißt du?",
    "Ich heiße",
    // Public guest lesson: lesson_de_hello dialogue lines
    "Guten Tag! Ich heiße Anna. Wie heißen Sie?",
    "Guten Tag! Mein Name ist Nam. Ich komme aus Vietnam.",
    "Freut mich, Nam! Sprechen Sie Deutsch?",
    "Ja, ein bisschen. Ich lerne gerade Deutsch A1.",
  ],
  zh: [
    "你好！",
    // Public guest lesson: lesson_zh_pinyin dialogue lines (Simplified + Traditional)
    "你好！很高兴认识你。",
    "你好！很高興認識你。",
    "我叫韩梅梅。",
    "我叫韓梅梅。",
  ],
};

const PUBLIC_TRIAL_TTS_SETS: Record<LanguageCode, ReadonlySet<string>> = {
  de: new Set(
    [
      ...scenes.filter((s) => s.language === "de").flatMap((s) => [s.question, s.answer]),
      ...PUBLIC_TRIAL_EXTRA_PHRASES.de,
    ].map(normalizeTrialTtsText)
  ),
  zh: new Set(
    [
      ...scenes
        .filter((s) => s.language === "zh")
        .flatMap((s) => [
          s.question,
          s.answer,
          toTraditionalSceneText(s.question),
          toTraditionalSceneText(s.answer),
        ]),
      ...PUBLIC_TRIAL_EXTRA_PHRASES.zh,
    ].map(normalizeTrialTtsText)
  ),
};

export function isPublicTrialTtsPhrase(language: LanguageCode, text: string): boolean {
  const normalized = normalizeTrialTtsText(text);
  if (!normalized) return false;
  return PUBLIC_TRIAL_TTS_SETS[language].has(normalized);
}

export function isPublicTrialTtsDialogue(
  language: LanguageCode,
  lines: ReadonlyArray<{ text: string }>
): boolean {
  if (lines.length === 0 || lines.length > 8) return false;
  return lines.every((line) => isPublicTrialTtsPhrase(language, line.text));
}

export function getPublicTrialTtsPhrases(language: LanguageCode): string[] {
  return Array.from(PUBLIC_TRIAL_TTS_SETS[language]);
}

export function sceneFor(language: LanguageCode, ref: string, traditional = false) {
  const id = ref === "lesson_de_hello" ? "de_b01_alphabet" : ref === "lesson_zh_pinyin" ? "zh_b01_initials" : ref;
  const scene = scenes.find(s => s.language === language && s.id === id);
  if (!scene || language !== "zh" || !traditional) return scene;
  const convert = toTraditionalSceneText;
  const converted: SpeakingScene = {
    ...scene, question: convert(scene.question), answer: convert(scene.answer),
    options: [convert(scene.options[0]), convert(scene.options[1])],
    explanation: convert(scene.explanation), hint: convert(scene.hint),
  };
  return converted;
}

export function sceneReviewDate(reviews: number, now = new Date()) {
  const days = reviews < 0 ? 0 : reviews === 0 ? 1 : reviews === 1 ? 3 : 7;
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" })
    .format(new Date(now.getTime() + days * 86400000));
}
