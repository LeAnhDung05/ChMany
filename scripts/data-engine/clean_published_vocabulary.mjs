#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PUBLISHED_JSON = path.join(ROOT, "content/data/published_vocabulary_seed.json");
const SUMMARY_JSON = path.join(ROOT, "content/data/vocabulary_audit_summary.json");
const CENTRAL_TS = path.join(ROOT, "src/lib/db/central-vocabulary-data.ts");

/**
 * Authoritative HSK 3.0 (GF0025-2021) verified Pinyin (with accurate tone marks)
 * and official level code for all 188 published Chinese entries.
 */
const ZH_VERIFIED_MAP = {
  "爱": { zhPinyin: "ài", levelCode: "1", zhLevelTag: "一级" },
  "爱好": { zhPinyin: "àihào", levelCode: "1", zhLevelTag: "一级" },
  "八": { zhPinyin: "bā", levelCode: "1", zhLevelTag: "一级" },
  "地": { zhPinyin: "dì / de", levelCode: "1", zhLevelTag: "一级" },
  "吧": { zhPinyin: "ba", levelCode: "1", zhLevelTag: "一级" },
  "白": { zhPinyin: "bái", levelCode: "1", zhLevelTag: "一级" },
  "白天": { zhPinyin: "báitiān", levelCode: "1", zhLevelTag: "一级" },
  "百": { zhPinyin: "bǎi", levelCode: "1", zhLevelTag: "一级" },
  "班": { zhPinyin: "bān", levelCode: "1", zhLevelTag: "一级" },
  "半年": { zhPinyin: "bànnián", levelCode: "1", zhLevelTag: "一级" },
  "半天": { zhPinyin: "bàntiān", levelCode: "1", zhLevelTag: "一级" },
  "帮": { zhPinyin: "bāng", levelCode: "1", zhLevelTag: "一级" },
  "帮忙": { zhPinyin: "bāngmáng", levelCode: "1", zhLevelTag: "一级" },
  "包": { zhPinyin: "bāo", levelCode: "1", zhLevelTag: "一级" },
  "包子": { zhPinyin: "bāozi", levelCode: "1", zhLevelTag: "一级" },
  "杯": { zhPinyin: "bēi", levelCode: "1", zhLevelTag: "一级" },
  "杯子": { zhPinyin: "bēizi", levelCode: "1", zhLevelTag: "一级" },
  "北": { zhPinyin: "běi", levelCode: "1", zhLevelTag: "一级" },
  "北方": { zhPinyin: "běifāng", levelCode: "2", zhLevelTag: "二级" },
  "北京": { zhPinyin: "Běijīng", levelCode: "1", zhLevelTag: "一级" },
  "本": { zhPinyin: "běn", levelCode: "1", zhLevelTag: "一级" },
  "本子": { zhPinyin: "běnzi", levelCode: "1", zhLevelTag: "一级" },
  "比": { zhPinyin: "bǐ", levelCode: "1", zhLevelTag: "一级" },
  "别": { zhPinyin: "bié", levelCode: "1", zhLevelTag: "一级" },
  "别的": { zhPinyin: "biéde", levelCode: "1", zhLevelTag: "一级" },
  "别人": { zhPinyin: "biérén", levelCode: "1", zhLevelTag: "一级" },
  "病": { zhPinyin: "bìng", levelCode: "1", zhLevelTag: "一级" },
  "不但": { zhPinyin: "búdàn", levelCode: "2", zhLevelTag: "二级" },
  "不用": { zhPinyin: "búyòng", levelCode: "2", zhLevelTag: "二级" },
  "往": { zhPinyin: "wǎng", levelCode: "2", zhLevelTag: "二级" },
  "不": { zhPinyin: "bù", levelCode: "1", zhLevelTag: "一级" },
  "菜": { zhPinyin: "cài", levelCode: "1", zhLevelTag: "一级" },
  "茶": { zhPinyin: "chá", levelCode: "1", zhLevelTag: "一级" },
  "差": { zhPinyin: "chà", levelCode: "1", zhLevelTag: "一级" },
  "常": { zhPinyin: "cháng", levelCode: "1", zhLevelTag: "一级" },
  "常常": { zhPinyin: "chángcháng", levelCode: "1", zhLevelTag: "一级" },
  "唱": { zhPinyin: "chàng", levelCode: "1", zhLevelTag: "一级" },
  "车": { zhPinyin: "chē", levelCode: "1", zhLevelTag: "一级" },
  "吃": { zhPinyin: "chī", levelCode: "1", zhLevelTag: "一级" },
  "五": { zhPinyin: "wǔ", levelCode: "1", zhLevelTag: "一级" },
  "出": { zhPinyin: "chū", levelCode: "1", zhLevelTag: "一级" },
  "错": { zhPinyin: "cuò", levelCode: "1", zhLevelTag: "一级" },
  "打": { zhPinyin: "dǎ", levelCode: "1", zhLevelTag: "一级" },
  "大": { zhPinyin: "dà", levelCode: "1", zhLevelTag: "一级" },
  "大家": { zhPinyin: "dàjiā", levelCode: "2", zhLevelTag: "二级" },
  "到": { zhPinyin: "dào", levelCode: "1", zhLevelTag: "一级" },
  "得": { zhPinyin: "de", levelCode: "2", zhLevelTag: "二级" },
  "电": { zhPinyin: "diàn", levelCode: "1", zhLevelTag: "一级" },
  "电脑": { zhPinyin: "diànnǎo", levelCode: "1", zhLevelTag: "一级" },
  "电视": { zhPinyin: "diànshì", levelCode: "1", zhLevelTag: "一级" },
  "电影": { zhPinyin: "diànyǐng", levelCode: "1", zhLevelTag: "一级" },
  "东": { zhPinyin: "dōng", levelCode: "1", zhLevelTag: "一级" },
  "东西": { zhPinyin: "dōngxi", levelCode: "1", zhLevelTag: "一级" },
  "懂": { zhPinyin: "dǒng", levelCode: "2", zhLevelTag: "二级" },
  "对": { zhPinyin: "duì", levelCode: "1", zhLevelTag: "一级" },
  "多": { zhPinyin: "duō", levelCode: "1", zhLevelTag: "一级" },
  "多少": { zhPinyin: "duōshao", levelCode: "1", zhLevelTag: "一级" },
  "饿": { zhPinyin: "è", levelCode: "1", zhLevelTag: "一级" },
  "儿子": { zhPinyin: "érzi", levelCode: "1", zhLevelTag: "一级" },
  "房间": { zhPinyin: "fángjiān", levelCode: "1", zhLevelTag: "一级" },
  "房子": { zhPinyin: "fángzi", levelCode: "1", zhLevelTag: "一级" },
  "半": { zhPinyin: "bàn", levelCode: "1", zhLevelTag: "一级" },
  "非常": { zhPinyin: "fēicháng", levelCode: "1", zhLevelTag: "一级" },
  "分钟": { zhPinyin: "fēnzhōng", levelCode: "1", zhLevelTag: "一级" },
  "高兴": { zhPinyin: "gāoxìng", levelCode: "1", zhLevelTag: "一级" },
  "歌": { zhPinyin: "gē", levelCode: "1", zhLevelTag: "一级" },
  "个": { zhPinyin: "gè", levelCode: "1", zhLevelTag: "一级" },
  "工作": { zhPinyin: "gōngzuò", levelCode: "1", zhLevelTag: "一级" },
  "关": { zhPinyin: "guān", levelCode: "1", zhLevelTag: "一级" },
  "国": { zhPinyin: "guó", levelCode: "1", zhLevelTag: "一级" },
  "过": { zhPinyin: "guò", levelCode: "2", zhLevelTag: "二级" },
  "还": { zhPinyin: "hái", levelCode: "1", zhLevelTag: "一级" },
  "孩子": { zhPinyin: "háizi", levelCode: "1", zhLevelTag: "一级" },
  "汉语": { zhPinyin: "Hànyǔ", levelCode: "1", zhLevelTag: "一级" },
  "好": { zhPinyin: "hǎo", levelCode: "1", zhLevelTag: "一级" },
  "好吃": { zhPinyin: "hǎochī", levelCode: "1", zhLevelTag: "一级" },
  "号": { zhPinyin: "hào", levelCode: "1", zhLevelTag: "一级" },
  "喝": { zhPinyin: "hē", levelCode: "1", zhLevelTag: "一级" },
  "红": { zhPinyin: "hóng", levelCode: "2", zhLevelTag: "二级" },
  "后": { zhPinyin: "hòu", levelCode: "1", zhLevelTag: "一级" },
  "后面": { zhPinyin: "hòumiàn", levelCode: "1", zhLevelTag: "一级" },
  "话": { zhPinyin: "huà", levelCode: "1", zhLevelTag: "一级" },
  "坏": { zhPinyin: "huài", levelCode: "1", zhLevelTag: "一级" },
  "欢迎": { zhPinyin: "huānyíng", levelCode: "2", zhLevelTag: "二级" },
  "回": { zhPinyin: "huí", levelCode: "1", zhLevelTag: "一级" },
  "回答": { zhPinyin: "huídá", levelCode: "1", zhLevelTag: "一级" },
  "会": { zhPinyin: "huì", levelCode: "1", zhLevelTag: "一级" },
  "机场": { zhPinyin: "jīchǎng", levelCode: "1", zhLevelTag: "一级" },
  "鸡蛋": { zhPinyin: "jīdàn", levelCode: "1", zhLevelTag: "一级" },
  "家": { zhPinyin: "jiā", levelCode: "1", zhLevelTag: "一级" },
  "件": { zhPinyin: "jiàn", levelCode: "1", zhLevelTag: "一级" },
  "九": { zhPinyin: "jiǔ", levelCode: "1", zhLevelTag: "一级" },
  "就": { zhPinyin: "jiù", levelCode: "1", zhLevelTag: "一级" },
  "觉得": { zhPinyin: "juéde", levelCode: "1", zhLevelTag: "一级" },
  "开": { zhPinyin: "kāi", levelCode: "1", zhLevelTag: "一级" },
  "开车": { zhPinyin: "kāichē", levelCode: "1", zhLevelTag: "一级" },
  "看": { zhPinyin: "kàn", levelCode: "1", zhLevelTag: "一级" },
  "看见": { zhPinyin: "kànjiàn", levelCode: "1", zhLevelTag: "一级" },
  "考": { zhPinyin: "kǎo", levelCode: "1", zhLevelTag: "一级" },
  "考试": { zhPinyin: "kǎoshì", levelCode: "1", zhLevelTag: "一级" },
  "可以": { zhPinyin: "kěyǐ", levelCode: "1", zhLevelTag: "一级" },
  "渴": { zhPinyin: "kě", levelCode: "1", zhLevelTag: "一级" },
  "课": { zhPinyin: "kè", levelCode: "1", zhLevelTag: "一级" },
  "课本": { zhPinyin: "kèběn", levelCode: "1", zhLevelTag: "一级" },
  "块": { zhPinyin: "kuài", levelCode: "1", zhLevelTag: "一级" },
  "快": { zhPinyin: "kuài", levelCode: "1", zhLevelTag: "一级" },
  "来": { zhPinyin: "lái", levelCode: "1", zhLevelTag: "一级" },
  "年": { zhPinyin: "nián", levelCode: "1", zhLevelTag: "一级" },
  "老师": { zhPinyin: "lǎoshī", levelCode: "1", zhLevelTag: "一级" },
  "了": { zhPinyin: "le", levelCode: "1", zhLevelTag: "一级" },
  "冷": { zhPinyin: "lěng", levelCode: "1", zhLevelTag: "一级" },
  "里": { zhPinyin: "lǐ", levelCode: "1", zhLevelTag: "一级" },
  "两": { zhPinyin: "liǎng", levelCode: "1", zhLevelTag: "一级" },
  "买": { zhPinyin: "mǎi", levelCode: "1", zhLevelTag: "一级" },
  "卖": { zhPinyin: "mài", levelCode: "2", zhLevelTag: "二级" },
  "米饭": { zhPinyin: "mǐfàn", levelCode: "1", zhLevelTag: "一级" },
  "明天": { zhPinyin: "míngtiān", levelCode: "1", zhLevelTag: "一级" },
  "哪儿": { zhPinyin: "nǎr", levelCode: "1", zhLevelTag: "一级" },
  "那": { zhPinyin: "nà", levelCode: "1", zhLevelTag: "一级" },
  "那儿": { zhPinyin: "nàr", levelCode: "1", zhLevelTag: "一级" },
  "哪": { zhPinyin: "nǎ", levelCode: "1", zhLevelTag: "一级" },
  "男": { zhPinyin: "nán", levelCode: "1", zhLevelTag: "一级" },
  "南": { zhPinyin: "nán", levelCode: "1", zhLevelTag: "一级" },
  "难": { zhPinyin: "nán", levelCode: "1", zhLevelTag: "一级" },
  "呢": { zhPinyin: "ne", levelCode: "1", zhLevelTag: "一级" },
  "能": { zhPinyin: "néng", levelCode: "1", zhLevelTag: "一级" },
  "您": { zhPinyin: "nín", levelCode: "1", zhLevelTag: "一级" },
  "牛奶": { zhPinyin: "niúnǎi", levelCode: "1", zhLevelTag: "一级" },
  "女": { zhPinyin: "nǚ", levelCode: "1", zhLevelTag: "一级" },
  "旁边": { zhPinyin: "pángbiān", levelCode: "1", zhLevelTag: "一级" },
  "跑步": { zhPinyin: "pǎobù", levelCode: "2", zhLevelTag: "二级" },
  "朋友": { zhPinyin: "péngyou", levelCode: "1", zhLevelTag: "一级" },
  "便宜": { zhPinyin: "piányi", levelCode: "2", zhLevelTag: "二级" },
  "票": { zhPinyin: "piào", levelCode: "1", zhLevelTag: "一级" },
  "七": { zhPinyin: "qī", levelCode: "1", zhLevelTag: "一级" },
  "前面": { zhPinyin: "qiánmiàn", levelCode: "1", zhLevelTag: "一级" },
  "去": { zhPinyin: "qù", levelCode: "1", zhLevelTag: "一级" },
  "人": { zhPinyin: "rén", levelCode: "1", zhLevelTag: "一级" },
  "认识": { zhPinyin: "rènshi", levelCode: "1", zhLevelTag: "一级" },
  "日": { zhPinyin: "rì", levelCode: "1", zhLevelTag: "一级" },
  "谁": { zhPinyin: "shéi", levelCode: "1", zhLevelTag: "一级" },
  "身体": { zhPinyin: "shēntǐ", levelCode: "1", zhLevelTag: "一级" },
  "时候": { zhPinyin: "shíhou", levelCode: "1", zhLevelTag: "一级" },
  "时间": { zhPinyin: "shíjiān", levelCode: "1", zhLevelTag: "一级" },
  "是": { zhPinyin: "shì", levelCode: "1", zhLevelTag: "一级" },
  "天气": { zhPinyin: "tiānqì", levelCode: "1", zhLevelTag: "一级" },
  "听": { zhPinyin: "tīng", levelCode: "1", zhLevelTag: "一级" },
  "同学": { zhPinyin: "tóngxué", levelCode: "1", zhLevelTag: "一级" },
  "上": { zhPinyin: "shàng", levelCode: "1", zhLevelTag: "一级" },
  "完": { zhPinyin: "wán", levelCode: "2", zhLevelTag: "二级" },
  "晚上": { zhPinyin: "wǎnshang", levelCode: "1", zhLevelTag: "一级" },
  "我": { zhPinyin: "wǒ", levelCode: "1", zhLevelTag: "一级" },
  "我们": { zhPinyin: "wǒmen", levelCode: "1", zhLevelTag: "一级" },
  "午饭": { zhPinyin: "wǔfàn", levelCode: "1", zhLevelTag: "一级" },
  "西": { zhPinyin: "xī", levelCode: "1", zhLevelTag: "一级" },
  "希望": { zhPinyin: "xīwàng", levelCode: "2", zhLevelTag: "二级" },
  "下": { zhPinyin: "xià", levelCode: "1", zhLevelTag: "一级" },
  "下班": { zhPinyin: "xiàbān", levelCode: "1", zhLevelTag: "一级" },
  "下午": { zhPinyin: "xiàwǔ", levelCode: "1", zhLevelTag: "一级" },
  "先": { zhPinyin: "xiān", levelCode: "1", zhLevelTag: "一级" },
  "现在": { zhPinyin: "xiànzài", levelCode: "1", zhLevelTag: "一级" },
  "想": { zhPinyin: "xiǎng", levelCode: "1", zhLevelTag: "一级" },
  "小": { zhPinyin: "xiǎo", levelCode: "1", zhLevelTag: "一级" },
  "小姐": { zhPinyin: "xiǎojiě", levelCode: "1", zhLevelTag: "一级" },
  "写": { zhPinyin: "xiě", levelCode: "1", zhLevelTag: "一级" },
  "谢谢": { zhPinyin: "xièxie", levelCode: "1", zhLevelTag: "一级" },
  "星期": { zhPinyin: "xīngqī", levelCode: "1", zhLevelTag: "一级" },
  "学生": { zhPinyin: "xuésheng", levelCode: "1", zhLevelTag: "一级" },
  "学习": { zhPinyin: "xuéxí", levelCode: "1", zhLevelTag: "一级" },
  "学校": { zhPinyin: "xuéxiào", levelCode: "1", zhLevelTag: "一级" },
  "衣服": { zhPinyin: "yīfu", levelCode: "1", zhLevelTag: "一级" },
  "医生": { zhPinyin: "yīshēng", levelCode: "1", zhLevelTag: "一级" },
  "医院": { zhPinyin: "yīyuàn", levelCode: "1", zhLevelTag: "一级" },
  "有": { zhPinyin: "yǒu", levelCode: "1", zhLevelTag: "一级" },
  "月": { zhPinyin: "yuè", levelCode: "1", zhLevelTag: "一级" },
  "字": { zhPinyin: "zì", levelCode: "1", zhLevelTag: "一级" },
  "再见": { zhPinyin: "zàijiàn", levelCode: "1", zhLevelTag: "一级" },
  "在": { zhPinyin: "zài", levelCode: "1", zhLevelTag: "一级" },
  "怎么": { zhPinyin: "zěnme", levelCode: "1", zhLevelTag: "一级" },
  "怎么样": { zhPinyin: "zěnmeyàng", levelCode: "1", zhLevelTag: "一级" },
  "这": { zhPinyin: "zhè", levelCode: "1", zhLevelTag: "一级" },
  "中国": { zhPinyin: "Zhōngguó", levelCode: "1", zhLevelTag: "一级" },
  "中午": { zhPinyin: "zhōngwǔ", levelCode: "1", zhLevelTag: "一级" },
  "住": { zhPinyin: "zhù", levelCode: "1", zhLevelTag: "一级" },
  "桌子": { zhPinyin: "zhuōzi", levelCode: "1", zhLevelTag: "一级" },
  "昨天": { zhPinyin: "zuótiān", levelCode: "1", zhLevelTag: "一级" },
  "坐": { zhPinyin: "zuò", levelCode: "1", zhLevelTag: "一级" },
  "做": { zhPinyin: "zuò", levelCode: "1", zhLevelTag: "一级" },
};

function normalizeGermanWord(word, deArticle) {
  const trimmed = String(word || "").trim();
  const match = trimmed.match(/^(Der|Die|Das)\s+(.+)$/);
  if (match) {
    return `${match[1].toLowerCase()} ${match[2]}`;
  }
  if (deArticle && !/^(der|die|das)\s+/i.test(trimmed)) {
    return `${deArticle.toLowerCase()} ${trimmed}`;
  }
  return trimmed;
}

function richnessScore(item) {
  let score = 0;
  if (item.exampleSentence) score += 4;
  if (item.exampleTranslationVi) score += 2;
  if (item.dePlural) score += 3;
  if (item.pronunciationIpa || item.pronunciation) score += 2;
  if (item.deArticle) score += 1;
  if (item.topic) score += 1;
  return score;
}

const rawPublished = JSON.parse(fs.readFileSync(PUBLISHED_JSON, "utf-8"));
const deMap = new Map();
const zhList = [];
let zhFixedCount = 0;
let deDuplicatesRemoved = 0;

for (const item of rawPublished) {
  if (item.languageCode === "de") {
    const normalizedWord = normalizeGermanWord(item.word, item.deArticle);
    const normalizedArticle = item.deArticle ? String(item.deArticle).toLowerCase() : undefined;
    const dedupKey = `${item.frameworkId || "cefr"}|${item.levelCode}|${normalizedWord.toLowerCase()}`;
    const cleaned = {
      ...item,
      word: normalizedWord,
      ...(normalizedArticle ? { deArticle: normalizedArticle } : {}),
    };

    const existing = deMap.get(dedupKey);
    if (!existing) {
      deMap.set(dedupKey, cleaned);
    } else {
      deDuplicatesRemoved++;
      if (richnessScore(cleaned) > richnessScore(existing)) {
        deMap.set(dedupKey, cleaned);
      }
    }
  } else if (item.languageCode === "zh") {
    const verified = ZH_VERIFIED_MAP[item.word];
    if (!verified) {
      throw new Error(`Missing verified mapping for published ZH word: ${item.word} (${item.id})`);
    }
    if (item.zhPinyin !== verified.zhPinyin || item.levelCode !== verified.levelCode) {
      zhFixedCount++;
    }
    zhList.push({
      ...item,
      zhPinyin: verified.zhPinyin,
      levelCode: verified.levelCode,
      zhLevelTag: verified.zhLevelTag,
      zhStage: "elementary",
    });
  }
}

const deList = Array.from(deMap.values());
const cleanedAll = [...deList, ...zhList];

fs.writeFileSync(PUBLISHED_JSON, JSON.stringify(cleanedAll, null, 2) + "\n", "utf-8");

const summary = JSON.parse(fs.readFileSync(SUMMARY_JSON, "utf-8"));
summary.generatedAt = new Date().toISOString();
summary.germanPdf.publishedCount = deList.length;
summary.chineseHsk.publishedCount = zhList.length;
summary.totals.totalPublished = cleanedAll.length;
fs.writeFileSync(SUMMARY_JSON, JSON.stringify(summary, null, 2) + "\n", "utf-8");

// Rewrite src/lib/db/central-vocabulary-data.ts preserving metadata exports cleanly
const existingTs = fs.readFileSync(CENTRAL_TS, "utf-8");
const marker = "export const CENTRAL_VOCABULARY_AUDIT_SUMMARY =";
const markerIdx = existingTs.indexOf(marker);
if (markerIdx === -1) {
  throw new Error("Could not locate CENTRAL_VOCABULARY_AUDIT_SUMMARY marker");
}

let headerPart = existingTs.slice(0, markerIdx);
headerPart = headerPart
  .replace(/"verifiedCount": 433,\s*"publishedCount": 433,/g, `"verifiedCount": ${deList.length},\n    "publishedCount": ${deList.length},`)
  .replace(/"publishedRecords": 433,/g, `"publishedRecords": ${deList.length},`)
  .replace(/"duplicateRecords": 0,\s*"rejectedRecords": 27,/g, `"duplicateRecords": ${deDuplicatesRemoved},\n    "rejectedRecords": 27,`);

const newTs = `${headerPart}export const CENTRAL_VOCABULARY_AUDIT_SUMMARY = ${JSON.stringify(summary, null, 2)};

export const CENTRAL_PUBLISHED_VOCABULARY: VocabularyItem[] = ${JSON.stringify(cleanedAll, null, 2)};
`;

fs.writeFileSync(CENTRAL_TS, newTs, "utf-8");

console.log(
  JSON.stringify(
    {
      dePublished: deList.length,
      deDuplicatesRemoved,
      zhPublished: zhList.length,
      zhFixedCount,
      totalPublished: cleanedAll.length,
    },
    null,
    2
  )
);
