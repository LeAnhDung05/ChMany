import { callGeminiWithFallback } from "@/services/ai/gemini-client";
import {
  getRoleplayScenarioById,
  type RoleplayMission,
  type RoleplayScenario,
} from "@/lib/roleplay/scenarios";
import type { LanguageCode } from "@/types";

export interface RoleplayHistoryTurn {
  role: "user" | "assistant";
  content: string;
}

export interface RoleplayCustomContext {
  titleVi: string;
  levelCode: string;
  keyPhrases?: string[];
}

export interface RoleplayTurnRequest {
  language: LanguageCode;
  scenarioId?: string;
  customContext?: RoleplayCustomContext;
  userMessage: string;
  history: RoleplayHistoryTurn[];
  completedMissionIds: string[];
  chineseScript?: "simplified" | "traditional";
  forceFinish?: boolean;
}

export interface RoleplaySuggestedReply {
  native: string;
  traditional?: string;
  pinyin?: string;
  meaningVi: string;
}

export interface RoleplayTurnResponse {
  provider: "gemini" | "fallback";
  replyNative: string;
  replyTraditional?: string;
  replyPinyin?: string;
  replyTranslationVi: string;
  completedMissionIds: string[];
  newlyCompletedMissionIds: string[];
  naturalFeedbackVi: string;
  betterNativePhrase?: string;
  suggestedReplies: RoleplaySuggestedReply[];
  isScenarioComplete: boolean;
  finalScore?: {
    overall: number;
    naturalness: number;
    missionCompletion: number;
    summaryVi: string;
  };
}

function buildFallbackScenario(
  language: LanguageCode,
  custom?: RoleplayCustomContext
): RoleplayScenario {
  const isGerman = language === "de";
  return {
    id: `custom_${language}`,
    languageCode: language,
    levelCode: custom?.levelCode ?? (isGerman ? "A1" : "HSK 1"),
    category: "daily",
    categoryLabelVi: "Thực chiến bài học",
    titleVi: custom?.titleVi ?? (isGerman ? "Hội thoại thực chiến tiếng Đức" : "Hội thoại thực chiến tiếng Trung"),
    settingVi: `Luyện hội thoại 2 chiều áp dụng ngay chủ đề: ${custom?.titleVi ?? "Giao tiếp hằng ngày"}.`,
    aiRoleVi: isGerman ? "Người bản xứ (Bạn đối thoại)" : "Người bản xứ (Đối thoại)",
    estimatedMinutes: 3,
    openingLine: isGerman
      ? {
          native: "Hallo! Lass uns das Thema direkt im Gespräch üben. Wie möchtest du anfangen?",
          translationVi: "Chào bạn! Hãy cùng thực hành trực tiếp chủ đề này qua hội thoại nhé. Bạn muốn mở lời thế nào?",
        }
      : {
          native: "你好！我们直接用对话来练习今天的话题吧，你想怎么开始？",
          traditional: "你好！我們直接用對話來練習今天的話題吧，你想怎麼開始？",
          pinyin: "Nǐ hǎo! Wǒmen zhíjiē yòng duìhuà lái liànxí jīntiān de huàtí ba, nǐ xiǎng zěnme kāishǐ?",
          translationVi: "Xin chào! Mình luyện trực tiếp chủ đề hôm nay bằng hội thoại nhé, bạn muốn bắt đầu thế nào?",
        },
    missions: [
      {
        id: "m1",
        labelVi: "Mở lời và sử dụng 1 câu/từ khóa trong bài học",
        hintNative: custom?.keyPhrases?.[0] ?? (isGerman ? "Hallo, ich möchte gern..." : "你好，我想..."),
        keywords: (custom?.keyPhrases ?? []).map((k) => k.toLowerCase()),
      },
      {
        id: "m2",
        labelVi: "Trả lời câu hỏi tiếp nối của người bản xứ",
        hintNative: custom?.keyPhrases?.[1] ?? (isGerman ? "Ja, das finde ich sehr gut." : "好的，我觉得很不错。"),
        keywords: [],
      },
      {
        id: "m3",
        labelVi: "Chốt lại hội thoại một cách tự nhiên & lịch sự",
        hintNative: isGerman ? "Vielen Dank! Bis bald!" : "非常感谢，回头见！",
        keywords: isGerman ? ["danke", "tschüss", "bald", "super"] : ["谢谢", "謝謝", "再见", "再見", "好的"],
      },
    ],
    usefulPhrases: (custom?.keyPhrases ?? []).slice(0, 4).map((p) => ({
      native: p,
      meaningVi: "Cụm từ trọng tâm từ bài học",
    })),
    fallbackReplies: isGerman
      ? [
          {
            native: "Das hast du gut gesagt! Kannst du mir noch ein Detail dazu erzählen?",
            translationVi: "Bạn nói tốt lắm! Bạn có thể kể thêm một chi tiết nữa về điều đó không?",
          },
          {
            native: "Sehr interessant! Und was möchtest du als Nächstes machen oder fragen?",
            translationVi: "Rất thú vị! Và tiếp theo bạn muốn làm hay hỏi thêm điều gì?",
          },
          {
            native: "Wunderbar, das war ein tolles Gespräch! Weiter so!",
            translationVi: "Tuyệt vời, cuộc trò chuyện rất mượt! Cứ tiếp tục phát huy nhé!",
          },
        ]
      : [
          {
            native: "说得很好！你能再多介绍一下吗？",
            traditional: "說得很好！你能再多介紹一下嗎？",
            pinyin: "Shuō de hěn hǎo! Nǐ néng zài duō jièshào yīxià ma?",
            translationVi: "Bạn nói tốt lắm! Bạn có thể giới thiệu thêm một chút được không?",
          },
          {
            native: "太棒了！那你接下来打算怎么安排呢？",
            traditional: "太棒了！那你接下來打算怎麼安排呢？",
            pinyin: "Tài bàngle! Nà nǐ jiēxiàlái dǎsuàn zěnme ānpái ne?",
            translationVi: "Tuyệt quá! Vậy tiếp theo bạn dự định sắp xếp thế nào?",
          },
          {
            native: "这次对话非常自然，继续加油！",
            traditional: "這次對話非常自然，繼續加油！",
            pinyin: "Zhè cì duìhuà fēicháng zìrán, jìxù jiāyóu!",
            translationVi: "Cuộc hội thoại lần này rất tự nhiên, cố lên nhé!",
          },
        ],
  };
}

function evaluateMissionsDeterministic(
  missions: RoleplayMission[],
  userMessage: string,
  alreadyCompleted: string[],
  turnCount: number
): { completed: string[]; newlyCompleted: string[] } {
  const normalized = userMessage.toLowerCase().trim();
  const completedSet = new Set(alreadyCompleted);
  const newlyCompleted: string[] = [];

  for (const mission of missions) {
    if (completedSet.has(mission.id)) continue;
    const hitKeyword =
      mission.keywords.length > 0 &&
      mission.keywords.some((kw) => kw.length > 0 && normalized.includes(kw.toLowerCase()));
    if (hitKeyword) {
      completedSet.add(mission.id);
      newlyCompleted.push(mission.id);
    }
  }

  // If the learner wrote a substantive response (>= 8 chars) and didn't hit a specific keyword,
  // credit the next pending mission sequentially so learners aren't unfairly stuck on phrasing variations.
  if (newlyCompleted.length === 0 && normalized.length >= 8) {
    const nextPending = missions.find((m) => !completedSet.has(m.id));
    if (nextPending && turnCount >= completedSet.size) {
      completedSet.add(nextPending.id);
      newlyCompleted.push(nextPending.id);
    }
  }

  return {
    completed: Array.from(completedSet),
    newlyCompleted,
  };
}

function computeDeterministicScore(
  totalMissions: number,
  completedCount: number,
  userTurnCount: number,
  avgLength: number
) {
  const missionCompletion =
    totalMissions > 0 ? Math.round((completedCount / totalMissions) * 100) : 100;
  const naturalness = Math.min(96, Math.max(68, 66 + Math.min(20, Math.round(avgLength / 2)) + userTurnCount * 3));
  const overall = Math.round(missionCompletion * 0.6 + naturalness * 0.4);
  const summaryVi =
    completedCount >= totalMissions
      ? "Bạn đã hoàn thành trọn vẹn mọi mục tiêu giao tiếp trong tình huống thực tế. Phản xạ rõ ý và giữ nhịp hội thoại tốt!"
      : `Bạn đã hoàn thành ${completedCount}/${totalMissions} mục tiêu. Hãy thử lại ở chế độ Thực chiến để bật câu tự nhiên hơn nữa nhé!`;
  return { overall, naturalness, missionCompletion, summaryVi };
}

function runDeterministicFallback(
  scenario: RoleplayScenario,
  req: RoleplayTurnRequest
): RoleplayTurnResponse {
  const userTurns = req.history.filter((t) => t.role === "user").length + 1;
  const { completed, newlyCompleted } = evaluateMissionsDeterministic(
    scenario.missions,
    req.userMessage,
    req.completedMissionIds,
    userTurns
  );

  const allDone = completed.length >= scenario.missions.length || Boolean(req.forceFinish);
  const replyIndex = Math.min(
    scenario.fallbackReplies.length - 1,
    allDone ? scenario.fallbackReplies.length - 1 : Math.max(0, userTurns - 1)
  );
  const chosenReply = scenario.fallbackReplies[replyIndex] ?? scenario.openingLine;

  const nextMissions = scenario.missions.filter((m) => !completed.includes(m.id));
  const suggestedReplies: RoleplaySuggestedReply[] = nextMissions.slice(0, 2).map((m) => ({
    native: m.hintNative,
    traditional: m.hintTraditional,
    pinyin: m.hintPinyin,
    meaningVi: m.labelVi,
  }));

  const targetHint =
    newlyCompleted.length > 0
      ? scenario.missions.find((m) => m.id === newlyCompleted[0])?.hintNative
      : nextMissions[0]?.hintNative ?? scenario.usefulPhrases[0]?.native;

  const trimmed = req.userMessage.trim();
  const isTooShort = trimmed.length < 6;
  const naturalFeedbackVi = isTooShort
    ? "Câu trả lời hơi ngắn — bạn hãy thử nói trọn một câu lịch sự để giống người bản xứ hơn nhé."
    : newlyCompleted.length > 0
      ? "Rất rõ ý và đúng ngữ cảnh! Bạn vừa hoàn thành thêm một mục tiêu của tình huống."
      : "Bạn diễn đạt dễ hiểu rồi — hãy hướng câu tiếp theo vào mục tiêu còn lại ở bảng nhiệm vụ nhé.";

  const totalChars =
    req.history
      .filter((t) => t.role === "user")
      .reduce((acc, t) => acc + t.content.length, 0) + trimmed.length;
  const avgLength = totalChars / Math.max(1, userTurns);

  return {
    provider: "fallback",
    replyNative: chosenReply.native,
    replyTraditional: chosenReply.traditional,
    replyPinyin: chosenReply.pinyin,
    replyTranslationVi: chosenReply.translationVi,
    completedMissionIds: completed,
    newlyCompletedMissionIds: newlyCompleted,
    naturalFeedbackVi,
    betterNativePhrase: targetHint && targetHint.toLowerCase() !== trimmed.toLowerCase() ? targetHint : undefined,
    suggestedReplies,
    isScenarioComplete: allDone,
    finalScore: allDone
      ? computeDeterministicScore(
          scenario.missions.length,
          completed.length,
          userTurns,
          avgLength
        )
      : undefined,
  };
}

function extractJsonObject(raw: string): Record<string, unknown> | null {
  const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function runRoleplayTurn(
  req: RoleplayTurnRequest
): Promise<RoleplayTurnResponse> {
  const scenario =
    (req.scenarioId ? getRoleplayScenarioById(req.scenarioId) : undefined) ??
    buildFallbackScenario(req.language, req.customContext);

  const apiKey = (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_AI_API_KEY ||
    ""
  ).trim();

  if (!apiKey) {
    return runDeterministicFallback(scenario, req);
  }

  const isGerman = scenario.languageCode === "de";
  const langLabel = isGerman ? "German (Deutsch)" : "Mandarin Chinese (中文)";
  const missionListText = scenario.missions
    .map((m) => `- ${m.id}: ${m.labelVi} (example: ${m.hintNative})`)
    .join("\n");

  const systemPrompt = `You are a friendly native ${langLabel} conversation partner roleplaying as: ${scenario.aiRoleVi}.
Scenario: ${scenario.titleVi} — ${scenario.settingVi} (Level ${scenario.levelCode}).
STRICT RULES:
1. Stay 100% in ${langLabel} for "replyNative". NEVER mix German and Chinese.
2. Keep replies natural, concise (1–2 short sentences), matching level ${scenario.levelCode}.
3. Evaluate which mission IDs from the list below have been fulfilled by the learner so far (preserve previously completed IDs: ${JSON.stringify(req.completedMissionIds)}).
4. Give 1 short encouraging coaching sentence in Vietnamese ("naturalFeedbackVi") and, if the learner's phrasing can sound more native or had grammar/article/tone issues, provide 1 improved native sentence ("betterNativePhrase").
5. Provide 2 short suggested next replies for the learner ("suggestedReplies") targeting remaining missions.
6. Set "isScenarioComplete": true ONLY if all 3 missions are completed OR forceFinish=${Boolean(req.forceFinish)}. When true, include "finalScore" (overall 0-100, naturalness 0-100, missionCompletion 0-100, summaryVi).
Missions:
${missionListText}

Return STRICT JSON matching:
{
  "replyNative": string,
  ${!isGerman ? '"replyTraditional": string, "replyPinyin": string,' : ""}
  "replyTranslationVi": string,
  "completedMissionIds": string[],
  "naturalFeedbackVi": string,
  "betterNativePhrase": string | null,
  "suggestedReplies": [{ "native": string, ${!isGerman ? '"traditional": string, "pinyin": string, ' : ""}"meaningVi": string }],
  "isScenarioComplete": boolean,
  "finalScore": { "overall": number, "naturalness": number, "missionCompletion": number, "summaryVi": string } | null
}`;

  const contents = [
    ...req.history.slice(-10).map((turn) => ({
      role: turn.role === "assistant" ? "model" : "user",
      parts: [{ text: turn.content }],
    })),
    {
      role: "user",
      parts: [
        {
          text: req.forceFinish
            ? `${req.userMessage}\n[User requested to finish and grade the scenario now.]`
            : req.userMessage,
        },
      ],
    },
  ];

  try {
    const primaryModel = (process.env.GEMINI_MODEL || "gemini-3.8-flash").trim();
    const { response } = await callGeminiWithFallback({
      apiKey,
      primaryModel,
      timeoutMs: 18_000,
      thinkingLevel: "LOW",
      body: {
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: {
          temperature: 0.65,
          responseMimeType: "application/json",
        },
      },
    });

    if (!response.ok) {
      return runDeterministicFallback(scenario, req);
    }

    const rawJson = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = rawJson.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    const parsed = extractJsonObject(text);
    if (!parsed || typeof parsed.replyNative !== "string" || !parsed.replyNative.trim()) {
      return runDeterministicFallback(scenario, req);
    }

    const validMissionIds = new Set(scenario.missions.map((m) => m.id));
    const mergedCompleted = Array.from(
      new Set([
        ...req.completedMissionIds.filter((id) => validMissionIds.has(id)),
        ...(Array.isArray(parsed.completedMissionIds)
          ? parsed.completedMissionIds.filter(
              (id): id is string => typeof id === "string" && validMissionIds.has(id)
            )
          : []),
      ])
    );
    const newlyCompleted = mergedCompleted.filter(
      (id) => !req.completedMissionIds.includes(id)
    );

    const isComplete =
      Boolean(parsed.isScenarioComplete) ||
      mergedCompleted.length >= scenario.missions.length ||
      Boolean(req.forceFinish);

    const rawScore =
      parsed.finalScore && typeof parsed.finalScore === "object"
        ? (parsed.finalScore as Record<string, unknown>)
        : null;

    const finalScore = isComplete
      ? {
          overall:
            typeof rawScore?.overall === "number"
              ? Math.max(0, Math.min(100, Math.round(rawScore.overall)))
              : Math.round((mergedCompleted.length / Math.max(1, scenario.missions.length)) * 88),
          naturalness:
            typeof rawScore?.naturalness === "number"
              ? Math.max(0, Math.min(100, Math.round(rawScore.naturalness)))
              : 84,
          missionCompletion:
            typeof rawScore?.missionCompletion === "number"
              ? Math.max(0, Math.min(100, Math.round(rawScore.missionCompletion)))
              : Math.round((mergedCompleted.length / Math.max(1, scenario.missions.length)) * 100),
          summaryVi:
            typeof rawScore?.summaryVi === "string" && rawScore.summaryVi.trim()
              ? rawScore.summaryVi.trim()
              : "Bạn đã hoàn thành tình huống thực chiến! Hãy xem lại các câu nói tự nhiên hơn ở bên dưới.",
        }
      : undefined;

    const suggestedReplies: RoleplaySuggestedReply[] = Array.isArray(parsed.suggestedReplies)
      ? parsed.suggestedReplies
          .filter(
            (r): r is Record<string, unknown> =>
              Boolean(r && typeof r === "object" && typeof (r as Record<string, unknown>).native === "string")
          )
          .slice(0, 3)
          .map((r) => ({
            native: String(r.native),
            traditional: typeof r.traditional === "string" ? r.traditional : undefined,
            pinyin: typeof r.pinyin === "string" ? r.pinyin : undefined,
            meaningVi: typeof r.meaningVi === "string" ? r.meaningVi : "",
          }))
      : [];

    return {
      provider: "gemini",
      replyNative: parsed.replyNative.trim(),
      replyTraditional:
        typeof parsed.replyTraditional === "string" ? parsed.replyTraditional.trim() : undefined,
      replyPinyin: typeof parsed.replyPinyin === "string" ? parsed.replyPinyin.trim() : undefined,
      replyTranslationVi:
        typeof parsed.replyTranslationVi === "string"
          ? parsed.replyTranslationVi.trim()
          : "",
      completedMissionIds: mergedCompleted,
      newlyCompletedMissionIds: newlyCompleted,
      naturalFeedbackVi:
        typeof parsed.naturalFeedbackVi === "string" && parsed.naturalFeedbackVi.trim()
          ? parsed.naturalFeedbackVi.trim()
          : "Diễn đạt tự nhiên, hãy tiếp tục giữ nhịp hội thoại nhé!",
      betterNativePhrase:
        typeof parsed.betterNativePhrase === "string" && parsed.betterNativePhrase.trim()
          ? parsed.betterNativePhrase.trim()
          : undefined,
      suggestedReplies,
      isScenarioComplete: isComplete,
      finalScore,
    };
  } catch {
    return runDeterministicFallback(scenario, req);
  }
}
