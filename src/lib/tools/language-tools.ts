import { SEED_VOCABULARY } from "@/lib/db/seed-data";

// ============================================================================
// 1. CHINESE PINYIN TONE NUMBER -> TONE MARK CONVERTER
// ============================================================================
const TONE_MAP: Record<string, [string, string, string, string, string]> = {
  a: ["ā", "á", "ǎ", "à", "a"],
  e: ["ē", "é", "ě", "è", "e"],
  i: ["ī", "í", "ǐ", "ì", "i"],
  o: ["ō", "ó", "ǒ", "ò", "o"],
  u: ["ū", "ú", "ǔ", "ù", "u"],
  ü: ["ǖ", "ǘ", "ǚ", "ǜ", "ü"],
  A: ["Ā", "Á", "Ǎ", "À", "A"],
  E: ["Ē", "É", "Ě", "È", "E"],
  I: ["Ī", "Í", "Ǐ", "Ì", "I"],
  O: ["Ō", "Ó", "Ǒ", "Ò", "O"],
  U: ["Ū", "Ú", "Ǔ", "Ù", "U"],
  Ü: ["Ǖ", "Ǘ", "Ǚ", "Ǜ", "Ü"],
};

export function convertPinyinNumbersToMarks(input: string): string {
  // Replace v / u: with ü first
  const normalized = input
    .replace(/u:/g, "ü")
    .replace(/U:/g, "Ü")
    .replace(/([lnLN])v/g, "$1ü");

  return normalized.replace(/([a-zA-ZüÜ]+)([1-5])/g, (_match, syllable: string, toneStr: string) => {
    const toneIdx = Number(toneStr) - 1;
    if (toneIdx < 0 || toneIdx > 4) return syllable;
    if (toneIdx === 4) return syllable; // neutral tone 5

    const lower = syllable.toLowerCase();
    let targetPos = -1;

    // Official Pinyin tone placement rules:
    // 1. 'a' or 'e' always takes the tone mark
    if (lower.includes("a")) {
      targetPos = lower.indexOf("a");
    } else if (lower.includes("e")) {
      targetPos = lower.indexOf("e");
    } else if (lower.includes("ou")) {
      // 2. In 'ou', 'o' takes the mark
      targetPos = lower.indexOf("o");
    } else {
      // 3. Otherwise the last vowel (i, u, o, ü) takes the mark
      for (let i = lower.length - 1; i >= 0; i--) {
        if ("iouü".includes(lower[i])) {
          targetPos = i;
          break;
        }
      }
    }

    if (targetPos === -1) return syllable;
    const ch = syllable[targetPos];
    const replacement = TONE_MAP[ch]?.[toneIdx] ?? ch;
    return syllable.slice(0, targetPos) + replacement + syllable.slice(targetPos + 1);
  });
}

// ============================================================================
// 2. SIMPLIFIED <-> TRADITIONAL CONVERTER (CORPUS + HIGH-FREQ PAIRS)
// ============================================================================
const STATIC_S2T_PAIRS: [string, string][] = [
  ["学", "學"], ["习", "習"], ["汉", "漢"], ["语", "語"], ["国", "國"], ["中", "中"],
  ["说", "說"], ["话", "話"], ["请", "請"], ["问", "問"], ["谢", "謝"], ["对", "對"],
  ["没", "沒"], ["关", "關"], ["系", "係"], ["见", "見"], ["时", "時"], ["间", "間"],
  ["气", "氣"], ["热", "熱"], ["爱", "愛"], ["书", "書"], ["买", "買"], ["卖", "賣"],
  ["饭", "飯"], ["店", "店"], ["馆", "館"], ["车", "車"], ["铁", "鐵"], ["飞", "飛"],
  ["机", "機"], ["场", "場"], ["医", "醫"], ["院", "院"], ["电", "電"], ["脑", "腦"],
  ["视", "視"], ["影", "影"], ["听", "聽"], ["读", "讀"], ["写", "寫"], ["练", "練"],
  ["试", "試"], ["题", "題"], ["词", "詞"], ["汇", "彙"], ["经", "經"], ["济", "濟"],
  ["历", "歷"], ["欢", "歡"], ["兴", "興"], ["乐", "樂"], ["门", "門"], ["开", "開"],
  ["长", "長"], ["东", "東"], ["风", "風"], ["马", "馬"], ["鸟", "鳥"], ["鱼", "魚"],
  ["面", "麵"], ["条", "條"], ["茶", "茶"], ["点", "點"], ["现", "現"], ["这", "這"],
  ["个", "個"], ["们", "們"], ["为", "為"], ["什", "什"], ["么", "麼"], ["样", "樣"],
  ["还", "還"], ["进", "進"], ["过", "過"], ["远", "遠"], ["近", "近"], ["错", "錯"],
  ["银", "銀"], ["钱", "錢"], ["贵", "貴"], ["便", "便"], ["宜", "宜"], ["帮", "幫"],
  ["备", "備"], ["准", "準"], ["离", "離"], ["难", "難"], ["虽", "雖"], ["让", "讓"],
  ["认", "認"], ["识", "識"], ["记", "記"], ["忘", "忘"], ["觉", "覺"], ["变", "變"],
  ["实", "實"], ["际", "際"], ["报", "報"], ["纸", "紙"], ["节", "節"], ["岁", "歲"],
  ["体", "體"], ["检", "檢"], ["护", "護"], ["照", "照"], ["签", "簽"], ["证", "證"],
  ["台", "台"], ["湾", "灣"], ["广", "廣"], ["华", "華"], ["亲", "親"], ["妈", "媽"],
  ["爷", "爺"], ["奶", "奶"], ["师", "師"], ["员", "員"], ["经", "經"], ["理", "理"],
  ["网", "網"], ["络", "絡"], ["讯", "訊"], ["息", "息"], ["业", "業"], ["务", "務"],
  ["发", "發"], ["展", "展"], ["环", "環"], ["境", "境"], ["专", "專"], ["课", "課"],
  ["选", "選"], ["图", "圖"], ["运", "運"], ["动", "動"], ["游", "遊"], ["戏", "戲"],
  ["声", "聲"], ["调", "調"], ["韵", "韻"], ["笔", "筆"], ["画", "畫"], ["简", "簡"],
  ["繁", "繁"], ["译", "譯"], ["总", "總"], ["结", "結"], ["级", "級"], ["标", "標"],
];

const S2T_MAP = new Map<string, string>(STATIC_S2T_PAIRS);
const T2S_MAP = new Map<string, string>(STATIC_S2T_PAIRS.map(([s, t]) => [t, s]));

// Enrich character maps from SEED_VOCABULARY pairs
for (const v of SEED_VOCABULARY) {
  if (v.languageCode === "zh" && v.zhSimplified && v.zhTraditional) {
    const sChars = Array.from(v.zhSimplified);
    const tChars = Array.from(v.zhTraditional);
    if (sChars.length === tChars.length) {
      for (let i = 0; i < sChars.length; i++) {
        if (sChars[i] !== tChars[i]) {
          if (!S2T_MAP.has(sChars[i])) S2T_MAP.set(sChars[i], tChars[i]);
          if (!T2S_MAP.has(tChars[i])) T2S_MAP.set(tChars[i], sChars[i]);
        }
      }
    }
  }
}

export function convertChineseScript(text: string, direction: "s2t" | "t2s"): string {
  const map = direction === "s2t" ? S2T_MAP : T2S_MAP;
  return Array.from(text)
    .map((ch) => map.get(ch) ?? ch)
    .join("");
}

// ============================================================================
// 3. GERMAN VERB CONJUGATION TABLE (24 ESSENTIAL VERBS)
// ============================================================================
export interface GermanVerbEntry {
  infinitive: string;
  meaningVi: string;
  type: "Bất quy tắc" | "Quy tắc" | "Động từ khuyết thiếu" | "Động từ tách";
  ich: string;
  du: string;
  erSieEs: string;
  wir: string;
  ihr: string;
  sieSie: string;
  praeteritum: string;
  perfekt: string;
  example: string;
}

export const GERMAN_VERB_CONJUGATIONS: GermanVerbEntry[] = [
  {
    infinitive: "sein",
    meaningVi: "thì, là, ở",
    type: "Bất quy tắc",
    ich: "bin",
    du: "bist",
    erSieEs: "ist",
    wir: "sind",
    ihr: "seid",
    sieSie: "sind",
    praeteritum: "war",
    perfekt: "ist gewesen",
    example: "Ich bin Student in Berlin.",
  },
  {
    infinitive: "haben",
    meaningVi: "có",
    type: "Bất quy tắc",
    ich: "habe",
    du: "hast",
    erSieEs: "hat",
    wir: "haben",
    ihr: "habt",
    sieSie: "haben",
    praeteritum: "hatte",
    perfekt: "hat gehabt",
    example: "Wir haben heute viel Zeit.",
  },
  {
    infinitive: "werden",
    meaningVi: "trở nên, sẽ (trợ động từ tương lai/bị động)",
    type: "Bất quy tắc",
    ich: "werde",
    du: "wirst",
    erSieEs: "wird",
    wir: "werden",
    ihr: "werdet",
    sieSie: "werden",
    praeteritum: "wurde",
    perfekt: "ist geworden",
    example: "Es wird bald Sommer.",
  },
  {
    infinitive: "gehen",
    meaningVi: "đi (bộ)",
    type: "Bất quy tắc",
    ich: "gehe",
    du: "gehst",
    erSieEs: "geht",
    wir: "gehen",
    ihr: "geht",
    sieSie: "gehen",
    praeteritum: "ging",
    perfekt: "ist gegangen",
    example: "Ich gehe jeden Tag zur Arbeit.",
  },
  {
    infinitive: "kommen",
    meaningVi: "đến, xuất thân từ",
    type: "Bất quy tắc",
    ich: "komme",
    du: "kommst",
    erSieEs: "kommt",
    wir: "kommen",
    ihr: "kommt",
    sieSie: "kommen",
    praeteritum: "kam",
    perfekt: "ist gekommen",
    example: "Woher kommen Sie?",
  },
  {
    infinitive: "sprechen",
    meaningVi: "nói (ngôn ngữ)",
    type: "Bất quy tắc",
    ich: "spreche",
    du: "sprichst",
    erSieEs: "spricht",
    wir: "sprechen",
    ihr: "sprecht",
    sieSie: "sprechen",
    praeteritum: "sprach",
    perfekt: "hat gesprochen",
    example: "Er spricht sehr gut Deutsch.",
  },
  {
    infinitive: "fahren",
    meaningVi: "đi bằng phương tiện, lái xe",
    type: "Bất quy tắc",
    ich: "fahre",
    du: "fährst",
    erSieEs: "fährt",
    wir: "fahren",
    ihr: "fahrt",
    sieSie: "fahren",
    praeteritum: "fuhr",
    perfekt: "ist gefahren",
    example: "Sie fährt mit dem Zug nach München.",
  },
  {
    infinitive: "essen",
    meaningVi: "ăn",
    type: "Bất quy tắc",
    ich: "esse",
    du: "isst",
    erSieEs: "isst",
    wir: "essen",
    ihr: "esst",
    sieSie: "essen",
    praeteritum: "aß",
    perfekt: "hat gegessen",
    example: "Was isst du gerne zum Frühstück?",
  },
  {
    infinitive: "trinken",
    meaningVi: "uống",
    type: "Bất quy tắc",
    ich: "trinke",
    du: "trinkst",
    erSieEs: "trinkt",
    wir: "trinken",
    ihr: "trinkt",
    sieSie: "trinken",
    praeteritum: "trank",
    perfekt: "hat getrunken",
    example: "Morgens trinke ich Kaffee.",
  },
  {
    infinitive: "lesen",
    meaningVi: "đọc",
    type: "Bất quy tắc",
    ich: "lese",
    du: "liest",
    erSieEs: "liest",
    wir: "lesen",
    ihr: "lest",
    sieSie: "lesen",
    praeteritum: "las",
    perfekt: "hat gelesen",
    example: "Anna liest eine deutsche Zeitung.",
  },
  {
    infinitive: "schreiben",
    meaningVi: "viết",
    type: "Bất quy tắc",
    ich: "schreibe",
    du: "schreibst",
    erSieEs: "schreibt",
    wir: "schreiben",
    ihr: "schreibt",
    sieSie: "schreiben",
    praeteritum: "schrieb",
    perfekt: "hat geschrieben",
    example: "Ich schreibe eine E-Mail an meinen Chef.",
  },
  {
    infinitive: "nehmen",
    meaningVi: "lấy, cầm, bắt (xe)",
    type: "Bất quy tắc",
    ich: "nehme",
    du: "nimmst",
    erSieEs: "nimmt",
    wir: "nehmen",
    ihr: "nehmt",
    sieSie: "nehmen",
    praeteritum: "nahm",
    perfekt: "hat genommen",
    example: "Ich nehme die U-Bahn Linie 2.",
  },
  {
    infinitive: "geben",
    meaningVi: "đưa, tặng (es gibt = có)",
    type: "Bất quy tắc",
    ich: "gebe",
    du: "gibst",
    erSieEs: "gibt",
    wir: "geben",
    ihr: "gebt",
    sieSie: "geben",
    praeteritum: "gab",
    perfekt: "hat gegeben",
    example: "Es gibt hier ein gutes Restaurant.",
  },
  {
    infinitive: "sehen",
    meaningVi: "nhìn, xem",
    type: "Bất quy tắc",
    ich: "sehe",
    du: "siehst",
    erSieEs: "sieht",
    wir: "sehen",
    ihr: "seht",
    sieSie: "sehen",
    praeteritum: "sah",
    perfekt: "hat gesehen",
    example: "Siehst du das rote Gebäude dort?",
  },
  {
    infinitive: "lernen",
    meaningVi: "học tập",
    type: "Quy tắc",
    ich: "lerne",
    du: "lernst",
    erSieEs: "lernt",
    wir: "lernen",
    ihr: "lernt",
    sieSie: "lernen",
    praeteritum: "lernte",
    perfekt: "hat gelernt",
    example: "Wir lernen zusammen für die Prüfung.",
  },
  {
    infinitive: "arbeiten",
    meaningVi: "làm việc",
    type: "Quy tắc",
    ich: "arbeite",
    du: "arbeitest",
    erSieEs: "arbeitet",
    wir: "arbeiten",
    ihr: "arbeitet",
    sieSie: "arbeiten",
    praeteritum: "arbeitete",
    perfekt: "hat gearbeitet",
    example: "Er arbeitet als Ingenieur in Stuttgart.",
  },
  {
    infinitive: "wohnen",
    meaningVi: "sống, cư trú",
    type: "Quy tắc",
    ich: "wohne",
    du: "wohnst",
    erSieEs: "wohnt",
    wir: "wohnen",
    ihr: "wohnt",
    sieSie: "wohnen",
    praeteritum: "wohnte",
    perfekt: "hat gewohnt",
    example: "Ich wohne seit zwei Jahren in Hamburg.",
  },
  {
    infinitive: "können",
    meaningVi: "có thể (năng lực)",
    type: "Động từ khuyết thiếu",
    ich: "kann",
    du: "kannst",
    erSieEs: "kann",
    wir: "können",
    ihr: "könnt",
    sieSie: "können",
    praeteritum: "konnte",
    perfekt: "hat gekonnt",
    example: "Kannst du mir bitte helfen?",
  },
  {
    infinitive: "müssen",
    meaningVi: "phải (bắt buộc)",
    type: "Động từ khuyết thiếu",
    ich: "muss",
    du: "musst",
    erSieEs: "muss",
    wir: "müssen",
    ihr: "müsst",
    sieSie: "müssen",
    praeteritum: "musste",
    perfekt: "hat gemusst",
    example: "Ich muss morgen früh aufstehen.",
  },
  {
    infinitive: "wollen",
    meaningVi: "muốn (dự định rõ)",
    type: "Động từ khuyết thiếu",
    ich: "will",
    du: "willst",
    erSieEs: "will",
    wir: "wollen",
    ihr: "wollt",
    sieSie: "wollen",
    praeteritum: "wollte",
    perfekt: "hat gewollt",
    example: "Sie will in Deutschland studieren.",
  },
  {
    infinitive: "dürfen",
    meaningVi: "được phép",
    type: "Động từ khuyết thiếu",
    ich: "darf",
    du: "darfst",
    erSieEs: "darf",
    wir: "dürfen",
    ihr: "dürft",
    sieSie: "dürfen",
    praeteritum: "durfte",
    perfekt: "hat gedurft",
    example: "Hier darf man nicht rauchen.",
  },
  {
    infinitive: "aufstehen",
    meaningVi: "thức dậy",
    type: "Động từ tách",
    ich: "stehe ... auf",
    du: "stehst ... auf",
    erSieEs: "steht ... auf",
    wir: "stehen ... auf",
    ihr: "steht ... auf",
    sieSie: "stehen ... auf",
    praeteritum: "stand ... auf",
    perfekt: "ist aufgestanden",
    example: "Ich stehe um 6:30 Uhr auf.",
  },
];

// ============================================================================
// 4. GERMAN ARTICLE LOOKUP & SUFFIX PREDICTOR
// ============================================================================
export interface ArticleLookupResult {
  noun: string;
  article: "der" | "die" | "das" | "unknown";
  source: "dictionary" | "suffix_rule" | "unknown";
  explanationVi: string;
  translationVi?: string;
  plural?: string;
}

const FEMININE_SUFFIXES = ["ung", "heit", "keit", "schaft", "tion", "sion", "tät", "ik", "ur", "ei", "in"];
const NEUTER_SUFFIXES = ["chen", "lein", "ment", "um", "ma", "tum"];
const MASCULINE_SUFFIXES = ["ling", "ismus", "ist", "or", "ant", "ig", "ich"];

export function lookupGermanArticle(rawInput: string): ArticleLookupResult {
  const clean = rawInput.trim().replace(/^(der|die|das)\s+/i, "").trim();
  if (!clean) {
    return {
      noun: "",
      article: "unknown",
      source: "unknown",
      explanationVi: "Hãy nhập một danh từ tiếng Đức (ví dụ: Wohnung, Buch, Lehrer, Mädchen).",
    };
  }

  const lower = clean.toLowerCase();

  // 1. Exact check in SEED_VOCABULARY
  const match = SEED_VOCABULARY.find(
    (v) =>
      v.languageCode === "de" &&
      v.deArticle &&
      v.word.replace(/^(der|die|das)\s+/i, "").trim().toLowerCase() === lower
  );

  if (match && match.deArticle) {
    return {
      noun: match.word.replace(/^(der|die|das)\s+/i, "").trim(),
      article: match.deArticle,
      source: "dictionary",
      translationVi: match.translationVi,
      plural: match.dePlural,
      explanationVi: `Tìm thấy trong từ điển ChMany (${match.levelCode}): "${match.deArticle} ${match.word.replace(
        /^(der|die|das)\s+/i,
        ""
      )}" — nghĩa là "${match.translationVi}".`,
    };
  }

  // 2. Linguistic suffix rule check
  for (const suf of FEMININE_SUFFIXES) {
    if (lower.endsWith(suf) && lower.length > suf.length + 1) {
      return {
        noun: clean.charAt(0).toUpperCase() + clean.slice(1),
        article: "die",
        source: "suffix_rule",
        explanationVi: `Danh từ kết thúc bằng hậu tố "-${suf}" hầu như luôn thuộc giống cái (die).`,
      };
    }
  }
  for (const suf of NEUTER_SUFFIXES) {
    if (lower.endsWith(suf) && lower.length > suf.length + 1) {
      return {
        noun: clean.charAt(0).toUpperCase() + clean.slice(1),
        article: "das",
        source: "suffix_rule",
        explanationVi: `Danh từ kết thúc bằng hậu tố "-${suf}" theo quy tắc hình thái thuộc giống trung (das).`,
      };
    }
  }
  for (const suf of MASCULINE_SUFFIXES) {
    if (lower.endsWith(suf) && lower.length > suf.length + 1) {
      return {
        noun: clean.charAt(0).toUpperCase() + clean.slice(1),
        article: "der",
        source: "suffix_rule",
        explanationVi: `Danh từ kết thúc bằng hậu tố "-${suf}" thường thuộc giống đực (der).`,
      };
    }
  }

  return {
    noun: clean.charAt(0).toUpperCase() + clean.slice(1),
    article: "unknown",
    source: "unknown",
    explanationVi:
      "Danh từ này không nằm trong nhóm đuôi từ cố định và chưa có trong từ điển cục bộ. Hãy tra kỹ giống từ kèm số nhiều khi học.",
  };
}
