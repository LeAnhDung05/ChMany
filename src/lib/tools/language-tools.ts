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
// 2. SIMPLIFIED <-> TRADITIONAL CONVERTER (300+ HIGH-FREQ HSK/TOCFL PAIRS)
// ============================================================================
export const STATIC_S2T_PAIRS: [string, string][] = [
  ["爱", "愛"], ["罢", "罷"], ["办", "辦"], ["帮", "幫"], ["宝", "寶"], ["报", "報"],
  ["备", "備"], ["贝", "貝"], ["笔", "筆"], ["币", "幣"], ["毕", "畢"], ["边", "邊"],
  ["编", "編"], ["变", "變"], ["标", "標"], ["宾", "賓"], ["补", "補"], ["布", "佈"],
  ["才", "才"], ["财", "財"], ["参", "參"], ["餐", "餐"], ["层", "層"], ["产", "產"],
  ["长", "長"], ["场", "場"], ["厂", "廠"], ["车", "車"], ["彻", "徹"], ["陈", "陳"],
  ["称", "稱"], ["诚", "誠"], ["迟", "遲"], ["齿", "齒"], ["冲", "衝"], ["虫", "蟲"],
  ["处", "處"], ["传", "傳"], ["创", "創"], ["辞", "辭"], ["词", "詞"], ["从", "從"],
  ["错", "錯"], ["达", "達"], ["带", "帶"], ["单", "單"], ["担", "擔"], ["当", "當"],
  ["档", "檔"], ["导", "導"], ["岛", "島"], ["灯", "燈"], ["邓", "鄧"], ["敌", "敵"],
  ["递", "遞"], ["点", "點"], ["电", "電"], ["垫", "墊"], ["东", "東"], ["冻", "凍"],
  ["动", "動"], ["独", "獨"], ["读", "讀"], ["断", "斷"], ["对", "對"], ["队", "隊"],
  ["顿", "頓"], ["夺", "奪"], ["鹅", "鵝"], ["恶", "惡"], ["儿", "兒"], ["尔", "爾"],
  ["发", "發"], ["罚", "罰"], ["繁", "繁"], ["饭", "飯"], ["范", "範"], ["访", "訪"],
  ["飞", "飛"], ["费", "費"], ["纷", "紛"], ["风", "風"], ["丰", "豐"], ["凤", "鳳"],
  ["肤", "膚"], ["妇", "婦"], ["复", "複"], ["负", "負"], ["该", "該"], ["盖", "蓋"],
  ["干", "幹"], ["赶", "趕"], ["刚", "剛"], ["钢", "鋼"], ["纲", "綱"], ["个", "個"],
  ["给", "給"], ["构", "構"], ["购", "購"], ["顾", "顧"], ["关", "關"], ["观", "觀"],
  ["馆", "館"], ["广", "廣"], ["归", "歸"], ["规", "規"], ["贵", "貴"], ["国", "國"],
  ["过", "過"], ["汉", "漢"], ["号", "號"], ["合", "合"], ["红", "紅"], ["后", "後"],
  ["护", "護"], ["户", "戶"], ["华", "華"], ["画", "畫"], ["划", "劃"], ["话", "話"],
  ["怀", "懷"], ["坏", "壞"], ["欢", "歡"], ["环", "環"], ["还", "還"], ["换", "換"],
  ["黄", "黃"], ["汇", "彙"], ["会", "會"], ["货", "貨"], ["获", "獲"], ["机", "機"],
  ["鸡", "雞"], ["积", "積"], ["极", "極"], ["级", "級"], ["际", "際"], ["继", "繼"],
  ["纪", "紀"], ["记", "記"], ["济", "濟"], ["计", "計"], ["价", "價"], ["驾", "駕"],
  ["间", "間"], ["简", "簡"], ["见", "見"], ["鉴", "鑑"], ["键", "鍵"], ["渐", "漸"],
  ["奖", "獎"], ["讲", "講"], ["胶", "膠"], ["阶", "階"], ["节", "節"], ["结", "結"],
  ["届", "屆"], ["紧", "緊"], ["进", "進"], ["经", "經"], ["惊", "驚"], ["竞", "競"],
  ["净", "淨"], ["静", "靜"], ["镜", "鏡"], ["纠", "糾"], ["旧", "舊"], ["举", "舉"],
  ["据", "據"], ["剧", "劇"], ["觉", "覺"], ["决", "決"], ["绝", "絕"], ["军", "軍"],
  ["开", "開"], ["凯", "凱"], ["颗", "顆"], ["课", "課"], ["垦", "墾"], ["库", "庫"],
  ["块", "塊"], ["宽", "寬"], ["况", "況"], ["亏", "虧"], ["扩", "擴"], ["腊", "臘"],
  ["来", "來"], ["兰", "蘭"], ["蓝", "藍"], ["览", "覽"], ["劳", "勞"], ["乐", "樂"],
  ["类", "類"], ["离", "離"], ["礼", "禮"], ["历", "歷"], ["励", "勵"], ["丽", "麗"],
  ["连", "連"], ["联", "聯"], ["练", "練"], ["粮", "糧"], ["两", "兩"], ["辆", "輛"],
  ["疗", "療"], ["辽", "遼"], ["临", "臨"], ["邻", "鄰"], ["领", "領"], ["龙", "龍"],
  ["楼", "樓"], ["录", "錄"], ["陆", "陸"], ["虑", "慮"], ["绿", "綠"], ["论", "論"],
  ["罗", "羅"], ["马", "馬"], ["吗", "嗎"], ["妈", "媽"], ["码", "碼"], ["买", "買"],
  ["卖", "賣"], ["迈", "邁"], ["满", "滿"], ["猫", "貓"], ["贸", "貿"], ["么", "麼"],
  ["没", "沒"], ["门", "門"], ["们", "們"], ["梦", "夢"], ["面", "麵"], ["灭", "滅"],
  ["难", "難"], ["脑", "腦"], ["闹", "鬧"], ["拟", "擬"], ["鸟", "鳥"], ["宁", "寧"],
  ["农", "農"], ["盘", "盤"], ["赔", "賠"], ["评", "評"], ["凭", "憑"], ["齐", "齊"],
  ["启", "啟"], ["气", "氣"], ["弃", "棄"], ["签", "簽"], ["钱", "錢"], ["浅", "淺"],
  ["枪", "槍"], ["强", "強"], ["墙", "牆"], ["桥", "橋"], ["亲", "親"], ["轻", "輕"],
  ["倾", "傾"], ["请", "請"], ["庆", "慶"], ["穷", "窮"], ["区", "區"], ["驱", "驅"],
  ["趋", "趨"], ["权", "權"], ["确", "確"], ["让", "讓"], ["热", "熱"], ["认", "認"],
  ["荣", "榮"], ["软", "軟"], ["润", "潤"], ["赛", "賽"], ["扫", "掃"], ["杀", "殺"],
  ["伤", "傷"], ["赏", "賞"], ["烧", "燒"], ["设", "設"], ["审", "審"], ["声", "聲"],
  ["胜", "勝"], ["师", "師"], ["诗", "詩"], ["实", "實"], ["识", "識"], ["时", "時"],
  ["驶", "駛"], ["势", "勢"], ["饰", "飾"], ["试", "試"], ["视", "視"], ["适", "適"],
  ["寿", "壽"], ["书", "書"], ["输", "輸"], ["术", "術"], ["树", "樹"], ["数", "數"],
  ["双", "雙"], ["谁", "誰"], ["税", "稅"], ["顺", "順"], ["说", "說"], ["丝", "絲"],
  ["诉", "訴"], ["虽", "雖"], ["随", "隨"], ["岁", "歲"], ["孙", "孫"], ["损", "損"],
  ["缩", "縮"], ["锁", "鎖"], ["台", "臺"], ["态", "態"], ["谈", "談"], ["汤", "湯"],
  ["讨", "討"], ["腾", "騰"], ["题", "題"], ["体", "體"], ["条", "條"], ["调", "調"],
  ["铁", "鐵"], ["听", "聽"], ["厅", "廳"], ["统", "統"], ["头", "頭"], ["图", "圖"],
  ["团", "團"], ["湾", "灣"], ["万", "萬"], ["网", "網"], ["为", "為"], ["维", "維"],
  ["伟", "偉"], ["卫", "衛"], ["温", "溫"], ["稳", "穩"], ["问", "問"], ["务", "務"],
  ["误", "誤"], ["习", "習"], ["戏", "戲"], ["细", "細"], ["鲜", "鮮"], ["闲", "閒"],
  ["显", "顯"], ["险", "險"], ["县", "縣"], ["现", "現"], ["献", "獻"], ["宪", "憲"],
  ["线", "線"], ["乡", "鄉"], ["响", "響"], ["项", "項"], ["销", "銷"], ["协", "協"],
  ["写", "寫"], ["谢", "謝"], ["兴", "興"], ["选", "選"], ["学", "學"], ["训", "訓"],
  ["讯", "訊"], ["亚", "亞"], ["严", "嚴"], ["盐", "鹽"], ["颜", "顏"], ["验", "驗"],
  ["阳", "陽"], ["养", "養"], ["样", "樣"], ["药", "藥"], ["爷", "爺"], ["业", "業"],
  ["页", "頁"], ["叶", "葉"], ["医", "醫"], ["仪", "儀"], ["遗", "遺"], ["义", "義"],
  ["艺", "藝"], ["议", "議"], ["译", "譯"], ["异", "異"], ["亿", "億"], ["忆", "憶"],
  ["阴", "陰"], ["银", "銀"], ["饮", "飲"], ["隐", "隱"], ["应", "應"], ["营", "營"],
  ["拥", "擁"], ["优", "優"], ["邮", "郵"], ["游", "遊"], ["鱼", "魚"], ["娱", "娛"],
  ["与", "與"], ["语", "語"], ["预", "預"], ["圆", "圓"], ["园", "園"], ["员", "員"],
  ["远", "遠"], ["愿", "願"], ["约", "約"], ["跃", "躍"], ["云", "雲"], ["运", "運"],
  ["韵", "韻"], ["杂", "雜"], ["灾", "災"], ["载", "載"], ["赞", "讚"], ["责", "責"],
  ["择", "擇"], ["则", "則"], ["赠", "贈"], ["债", "債"], ["战", "戰"], ["张", "張"],
  ["账", "賬"], ["这", "這"], ["针", "針"], ["镇", "鎮"], ["阵", "陣"], ["争", "爭"],
  ["证", "證"], ["织", "織"], ["职", "職"], ["执", "執"], ["纸", "紙"], ["质", "質"],
  ["钟", "鐘"], ["终", "終"], ["种", "種"], ["众", "眾"], ["周", "週"], ["猪", "豬"],
  ["专", "專"], ["转", "轉"], ["赚", "賺"], ["装", "裝"], ["壮", "壯"], ["状", "狀"],
  ["准", "準"], ["资", "資"], ["总", "總"], ["纵", "縱"], ["组", "組"], ["钻", "鑽"],
];

export interface ScriptContrastCard {
  simplified: string;
  traditional: string;
  pinyin: string;
  meaningVi: string;
  ruleTipVi: string;
}

export const SIMPLIFIED_TRADITIONAL_CONTRAST_DECK: ScriptContrastCard[] = [
  { simplified: "学习", traditional: "學習", pinyin: "xuéxí", meaningVi: "Học tập", ruleTipVi: "子 ở dưới giữ nguyên; phần đầu 學 rút gọn thành 3 nét chấm." },
  { simplified: "汉语", traditional: "漢語", pinyin: "Hànyǔ", meaningVi: "Tiếng Hán", ruleTipVi: "Bộ Ngôn 言 ở bên trái luôn rút thành 讠 trong Giản thể." },
  { simplified: "请问", traditional: "請問", pinyin: "qǐngwèn", meaningVi: "Xin hỏi", ruleTipVi: "Bộ Môn 門 rút thành 门, bộ Ngôn 言 rút thành 讠." },
  { simplified: "谢谢", traditional: "謝謝", pinyin: "xièxie", meaningVi: "Cảm ơn", ruleTipVi: "Chữ 謝 rút bộ Ngôn bên trái thành 讠." },
  { simplified: "时间", traditional: "時間", pinyin: "shíjiān", meaningVi: "Thời gian", ruleTipVi: "時 → 时 (dùng 寸); 間 → 间 (門 → 门)." },
  { simplified: "买东西", traditional: "買東西", pinyin: "mǎi dōngxi", meaningVi: "Mua đồ", ruleTipVi: "Bộ Bối 貝 rút thành 贝; 東 rút thành 东." },
  { simplified: "飞机", traditional: "飛機", pinyin: "fēijī", meaningVi: "Máy bay", ruleTipVi: "飛 giữ 1 cánh 飞; 機 rút thành 木 + 几." },
  { simplified: "银行", traditional: "銀行", pinyin: "yínháng", meaningVi: "Ngân hàng", ruleTipVi: "Bộ Kim 金 bên trái luôn rút thành 钅." },
  { simplified: "准备", traditional: "準備", pinyin: "zhǔnbèi", meaningVi: "Chuẩn bị", ruleTipVi: "Chấm thủy 氵 rút gọn thành 冫 trong 准." },
  { simplified: "电脑", traditional: "電腦", pinyin: "diànnǎo", meaningVi: "Máy tính", ruleTipVi: "電 bỏ bộ Vũ 雨 ở trên thành 电." },
  { simplified: "练习", traditional: "練習", pinyin: "liànxí", meaningVi: "Luyện tập", ruleTipVi: "Bộ Mịch 糹 bên trái luôn rút thành 纟." },
  { simplified: "餐厅", traditional: "餐廳", pinyin: "cāntīng", meaningVi: "Nhà hàng", ruleTipVi: "廳 rút gọn toàn bộ phần trong thành 丁 (厅)." },
  { simplified: "火车站", traditional: "火車站", pinyin: "huǒchēzhàn", meaningVi: "Ga tàu hỏa", ruleTipVi: "Bộ Xa 車 rút thành 车 trong mọi chữ ghép." },
  { simplified: "台湾", traditional: "臺灣", pinyin: "Táiwān", meaningVi: "Đài Loan", ruleTipVi: "灣 dùng 亦/彎 phức tạp, Giản thể dùng 弯." },
  { simplified: "贸易", traditional: "貿易", pinyin: "màoyì", meaningVi: "Thương mại", ruleTipVi: "Bộ Bối 貝 bên dưới rút thành 贝." },
  { simplified: "运输", traditional: "運輸", pinyin: "yùnshū", meaningVi: "Vận chuyển", ruleTipVi: "軍 → 军; 車 → 车." },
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
  {
    infinitive: "sollen",
    meaningVi: "nên, được yêu cầu (lời khuyên/quy định)",
    type: "Động từ khuyết thiếu",
    ich: "soll",
    du: "sollst",
    erSieEs: "soll",
    wir: "sollen",
    ihr: "sollt",
    sieSie: "sollen",
    praeteritum: "sollte",
    perfekt: "hat gesollt",
    example: "Du solltest heute früh schlafen gehen.",
  },
  {
    infinitive: "mögen",
    meaningVi: "thích (Konjunktiv II: möchte = muốn)",
    type: "Động từ khuyết thiếu",
    ich: "mag",
    du: "magst",
    erSieEs: "mag",
    wir: "mögen",
    ihr: "mögt",
    sieSie: "mögen",
    praeteritum: "mochte",
    perfekt: "hat gemocht",
    example: "Ich mag vietnamesischen Kaffee sehr gern.",
  },
  {
    infinitive: "wissen",
    meaningVi: "biết (một sự thật / thông tin)",
    type: "Bất quy tắc",
    ich: "weiß",
    du: "weißt",
    erSieEs: "weiß",
    wir: "wissen",
    ihr: "wisst",
    sieSie: "wissen",
    praeteritum: "wusste",
    perfekt: "hat gewusst",
    example: "Weißt du, wann der nächste ICE fährt?",
  },
  {
    infinitive: "helfen",
    meaningVi: "giúp đỡ (+ Dativ)",
    type: "Bất quy tắc",
    ich: "helfe",
    du: "hilfst",
    erSieEs: "hilft",
    wir: "helfen",
    ihr: "helft",
    sieSie: "helfen",
    praeteritum: "half",
    perfekt: "hat geholfen",
    example: "Mein Kollege hilft mir bei dem Formular.",
  },
  {
    infinitive: "treffen",
    meaningVi: "gặp gỡ (+ Akkusativ)",
    type: "Bất quy tắc",
    ich: "treffe",
    du: "triffst",
    erSieEs: "trifft",
    wir: "treffen",
    ihr: "trefft",
    sieSie: "treffen",
    praeteritum: "traf",
    perfekt: "hat getroffen",
    example: "Am Samstag treffe ich meine Freunde im Park.",
  },
  {
    infinitive: "schlafen",
    meaningVi: "ngủ",
    type: "Bất quy tắc",
    ich: "schlafe",
    du: "schläfst",
    erSieEs: "schläft",
    wir: "schlafen",
    ihr: "schlaft",
    sieSie: "schlafen",
    praeteritum: "schlief",
    perfekt: "hat geschlafen",
    example: "Hast du letzte Nacht gut geschlafen?",
  },
  {
    infinitive: "bleiben",
    meaningVi: "ở lại (Perfekt dùng sein)",
    type: "Bất quy tắc",
    ich: "bleibe",
    du: "bleibst",
    erSieEs: "bleibt",
    wir: "bleiben",
    ihr: "bleibt",
    sieSie: "bleiben",
    praeteritum: "blieb",
    perfekt: "ist geblieben",
    example: "Wegen des Regens sind wir zu Hause geblieben.",
  },
  {
    infinitive: "verstehen",
    meaningVi: "hiểu (tiền tố không tách)",
    type: "Bất quy tắc",
    ich: "verstehe",
    du: "verstehst",
    erSieEs: "versteht",
    wir: "verstehen",
    ihr: "versteht",
    sieSie: "verstehen",
    praeteritum: "verstand",
    perfekt: "hat verstanden",
    example: "Entschuldigung, ich habe das Wort nicht verstanden.",
  },
  {
    infinitive: "vergessen",
    meaningVi: "quên (tiền tố không tách)",
    type: "Bất quy tắc",
    ich: "vergesse",
    du: "vergisst",
    erSieEs: "vergisst",
    wir: "vergessen",
    ihr: "vergesst",
    sieSie: "vergessen",
    praeteritum: "vergaß",
    perfekt: "hat vergessen",
    example: "Ich habe meinen Regenschirm im Bus vergessen.",
  },
  {
    infinitive: "empfehlen",
    meaningVi: "gợi ý, tiến cử (+ Dat. + Akk.)",
    type: "Bất quy tắc",
    ich: "empfehle",
    du: "empfiehlst",
    erSieEs: "empfiehlt",
    wir: "empfehlen",
    ihr: "empfehlt",
    sieSie: "empfehlen",
    praeteritum: "empfahl",
    perfekt: "hat empfohlen",
    example: "Welches Gericht können Sie mir heute empfehlen?",
  },
  {
    infinitive: "entscheiden",
    meaningVi: "quyết định (sich entscheiden für)",
    type: "Bất quy tắc",
    ich: "entscheide",
    du: "entscheidest",
    erSieEs: "entscheidet",
    wir: "entscheiden",
    ihr: "entscheidet",
    sieSie: "entscheiden",
    praeteritum: "entschied",
    perfekt: "hat entschieden",
    example: "Wir haben uns für das günstigere Angebot entschieden.",
  },
  {
    infinitive: "finden",
    meaningVi: "tìm thấy, cảm thấy",
    type: "Bất quy tắc",
    ich: "finde",
    du: "findest",
    erSieEs: "findet",
    wir: "finden",
    ihr: "findet",
    sieSie: "finden",
    praeteritum: "fand",
    perfekt: "hat gefunden",
    example: "Ich finde diese Übung sehr hilfreich.",
  },
  {
    infinitive: "anfangen",
    meaningVi: "bắt đầu (với + mit Dat.)",
    type: "Động từ tách",
    ich: "fange ... an",
    du: "fängst ... an",
    erSieEs: "fängt ... an",
    wir: "fangen ... an",
    ihr: "fangt ... an",
    sieSie: "fangen ... an",
    praeteritum: "fing ... an",
    perfekt: "hat angefangen",
    example: "Der Deutschkurs fängt pünktlich um neun Uhr an.",
  },
  {
    infinitive: "einkaufen",
    meaningVi: "đi mua sắm (thực phẩm/đồ dùng)",
    type: "Động từ tách",
    ich: "kaufe ... ein",
    du: "kaufst ... ein",
    erSieEs: "kauft ... ein",
    wir: "kaufen ... ein",
    ihr: "kauft ... ein",
    sieSie: "kaufen ... ein",
    praeteritum: "kaufte ... ein",
    perfekt: "hat eingekauft",
    example: "Nach der Arbeit kaufe ich noch im Supermarkt ein.",
  },
  {
    infinitive: "einladen",
    meaningVi: "mời (+ Akk. + zu Dat.)",
    type: "Động từ tách",
    ich: "lade ... ein",
    du: "lädst ... ein",
    erSieEs: "lädt ... ein",
    wir: "laden ... ein",
    ihr: "ladet ... ein",
    sieSie: "laden ... ein",
    praeteritum: "lud ... ein",
    perfekt: "hat eingeladen",
    example: "Ich lade dich herzlich zu meiner Feier ein.",
  },
  {
    infinitive: "mitbringen",
    meaningVi: "mang theo",
    type: "Động từ tách",
    ich: "bringe ... mit",
    du: "bringst ... mit",
    erSieEs: "bringt ... mit",
    wir: "bringen ... mit",
    ihr: "bringt ... mit",
    sieSie: "bringen ... mit",
    praeteritum: "brachte ... mit",
    perfekt: "hat mitgebracht",
    example: "Soll ich etwas zu trinken mitbringen?",
  },
  {
    infinitive: "umziehen",
    meaningVi: "chuyển nhà (Perfekt dùng sein)",
    type: "Động từ tách",
    ich: "ziehe ... um",
    du: "ziehst ... um",
    erSieEs: "zieht ... um",
    wir: "ziehen ... um",
    ihr: "zieht ... um",
    sieSie: "ziehen ... um",
    praeteritum: "zog ... um",
    perfekt: "ist umgezogen",
    example: "Nächsten Monat ziehen wir in eine größere Wohnung um.",
  },
  {
    infinitive: "anrufen",
    meaningVi: "gọi điện cho ai (+ Akkusativ!)",
    type: "Động từ tách",
    ich: "rufe ... an",
    du: "rufst ... an",
    erSieEs: "ruft ... an",
    wir: "rufen ... an",
    ihr: "ruft ... an",
    sieSie: "rufen ... an",
    praeteritum: "rief ... an",
    perfekt: "hat angerufen",
    example: "Ich rufe dich heute Abend kurz an.",
  },
];

// ============================================================================
// 4. GERMAN ARTICLE LOOKUP & SUFFIX PREDICTOR (100+ CORE GOETHE A1-B2 NOUNS)
// ============================================================================
export interface ArticleLookupResult {
  noun: string;
  article: "der" | "die" | "das" | "unknown";
  source: "dictionary" | "suffix_rule" | "unknown";
  explanationVi: string;
  translationVi?: string;
  plural?: string;
}

interface CoreNounRecord {
  noun: string;
  article: "der" | "die" | "das";
  plural: string;
  level: "A1" | "A2" | "B1" | "B2";
  translationVi: string;
}

export const CORE_GERMAN_NOUN_GENDERS: CoreNounRecord[] = [
  { noun: "Adresse", article: "die", plural: "die Adressen", level: "A1", translationVi: "Địa chỉ" },
  { noun: "Ampel", article: "die", plural: "die Ampeln", level: "A2", translationVi: "Đèn giao thông" },
  { noun: "Angebot", article: "das", plural: "die Angebote", level: "A2", translationVi: "Ưu đãi, đề nghị" },
  { noun: "Anmeldung", article: "die", plural: "die Anmeldungen", level: "A1", translationVi: "Đăng ký cư trú / ghi danh" },
  { noun: "Antrag", article: "der", plural: "die Anträge", level: "B1", translationVi: "Đơn xin (hành chính)" },
  { noun: "Antwortbogen", article: "der", plural: "die Antwortbögen", level: "A1", translationVi: "Phiếu trả lời bài thi" },
  { noun: "Apotheke", article: "die", plural: "die Apotheken", level: "A1", translationVi: "Hiệu thuốc" },
  { noun: "Arbeitsplatz", article: "der", plural: "die Arbeitsplätze", level: "A2", translationVi: "Nơi làm việc" },
  { noun: "Arzt", article: "der", plural: "die Ärzte", level: "A1", translationVi: "Bác sĩ" },
  { noun: "Aufgabe", article: "die", plural: "die Aufgaben", level: "A1", translationVi: "Bài tập, nhiệm vụ" },
  { noun: "Aufzug", article: "der", plural: "die Aufzüge", level: "A1", translationVi: "Thang máy" },
  { noun: "Ausbildung", article: "die", plural: "die Ausbildungen", level: "A2", translationVi: "Đào tạo nghề" },
  { noun: "Ausweis", article: "der", plural: "die Ausweise", level: "A1", translationVi: "Thẻ căn cước / giấy tờ tùy thân" },
  { noun: "Bahnhof", article: "der", plural: "die Bahnhöfe", level: "A1", translationVi: "Nhà ga tàu hỏa" },
  { noun: "Balkon", article: "der", plural: "die Balkone", level: "A2", translationVi: "Ban công" },
  { noun: "Bargeld", article: "das", plural: "— (Sg.)", level: "A2", translationVi: "Tiền mặt" },
  { noun: "Beruf", article: "der", plural: "die Berufe", level: "A1", translationVi: "Nghề nghiệp" },
  { noun: "Betriebsrat", article: "der", plural: "die Betriebsräte", level: "B2", translationVi: "Hội đồng công đoàn công ty" },
  { noun: "Bewerbung", article: "die", plural: "die Bewerbungen", level: "B1", translationVi: "Hồ sơ xin việc" },
  { noun: "Bildschirm", article: "der", plural: "die Bildschirme", level: "B1", translationVi: "Màn hình máy tính" },
  { noun: "Brief", article: "der", plural: "die Briefe", level: "A1", translationVi: "Lá thư" },
  { noun: "Brötchen", article: "das", plural: "die Brötchen", level: "A1", translationVi: "Bánh mì ổ nhỏ" },
  { noun: "Buch", article: "das", plural: "die Bücher", level: "A1", translationVi: "Quyển sách" },
  { noun: "Bürgeramt", article: "das", plural: "die Bürgerämter", level: "A2", translationVi: "Văn phòng hành chính quận" },
  { noun: "Chef", article: "der", plural: "die Chefs", level: "A1", translationVi: "Sếp, quản lý" },
  { noun: "Datei", article: "die", plural: "die Dateien", level: "B1", translationVi: "Tệp tin máy tính" },
  { noun: "Datum", article: "das", plural: "die Daten", level: "A1", translationVi: "Ngày tháng" },
  { noun: "Einladung", article: "die", plural: "die Einladungen", level: "A1", translationVi: "Lời mời, thiệp mời" },
  { noun: "Erfahrung", article: "die", plural: "die Erfahrungen", level: "A2", translationVi: "Kinh nghiệm" },
  { noun: "Ergebnis", article: "das", plural: "die Ergebnisse", level: "A2", translationVi: "Kết quả" },
  { noun: "Fach", article: "das", plural: "die Fächer", level: "A2", translationVi: "Môn học, ngăn tủ" },
  { noun: "Fahrkarte", article: "die", plural: "die Fahrkarten", level: "A1", translationVi: "Vé tàu / vé xe" },
  { noun: "Fahrrad", article: "das", plural: "die Fahrräder", level: "A1", translationVi: "Xe đạp" },
  { noun: "Fehler", article: "der", plural: "die Fehler", level: "A1", translationVi: "Lỗi sai" },
  { noun: "Feiertag", article: "der", plural: "die Feiertage", level: "A1", translationVi: "Ngày nghỉ lễ" },
  { noun: "Fenster", article: "das", plural: "die Fenster", level: "A1", translationVi: "Cửa sổ" },
  { noun: "Fieber", article: "das", plural: "— (Sg.)", level: "A1", translationVi: "Cơn sốt" },
  { noun: "Flugzeug", article: "das", plural: "die Flugzeuge", level: "A1", translationVi: "Máy bay" },
  { noun: "Flur", article: "der", plural: "die Flure", level: "A2", translationVi: "Hành lang" },
  { noun: "Formular", article: "das", plural: "die Formulare", level: "A1", translationVi: "Biểu mẫu, tờ khai" },
  { noun: "Führerschein", article: "der", plural: "die Führerscheine", level: "A2", translationVi: "Bằng lái xe" },
  { noun: "Gast", article: "der", plural: "die Gäste", level: "A1", translationVi: "Khách mời" },
  { noun: "Geburtstag", article: "der", plural: "die Geburtstage", level: "A1", translationVi: "Sinh nhật" },
  { noun: "Gehalt", article: "das", plural: "die Gehälter", level: "B1", translationVi: "Mức lương tháng" },
  { noun: "Geschenk", article: "das", plural: "die Geschenke", level: "A1", translationVi: "Món quà" },
  { noun: "Gesundheit", article: "die", plural: "— (Sg.)", level: "A2", translationVi: "Sức khỏe" },
  { noun: "Gleichgewicht", article: "das", plural: "die Gleichgewichte", level: "B2", translationVi: "Sự cân bằng" },
  { noun: "Gleis", article: "das", plural: "die Gleise", level: "A1", translationVi: "Sân ga / đường ray" },
  { noun: "Hausarzt", article: "der", plural: "die Hausärzte", level: "A2", translationVi: "Bác sĩ gia đình" },
  { noun: "Hausordnung", article: "die", plural: "die Hausordnungen", level: "B1", translationVi: "Nội quy khu nhà" },
  { noun: "Heizung", article: "die", plural: "die Heizungen", level: "A2", translationVi: "Hệ thống sưởi" },
  { noun: "Hotel", article: "das", plural: "die Hotels", level: "A1", translationVi: "Khách sạn" },
  { noun: "Klima", article: "das", plural: "die Klimata", level: "B1", translationVi: "Khí hậu" },
  { noun: "Klimawandel", article: "der", plural: "— (Sg.)", level: "B2", translationVi: "Biến đổi khí hậu" },
  { noun: "Kollege", article: "der", plural: "die Kollegen", level: "A1", translationVi: "Đồng nghiệp nam" },
  { noun: "Krankenhaus", article: "das", plural: "die Krankenhäuser", level: "A1", translationVi: "Bệnh viện" },
  { noun: "Krankschreibung", article: "die", plural: "die Krankschreibungen", level: "B1", translationVi: "Giấy chứng nhận nghỉ ốm" },
  { noun: "Kreuzung", article: "die", plural: "die Kreuzungen", level: "A2", translationVi: "Ngã tư" },
  { noun: "Kunde", article: "der", plural: "die Kunden", level: "A1", translationVi: "Khách hàng" },
  { noun: "Lärm", article: "der", plural: "— (Sg.)", level: "B1", translationVi: "Tiếng ồn" },
  { noun: "Lebenslauf", article: "der", plural: "die Lebensläufe", level: "B1", translationVi: "Sơ yếu lý lịch (CV)" },
  { noun: "Lösung", article: "die", plural: "die Lösungen", level: "A1", translationVi: "Giải pháp, đáp án" },
  { noun: "Mädchen", article: "das", plural: "die Mädchen", level: "A1", translationVi: "Cô gái, bé gái (đuôi -chen luôn là das!)" },
  { noun: "Maßnahme", article: "die", plural: "die Maßnahmen", level: "B2", translationVi: "Biện pháp xử lý" },
  { noun: "Medikament", article: "das", plural: "die Medikamente", level: "A2", translationVi: "Thuốc điều trị" },
  { noun: "Miete", article: "die", plural: "die Mieten", level: "A1", translationVi: "Tiền thuê nhà" },
  { noun: "Mietvertrag", article: "der", plural: "die Mietverträge", level: "B1", translationVi: "Hợp đồng thuê nhà" },
  { noun: "Müll", article: "der", plural: "— (Sg.)", level: "A2", translationVi: "Rác thải" },
  { noun: "Nachbar", article: "der", plural: "die Nachbarn", level: "A2", translationVi: "Hàng xóm" },
  { noun: "Nachricht", article: "die", plural: "die Nachrichten", level: "A2", translationVi: "Tin nhắn, bản tin" },
  { noun: "Nebenkosten", article: "die", plural: "die Nebenkosten (Pl.)", level: "B1", translationVi: "Chi phí phụ (điện, nước, sưởi)" },
  { noun: "Paket", article: "das", plural: "die Pakete", level: "A2", translationVi: "Bưu kiện" },
  { noun: "Passwort", article: "das", plural: "die Passwörter", level: "A2", translationVi: "Mật khẩu" },
  { noun: "Pfand", article: "das", plural: "die Pfänder", level: "A2", translationVi: "Tiền cược vỏ chai tái chế" },
  { noun: "Praktikum", article: "das", plural: "die Praktika", level: "A2", translationVi: "Kỳ thực tập" },
  { noun: "Problem", article: "das", plural: "die Probleme", level: "A1", translationVi: "Vấn đề" },
  { noun: "Prüfung", article: "die", plural: "die Prüfungen", level: "A1", translationVi: "Kỳ thi" },
  { noun: "Rabatt", article: "der", plural: "die Rabatte", level: "A2", translationVi: "Chiết khấu, giảm giá" },
  { noun: "Rechnung", article: "die", plural: "die Rechnungen", level: "A1", translationVi: "Hóa đơn" },
  { noun: "Reisepass", article: "der", plural: "die Reisepässe", level: "A1", translationVi: "Hộ chiếu" },
  { noun: "Rezept", article: "das", plural: "die Rezepte", level: "A2", translationVi: "Đơn thuốc / công thức nấu ăn" },
  { noun: "Ruhezeit", article: "die", plural: "die Ruhezeiten", level: "B1", translationVi: "Khung giờ giữ yên lặng" },
  { noun: "Satz", article: "der", plural: "die Sätze", level: "A1", translationVi: "Câu văn" },
  { noun: "Schlüssel", article: "der", plural: "die Schlüssel", level: "A1", translationVi: "Chìa khóa" },
  { noun: "Semester", article: "das", plural: "die Semester", level: "B1", translationVi: "Học kỳ đại học" },
  { noun: "Seminar", article: "das", plural: "die Seminare", level: "B1", translationVi: "Hội thảo, lớp chuyên đề" },
  { noun: "Semmel", article: "die", plural: "die Semmeln", level: "B1", translationVi: "Bánh mì nhỏ (tiếng Đức Áo)" },
  { noun: "Spital", article: "das", plural: "die Spitäler", level: "B1", translationVi: "Bệnh viện (Áo / Thụy Sĩ)" },
  { noun: "Sprache", article: "die", plural: "die Sprachen", level: "A1", translationVi: "Ngôn ngữ" },
  { noun: "Stau", article: "der", plural: "die Staus", level: "A2", translationVi: "Tắc đường" },
  { noun: "Stelle", article: "die", plural: "die Stellen", level: "A1", translationVi: "Vị trí công việc, địa điểm" },
  { noun: "Straßenbahn", article: "die", plural: "die Straßenbahnen", level: "A1", translationVi: "Tàu điện mặt đất" },
  { noun: "Studium", article: "das", plural: "die Studien", level: "A1", translationVi: "Chương trình học đại học" },
  { noun: "Termin", article: "der", plural: "die Termine", level: "A1", translationVi: "Lịch hẹn" },
  { noun: "Treppe", article: "die", plural: "die Treppen", level: "A1", translationVi: "Cầu thang" },
  { noun: "Übernachtung", article: "die", plural: "die Übernachtungen", level: "A1", translationVi: "Lưu trú qua đêm" },
  { noun: "Umwelt", article: "die", plural: "— (Sg.)", level: "B1", translationVi: "Môi trường" },
  { noun: "Unterricht", article: "der", plural: "— (Sg.)", level: "A1", translationVi: "Giờ học, tiết học" },
  { noun: "Unterschrift", article: "die", plural: "die Unterschriften", level: "A1", translationVi: "Chữ ký" },
  { noun: "Urlaub", article: "der", plural: "die Urlaube", level: "A1", translationVi: "Kỳ nghỉ phép" },
  { noun: "Vertrag", article: "der", plural: "die Verträge", level: "B1", translationVi: "Hợp đồng" },
  { noun: "Vorstellungsgespräch", article: "das", plural: "die Vorstellungsgespräche", level: "B1", translationVi: "Buổi phỏng vấn xin việc" },
  { noun: "Wald", article: "der", plural: "die Wälder", level: "A2", translationVi: "Khu rừng" },
  { noun: "Wetter", article: "das", plural: "— (Sg.)", level: "A1", translationVi: "Thời tiết" },
  { noun: "Wochenende", article: "das", plural: "die Wochenenden", level: "A1", translationVi: "Cuối tuần" },
  { noun: "Wohnung", article: "die", plural: "die Wohnungen", level: "A1", translationVi: "Căn hộ" },
  { noun: "Wort", article: "das", plural: "die Wörter / Worte", level: "A1", translationVi: "Từ vựng" },
  { noun: "Wörterbuch", article: "das", plural: "die Wörterbücher", level: "A2", translationVi: "Từ điển" },
  { noun: "Zahnarzt", article: "der", plural: "die Zahnärzte", level: "A2", translationVi: "Bác sĩ nha khoa" },
  { noun: "Zertifikat", article: "das", plural: "die Zertifikate", level: "B1", translationVi: "Chứng chỉ" },
  { noun: "Zeugnis", article: "das", plural: "die Zeugnisse", level: "A2", translationVi: "Bảng điểm / học bạ / giấy chứng nhận" },
  { noun: "Zimmer", article: "das", plural: "die Zimmer", level: "A1", translationVi: "Căn phòng" },
  { noun: "Zoll", article: "der", plural: "die Zölle", level: "A1", translationVi: "Hải quan / thuế quan" },
  { noun: "Zug", article: "der", plural: "die Züge", level: "A1", translationVi: "Chuyến tàu hỏa" },
];

const CORE_GERMAN_NOUN_MAP = new Map<string, CoreNounRecord>(
  CORE_GERMAN_NOUN_GENDERS.map((entry) => [entry.noun.toLowerCase(), entry])
);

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
      explanationVi: "Hãy nhập một danh từ tiếng Đức (ví dụ: Wohnung, Buch, Lehrer, Mädchen, Zeugnis).",
    };
  }

  const lower = clean.toLowerCase();

  // 1. Exact check in curated Goethe A1-B2 noun bank
  const coreHit = CORE_GERMAN_NOUN_MAP.get(lower);
  if (coreHit) {
    return {
      noun: coreHit.noun,
      article: coreHit.article,
      source: "dictionary",
      translationVi: coreHit.translationVi,
      plural: coreHit.plural,
      explanationVi: `Từ chuẩn CEFR ${coreHit.level}: "${coreHit.article} ${coreHit.noun}" — nghĩa là "${coreHit.translationVi}".`,
    };
  }

  // 2. Exact check in SEED_VOCABULARY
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
