import { LanguageCode } from "@/types";

export interface LevelMappingResult {
  suggestedLevel: string;
  framework: "cefr" | "hsk_legacy" | "hsk_3_0" | "tocfl";
  confidence: number; // 0 - 100
  mappingExplanation: string;
  estimatedStudyMinutes: number;
  complexityFactors: {
    avgSentenceLength: number;
    advancedKeywordCount: number;
    grammarComplexity: "elementary" | "intermediate" | "advanced";
  };
}

export class LevelMapper {
  mapLevel(
    language: LanguageCode,
    targetFramework: "cefr" | "hsk_legacy" | "hsk_3_0" | "tocfl",
    content: string,
    contextHint?: string
  ): LevelMappingResult {
    const text = `${content} ${contextHint || ""}`.toLowerCase();
    const words = text.split(/\s+/).filter(Boolean);
    const avgSentenceLength = Math.round(words.length / Math.max(1, (text.match(/[.!?。！？]/g) || []).length));

    if (language === "de") {
      return this.mapGermanCefr(text, avgSentenceLength);
    } else {
      const chineseFramework = targetFramework === "cefr" ? "hsk_3_0" : targetFramework;
      return this.mapChinese(chineseFramework, text, avgSentenceLength);
    }
  }

  private mapGermanCefr(text: string, avgSentenceLength: number): LevelMappingResult {
    // Check explicit level mentions in text
    if (/c2|oberstufe|großes deutsches sprachdiplom/i.test(text)) {
      return {
        suggestedLevel: "C2",
        framework: "cefr",
        confidence: 95,
        mappingExplanation: "Chứa các chủ điểm thảo luận chuyên sâu, thành ngữ triết học và thuật ngữ học thuật trình độ C2.",
        estimatedStudyMinutes: 60,
        complexityFactors: { avgSentenceLength, advancedKeywordCount: 15, grammarComplexity: "advanced" },
      };
    }
    if (/c1|fachsprache|testdaf tdln 5|dsh-3/i.test(text) || avgSentenceLength > 22) {
      return {
        suggestedLevel: "C1",
        framework: "cefr",
        confidence: 92,
        mappingExplanation: "Mệnh đề ghép phức tạp, danh từ hóa (Nominalstil) và ngữ liệu học thuật chuẩn C1.",
        estimatedStudyMinutes: 50,
        complexityFactors: { avgSentenceLength, advancedKeywordCount: 10, grammarComplexity: "advanced" },
      };
    }
    if (/b2|mittelstufe|passiv mit modalverben|konjunktiv ii|relativsätze mit genitiv/i.test(text) || avgSentenceLength > 16) {
      return {
        suggestedLevel: "B2",
        framework: "cefr",
        confidence: 90,
        mappingExplanation: "Ngữ pháp giả định cách (Konjunktiv II), thể bị động nâng cao và từ vựng chuyên môn nghề nghiệp B2.",
        estimatedStudyMinutes: 45,
        complexityFactors: { avgSentenceLength, advancedKeywordCount: 8, grammarComplexity: "intermediate" },
      };
    }
    if (/b1|zertifikat b1|nebensätze mit weil|obwohl|damit|infinitiv mit zu/i.test(text) || avgSentenceLength > 12) {
      return {
        suggestedLevel: "B1",
        framework: "cefr",
        confidence: 93,
        mappingExplanation: "Mệnh đề phụ hai vế với liên từ 'weil', 'obwohl', 'dass' và cấu trúc 'um... zu' chuẩn CEFR B1.",
        estimatedStudyMinutes: 40,
        complexityFactors: { avgSentenceLength, advancedKeywordCount: 5, grammarComplexity: "intermediate" },
      };
    }
    if (/a2|perfekt mit haben|trennbare verben|modalverben im präteritum|dativ/i.test(text) || avgSentenceLength > 8) {
      return {
        suggestedLevel: "A2",
        framework: "cefr",
        confidence: 94,
        mappingExplanation: "Thì quá khứ hoàn thành (Perfekt), động từ tách và cách 3 (Dativ) sinh hoạt đời sống A2.",
        estimatedStudyMinutes: 30,
        complexityFactors: { avgSentenceLength, advancedKeywordCount: 3, grammarComplexity: "elementary" },
      };
    }

    // Default A1
    return {
      suggestedLevel: "A1",
      framework: "cefr",
      confidence: 95,
      mappingExplanation: "Từ vựng cơ bản chào hỏi, số đếm, gia đình, mạo từ der/die/das và thì hiện tại đơn giản A1.",
      estimatedStudyMinutes: 25,
      complexityFactors: { avgSentenceLength, advancedKeywordCount: 1, grammarComplexity: "elementary" },
    };
  }

  private mapChinese(
    framework: "hsk_legacy" | "hsk_3_0" | "tocfl",
    text: string,
    avgSentenceLength: number
  ): LevelMappingResult {
    if (framework === "tocfl") {
      if (/band c|level 5|level 6|流利級|精通級/i.test(text)) {
        return {
          suggestedLevel: "TOCFL Level 5",
          framework: "tocfl",
          confidence: 90,
          mappingExplanation: "Ngữ liệu thành ngữ Hoa ngữ phồn thể, nghị luận xã hội chuẩn TOCFL Band C.",
          estimatedStudyMinutes: 50,
          complexityFactors: { avgSentenceLength, advancedKeywordCount: 12, grammarComplexity: "advanced" },
        };
      }
      if (/band b|level 3|level 4|進階級|高階級/i.test(text)) {
        return {
          suggestedLevel: "TOCFL Level 3",
          framework: "tocfl",
          confidence: 92,
          mappingExplanation: "Hội thoại giao tiếp làm việc, câu phức và thành phần bổ ngữ chuẩn TOCFL Band B.",
          estimatedStudyMinutes: 40,
          complexityFactors: { avgSentenceLength, advancedKeywordCount: 7, grammarComplexity: "intermediate" },
        };
      }
      // TOCFL Band A
      const isL2 = /level 2|基础级|hỏi đường|mua sắm/i.test(text);
      return {
        suggestedLevel: isL2 ? "TOCFL Level 2" : "TOCFL Level 1",
        framework: "tocfl",
        confidence: 94,
        mappingExplanation: "Từ vựng sinh hoạt hàng ngày, chữ Hán phồn thể và câu đơn chuẩn TOCFL Band A.",
        estimatedStudyMinutes: 30,
        complexityFactors: { avgSentenceLength, advancedKeywordCount: 3, grammarComplexity: "elementary" },
      };
    }

    // HSK Frameworks (Legacy vs 3.0)
    if (/hsk 6|hsk6/i.test(text)) {
      return {
        suggestedLevel: "HSK 6",
        framework,
        confidence: 95,
        mappingExplanation: "Chứa 5000+ từ vựng học thuật, cấu trúc văn ngôn và xã luận cao cấp HSK 6.",
        estimatedStudyMinutes: 55,
        complexityFactors: { avgSentenceLength, advancedKeywordCount: 15, grammarComplexity: "advanced" },
      };
    }
    if (/hsk 5|hsk5/i.test(text)) {
      return {
        suggestedLevel: "HSK 5",
        framework,
        confidence: 93,
        mappingExplanation: "Báo chí thời sự, diễn đạt văn bản và các cặp liên từ phức hợp HSK 5.",
        estimatedStudyMinutes: 45,
        complexityFactors: { avgSentenceLength, advancedKeywordCount: 10, grammarComplexity: "advanced" },
      };
    }
    if (/hsk 4|hsk4/i.test(text) || avgSentenceLength > 15) {
      return {
        suggestedLevel: "HSK 4",
        framework,
        confidence: 92,
        mappingExplanation: "Bổ ngữ kết quả, câu chữ '把' (bǎ), câu chữ '被' (bèi) chuẩn HSK 4.",
        estimatedStudyMinutes: 40,
        complexityFactors: { avgSentenceLength, advancedKeywordCount: 6, grammarComplexity: "intermediate" },
      };
    }
    if (/hsk 3|hsk3/i.test(text) || avgSentenceLength > 10) {
      return {
        suggestedLevel: "HSK 3",
        framework,
        confidence: 94,
        mappingExplanation: "Cấu trúc so sánh, bổ ngữ xu hướng, liên từ '虽然...但是...' chuẩn HSK 3.",
        estimatedStudyMinutes: 35,
        complexityFactors: { avgSentenceLength, advancedKeywordCount: 4, grammarComplexity: "intermediate" },
      };
    }
    if (/hsk 2|hsk2/i.test(text) || avgSentenceLength > 7) {
      return {
        suggestedLevel: "HSK 2",
        framework,
        confidence: 95,
        mappingExplanation: "300 từ vựng cốt lõi, câu hỏi '吗', '怎么', câu chữ '是...的' chuẩn HSK 2.",
        estimatedStudyMinutes: 30,
        complexityFactors: { avgSentenceLength, advancedKeywordCount: 2, grammarComplexity: "elementary" },
      };
    }

    // Default HSK 1
    return {
      suggestedLevel: "HSK 1",
      framework,
      confidence: 98,
      mappingExplanation: "150 từ vựng sơ cấp (hoặc 500 từ chuẩn HSK 3.0), số đếm, xưng hô gia đình chuẩn HSK 1.",
      estimatedStudyMinutes: 25,
      complexityFactors: { avgSentenceLength, advancedKeywordCount: 1, grammarComplexity: "elementary" },
    };
  }
}

export const levelMapper = new LevelMapper();
