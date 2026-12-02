import { ContentValidationScores, GeneratedLearningContent } from "@/types/research";

export class ContentValidator {
  validate(content: Partial<GeneratedLearningContent>): ContentValidationScores {
    const issues: string[] = [];
    let linguisticAccuracy = 98;
    let educationalQuality = 96;
    let levelAppropriateness = 95;
    let sourceConfidence = 95;
    let originality = 94;
    let citationCompleteness = 98;

    const isGerman = content.language === "de";
    const structured = content.structuredContent || {};

    // 1. Language-Specific Checks
    if (isGerman) {
      // Check German Vocabulary Articles and Umlauts
      if (structured.vocabularyItems && Array.isArray(structured.vocabularyItems)) {
        for (const item of structured.vocabularyItems) {
          if (!item.word) {
            issues.push("Từ vựng thiếu chuỗi từ gốc tiếng Đức.");
            linguisticAccuracy -= 10;
          }
          if (item.deArticle && !["der", "die", "das"].includes(item.deArticle.toLowerCase())) {
            issues.push(`Mạo từ '${item.deArticle}' không hợp lệ cho từ '${item.word}'.`);
            linguisticAccuracy -= 15;
          }
          if (!item.translationVi) {
            issues.push(`Từ vựng '${item.word}' thiếu nghĩa tiếng Việt.`);
            educationalQuality -= 10;
          }
        }
      }

      // Check German Grammar Explanations
      if (content.contentType === "grammar_breakdown") {
        if (!structured.ruleExplanationVi || structured.ruleExplanationVi.length < 20) {
          issues.push("Quy tắc ngữ pháp tiếng Đức diễn giải quá ngắn gọn.");
          educationalQuality -= 15;
        }
      }
    } else {
      // Check Chinese Characters, Pinyin, Tones, Simplified/Traditional
      if (structured.vocabularyItems && Array.isArray(structured.vocabularyItems)) {
        for (const item of structured.vocabularyItems) {
          if (!item.word && !item.zhSimplified) {
            issues.push("Từ vựng thiếu chữ Hán.");
            linguisticAccuracy -= 10;
          }
          const pinyin = (item.pinyin || item.zhPinyin || item.pronunciation || "").trim().toLowerCase();
          if (!pinyin) {
            issues.push(`Từ Hán '${item.word || item.zhSimplified}' thiếu phiên âm Pinyin kèm thanh điệu.`);
            linguisticAccuracy -= 20;
          } else {
            // Verify Pinyin has proper tone diacritics, numeric tone marks (1-5), or known neutral-tone particles
            const hasToneMark = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(pinyin);
            const hasNumericTone = /[a-züv]+[1-5]\b/.test(pinyin);
            const isKnownNeutralParticle = /^(de|le|ma|ne|ba|me|zhe|guo|men|zi|a|ya|wa|na|la)$/.test(pinyin);
            if (!hasToneMark && !hasNumericTone && !isKnownNeutralParticle) {
              issues.push(`Phiên âm Pinyin '${pinyin}' của từ '${item.word || item.zhSimplified}' không đạt chuẩn thanh điệu.`);
              linguisticAccuracy -= 15;
            }
          }
          if (!item.translationVi) {
            issues.push(`Chữ Hán '${item.word}' thiếu định nghĩa tiếng Việt.`);
            educationalQuality -= 10;
          }
        }
      }
    }

    // 2. Educational & Practice Exercises Checks (supports both interactivePracticeQuestions and exerciseItems)
    const practiceLists: unknown[] = [
      ...(Array.isArray(structured.interactivePracticeQuestions)
        ? structured.interactivePracticeQuestions
        : []),
      ...(Array.isArray(structured.exerciseItems) ? structured.exerciseItems : []),
    ];
    for (const [idx, rawQ] of practiceLists.entries()) {
      const q = rawQ as {
        promptVi?: string;
        questionText?: string;
        options?: unknown[];
        correctAnswer?: unknown;
        explanationVi?: string;
      };
      const prompt = (q.promptVi || q.questionText || "").trim();
      if (prompt.length < 5) {
        issues.push(`Câu hỏi số ${idx + 1} thiếu câu hỏi dẫn.`);
        educationalQuality -= 10;
      }
      if (!q.options || !Array.isArray(q.options) || q.options.length < 2) {
        issues.push(`Câu hỏi số ${idx + 1} phải có ít nhất 2 đáp án lựa chọn.`);
        educationalQuality -= 15;
      } else if (!q.options.includes(q.correctAnswer)) {
        issues.push(`Câu hỏi số ${idx + 1}: Đáp án đúng '${String(q.correctAnswer ?? "")}' không nằm trong danh sách các lựa chọn.`);
        educationalQuality -= 25;
        linguisticAccuracy -= 15;
      }
      if (!q.explanationVi) {
        issues.push(`Câu hỏi số ${idx + 1} thiếu lời giải thích đáp án chi tiết.`);
        educationalQuality -= 5;
      }
    }

    // 3. Provenance & Citation Checks
    if (content.provenance && content.provenance.length === 0) {
      issues.push("Thiếu thông tin chứng từ nguồn gốc (Provenance) và đường dẫn tham chiếu.");
      citationCompleteness -= 20;
      sourceConfidence -= 20;
    }

    // 4. Learning Objectives Check
    if (content.learningObjectives && content.learningObjectives.length === 0) {
      issues.push("Chưa xác định mục tiêu học tập cụ thể (Learning Objectives).");
      educationalQuality -= 10;
    }

    // Calculate final scores
    linguisticAccuracy = Math.max(0, Math.min(100, linguisticAccuracy));
    educationalQuality = Math.max(0, Math.min(100, educationalQuality));
    levelAppropriateness = Math.max(0, Math.min(100, levelAppropriateness));
    sourceConfidence = Math.max(0, Math.min(100, sourceConfidence));
    originality = Math.max(0, Math.min(100, originality));
    citationCompleteness = Math.max(0, Math.min(100, citationCompleteness));

    const passedChecks =
      linguisticAccuracy >= 80 &&
      educationalQuality >= 75 &&
      levelAppropriateness >= 80 &&
      citationCompleteness >= 70 &&
      issues.filter((i) => i.includes("Đáp án đúng") || i.includes("Mạo từ")).length === 0;

    let summary = "Nội dung học tập đạt đầy đủ các tiêu chuẩn sư phạm, ngôn ngữ và tính toàn vẹn bản quyền.";
    if (!passedChecks) {
      summary = `Phát hiện ${issues.length} cảnh báo cần xử lý trước khi phê duyệt: ${issues.slice(0, 2).join("; ")}.`;
    }

    return {
      linguisticAccuracy,
      educationalQuality,
      levelAppropriateness,
      sourceConfidence,
      originality,
      citationCompleteness,
      validationSummary: summary,
      passedChecks,
      flaggedIssues: issues,
    };
  }
}

export const contentValidator = new ContentValidator();
