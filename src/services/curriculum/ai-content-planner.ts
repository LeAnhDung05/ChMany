import {
  ContentPlanLearningStep,
  ContentPlanSourceRef,
  CurriculumContentPlan,
  CurriculumGap,
} from "@/types/curriculum";
import { ResearchJob } from "@/types/research";
import { INITIAL_RESEARCH_SOURCES } from "@/lib/db/research-seed-data";

export class AIContentPlannerService {
  /**
   * Generates a concrete, pedagogical content development proposal tailored to an identified gap.
   */
  static generateContentPlanForGap(gap: CurriculumGap): CurriculumContentPlan {
    const isGerman = gap.language === "de";
    const isKonj2 = gap.gapCode.includes("KONJ2") || gap.topic.toLowerCase().includes("konjunktiv");
    const isShopping = gap.gapCode.includes("SHOP") || gap.topic.toLowerCase().includes("mua sắm");

    // 1. Determine recommended sources from verified authorities
    const relevantSources = INITIAL_RESEARCH_SOURCES.filter(
      (s) => s.language === gap.language && s.targetLevels.includes(gap.level)
    );

    const sourceRefs: ContentPlanSourceRef[] = relevantSources.slice(0, 3).map((s) => ({
      sourceName: s.name,
      institution: s.institution,
      trustTier: s.trustTier,
      url: s.baseUrl,
    }));

    if (sourceRefs.length === 0) {
      sourceRefs.push({
        sourceName: isGerman ? "Goethe-Institut e.V." : "Chinese Testing International (CTI)",
        institution: isGerman ? "Goethe-Institut" : "Hanban / CTI",
        trustTier: "TIER_A",
        url: isGerman ? "https://www.goethe.de" : "http://www.chinesetest.cn",
      });
    }

    // 2. Concrete sequences based on prompt examples
    let sequence: ContentPlanLearningStep[] = [];
    let quantity = {
      lessons: 1,
      explanations: 1,
      practiceQuestions: 15,
      dialoguesOrPassages: 2,
      assessments: 1,
      flashcards: 10,
    };

    if (isKonj2) {
      quantity = {
        lessons: 2,
        explanations: 2,
        practiceQuestions: 25,
        dialoguesOrPassages: 2,
        assessments: 1,
        flashcards: 15,
      };
      sequence = [
        {
          stepOrder: 1,
          title: "Bài giảng nhập môn: Bản chất và ý nghĩa của Konjunktiv II",
          type: "introductory_lesson",
          descriptionVi: "Giải thích khái niệm giả định không thực trong đời sống, so sánh với cấu trúc 'Nếu... thì...' trong tiếng Việt.",
          keyPoints: ["Bản chất giả định", "Phân biệt với Indikativ", "Ngữ cảnh ứng dụng"],
        },
        {
          stepOrder: 2,
          title: "Giải thích quy tắc ngữ pháp chi tiết bằng tiếng Việt",
          type: "grammar_explanation",
          descriptionVi: "Quy tắc cấu tạo với trợ động từ 'würde + Infinitiv' cho động từ thường, 'wäre' và 'hätte' cho động từ đặc biệt.",
          keyPoints: ["Cấu trúc würde + V-nguyên thể", "Bảng chia wäre / hätte", "Cách dùng trong Wenn-Satz"],
        },
        {
          stepOrder: 3,
          title: "Bảng tra cứu động từ khuyết thiếu trong Konjunktiv II",
          type: "reference_table",
          descriptionVi: "Cách chia könnte, müsste, sollte, dürfte và quy tắc giữ nguyên đuôi chia thì quá khứ.",
          keyPoints: ["Bảng chia Modalverben", "Lưu ý dấu Umlaut", "Mẫu câu đưa ra lời khuyên với sollte"],
        },
        {
          stepOrder: 4,
          title: "Đối thoại giao tiếp thường nhật & Yêu cầu lịch sự",
          type: "dialogue_practice",
          descriptionVi: "Mẫu câu ứng dụng khi đi nhà hàng, quán ăn, văn phòng: 'Könnten Sie mir bitte helfen? / Ich hätte gerne...'",
          keyPoints: ["Đặt món lịch sự", "Nhờ vả nhã nhặn", "Từ chối khéo léo"],
        },
        {
          stepOrder: 5,
          title: "Phân tích 5 bẫy lỗi sai thường gặp của học viên Việt Nam",
          type: "common_mistakes_guide",
          descriptionVi: "Khắc phục lỗi lạm dụng 'würde sein / würde haben' thay vì dùng 'wäre / hätte', lỗi đảo vị trí động từ trong mệnh đề wenn.",
          keyPoints: ["Không dùng würde sein", "Vị trí động từ cuối câu", "Dấu phẩy phân tách mệnh đề"],
        },
        {
          stepOrder: 6,
          title: "Bộ từ vựng trọng tâm chủ đề Ước mơ & Kế hoạch tương lai",
          type: "vocabulary_flashcards",
          descriptionVi: "15 từ vựng then chốt về mong ước, sự nghiệp, du học nghề Đức có phát âm audio và ví dụ câu.",
          keyPoints: ["der Traum", "die Erwartung", "der Ratschlag", "die Gelegenheit"],
        },
        {
          stepOrder: 7,
          title: "Ngân hàng 20 câu hỏi luyện tập tương tác",
          type: "exercise_bank",
          descriptionVi: "20 câu trắc nghiệm chọn dạng đúng của động từ chia trong ngữ cảnh cụ thể.",
          keyPoints: ["Trắc nghiệm 4 lựa chọn", "Điền từ vào chỗ trống", "Phản hồi giải thích tức thì"],
        },
        {
          stepOrder: 8,
          title: "5 bài tập chuyển đổi câu thực tế sang câu giả định",
          type: "sentence_transformation",
          descriptionVi: "Biến đổi câu thực tế 'Ich habe kein Geld' thành 'Wenn ich Geld hätte, würde ich reisen'.",
          keyPoints: ["Rèn luyện tư duy đảo câu", "Kiểm tra trật tự từ", "Chấm điểm tự động"],
        },
        {
          stepOrder: 9,
          title: "2 bài đọc hiểu tình huống và phỏng vấn",
          type: "reading_activities",
          descriptionVi: "Đoạn văn ngắn về ước mơ nghề nghiệp của giới trẻ Đức và bài phỏng vấn dự định tương lai.",
          keyPoints: ["Đọc quét thông tin", "Nhận diện cấu trúc Konjunktiv II", "Câu hỏi suy luận"],
        },
        {
          stepOrder: 10,
          title: "Mini Test đánh giá năng lực CEFR B1",
          type: "mini_assessment",
          descriptionVi: "Đề kiểm tra 15 phút gồm 10 câu hỏi tổng hợp chuẩn định dạng đề thi Goethe B1.",
          keyPoints: ["Tính giờ tự động", "Phân tích điểm số theo rubric", "Cấp chứng chỉ hoàn thành"],
        },
      ];
    } else if (isShopping) {
      quantity = {
        lessons: 2,
        explanations: 1,
        practiceQuestions: 15,
        dialoguesOrPassages: 3,
        assessments: 1,
        flashcards: 15,
      };
      sequence = [
        {
          stepOrder: 1,
          title: "Hội thoại nguyên bản: Mua sắm hoa quả và đồ dùng tại siêu thị",
          type: "original_dialogue",
          descriptionVi: "Đoạn đối thoại thực tế sinh động giữa khách hàng và người bán hàng tại khu chợ Bắc Kinh.",
          keyPoints: ["Ngữ điệu tự nhiên", "Tốc độ phát âm chuẩn HSK 2", "Tình huống đời sống"],
        },
        {
          stepOrder: 2,
          title: "Văn bản Chữ Hán chuẩn (Giản thể & Phồn thể)",
          type: "chinese_script_display",
          descriptionVi: "Toàn bộ bài nghe được thể hiện bằng chữ Hán chuẩn, định dạng to rõ ràng, hỗ trợ tra cứu từng chữ.",
          keyPoints: ["Chữ Hán chuẩn HSK", "Phân đoạn lời thoại", "Giao diện song ngữ"],
        },
        {
          stepOrder: 3,
          title: "Bản phiên âm Pinyin kèm dấu thanh điệu",
          type: "pinyin_guide",
          descriptionVi: "Hệ thống Pinyin chuẩn xác, đánh dấu biến điệu của 一 (yī) và 不 (bù) khi đứng trước các thanh khác.",
          keyPoints: ["Biến điệu thanh 3", "Quy tắc thanh điệu 一 và 不", "Ngắt câu theo ngữ nghĩa"],
        },
        {
          stepOrder: 4,
          title: "Bản dịch tiếng Việt sát nghĩa và tự nhiên",
          type: "vietnamese_translation",
          descriptionVi: "Dịch nghĩa từng câu đối thoại, chú thích cách dùng khẩu ngữ thực tế trong tiếng Trung hiện đại.",
          keyPoints: ["Dịch sát nghĩa", "Chú giải từ lóng mua sắm", "So sánh văn hóa mặc cả"],
        },
        {
          stepOrder: 5,
          title: "Bộ flashcard từ vựng mua sắm (SRS Spaced Repetition)",
          type: "vocabulary_flashcards",
          descriptionVi: "15 từ vựng then chốt: 买, 卖, 多少钱, 太贵了, 便宜, 苹果, 块, 斤... tích hợp thuật toán SM-2.",
          keyPoints: ["Flashcard âm thanh bản xứ", "Ví dụ câu thực tế", "Hẹn giờ ôn tập thông minh"],
        },
        {
          stepOrder: 6,
          title: "Audio Script & Phân tích điểm nghe bẫy giá cả",
          type: "audio_script_analysis",
          descriptionVi: "Văn bản kịch bản thu âm chi tiết, gạch chân các từ khóa giá tiền dễ nhầm lẫn (ví dụ: 十五块 và 五十块).",
          keyPoints: ["Nhận diện số đếm", "Phân biệt đơn vị tệ (元/块) và hào (角/毛)", "Kỹ năng nghe từ khóa"],
        },
        {
          stepOrder: 7,
          title: "10 câu hỏi luyện nghe hiểu tương tác",
          type: "listening_comprehension_questions",
          descriptionVi: "Trắc nghiệm nghe chọn tranh và chọn giá tiền khớp với nội dung bài nói chuẩn đề thi HSK 2.",
          keyPoints: ["File audio bản ngữ", "Trắc nghiệm 3 lựa chọn", "Xem lời giải sau khi làm"],
        },
        {
          stepOrder: 8,
          title: "5 bài tập củng cố từ vựng và cấu trúc hỏi giá",
          type: "vocabulary_reinforcement",
          descriptionVi: "Ghép chữ Hán với nghĩa, sắp xếp từ thành câu hỏi mua sắm hoàn chỉnh.",
          keyPoints: ["Sắp xếp câu", "Điền từ vào chỗ trống", "Nhận diện chữ Hán"],
        },
      ];
    } else {
      // General tailored plan
      sequence = [
        {
          stepOrder: 1,
          title: `Bài giảng lý thuyết chuyên đề: ${gap.topic}`,
          type: "core_lesson",
          descriptionVi: `Khái quát kiến thức then chốt, mục tiêu cần đạt theo chuẩn ${gap.framework.toUpperCase()} cấp độ ${gap.level}.`,
          keyPoints: ["Lý thuyết trọng tâm", "Ví dụ mẫu minh họa", "Giải thích tiếng Việt"],
        },
        {
          stepOrder: 2,
          title: `Cẩm nang quy tắc và bảng cấu trúc ${gap.skill}`,
          type: "skill_guide",
          descriptionVi: `Phân tích chi tiết quy tắc vận dụng, lưu ý ngữ pháp và từ vựng mở rộng cho ${gap.topic}.`,
          keyPoints: ["Bảng cấu trúc chuẩn", "Quy tắc ngữ pháp", "Cảnh báo lỗi thường gặp"],
        },
        {
          stepOrder: 3,
          title: `Bộ thẻ học từ vựng và mẫu câu giao tiếp (10-15 thẻ)`,
          type: "flashcards",
          descriptionVi: "Thẻ học thông minh kèm phát âm audio, phiên âm và ví dụ thực tế.",
          keyPoints: ["Audio bản ngữ", "Ví dụ trực quan", "Ôn tập ngắt quãng"],
        },
        {
          stepOrder: 4,
          title: `Hệ thống 15 câu hỏi thực hành tương tác`,
          type: "practice_exercises",
          descriptionVi: "Bài tập rèn luyện kỹ năng với đa dạng hình thức: trắc nghiệm, điền từ, sắp xếp câu.",
          keyPoints: ["Đa dạng dạng bài", "Chấm điểm tức thì", "Giải thích cặn kẽ"],
        },
        {
          stepOrder: 5,
          title: `Bài kiểm tra đánh giá năng lực mini (Mini-Assessment)`,
          type: "assessment",
          descriptionVi: `Bài test 10 câu mô phỏng định dạng đề thi thực tế để kiểm tra mức độ thuần thục của học viên.`,
          keyPoints: ["Tính giờ thi", "Đánh giá can-do", "Báo cáo năng lực"],
        },
      ];
    }

    return {
      id: `plan_${gap.id}`,
      gapId: gap.id,
      title: `Kế Hoạch Biên Soạn Học Liệu: ${gap.topic} (${gap.framework.toUpperCase()} ${gap.level})`,
      language: gap.language,
      framework: gap.framework,
      level: gap.level,
      subject: `${gap.skill.toUpperCase()} – ${gap.topic}`,
      learningObjectives: gap.evidence.missingLearningObjectives.length > 0
        ? gap.evidence.missingLearningObjectives
        : [gap.title],
      reasonForRecommendation: `Lỗ hổng giáo trình thuộc mức độ ưu tiên ${gap.priority.toUpperCase()}. Hiện tại độ phủ đạt ${gap.evidence.currentCoverageScore}%, chưa đáp ứng tiêu chuẩn chuẩn hóa của ${gap.framework.toUpperCase()} ${gap.level}. ${gap.evidence.reasoning}`,
      supportingEvidence: gap.priorityJustification,
      recommendedContentTypes: [
        "integrated_lesson",
        "grammar_breakdown",
        "vocabulary_pack",
        "dialogue_listening",
        "exercise_bank",
      ],
      estimatedContentQuantity: quantity,
      suggestedLearningSequence: sequence,
      suggestedExaminationRelevance: `Trọng tâm xuất hiện trong phần thi ${gap.skill} của các kỳ thi chính thức (${isGerman ? "Goethe-Zertifikat / telc" : "HSK / TOCFL"}).`,
      recommendedSources: sourceRefs,
      estimatedDevelopmentEffort: {
        hours: isKonj2 ? 14 : (isShopping ? 10 : 8),
        complexity: isKonj2 ? "high" : (isShopping ? "medium" : "medium"),
        requiredRoles: ["content_editor", "native_reviewer", "voice_talent"],
      },
      status: "draft",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  /**
   * Section 9: Prepares an automated AI Research Job for the existing
   * AI Learning Research & Content Enrichment Engine.
   */
  static prepareResearchJobForGap(gap: CurriculumGap, createdByUserId: string): Partial<ResearchJob> {
    return {
      id: `job_res_${gap.id}`,
      createdBy: createdByUserId,
      jobName: `Nghiên Cứu Giáo Trình: ${gap.topic} (${gap.framework.toUpperCase()} ${gap.level})`,
      language: gap.language,
      framework: gap.framework,
      targetLevel: gap.level,
      subject: gap.topic,
      skill: (gap.skill === "grammar" || gap.skill === "vocabulary" || gap.skill === "listening" ||
        gap.skill === "reading" || gap.skill === "writing" || gap.skill === "speaking")
        ? gap.skill
        : "general",
      topic: gap.topic,
      resourceType: gap.skill === "grammar" ? "grammar_guide" : (gap.skill === "listening" ? "audio_dialogue" : "exercise_sheet"),
      sourceCategories: ["official_authority", "educational_portal", "university"],
      keywords: [gap.topic, gap.level, gap.skill, gap.framework],
      searchParameters: {
        maxResults: 5,
        minQualityScore: 85,
        contentGenerationEnabled: true,
      },
      jobStatus: "pending",
      discoveredCount: 0,
      generatedCount: 0,
      createdAt: new Date().toISOString(),
    };
  }
}

