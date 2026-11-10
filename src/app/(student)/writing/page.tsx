"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { WritingSubmission } from "@/types";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PenTool,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Lightbulb,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Copy,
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
      "Lieber Lukas,\n\nam Samstag feiere ich meinen Geburtstag und lade dich herzlich ein! Die Party beginnt um 18 Uhr bei mir zu Hause.\nDu kannst ganz einfach mit dem Bus Nummer 100 fahren, meine Haltestelle ist gleich um die Ecke. Kannst du bitte ein bisschen Saft hoặc Kuchen mitbringen? Gib mir bitte kurz Bescheid.\n\nBis Samstag!\nDein Minh",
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

export default function WritingPage() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [selectedPromptId, setSelectedPromptId] = useState<string>("de_a1");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState<WritingSubmission["evaluation"] | null>(null);
  const [evaluationAvailable, setEvaluationAvailable] = useState(false);
  const [sharedWithAi, setSharedWithAi] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showSample, setShowSample] = useState(false);
  const [showScaffolding, setShowScaffolding] = useState(true);

  // Sync selected prompt when language changes
  useEffect(() => {
    if (activeLanguage === "de") {
      setSelectedPromptId("de_a1");
    } else {
      setSelectedPromptId("zh_hsk1");
    }
    setContent("");
    setEvaluation(null);
    setShowSample(false);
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
  const chineseCharacterCount = Array.from(content).filter((character) => /\p{Script=Han}/u.test(character)).length;
  const contentCount = activeLanguage === "de" ? wordCount : chineseCharacterCount;

  const handleSelectPrompt = (promptId: string) => {
    setSelectedPromptId(promptId);
    setContent("");
    setEvaluation(null);
    setShowSample(false);
  };

  const handleInsertText = (textToInsert: string) => {
    setContent((prev) => {
      if (!prev) return textToInsert;
      if (prev.endsWith("\n") || prev.endsWith(" ")) {
        return prev + textToInsert;
      }
      return prev + " " + textToInsert;
    });
  };

  const handleEvaluate = async () => {
    if (!user || contentCount < 8 || !evaluationAvailable || !sharedWithAi) return;
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/ai/evaluate-writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: activeLanguage,
          targetLevel: currentPrompt.level,
          prompt: currentPrompt.instructions,
          content,
        }),
      });

      const responseBody: unknown = await res.json();
      if (!res.ok) {
        const error = z.object({ error: z.string().optional() }).safeParse(responseBody);
        throw new Error(error.success ? error.data.error || "Không thể chấm bài viết qua AI" : "Không thể chấm bài viết qua AI");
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
        corrections: z.array(z.object({ original: z.string(), suggested: z.string(), explanationVi: z.string() })),
      });
      const evalData = evaluationSchema.parse(responseBody);
      const writingEval: NonNullable<WritingSubmission["evaluation"]> = {
        overallScore: evalData.overallScore,
        maxScore: evalData.maxScore,
        estimatedBand: evalData.estimatedBand,
        taskAchievement: evalData.taskAchievement,
        grammarAccuracy: evalData.grammarAccuracy,
        vocabularyRange: evalData.vocabularyRange,
        coherence: evalData.coherence,
        feedbackVi: evalData.feedbackVi,
        corrections: evalData.corrections,
      };

      setEvaluation(writingEval);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Không thể đánh giá bài viết lúc này.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {activeLanguage === "de" ? "Xưởng Luyện Viết Tiếng Đức (Schreiben)" : "Xưởng Luyện Viết Tiếng Trung (书写)"}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Luyện tập viết câu, email, tin nhắn và đoạn văn từ sơ cấp đến trung cấp kèm hướng dẫn từng bước.
          </p>
        </div>

        {/* Language switch */}
        <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
          <button
            onClick={() => setActiveLanguage("de")}
            className={`px-3 py-1 rounded-md font-semibold transition-all ${
              activeLanguage === "de" ? "bg-amber-500 text-white" : "text-slate-600"
            }`}
          >
            🇩🇪 Tiếng Đức
          </button>
          <button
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
                    ? "border-primary bg-primary/5 ring-1 ring-primary shadow-xs"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <Badge variant={isSelected ? "default" : "outline"} className="text-[10px] font-bold">
                    {p.level}
                  </Badge>
                  <span className="text-[10px] text-slate-400">{p.targetLength}</span>
                </div>
                <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{p.title}</h4>
              </button>
            );
          })}
        </div>
      </div>

      {/* Prompt Card */}
      <Card className="border-slate-200 shadow-2xs">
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
      <div className="rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50/40 via-white to-blue-50/30 p-5 shadow-2xs space-y-4">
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
            {showScaffolding ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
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
                  <div key={idx} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2">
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
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-primary hover:bg-primary/5 hover:text-primary transition-all shadow-2xs"
                    title="Nhấp để chèn vào bài viết"
                  >
                    + {starter}
                  </button>
                ))}
              </div>
            </div>

            {/* Key Vocabulary Bank */}
            <div className="space-y-1.5">
              <span className="font-bold text-slate-700 text-[11px] uppercase tracking-wider block">
                📖 Ngân hàng từ vựng then chốt (Bấm để chèn từ):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {currentPrompt.vocabBank.map((v) => (
                  <button
                    key={v.term}
                    type="button"
                    onClick={() => handleInsertText(v.term.split(" ")[0])}
                    className="rounded-lg border border-indigo-100 bg-indigo-50/60 px-2 py-1 text-[11px] font-medium text-indigo-900 hover:bg-indigo-100 transition-colors"
                    title={`Nghĩa: ${v.meaning} (Nhấp chèn vào bài)`}
                  >
                    <strong>{v.term}</strong> <span className="text-slate-500 font-normal">({v.meaning})</span>
                  </button>
                ))}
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
                <span>{showSample ? "Ẩn bài viết mẫu tham khảo" : "Xem bài viết mẫu điểm cao để tham khảo"}</span>
              </button>
              {showSample && (
                <div className="mt-2.5 rounded-xl bg-slate-50 p-4 border border-slate-200 text-xs text-slate-800 leading-relaxed font-sans whitespace-pre-line">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200">
                    <span className="font-bold text-slate-900 text-[11px]">Bài viết mẫu đối chiếu:</span>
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

      {/* Interactive Editor */}
      {!evaluationAvailable && (
        <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
          Chấm bài viết tự động qua AI chưa được cấu hình khóa API. Bạn vẫn có thể luyện viết, sử dụng dàn ý và đối chiếu bài mẫu bên trên.
        </div>
      )}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-5 space-y-4">
          <textarea
            rows={10}
            placeholder={
              activeLanguage === "de"
                ? "Bắt đầu bài viết tiếng Đức của bạn ở đây... Sử dụng các từ nối và mẫu câu gợi ý phía trên nếu bạn là người mới bắt đầu."
                : "在这里写下您的中文作文... 如果您是初学者，可以点击上方由系统为您整理的例句模板。"
            }
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded-xl border border-input bg-background p-4 text-xs sm:text-sm shadow-inner focus:outline-none focus:ring-2 focus:ring-primary leading-relaxed font-sans"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-4 text-slate-500">
              <span>
                {activeLanguage === "de" ? "Số từ:" : "Số chữ Hán:"}{" "}
                <strong className={`font-bold ${contentCount >= currentPrompt.targetCountMin ? "text-emerald-700" : "text-slate-800"}`}>
                  {activeLanguage === "de" ? wordCount : chineseCharacterCount}
                </strong>
              </span>
              <span>•</span>
              <span>
                Số ký tự: <strong className="text-slate-800">{charCount}</strong> ký tự
              </span>
            </div>

            <label className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-600 sm:max-w-xs">
              <input type="checkbox" checked={sharedWithAi} onChange={(event) => setSharedWithAi(event.target.checked)} className="mt-0.5" />
              <span>Cho phép gửi bài viết này đến nhà cung cấp AI để đánh giá khi tính năng khả dụng.</span>
            </label>
            <Button
              onClick={handleEvaluate}
              disabled={contentCount < 8 || isSubmitting || !evaluationAvailable || !sharedWithAi}
              className="gap-2 text-xs font-semibold"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isSubmitting ? "Đang chấm điểm & sửa lỗi..." : "Chấm điểm theo Rubric"}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {errorMessage && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{errorMessage}</p>}

      {/* Evaluation Result Report */}
      {evaluation && (
        <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50/30 to-white shadow-sm animate-in fade-in slide-in-from-bottom-2">
          <CardHeader className="p-6 pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <span>Báo Cáo Đánh Giá & Gợi Ý Chỉnh Sửa</span>
              </div>
              <Badge className="bg-emerald-600 text-white text-xs">
                Ước tính: {evaluation.estimatedBand} ({evaluation.overallScore}/100)
              </Badge>
            </div>
            <CardDescription className="text-xs text-slate-500">
              * Điểm số ước lượng phục vụ mục đích học tập và rèn luyện, không thay thế chứng chỉ chính thức.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-6 pt-2 space-y-4">
            {/* Criteria Scores */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="rounded-xl bg-white p-3 border border-slate-100 shadow-2xs">
                <span className="text-slate-400 block text-[10px]">Hoàn thành đề</span>
                <span className="font-bold text-slate-900">{evaluation.taskAchievement} / 10</span>
              </div>
              <div className="rounded-xl bg-white p-3 border border-slate-100 shadow-2xs">
                <span className="text-slate-400 block text-[10px]">Ngữ pháp</span>
                <span className="font-bold text-slate-900">{evaluation.grammarAccuracy} / 10</span>
              </div>
              <div className="rounded-xl bg-white p-3 border border-slate-100 shadow-2xs">
                <span className="text-slate-400 block text-[10px]">Từ vựng</span>
                <span className="font-bold text-slate-900">{evaluation.vocabularyRange} / 10</span>
              </div>
              <div className="rounded-xl bg-white p-3 border border-slate-100 shadow-2xs">
                <span className="text-slate-400 block text-[10px]">Mạch lạc</span>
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
                  Gợi ý sửa lỗi chi tiết:
                </h5>
                {evaluation.corrections.map((corr, cIdx) => (
                  <div key={cIdx} className="rounded-xl bg-white p-4 border border-amber-200/80 text-xs space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="line-through text-rose-600 font-semibold">{corr.original}</span>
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
      {evaluation && <p className="text-xs text-slate-500">Kết quả chỉ tồn tại trên trang này và chưa được lưu vào hồ sơ học tập.</p>}
    </div>
  );
}
