"use client";

import { useEffect, useState, useRef } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { studentDataReadiness } from "@/config/student-data-readiness";
import { WritingSubmission } from "@/types";
import { z } from "zod";
import confetti from "canvas-confetti";
import { SkillBankPracticeWidget } from "@/components/skills/SkillBankPracticeWidget";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PenTool,
  Sparkles,
  CheckCircle2,
  Lightbulb,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Copy,
  Keyboard,
  Trophy,
  Check,
} from "lucide-react";

interface WritingPrompt {
  id: string;
  level: string;
  title: string;
  targetLength: string;
  instructions: string;
  targetCountMin: number;
  outline: { step: string; hint: string }[];
  starters: string[];
  vocabBank: { term: string; meaning: string }[];
  sampleText: string;
}

const GERMAN_SPECIAL_CHARS = ["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü", "„", "“"];
const CHINESE_SPECIAL_CHARS = ["。", "，", "、", "？", "！", "：", "「", "」"];

const WRITING_PROMPTS_DE: WritingPrompt[] = [
  {
    id: "de_a1",
    level: "A1 (Goethe Start Deutsch 1)",
    title: "Viết email xin nghỉ học ngắn gọn (Schreiben Teil 2)",
    targetLength: "Khoảng 30 - 40 từ",
    targetCountMin: 20,
    instructions:
      "Bạn không thể đến lớp học tiếng Đức vào ngày mai vì bị ốm. Hãy viết một email ngắn cho cô giáo Muller:\n1. Lý do bạn không thể đến lớp (ốm, đi khám bác sĩ).\n2. Hỏi bài tập về nhà ngày mai.\n3. Khi nào bạn có thể đi học trở lại.",
    outline: [
      { step: "1. Lời chào trang trọng:", hint: "Liebe Frau Muller, / Guten Tag Frau Muller," },
      { step: "2. Nêu lý do vắng mặt:", hint: "Ich bin leider krank und kann morgen nicht zum Unterricht kommen." },
      { step: "3. Hỏi bài & hẹn ngày trở lại:", hint: "Was sind die Hausaufgaben? Am Montag komme ich wieder." },
      { step: "4. Lời chào kết thúc:", hint: "Viele Grüße / Mit freundlichen Grüßen, + Tên bạn" },
    ],
    starters: [
      "Liebe Frau Muller,",
      "Guten Tag Frau Muller,",
      "Ich kann leider morgen nicht kommen, weil...",
      "Ich bin seit gestern krank.",
      "Ich muss zum Arzt gehen.",
      "Können Sie mir bitte die Hausaufgaben schicken?",
      "Am nächsten Montag komme ich wieder.",
      "Vielen Dank für Ihr Verständnis.",
      "Viele Grüße,",
      "Mit freundlichen Grüßen,",
    ],
    vocabBank: [
      { term: "krank", meaning: "ốm, bệnh" },
      { term: "der Arzt", meaning: "bác sĩ" },
      { term: "der Unterricht", meaning: "tiết học" },
      { term: "die Hausaufgabe", meaning: "bài tập về nhà" },
      { term: "fehlen", meaning: "vắng mặt" },
      { term: "wiederkommen", meaning: "quay trở lại" },
    ],
    sampleText:
      "Liebe Frau Muller,\n\nich kann leider morgen nicht zum Deutschunterricht kommen, weil ich krank bin. Ich muss zum Arzt gehen.\nWas sind die Hausaufgaben für die nächste Woche? Am Montag komme ich wieder zum Kurs.\n\nViele Grüße,\nNam",
  },
  {
    id: "de_a2",
    level: "A2 (telc A2 Schreiben)",
    title: "Viết thư mời bạn dự sinh nhật & chỉ đường",
    targetLength: "Khoảng 50 - 60 từ",
    targetCountMin: 35,
    instructions:
      "Thứ Bảy tuần này bạn tổ chức tiệc sinh nhật tại nhà. Hãy viết một bức thư/email ngắn cho bạn của bạn (Lukas):\n1. Mời Lukas đến dự tiệc sinh nhật vào thời gian nào.\n2. Hướng dẫn cách đi đến nhà bạn (xe buýt, tàu điện).\n3. Nhờ bạn mang theo đồ uống hoặc một món ăn nhẹ.",
    outline: [
      { step: "1. Lời chào thân mật:", hint: "Lieber Lukas, / Hallo Lukas," },
      { step: "2. Mời dự tiệc & thời gian:", hint: "Am Samstag habe ich Geburtstag und mache eine Party ab 18 Uhr." },
      { step: "3. Chỉ dẫn phương tiện:", hint: "Du kannst mit dem Bus 100 fahren. Meine Haltestelle heißt..." },
      { step: "4. Đề nghị mang món ăn/uống:", hint: "Kannst du bitte etwas zu trinken mitbringen?" },
      { step: "5. Lời kết:", hint: "Ich freue mich auf dich! Bis Samstag!" },
    ],
    starters: [
      "Lieber Lukas,",
      "Hallo Lukas,",
      "Wie geht es dir? Ich hoffe gut.",
      "Am Samstag feiere ich meinen Geburtstag.",
      "Die Party beginnt um 18:00 Uhr bei mir zu Hause.",
      "Du kannst die U-Bahn U2 bis Alexanderplatz nehmen.",
      "Bring bitte gute Laune mit!",
      "Kannst du vielleicht etwas Saft mitbringen?",
      "Gib mir bitte bis Freitag Bescheid.",
      "Ich freue mich sehr auf dich! Bis bald,",
    ],
    vocabBank: [
      { term: "die Geburtstagsparty", meaning: "tiệc sinh nhật" },
      { term: "feiern", meaning: "ăn mừng, tổ chức tiệc" },
      { term: "einladen", meaning: "mời" },
      { term: "zu Hause", meaning: "ở nhà" },
      { term: "mitbringen", meaning: "mang theo" },
      { term: "Bescheid geben", meaning: "báo trước, trả lời" },
    ],
    sampleText:
      "Lieber Lukas,\n\nam Samstag feiere ich meinen Geburtstag und lade dich herzlich ein! Die Party beginnt um 18 Uhr bei mir zu Hause.\nDu kannst ganz einfach mit dem Bus Nummer 100 fahren, meine Haltestelle ist gleich um die Ecke. Kannst du bitte ein bisschen Saft oder Kuchen mitbringen? Gib mir bitte kurz Bescheid.\n\nBis Samstag!\nDein Minh",
  },
  {
    id: "de_b1",
    level: "B1 (Goethe B1 Schreiben Teil 1)",
    title: "Viết thư đặt lịch hẹn & hỏi thông tin khóa học",
    targetLength: "Khoảng 80 - 100 từ",
    targetCountMin: 50,
    instructions:
      "Bạn muốn tham gia một khóa học tiếng Đức tại Munich vào tháng tới. Hãy viết một bức thư ngắn (khoảng 80-100 từ) cho trung tâm:\n1. Lý do viết thư và thời gian bạn có thể học.\n2. Trình độ hiện tại và mục tiêu thi chứng chỉ của bạn.\n3. Hỏi về học phí và chỗ ở cho học viên quốc tế.",
    outline: [
      { step: "1. Tiêu đề chào hỏi chuẩn mực:", hint: "Sehr geehrte Damen und Herren," },
      { step: "2. Giới thiệu mục đích:", hint: "Ich schreibe Ihnen, weil ich mich für einen Deutschkurs interessiere." },
      { step: "3. Trình độ & mục tiêu:", hint: "Mein aktuelles Niveau ist A2 und ich möchte die B1-Prüfung ablegen." },
      { step: "4. Yêu cầu báo giá & lưu trú:", hint: "Könnten Sie mir bitte Informationen über die Gebühren und Unterkünfte schicken?" },
      { step: "5. Lời kết trang trọng:", hint: "Ich bedanke mich im Voraus. Mit freundlichen Grüßen," },
    ],
    starters: [
      "Sehr geehrte Damen und Herren,",
      "Ich schreibe Ihnen, da ich mich sehr für... interessiere.",
      "Mein aktuelles Sprachniveau ist...",
      "Mein Ziel ist es, die Prüfung... zu bestehen.",
      "Ich hätte ein paar Fragen bezüglich...",
      "Wie hoch sind die Kursgebühren?",
      "Bieten Sie auch Unterkünfte für Studenten an?",
      "Über eine baldige Antwort würde ich mich sehr freuen.",
      "Mit freundlichen Grüßen,",
    ],
    vocabBank: [
      { term: "sich interessieren für", meaning: "quan tâm đến" },
      { term: "die Kursgebühr", meaning: "học phí khóa học" },
      { term: "die Unterkunft", meaning: "chỗ ở, nơi lưu trú" },
      { term: "die Prüfung ablegen", meaning: "tham dự kỳ thi" },
      { term: "im Voraus", meaning: "trước, từ trước" },
    ],
    sampleText:
      "Sehr geehrte Damen und Herren,\n\nich schreibe Ihnen, da ich im nächsten Monat einen Intensivkurs an Ihrer Sprachschule in München besuchen möchte. Mein aktuelles Niveau ist A2, und mein Ziel ist es, Ende des Jahres die B1-Prüfung erfolgreich abzulegen.\nKönnten Sie mir bitte detaillierte Informationen über die Kurszeiten und die Gebühren zusenden? Außerdem möchte ich wissen, ob Ihre Schule Unterkünfte für internationale Studierende anbietet.\n\nIch bedanke mich im Voraus für Ihre Unterstützung und freue mich auf Ihre Rückmeldung.\n\nMit freundlichen Grüßen,\nNguyen Van An",
  },
];

const WRITING_PROMPTS_ZH: WritingPrompt[] = [
  {
    id: "zh_hsk1",
    level: "HSK 1 (Sơ cấp)",
    title: "Viết câu tự giới thiệu bản thân & sở thích (自我介绍)",
    targetLength: "Khoảng 30 - 40 chữ Hán",
    targetCountMin: 20,
    instructions:
      "Hãy viết một đoạn giới thiệu ngắn (30-40 chữ Hán) về bản thân:\n1. Bạn tên là gì, là người nước nào?\n2. Bạn làm nghề gì (học sinh / nhân viên)?\n3. Bạn thích ăn gì hoặc uống gì?",
    outline: [
      { step: "1. Lời chào & tên:", hint: "你好！我叫... (Nǐ hǎo! Wǒ jiào...)" },
      { step: "2. Quốc tịch & nghề nghiệp:", hint: "我是越南人。我是学生。 (Wǒ shì Yuènán rén. Wǒ shì xuésheng.)" },
      { step: "3. Sở thích ăn uống:", hint: "我喜欢喝茶，也喜欢吃中国菜。 (Wǒ xǐhuan hē chá, yě xǐhuan chī Zhōngguó cài.)" },
      { step: "4. Lời kết:", hint: "认识你很高兴！ (Rènshi nǐ hěn gāoxìng!)" },
    ],
    starters: [
      "你好！",
      "大家好！",
      "我叫...",
      "我是越南人。",
      "我是学生。",
      "我喜欢学习汉语。",
      "我喜欢喝中国茶。",
      "认识你很高兴！",
    ],
    vocabBank: [
      { term: "我叫 (wǒ jiào)", meaning: "tôi tên là" },
      { term: "学生 (xuésheng)", meaning: "học sinh, sinh viên" },
      { term: "汉语 (hànyǔ)", meaning: "tiếng Hán, tiếng Trung" },
      { term: "喜欢 (xǐhuan)", meaning: "thích" },
      { term: "高兴 (gāoxìng)", meaning: "vui mừng" },
      { term: "中国菜 (zhōngguó cài)", meaning: "món ăn Trung Quốc" },
    ],
    sampleText:
      "你好！我叫小安。我是越南人，也是一名大学生。我正在学习中文。我非常喜欢喝茶，也喜欢吃中国菜。很高兴认识大家！",
  },
  {
    id: "zh_hsk2",
    level: "HSK 2 (Giao tiếp đời sống)",
    title: "Viết tin nhắn hẹn bạn đi ăn tối (便条留言)",
    targetLength: "Khoảng 50 - 60 chữ Hán",
    targetCountMin: 35,
    instructions:
      "Hôm nay bạn muốn mời bạn học người Trung Quốc (Tiểu Lâm) đi ăn tối sau giờ học. Hãy viết một tin nhắn ngắn (50-60 chữ Hán):\n1. Hỏi hôm nay bạn ấy có rảnh không.\n2. Đề xuất thời gian và quán ăn gần trường.\n3. Hẹn gặp lại và nhắc bạn ấy nhắn lại cho bạn.",
    outline: [
      { step: "1. Chào bạn:", hint: "小林，你好！今天下午下课后你有时间吗？" },
      { step: "2. Đưa ra lời mời & địa điểm:", hint: "我想请你一起去学校旁边的中国饭馆吃晚饭。" },
      { step: "3. Thời gian hẹn:", hint: "我们六点在饭馆门口见面，好吗？" },
      { step: "4. Nhắc bạn trả lời:", hint: "等你给我回信息。一会儿见！" },
    ],
    starters: [
      "小林，你好！",
      "今天下课后你有空吗？",
      "我想请你一起吃晚饭。",
      "学校旁边新开了一家饭馆。",
      "那里的菜非常好吃，也不贵。",
      "我们下午六点见，好吗？",
      "如果可以，请给我回信。",
      "一会儿见！",
    ],
    vocabBank: [
      { term: "有空 (yǒu kòng)", meaning: "có thời gian rảnh" },
      { term: "请客 (qǐng kè)", meaning: "mời khách, khao" },
      { term: "饭馆 (fànguǎn)", meaning: "quán ăn, nhà hàng" },
      { term: "旁边 (pángbiān)", meaning: "bên cạnh" },
      { term: "见面 (jiàn miàn)", meaning: "gặp mặt" },
      { term: "回信息 (huí xìnxī)", meaning: "nhắn tin lại" },
    ],
    sampleText:
      "小林，你好！今天下午下课后你有空吗？我想请你一起去学校旁边的饭馆吃晚饭，听说那里的饺子非常好吃。我们六点在门口见面，好吗？等你给我回信息！",
  },
  {
    id: "zh_hsk3",
    level: "HSK 3 (Văn bản độc lập)",
    title: "Viết đoạn văn ngắn giới thiệu sở thích (看图/主题写话)",
    targetLength: "Khoảng 80 - 100 chữ Hán",
    targetCountMin: 50,
    instructions:
      "Hãy viết một đoạn văn ngắn (khoảng 80-100 chữ Hán) giới thiệu về một sở thích của bạn (đọc sách, thể thao, du lịch hoặc âm nhạc):\n1. Sở thích của bạn là gì?\n2. Bạn bắt đầu sở thích này từ khi nào?\n3. Sở thích này mang lại lợi ích gì cho bạn trong cuộc sống?",
    outline: [
      { step: "1. Giới thiệu sở thích:", hint: "我有很多爱好，其中最喜欢的是看书/打篮球/听音乐。" },
      { step: "2. Bắt đầu từ khi nào:", hint: "从去年开始，我每天都会花一个小时看书。" },
      { step: "3. Lợi ích mang lại:", hint: "阅读不仅能让我学到很多知识，而且能放松心情。" },
      { step: "4. Kết luận cảm nghĩ:", hint: "因此，我认为拥有健康的爱好非常重要。" },
    ],
    starters: [
      "大家好！",
      "每个人都有自己的爱好。",
      "我最喜欢的爱好是...",
      "从上大学开始，我就...",
      "每天下班后，我都会...",
      "不仅能...而且能...",
      "比如，上个月我...",
      "我认为这个爱好对我的生活很有帮助。",
      "总之，...",
    ],
    vocabBank: [
      { term: "爱好 (àihào)", meaning: "sở thích" },
      { term: "不仅...而且...", meaning: "không những... mà còn..." },
      { term: "放松心情 (fàngsōng)", meaning: "thư giãn tâm trạng" },
      { term: "学到知识 (xué dào)", meaning: "học được kiến thức" },
      { term: "坚持 (jiānchí)", meaning: "kiên trì" },
      { term: "重要 (zhòngyào)", meaning: "quan trọng" },
    ],
    sampleText:
      "大家好！我有很多爱好，其中我最喜欢的是看书。从去年开始，我每天晚上都会花一个小时阅读中文书。看书不仅能帮助我提高汉语水平，学到很多新的生词，而且能让我放松心情，减轻压力。因此，我觉得看书对我的生活非常有帮助。",
  },
];

function extractBaseKeyword(term: string): string {
  return term
    .replace(/\([^)]*\)/g, "")
    .replace(/^(der|die|das|sich)\s+/i, "")
    .split("...")[0]
    .trim();
}

export default function WritingPage() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [selectedPromptId, setSelectedPromptId] = useState<string>("de_a1");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState<WritingSubmission["evaluation"] | null>(null);
  const [rubricChecklist, setRubricChecklist] = useState<{
    meetsLength: boolean;
    feedbackVi: string;
    corrections: Array<{ original: string; suggested: string; explanationVi: string }>;
  } | null>(null);
  const [evaluationAvailable, setEvaluationAvailable] = useState(false);
  const [sharedWithAi, setSharedWithAi] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showSample, setShowSample] = useState(false);
  const [showScaffolding, setShowScaffolding] = useState(false);
  const [xpAwardedMsg, setXpAwardedMsg] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (activeLanguage === "de") {
      setSelectedPromptId("de_a1");
    } else {
      setSelectedPromptId("zh_hsk1");
    }
    setContent("");
    setEvaluation(null);
    setRubricChecklist(null);
    setShowSample(false);
    setXpAwardedMsg(null);
  }, [activeLanguage]);

  useEffect(() => {
    fetch("/api/ai/evaluate-writing")
      .then((response) => response.json())
      .then((data) => setEvaluationAvailable(data.available === true))
      .catch(() => setEvaluationAvailable(false));
  }, []);

  const prompts = activeLanguage === "de" ? WRITING_PROMPTS_DE : WRITING_PROMPTS_ZH;
  const currentPrompt = prompts.find((p) => p.id === selectedPromptId) || prompts[0];

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const charCount = content.length;
  const chineseCharacterCount = Array.from(content).filter((character) =>
    /\p{Script=Han}/u.test(character)
  ).length;
  const contentCount = activeLanguage === "de" ? wordCount : chineseCharacterCount;

  const usedVocabTerms = currentPrompt.vocabBank.filter((v) => {
    const keyword = extractBaseKeyword(v.term).toLowerCase();
    return keyword.length > 0 && content.toLowerCase().includes(keyword);
  });

  const handleSelectPrompt = (promptId: string) => {
    setSelectedPromptId(promptId);
    setContent("");
    setEvaluation(null);
    setRubricChecklist(null);
    setShowSample(false);
    setXpAwardedMsg(null);
  };

  const handleInsertText = (textToInsert: string) => {
    const el = textareaRef.current;
    if (el && typeof el.selectionStart === "number") {
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const nextValue = content.slice(0, start) + textToInsert + content.slice(end);
      setContent(nextValue);
      setTimeout(() => {
        el.focus();
        el.setSelectionRange(start + textToInsert.length, start + textToInsert.length);
      }, 0);
      return;
    }

    setContent((prev) => {
      if (!prev) return textToInsert;
      if (prev.endsWith("\n") || prev.endsWith(" ")) {
        return prev + textToInsert;
      }
      return prev + " " + textToInsert;
    });
  };

  // Honest Offline Rubric Checklist (no fabricated client-side numeric scores)
  const handleAnalyzeRubric = async () => {
    if (contentCount < 5) return;
    setErrorMessage("");
    setEvaluation(null);

    const corrections: Array<{ original: string; suggested: string; explanationVi: string }> = [];

    if (activeLanguage === "de") {
      if (/\bweil\b/i.test(content) && !/,\s*weil\b/i.test(content)) {
        corrections.push({
          original: "weil ...",
          suggested: ", weil ... (thêm dấu phẩy trước weil)",
          explanationVi:
            "Trong tiếng Đức, mệnh đề phụ bắt đầu bằng liên từ 'weil' bắt buộc phải ngăn cách với mệnh đề chính bằng dấu phẩy (,).",
        });
      }
      if (!/(Liebe|Lieber|Hallo|Guten Tag|Sehr geehrte)/i.test(content)) {
        corrections.push({
          original: "(Chưa có lời chào đầu thư)",
          suggested: currentPrompt.starters[0] || "Liebe/r ..., / Sehr geehrte Damen und Herren,",
          explanationVi:
            "Bài viết thư/email tiếng Đức theo chuẩn Goethe/telc luôn cần lời chào mở đầu phù hợp ngữ cảnh.",
        });
      }
      if (!/(Grüße|Grüßen|Bis |Dein|Ihre)/i.test(content)) {
        corrections.push({
          original: "(Chưa có lời chào kết thư)",
          suggested: "Viele Grüße / Mit freundlichen Grüßen",
          explanationVi:
            "Đừng quên kết thúc bức thư bằng cụm chào chuẩn mực (Viele Grüße cho bạn bè hoặc Mit freundlichen Grüßen cho trang trọng).",
        });
      }
    } else {
      if (content.includes(".")) {
        corrections.push({
          original: ".",
          suggested: "。",
          explanationVi:
            "Trong văn bản tiếng Trung chuẩn, dấu chấm kết thúc câu là dấu chấm tròn toàn hình '。' thay vì dấu '.' Latinh.",
        });
      }
      if (!/(你好|大家好|您好|，)/.test(content)) {
        corrections.push({
          original: "(Mở đầu đoạn văn)",
          suggested: currentPrompt.starters[0] || "你好！",
          explanationVi:
            "Bạn nên mở đầu bằng lời chào thân thiện và sử dụng dấu phẩy tiếng Trung '，'.",
        });
      }
    }

    const unusedTerms = currentPrompt.vocabBank
      .filter((v) => !usedVocabTerms.includes(v))
      .slice(0, 2);
    if (unusedTerms.length > 0) {
      corrections.push({
        original: "Mở rộng vốn từ trọng tâm",
        suggested: unusedTerms.map((u) => `${u.term} (${u.meaning})`).join(", "),
        explanationVi:
          "Bổ sung thêm các từ vựng mục tiêu trong ngân hàng từ gợi ý sẽ giúp bài viết phong phú hơn.",
      });
    }

    const meetsLength = contentCount >= currentPrompt.targetCountMin;
    const feedbackParts: string[] = [];
    if (meetsLength) {
      feedbackParts.push(
        `Bài viết đạt độ dài yêu cầu (${contentCount} ${activeLanguage === "de" ? "từ" : "chữ Hán"}, mốc tối thiểu ${currentPrompt.targetCountMin}).`
      );
    } else {
      feedbackParts.push(
        `Bài viết hiện có ${contentCount} ${activeLanguage === "de" ? "từ" : "chữ Hán"}; hãy viết thêm tối thiểu ${currentPrompt.targetCountMin - contentCount} ${activeLanguage === "de" ? "từ" : "chữ Hán"} nữa để đạt mốc hoàn thành.`
      );
    }
    feedbackParts.push(
      `Bạn đã sử dụng ${usedVocabTerms.length}/${currentPrompt.vocabBank.length} từ vựng trọng tâm của chủ đề.`
    );

    setRubricChecklist({
      meetsLength,
      feedbackVi: feedbackParts.join(" "),
      corrections,
    });

    if (user && studentDataReadiness.durablePersistence && meetsLength) {
      try {
        const todayIso = new Date().toISOString().slice(0, 10);
        const res = await browserLearningClient.awardPracticeXp({
          amount: 20,
          source: "practice_activity",
          descriptionVi: `Hoàn thành bài luyện viết: ${currentPrompt.title}`,
          idempotencyKey: `writing:${currentPrompt.id}:${todayIso}`,
          metadata: {
            promptId: currentPrompt.id,
            language: activeLanguage,
            contentCount,
          },
        });
        if (res.xpResult?.awarded) {
          setXpAwardedMsg("Đã cộng +20 XP luyện viết vào hồ sơ học tập của bạn!");
          confetti({ particleCount: 50, spread: 55, origin: { y: 0.75 } });
        } else {
          setXpAwardedMsg("Đã kiểm tra tiêu chí bài viết (Bạn đã nhận XP cho đề viết này hôm nay).");
        }
      } catch {
        // Non-blocking XP sync
      }
    }
  };

  const handleEvaluate = async () => {
    if (!evaluationAvailable || !sharedWithAi) {
      await handleAnalyzeRubric();
      return;
    }
    if (!user) {
      setErrorMessage("Vui lòng đăng nhập để sử dụng tính năng chấm bài viết AI.");
      return;
    }
    if (contentCount < 8) return;
    setIsSubmitting(true);
    setErrorMessage("");
    setRubricChecklist(null);

    try {
      const cleanLevel = currentPrompt.level.replace(/\s*\([^)]*\)/g, "").trim();
      const res = await fetch("/api/ai/evaluate-writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: activeLanguage,
          targetLevel: cleanLevel,
          prompt: currentPrompt.instructions,
          content,
        }),
      });

      const responseBody: unknown = await res.json();
      if (!res.ok) {
        const error = z.object({ error: z.string().optional() }).safeParse(responseBody);
        throw new Error(
          error.success ? error.data.error || "Không thể chấm bài viết qua AI" : "Không thể chấm bài viết qua AI"
        );
      }

      const evaluationSchema = z.object({
        overallScore: z.number().min(0).max(100),
        maxScore: z.number().min(1).max(100),
        estimatedBand: z.string().min(1),
        taskAchievement: z.number().min(0).max(10),
        grammarAccuracy: z.number().min(0).max(10),
        vocabularyRange: z.number().min(0).max(10),
        coherence: z.number().min(0).max(10),
        feedbackVi: z.string().min(1),
        corrections: z.array(
          z.object({ original: z.string(), suggested: z.string(), explanationVi: z.string() })
        ),
      });
      const evalData = evaluationSchema.parse(responseBody);
      setEvaluation({
        overallScore: evalData.overallScore,
        maxScore: evalData.maxScore,
        estimatedBand: evalData.estimatedBand,
        taskAchievement: evalData.taskAchievement,
        grammarAccuracy: evalData.grammarAccuracy,
        vocabularyRange: evalData.vocabularyRange,
        coherence: evalData.coherence,
        feedbackVi: evalData.feedbackVi,
        corrections: evalData.corrections,
      });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Không thể đánh giá bài viết lúc này.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const specialChars = activeLanguage === "de" ? GERMAN_SPECIAL_CHARS : CHINESE_SPECIAL_CHARS;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {activeLanguage === "de"
              ? "Xưởng Luyện Viết Tiếng Đức (Schreiben)"
              : "Xưởng Luyện Viết Tiếng Trung (书写)"}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Luyện tập viết câu, email, tin nhắn và đoạn văn kèm bàn phím ký tự đặc biệt và chấm điểm theo tiêu chí Rubric.
          </p>
        </div>

        {/* Language switch */}
        <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
          <button
            type="button"
            onClick={() => setActiveLanguage("de")}
            className={`px-3 py-1 rounded-md font-semibold transition-all ${
              activeLanguage === "de" ? "bg-amber-500 text-white" : "text-slate-600"
            }`}
          >
            🇩🇪 Tiếng Đức
          </button>
          <button
            type="button"
            onClick={() => setActiveLanguage("zh")}
            className={`px-3 py-1 rounded-md font-semibold transition-all ${
              activeLanguage === "zh" ? "bg-red-600 text-white" : "text-slate-600"
            }`}
          >
            🇨🇳 Tiếng Trung
          </button>
        </div>
      </div>

      {/* Level / Prompt Selector Tabs */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
          Chọn Cấp Độ & Chủ Đề Luyện Viết:
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {prompts.map((p) => {
            const isSelected = p.id === selectedPromptId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPrompt(p.id)}
                className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  isSelected
                    ? "border-primary bg-primary/5 ring-1 ring-primary shadow-sm"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <Badge variant={isSelected ? "default" : "outline"} className="text-[10px] font-bold">
                    {p.level}
                  </Badge>
                  <span className="text-[10px] text-slate-400">{p.targetLength}</span>
                </div>
                <h4 className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug">{p.title}</h4>
              </button>
            );
          })}
        </div>
      </div>

      {/* Prompt Card */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="bg-slate-50/70 p-5 border-b border-slate-100">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <PenTool className="h-4 w-4 text-primary" />
              <CardTitle className="text-sm font-bold text-slate-800">
                {currentPrompt.title}
              </CardTitle>
            </div>
            <Badge variant="outline" className="text-[10px] font-semibold">
              Mục tiêu: {currentPrompt.targetLength}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-5 text-xs text-slate-700 leading-relaxed whitespace-pre-line bg-white">
          {currentPrompt.instructions}
        </CardContent>
      </Card>

      {/* BEGINNER SCAFFOLDING SECTION */}
      <div className="rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50/40 via-white to-blue-50/30 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-amber-500" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Góc Hỗ Trợ Người Mới Bắt Đầu (Dàn ý, Mẫu câu & Từ vựng gợi ý)
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowScaffolding(!showScaffolding)}
            className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
          >
            <span>{showScaffolding ? "Thu gọn" : "Mở rộng hỗ trợ"}</span>
            {showScaffolding ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {showScaffolding && (
          <div className="space-y-4 pt-1 text-xs">
            {/* Step-by-step Outline */}
            <div className="rounded-xl bg-white p-3.5 border border-indigo-100 space-y-2">
              <span className="font-bold text-indigo-950 block text-[11px] uppercase tracking-wider">
                📌 Dàn ý viết từng bước chuẩn chỉnh:
              </span>
              <div className="space-y-1.5">
                {currentPrompt.outline.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2"
                  >
                    <span className="font-bold text-slate-800 shrink-0">{item.step}</span>
                    <span className="text-slate-600 italic font-mono text-[11px]">{item.hint}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Sentence Starters & Connectors */}
            <div className="space-y-1.5">
              <span className="font-bold text-slate-700 text-[11px] uppercase tracking-wider block">
                ✍️ Mẫu câu mở đầu & Từ nối (Bấm để chèn nhanh vào bài):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {currentPrompt.starters.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => handleInsertText(starter)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-primary hover:bg-primary/5 hover:text-primary transition-all shadow-sm"
                    title="Nhấp để chèn vào bài viết"
                  >
                    + {starter}
                  </button>
                ))}
              </div>
            </div>

            {/* Key Vocabulary Bank with Live Usage Detection */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700 text-[11px] uppercase tracking-wider">
                  📖 Ngân hàng từ vựng then chốt (Đã dùng: {usedVocabTerms.length}/
                  {currentPrompt.vocabBank.length}):
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {currentPrompt.vocabBank.map((v) => {
                  const isUsed = usedVocabTerms.some((u) => u.term === v.term);
                  return (
                    <button
                      key={v.term}
                      type="button"
                      onClick={() => handleInsertText(extractBaseKeyword(v.term))}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors inline-flex items-center gap-1 ${
                        isUsed
                          ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                          : "border-indigo-100 bg-indigo-50/60 text-indigo-900 hover:bg-indigo-100"
                      }`}
                      title={`Nghĩa: ${v.meaning} (Nhấp chèn vào bài)`}
                    >
                      {isUsed && <Check className="h-3 w-3 text-emerald-600 shrink-0" />}
                      <strong>{v.term}</strong>{" "}
                      <span className="text-slate-500 font-normal">({v.meaning})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reference Sample Accordion */}
            <div className="border-t border-indigo-100/60 pt-2">
              <button
                type="button"
                onClick={() => setShowSample(!showSample)}
                className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 hover:text-primary transition-colors"
              >
                <BookOpen className="h-3.5 w-3.5 text-primary" />
                <span>
                  {showSample
                    ? "Ẩn bài viết mẫu tham khảo"
                    : "Xem bài viết mẫu điểm cao để tham khảo"}
                </span>
              </button>
              {showSample && (
                <div className="mt-2.5 rounded-xl bg-slate-50 p-4 border border-slate-200 text-xs text-slate-800 leading-relaxed font-sans whitespace-pre-line">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200">
                    <span className="font-bold text-slate-900 text-[11px]">
                      Bài viết mẫu đối chiếu:
                    </span>
                    <button
                      type="button"
                      onClick={() => setContent(currentPrompt.sampleText)}
                      className="text-[11px] font-bold text-primary hover:underline flex items-center gap-1"
                    >
                      <Copy className="h-3 w-3" />
                      <span>Sao chép vào khung soạn thảo</span>
                    </button>
                  </div>
                  {currentPrompt.sampleText}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Interactive Editor + 1-Click Special Character Toolbar */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-5 space-y-4">
          {/* Special Character Picker Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <Keyboard className="h-3.5 w-3.5 text-primary" />
              <span>
                {activeLanguage === "de"
                  ? "Phím tắt Umlaut Tiếng Đức:"
                  : "Dấu câu Tiếng Trung chuẩn:"}
              </span>
            </div>
            <div className="flex items-center gap-1 flex-wrap">
              {specialChars.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => handleInsertText(ch)}
                  className="h-7 min-w-[28px] rounded-md border border-slate-200 bg-white px-2 text-xs font-bold text-slate-800 shadow-sm hover:border-primary hover:bg-indigo-50 hover:text-primary transition-colors"
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>

          <textarea
            ref={textareaRef}
            rows={10}
            placeholder={
              activeLanguage === "de"
                ? "Bắt đầu bài viết tiếng Đức của bạn ở đây... Sử dụng phím tắt ä, ö, ü, ß và các mẫu câu gợi ý phía trên."
                : "在这里写下您的中文作文... 您可以点击上方的中文标点符号或例句模板快速输入。"
            }
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded-xl border border-input bg-background p-4 text-xs sm:text-sm shadow-inner focus:outline-none focus:ring-2 focus:ring-primary leading-relaxed font-sans"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-3 text-slate-500 flex-wrap">
              <span>
                {activeLanguage === "de" ? "Số từ:" : "Số chữ Hán:"}{" "}
                <strong
                  className={`font-bold ${
                    contentCount >= currentPrompt.targetCountMin
                      ? "text-emerald-700"
                      : "text-slate-800"
                  }`}
                >
                  {activeLanguage === "de" ? wordCount : chineseCharacterCount}
                </strong>{" "}
                / {currentPrompt.targetCountMin} tối thiểu
              </span>
              <span>•</span>
              <span>
                Từ vựng chủ đề:{" "}
                <strong className="text-primary">
                  {usedVocabTerms.length}/{currentPrompt.vocabBank.length}
                </strong>
              </span>
              <span>•</span>
              <span>
                Ký tự: <strong className="text-slate-800">{charCount}</strong>
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {evaluationAvailable && (
                <label className="flex items-center gap-1.5 text-[11px] text-slate-600 mr-2">
                  <input
                    type="checkbox"
                    checked={sharedWithAi}
                    onChange={(event) => setSharedWithAi(event.target.checked)}
                  />
                  <span>Dùng AI nâng cao</span>
                </label>
              )}

              <Button
                type="button"
                onClick={() => void handleEvaluate()}
                disabled={contentCount < 5 || isSubmitting}
                className="gap-2 text-xs font-semibold bg-primary hover:bg-primary/90 text-white"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {isSubmitting
                    ? "Đang chấm bài qua AI..."
                    : evaluationAvailable && sharedWithAi
                      ? "Chấm điểm bằng AI máy chủ"
                      : "Kiểm tra tiêu chí & Cấu trúc (+20 XP)"}
                </span>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"
        >
          {errorMessage}
        </p>
      )}

      {xpAwardedMsg && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs font-semibold text-amber-900 flex items-center gap-2">
          <Trophy className="h-4 w-4 text-amber-600 shrink-0" />
          <span>{xpAwardedMsg}</span>
        </div>
      )}

      {/* Offline Rubric Checklist Report (honest non-numeric verification) */}
      {rubricChecklist && !evaluation && (
        <Card className="border-indigo-200 bg-gradient-to-br from-indigo-50/30 to-white shadow-sm animate-in fade-in slide-in-from-bottom-2">
          <CardHeader className="p-6 pb-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 text-indigo-900 font-bold text-base">
                <CheckCircle2 className="h-5 w-5 text-indigo-600" />
                <span>Kết Quả Kiểm Tra Tiêu Chí Bài Viết (Ngoại Tuyến)</span>
              </div>
              <Badge
                className={
                  rubricChecklist.meetsLength
                    ? "bg-emerald-600 text-white text-xs"
                    : "bg-amber-600 text-white text-xs"
                }
              >
                {rubricChecklist.meetsLength ? "Đạt độ dài mục tiêu" : "Cần viết thêm"}
              </Badge>
            </div>
            <CardDescription className="text-xs text-slate-500">
              Kiểm tra độ dài, từ vựng mục tiêu và cấu trúc dấu câu cục bộ. Để nhận điểm chi tiết theo thang 100 từ AI, bật tùy chọn &quot;Dùng AI nâng cao&quot; (khi máy chủ đã cấu hình khóa AI).
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 pt-2 space-y-4">
            <div className="rounded-xl bg-white p-4 border border-slate-100 text-xs text-slate-700 leading-relaxed">
              <p>{rubricChecklist.feedbackVi}</p>
            </div>
            {rubricChecklist.corrections.length > 0 && (
              <div className="space-y-2">
                <h5 className="font-bold text-xs uppercase tracking-wider text-slate-800">
                  Gợi ý hoàn thiện cấu trúc &amp; từ vựng:
                </h5>
                {rubricChecklist.corrections.map((corr, cIdx) => (
                  <div
                    key={cIdx}
                    className="rounded-xl bg-white p-4 border border-amber-200/80 text-xs space-y-1"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="line-through text-rose-600 font-semibold">
                        {corr.original}
                      </span>
                      <span>→</span>
                      <span className="font-bold text-emerald-700">{corr.suggested}</span>
                    </div>
                    <p className="text-slate-500 text-[11px] pt-1 border-t border-slate-100 mt-1">
                      💡 {corr.explanationVi}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Server AI Evaluation Result Report */}
      {evaluation && (
        <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50/30 to-white shadow-sm animate-in fade-in slide-in-from-bottom-2">
          <CardHeader className="p-6 pb-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <span>Báo Cáo Đánh Giá Rubric & Gợi Ý Chỉnh Sửa</span>
              </div>
              <Badge className="bg-emerald-600 text-white text-xs">
                Ước tính: {evaluation.estimatedBand} ({evaluation.overallScore}/100)
              </Badge>
            </div>
            <CardDescription className="text-xs text-slate-500">
              * Điểm số đánh giá dựa trên độ dài, mức độ sử dụng từ vựng mục tiêu, cấu trúc câu và quy tắc dấu câu.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-6 pt-2 space-y-4">
            {/* Criteria Scores */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="rounded-xl bg-white p-3 border border-slate-100 shadow-sm">
                <span className="text-slate-400 block text-[10px]">Hoàn thành đề</span>
                <span className="font-bold text-slate-900">{evaluation.taskAchievement} / 10</span>
              </div>
              <div className="rounded-xl bg-white p-3 border border-slate-100 shadow-sm">
                <span className="text-slate-400 block text-[10px]">Ngữ pháp & Dấu câu</span>
                <span className="font-bold text-slate-900">{evaluation.grammarAccuracy} / 10</span>
              </div>
              <div className="rounded-xl bg-white p-3 border border-slate-100 shadow-sm">
                <span className="text-slate-400 block text-[10px]">Từ vựng chủ đề</span>
                <span className="font-bold text-slate-900">{evaluation.vocabularyRange} / 10</span>
              </div>
              <div className="rounded-xl bg-white p-3 border border-slate-100 shadow-sm">
                <span className="text-slate-400 block text-[10px]">Bố cục & Mạch lạc</span>
                <span className="font-bold text-slate-900">{evaluation.coherence} / 10</span>
              </div>
            </div>

            {/* General Feedback */}
            <div className="rounded-xl bg-white p-4 border border-slate-100 text-xs text-slate-700 leading-relaxed">
              <h5 className="font-bold text-slate-900 mb-1">Nhận xét tổng quát:</h5>
              <p>{evaluation.feedbackVi}</p>
            </div>

            {/* Corrections */}
            {evaluation.corrections.length > 0 && (
              <div className="space-y-2">
                <h5 className="font-bold text-xs uppercase tracking-wider text-slate-800">
                  Gợi ý hoàn thiện bài viết:
                </h5>
                {evaluation.corrections.map((corr, cIdx) => (
                  <div
                    key={cIdx}
                    className="rounded-xl bg-white p-4 border border-amber-200/80 text-xs space-y-1"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="line-through text-rose-600 font-semibold">
                        {corr.original}
                      </span>
                      <span>→</span>
                      <span className="font-bold text-emerald-700">{corr.suggested}</span>
                    </div>
                    <p className="text-slate-500 text-[11px] pt-1 border-t border-slate-100 mt-1">
                      💡 {corr.explanationVi}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Expanded 10-Task Writing Bank with Official Rubric */}
      <SkillBankPracticeWidget
        language={activeLanguage}
        skill="writing"
        titleVi={
          activeLanguage === "de"
            ? "Ngân hàng Nhiệm vụ Viết mở rộng (Schreiben A1–C2)"
            : "Ngân hàng Nhiệm vụ Viết mở rộng (书写/写作 HSK 1–9)"
        }
      />
    </div>
  );
}
