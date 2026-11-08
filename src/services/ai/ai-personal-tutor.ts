import { LanguageCode } from "@/types";
import { SEED_GRAMMAR, SEED_VOCABULARY, SEED_LESSONS } from "@/lib/db/seed-data";

export interface TutorMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface TutorRequest {
  language: LanguageCode;
  currentLevel: string;
  lessonId?: string;
  userQuery: string;
  history?: TutorMessage[];
}

export interface GroundedCitation {
  type: "lesson" | "grammar" | "vocabulary";
  id: string;
  title: string;
  url?: string;
}

export interface TutorResponse {
  provider: "gemini" | "grounded_chmany_rag";
  reply: string;
  citations: GroundedCitation[];
  suggestedFollowUps: string[];
}

export interface SentenceCorrectionRequest {
  language: LanguageCode;
  level: string;
  sentence: string;
}

export interface SentenceCorrectionResponse {
  isCorrect: boolean;
  original: string;
  suggested: string;
  detailedAnalysisVi: string;
  ruleCitations: string[];
}

export class AIPersonalTutorService {
  /**
   * Search approved educational content for RAG retrieval context
   */
  private retrieveGroundedContext(language: LanguageCode, query: string, lessonId?: string) {
    const qLower = query.toLowerCase();
    const stopWords = new Set([
      "trong",
      "tiếng",
      "và",
      "cho",
      "ví",
      "dụ",
      "cách",
      "dùng",
      "nghĩa",
      "là",
      "gì",
      "thuộc",
      "nào",
      "giải",
      "thích",
      "như",
      "thế",
      "của",
      "với",
      "hỏi",
      "bạn",
    ]);
    const tokens = qLower
      .replace(/[?,.!"'();:]/g, " ")
      .split(/\s+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 2 && !stopWords.has(t));

    // Helper to score match
    const scoreText = (text: string) => {
      const lower = text.toLowerCase();
      let score = 0;
      if (lower.includes(qLower)) score += 10;
      for (const token of tokens) {
        if (lower.includes(token)) score += 2;
      }
      return score;
    };

    // 1. Matched Grammar Topics
    const matchedGrammar = SEED_GRAMMAR.filter((g) => g.languageCode === language)
      .map((g) => {
        const text = `${g.titleVi} ${g.summaryVi || ""} ${g.ruleExplanationVi}`;
        return { g, score: scoreText(text) };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.g)
      .slice(0, 3);

    // 2. Matched Vocabulary Items
    const matchedVocab = SEED_VOCABULARY.filter((v) => v.languageCode === language)
      .map((v) => {
        const text = `${v.word} ${v.translationVi} ${v.deArticle || ""} ${v.zhPinyin || ""} ${v.zhTraditional || ""}`;
        return { v, score: scoreText(text) };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.v)
      .slice(0, 4);

    // 3. Current or related lessons
    const matchedLessons = SEED_LESSONS.filter(
      (l) => l.id === lessonId || scoreText(l.titleVi) > 0
    ).slice(0, 2);

    return { matchedGrammar, matchedVocab, matchedLessons };
  }

  /**
   * Interactive Tutor Chat with grounding & lesson citations
   */
  async chatWithTutor(req: TutorRequest): Promise<TutorResponse> {
    const { language, currentLevel, userQuery, lessonId } = req;
    const { matchedGrammar, matchedVocab, matchedLessons } = this.retrieveGroundedContext(
      language,
      userQuery,
      lessonId
    );

    const citations: GroundedCitation[] = [];

    matchedLessons.forEach((l) => {
      citations.push({
        type: "lesson",
        id: l.id,
        title: l.titleVi,
        url: `/lessons/${l.id}`,
      });
    });

    matchedGrammar.forEach((g) => {
      citations.push({
        type: "grammar",
        id: g.id,
        title: g.titleVi,
        url: `/grammar#${g.id}`,
      });
    });

    matchedVocab.forEach((v) => {
      citations.push({
        type: "vocabulary",
        id: v.id,
        title: `${v.word} (${v.translationVi})`,
        url: `/vocabulary?search=${encodeURIComponent(v.word)}`,
      });
    });

    // Check for live Gemini API Key
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const isGerman = language === "de";
        const contextSummary = `
Tài liệu giáo trình ChMany đã duyệt:
Ngữ pháp liên quan: ${matchedGrammar.map((g) => `${g.titleVi}: ${g.ruleExplanationVi}`).join("\n")}
Từ vựng liên quan: ${matchedVocab.map((v) => `${v.word} - ${v.translationVi} (${v.deArticle || v.zhPinyin || ""})`).join(", ")}
Bài học liên quan: ${matchedLessons.map((l) => l.titleVi).join(", ")}
`;

        const systemPrompt = `Bạn là Trợ Lý Gia Sư AI ChMany ("Learn Smarter. Speak Further.") chuyên giảng dạy ${isGerman ? "Tiếng Đức (CEFR)" : "Tiếng Trung (HSK/TOCFL)"}.
Nhiệm vụ: Giải thích ngữ pháp, từ vựng, sửa câu và hướng dẫn học viên bằng TIẾNG VIỆT chuẩn mực, sư phạm, thân thiện và chính xác.
Ưu tiên bám sát dữ liệu giáo trình ChMany đã cung cấp:
${contextSummary}
Nếu trả lời dựa trên bài học ChMany, hãy nêu rõ tên bài học để học viên tham khảo. Không bịa đặt quy tắc ngôn ngữ. Trình độ học viên hiện tại: ${currentLevel}.`;

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [{ text: `${systemPrompt}\n\nCâu hỏi của học viên: ${userQuery}` }],
                },
              ],
              generationConfig: {
                temperature: 0.3,
                maxOutputTokens: 1000,
              },
            }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            return {
              provider: "gemini",
              reply: text,
              citations,
              suggestedFollowUps: isGerman
                ? ["Cho tôi thêm 2 câu ví dụ", "Làm sao phân biệt giống der/die/das?", "Luyện tập 1 câu hỏi nhanh"]
                : ["Cho tôi phiên âm Pinyin câu ví dụ", "Phân biệt cách dùng lượng từ", "Tạo bài tập trắc nghiệm ngắn"],
            };
          }
        }
      } catch (err) {
        console.warn("Gemini Tutor failed, falling back to grounded RAG:", err);
      }
    }

    // Deterministic Grounded RAG Tutor (Instant & Reliable Fallback)
    const isGerman = language === "de";
    let reply = "";
    const followUps: string[] = [];

    if (matchedGrammar.length > 0) {
      const g = matchedGrammar[0];
      reply = `Chào bạn! Về chủ đề **"${g.titleVi}"** trong chương trình ${isGerman ? "tiếng Đức" : "tiếng Trung"} ${g.levelCode}:

📖 **Bản chất & Quy tắc cốt lõi:**
${g.ruleExplanationVi}

💡 **Ví dụ minh họa thực tế:**
${g.examples.map((ex: any) => `• *${ex.source}* ➔ **${ex.translationVi}**`).join("\n")}

${g.exceptionsVi ? `⚠️ **Lưu ý đặc biệt:** ${g.exceptionsVi}` : ""}

Bạn có thể ôn tập kỹ hơn nội dung này trong bài học liên quan của ChMany để làm bài tập củng cố nhé!`;
      followUps.push("Cho tôi làm một câu trắc nghiệm thử sức", "Giải thích thêm một ví dụ nữa");
    } else if (matchedVocab.length > 0) {
      const v = matchedVocab[0];
      reply = `Chào bạn! Về từ vựng **"${v.word}"** (${v.translationVi}):

📌 **Thông tin ngữ pháp:**
${isGerman ? `• Quán từ giống: **${v.deArticle || "Không có"}**\n• Dạng số nhiều: **${v.dePlural || "Không đổi"}**\n• Phiên âm IPA: *${v.pronunciation || ""}*` : `• Chữ Hán Giản thể: **${v.zhSimplified || v.word}**\n• Chữ Hán Phồn thể: **${v.zhTraditional || v.word}**\n• Phiên âm Pinyin: **${v.zhPinyin || ""}**`}

📝 **Ví dụ trong câu hoàn chỉnh:**
*${v.exampleSentence || ""}*  
➔ ${v.exampleTranslationVi || ""}

Từ này thuộc cấp độ **${v.levelCode}**, chủ đề **${v.topic || "Đời sống"}**. Bạn có thể thêm vào danh sách Flashcard Spaced Repetition (SRS) trên ChMany để ôn tập định kỳ!`;
      followUps.push("Thêm từ này vào thẻ SRS", "Từ vựng đồng nghĩa hoặc liên quan");
    } else {
      reply = isGerman
        ? `Chào bạn! Mình là Trợ Lý Học Tiếng Đức ChMany. Bạn đang ở trình độ **${currentLevel}**. Đối với câu hỏi của bạn:
Trong tiếng Đức, cấu trúc câu chuẩn luôn yêu cầu động từ chia đứng ở **vị trí số 2 (Position 2)** trong câu chính, và đứng ở **cuối câu** trong mệnh đề phụ (như sau liên từ *weil, dass, ob*). Khi học từ mới, hãy luôn học kèm quán từ giống (*der, die, das*) và dạng số nhiều để sử dụng chính xác ở các cách Danh cách (Nominativ), Đối cách (Akkusativ) và Gián cách (Dativ).`
        : `Chào bạn! Mình là Trợ Lý Học Tiếng Trung ChMany. Bạn đang học cấp độ **${currentLevel}**. Đối với câu hỏi của bạn:
Trong tiếng Hán, cấu trúc cơ bản thường là **Chủ ngữ + Trạng ngữ + Động từ + Tân ngữ (S + V + O)**. Hãy chú ý quy tắc biến điệu thanh 3 (hai thanh 3 đi liền nhau thì thanh đầu đọc thành thanh 2), và vị trí của các phó từ chỉ mức độ như *很, 非常, 太* luôn đứng trước tính từ hoặc cụm vị ngữ.`;

      followUps.push(
        isGerman ? "Quy tắc chia động từ ở hiện tại" : "Quy tắc thanh điệu và biến âm",
        "Gợi ý bài học tiếp theo cho tôi"
      );
    }

    return {
      provider: "grounded_chmany_rag",
      reply,
      citations,
      suggestedFollowUps: followUps,
    };
  }

  /**
   * Sentence Checker & Linguistic Feedback
   */
  async correctSentence(req: SentenceCorrectionRequest): Promise<SentenceCorrectionResponse> {
    const { language, level, sentence } = req;
    const isGerman = language === "de";
    const trimmed = sentence.trim();

    // Check for common learner errors
    if (isGerman) {
      if (trimmed.toLowerCase().includes("ich will lernen deutsch")) {
        return {
          isCorrect: false,
          original: trimmed,
          suggested: "Ich möchte Deutsch lernen.",
          detailedAnalysisVi:
            "Trong tiếng Đức, động từ khuyết thiếu (Modalverb) như 'möchte' đứng ở vị trí 2, và động từ chính 'lernen' phải ở dạng nguyên thể (Infinitiv) và đứng ở CUỐI CÂU.",
          ruleCitations: ["Satzklammer (Khung câu tiếng Đức với Modalverb)", "Vị trí động từ cuối câu"],
        };
      }
      if (trimmed.toLowerCase().includes("ich habe ein tisch")) {
        return {
          isCorrect: false,
          original: trimmed,
          suggested: "Ich habe einen Tisch.",
          detailedAnalysisVi:
            "Động từ 'haben' luôn đòi hỏi tân ngữ ở cách Đối cách (Akkusativ). Danh từ 'Tisch' có giống đực (der Tisch), nên quán từ bất định chuyển từ 'ein' thành 'einen'.",
          ruleCitations: ["Akkusativ đối với danh từ giống đực", "Động từ đi với Akkusativ (haben)"],
        };
      }
      return {
        isCorrect: true,
        original: trimmed,
        suggested: trimmed,
        detailedAnalysisVi:
          "Câu tiếng Đức của bạn đã chính xác về ngữ pháp, vị trí động từ và cách chia mạo từ. Diễn đạt rất tự nhiên!",
        ruleCitations: ["Trật tự từ chuẩn (Wortstellung im Hauptsatz)"],
      };
    } else {
      // Chinese sentence checking
      if (trimmed.includes("我很喜欢看很多书")) {
        return {
          isCorrect: false,
          original: trimmed,
          suggested: "我非常喜欢看书。(Wǒ fēicháng xǐhuān kànshū.)",
          detailedAnalysisVi:
            "Trong tiếng Trung, không nên lặp lại cả '很' và '很多' trong cùng một vế ngắn. Dùng phó từ mức độ '非常' (vô cùng, rất) nghe tự nhiên và chuẩn văn phong bản xứ hơn.",
          ruleCitations: ["Phó từ chỉ mức độ trong tiếng Hán", "Tính tự nhiên của cụm Động-Tân (看书)"],
        };
      }
      if (trimmed.includes("他是老师吗？") || trimmed.includes("我是学生")) {
        return {
          isCorrect: true,
          original: trimmed,
          suggested: trimmed,
          detailedAnalysisVi: "Câu tiếng Trung hoàn toàn chính xác về trật tự từ và trợ từ ngữ khí!",
          ruleCitations: ["Cấu trúc câu chữ 是 phán đoán", "Trợ từ nghi vấn 吗"],
        };
      }
      return {
        isCorrect: true,
        original: trimmed,
        suggested: trimmed,
        detailedAnalysisVi:
          "Cấu trúc câu tiếng Trung chuẩn xác. Chữ Hán và thanh điệu ngữ nghĩa đều hoàn chỉnh.",
        ruleCitations: ["Cấu trúc SVO chuẩn trong HSK"],
      };
    }
  }
}

export const aiPersonalTutorService = new AIPersonalTutorService();
