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
