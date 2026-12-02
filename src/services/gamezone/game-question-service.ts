import { repository } from "@/lib/db/repository";
import { GameQuestion, GameDifficulty } from "@/types/gamezone";
import { LanguageCode, GrammarTopic } from "@/types";

export class GameQuestionService {
  private async getDialogueSentenceQuestions(
    language: LanguageCode,
    level: string,
    frameworkId: string,
    count: number
  ): Promise<GameQuestion[]> {
    const courses = (await repository.getCourses(language, undefined, frameworkId)).filter((course) => course.levelCode === level);
    const vocabulary = await repository.getVocabulary({ language, frameworkId });
    const lexicon = Array.from(new Set(vocabulary.flatMap((item) => [item.word, item.zhSimplified, item.zhTraditional].filter((value): value is string => Boolean(value)))))
      .sort((a, b) => b.length - a.length);
    const prompts: { sentence: string; translationVi: string; topic: string; id: string }[] = [];

    for (const course of courses) {
      const detail = await repository.getCourseById(course.id);
      for (const unit of detail?.units || []) {
        for (const lesson of unit.lessons || []) {
          const dialogue = lesson.blocks?.find((block) => block.blockType === "dialogue")?.content;
          if (!Array.isArray(dialogue?.lines)) continue;
          for (const [lineIndex, line] of dialogue.lines.entries()) {
            if (typeof line.text !== "string" || line.text.length < 5 || line.text.length > 100) continue;
            prompts.push({
              sentence: line.text,
              translationVi: typeof line.translationVi === "string" ? line.translationVi : "",
              topic: lesson.titleVi,
              id: `${lesson.id}_${lineIndex}`,
            });
          }
        }
      }
    }

    return prompts.slice(0, count).map((item, orderIndex) => {
      const tokens = language === "de"
        ? (item.sentence.match(/[\p{L}\p{M}\d]+(?:[-'][\p{L}\p{M}\d]+)*[.,!?;:]?/gu) || [])
        : this.tokenizeChineseSentence(item.sentence, lexicon);
      const shuffledWords = [...tokens].sort(() => Math.random() - 0.5);
      return {
        id: `q_sb_content_${item.id}`,
        questionId: item.id,
        orderIndex,
        questionType: "sentence_order",
        prompt: "Sắp xếp các từ/cụm từ thành câu hội thoại hoàn chỉnh:",
        promptVi: `Nghĩa câu: “${item.translationVi}”`,
        scrambledWords: shuffledWords,
        expectedAnswer: item.sentence,
        acceptableAnswers: [item.sentence],
        topic: item.topic,
        level,
        language,
        hintVi: "Dựa vào bản dịch tiếng Việt và vị trí động từ/từ chỉ thời gian.",
        grammarExplanationVi: "Câu được lấy từ hội thoại gốc của bài học đang chọn. Hãy giữ nguyên dấu câu và trật tự từ tự nhiên.",
        points: 15,
      };
    });
  }

  private tokenizeChineseSentence(sentence: string, lexicon: string[]): string[] {
    const tokens: string[] = [];
    const punctuation = /^[，。！？；：、,.!?;:]$/u;
    let remaining = sentence;
    while (remaining.length > 0) {
      const match = lexicon.find((word) => remaining.startsWith(word));
      if (match) {
        tokens.push(match);
        remaining = remaining.slice(match.length);
        continue;
      }
      const char = remaining[0];
      remaining = remaining.slice(1);
      if (punctuation.test(char) && tokens.length > 0) tokens[tokens.length - 1] += char;
      else tokens.push(char);
    }
    return tokens.filter(Boolean);
  }

  private async getCatalogListeningQuestions(
    language: LanguageCode,
    level: string,
    frameworkId: string,
    count: number
  ): Promise<GameQuestion[]> {
    const questions = await repository.getQuestions({ language, frameworkId, level, skill: "listening" });
    return Promise.all(questions.slice(0, count).map(async (question, orderIndex) => {
      const lesson = question.lessonId ? await repository.getLessonById(question.lessonId) : null;
      const dialogue = lesson?.blocks?.find((block) => block.blockType === "dialogue")?.content;
      const lines = Array.isArray(dialogue?.lines) ? dialogue.lines : [];
      return {
        id: `q_ld_content_${question.id}`,
        questionId: question.id,
        orderIndex,
        questionType: "listening_detect",
        prompt: question.promptVi,
        promptVi: "Nghe đoạn hội thoại gốc của bài học rồi trả lời.",
        options: Array.isArray(question.options) ? question.options : [],
        expectedAnswer: typeof question.correctAnswer === "string" ? question.correctAnswer : String(question.correctAnswer),
        speakerName: "Giọng đọc trình duyệt",
        speakerRole: "Hội thoại bài học",
        transcriptOriginal: question.passageText || "",
        transcriptVi: lines.map((line: { translationVi?: string }) => line.translationVi || "").filter(Boolean).join(" "),
        allowReplay: true,
        maxReplayCount: 3,
        topic: lesson?.titleVi || question.tags?.[2] || "Nghe hiểu",
        level,
        language,
        hintVi: "Nghe lại tối đa ba lần và chú ý từ khóa trong câu trả lời.",
        grammarExplanationVi: question.explanationVi || "Đối chiếu từ khóa trong hội thoại với các phương án.",
        points: 20,
      };
    }));
  }

  /**
   * Generates a tailored queue of GameQuestions for a given game session.
   */
  async generateQuestionsForGame(params: {
    gameId: string;
    language: LanguageCode;
    level: string;
    difficulty?: GameDifficulty;
    count?: number;
    modeId?: string;
    frameworkId?: string;
    topic?: string;
    officialOnly?: boolean;
  }): Promise<GameQuestion[]> {
    const { gameId, language, level, count = 10, modeId, difficulty, topic, officialOnly } = params;
    const frameworkId = params.frameworkId || (language === "de" ? "cefr" : "hsk_legacy");

    switch (gameId) {
      case "word-master":
        return this.generateWordMasterQuestions(language, level, count, modeId, frameworkId, topic, officialOnly, difficulty);
      case "sentence-builder":
        return this.generateSentenceBuilderQuestions(language, level, count, modeId, frameworkId);
      case "listening-detective":
        return this.generateListeningDetectiveQuestions(language, level, count, modeId, frameworkId);
      case "grammar-boss":
        return this.generateGrammarBossQuestions(language, level, count, modeId);
      case "hanzi-tone-master":
        return this.generateHanziToneQuestions(level, count, modeId);
      default:
        return this.generateWordMasterQuestions(language, level, count, modeId, frameworkId, topic, officialOnly, difficulty);
    }
  }

  // =========================================================================
  // 1. GAME 01: WORD MASTER
  // =========================================================================
  private async generateWordMasterQuestions(
    language: LanguageCode,
    level: string,
    count: number,
    modeId?: string,
    frameworkId?: string,
    topic?: string,
    officialOnly?: boolean,
    _difficulty?: GameDifficulty
  ): Promise<GameQuestion[]> {
    void _difficulty;
    const allVocab = await repository.getVocabulary({ language, frameworkId });
    // Keep practice within the requested level; never mix another level to fill a count.
    const normalizeLevel = (value: string) => value.toLowerCase().replace(/\s+/g, "");
    const filtered = allVocab.filter((v) => {
      if (level !== "all" && normalizeLevel(v.levelCode) !== normalizeLevel(level)) return false;
      if (topic && topic !== "all" && v.topic !== topic) return false;
      if (officialOnly && v.editorialStatus !== "approved" && v.editorialStatus !== "published" && v.isPublished === false) return false;
      return true;
    });

    // Prioritize curriculum-linked Wave 1 vocabulary first, then expand with central bank entries of the exact same framework & level.
    const wave1Items = filtered.filter((v) => v.id.startsWith("55000000"));
    const otherItems = filtered.filter((v) => !v.id.startsWith("55000000"));
    const shuffled = [
      ...wave1Items.sort(() => 0.5 - Math.random()),
      ...otherItems.sort(() => 0.5 - Math.random()),
    ].slice(0, count);

    return shuffled.map((v, idx) => {
      if (language === "de") {
        // German Mode: Mix between Article/Plural and Meaning Match
        const isArticleMode = modeId === "article_plural" || (v.partOfSpeech === "noun" && idx % 2 === 0);

        if (isArticleMode && v.deArticle) {
          const options = ["der", "die", "das"];
          return {
            id: `q_wm_de_${v.id}_${idx}`,
            questionId: v.id,
            orderIndex: idx,
            questionType: "word_match",
            prompt: `Xác định mạo từ chính xác cho danh từ: "${v.word.replace(/^(der|die|das)\s+/i, "")}"`,
            promptVi: `Nghĩa: ${v.translationVi} (Dạng số nhiều: ${v.dePlural || "không có"})`,
            promptDetail: `Phát âm: ${v.pronunciation || ""}`,
            options,
            expectedAnswer: v.deArticle,
            topic: v.topic || "Mạo từ tiếng Đức",
            level: v.levelCode,
            language: "de",
            hintVi: `Gợi ý: Danh từ chỉ ${v.translationVi}. Số nhiều là "${v.dePlural}".`,
            grammarExplanationVi: `Danh từ "${v.word}" đi với mạo từ "${v.deArticle}". Quy tắc số nhiều: ${v.dePlural || "không có"}. Ví dụ: ${v.exampleSentence || ""} (${v.exampleTranslationVi || ""}).`,
            points: 10,
          };
        }

        // Standard Meaning Match
        const distractorPool = filtered.filter((item) => item.id !== v.id).map((item) => item.translationVi);
        const distractors = [...distractorPool].sort(() => 0.5 - Math.random()).slice(0, 3);
        const options = [...distractors, v.translationVi].sort(() => 0.5 - Math.random());

        return {
          id: `q_wm_de_meaning_${v.id}_${idx}`,
          questionId: v.id,
          orderIndex: idx,
          questionType: "word_match",
          prompt: `Nghĩa tiếng Việt của từ: "${v.word}"?`,
          promptVi: `Từ loại: ${v.partOfSpeech} • Phát âm IPA: ${v.pronunciation || ""}`,
          options,
          expectedAnswer: v.translationVi,
          topic: v.topic || "Từ vựng tiếng Đức",
          level: v.levelCode,
          language: "de",
          hintVi: `Từ này thường gặp trong chủ đề "${v.topic || "giao tiếp cơ bản"}".`,
          grammarExplanationVi: `"${v.word}" có nghĩa là "${v.translationVi}". Ví dụ: ${v.exampleSentence || ""} ➔ ${v.exampleTranslationVi || ""}`,
          points: 10,
        };
      } else {
        // Chinese Mode: Pinyin & Meaning match
        const distractorPool = filtered.filter((item) => item.id !== v.id).map((item) => `${item.translationVi} (${item.zhPinyin})`);
        const distractors = [...distractorPool].sort(() => 0.5 - Math.random()).slice(0, 3);
        const correctOpt = `${v.translationVi} (${v.zhPinyin})`;
        const options = [...distractors, correctOpt].sort(() => 0.5 - Math.random());

        return {
          id: `q_wm_zh_${v.id}_${idx}`,
          questionId: v.id,
          orderIndex: idx,
          questionType: "word_match",
          prompt: `Chọn phiên âm và nghĩa đúng cho chữ Hán: "${v.zhSimplified || v.word}"`,
          promptVi: `Chữ phồn thể: ${v.zhTraditional || v.word} • Chú âm: ${v.zhZhuyin || ""}`,
          options,
          expectedAnswer: correctOpt,
          topic: v.topic || "Từ vựng tiếng Trung HSK",
          level: v.levelCode,
          language: "zh",
          hintVi: `Gợi ý: Phiên âm Pinyin có thanh điệu: ${v.zhPinyin}`,
          grammarExplanationVi: `Chữ Hán "${v.zhSimplified || v.word}" (Phồn thể: ${v.zhTraditional || v.word}) đọc là "${v.zhPinyin}", nghĩa là "${v.translationVi}". Ví dụ: ${v.exampleSentence || ""} (${v.exampleTranslationVi || ""})`,
          points: 10,
        };
      }
    });
  }

  // =========================================================================
  // 2. GAME 02: SENTENCE BUILDER (Supports Multiple Valid Answers!)
  // =========================================================================
  private async generateSentenceBuilderQuestions(
    language: LanguageCode,
    level: string,
    count: number,
    modeId?: string,
    frameworkId?: string
  ): Promise<GameQuestion[]> {
    const contentQuestions = await this.getDialogueSentenceQuestions(language, level, frameworkId || (language === "de" ? "cefr" : "hsk_legacy"), count);
    if (contentQuestions.length > 0) return contentQuestions;
    if (language === "de") {
      const germanTemplates = [
        {
          id: "sb_de_1",
          level: "A1",
          words: ["Heute", "lerne", "ich", "Deutsch", "mit", "ChMany"],
          expected: "Heute lerne ich Deutsch mit ChMany.",
          acceptable: [
            "Heute lerne ich Deutsch mit ChMany.",
            "Ich lerne heute Deutsch mit ChMany.",
            "Deutsch lerne ich heute mit ChMany.",
          ],
          promptVi: "Hôm nay tôi học tiếng Đức cùng ChMany.",
          topic: "Động từ vị trí 2 (Verb-second position)",
          rule: "Trong câu trần thuật tiếng Đức, động từ đã chia luôn đứng ở vị trí thứ 2 (V2). Khi trạng từ thời gian 'Heute' đứng đầu, đại từ chủ ngữ 'ich' phải đảo ra sau động từ 'lerne'.",
        },
        {
          id: "sb_de_2",
          level: "A1",
          words: ["Der", "Student", "trinkt", "einen", "Kaffee", "am", "Morgen"],
          expected: "Der Student trinkt einen Kaffee am Morgen.",
          acceptable: [
            "Der Student trinkt einen Kaffee am Morgen.",
            "Am Morgen trinkt der Student einen Kaffee.",
            "Einen Kaffee trinkt der Student am Morgen.",
          ],
          promptVi: "Người sinh viên uống một cốc cà phê vào buổi sáng.",
          topic: "Cách 4 trực tiếp (Der Akkusativ) & Thời gian",
          rule: "Cà phê (der Kaffee) là đối tượng trực tiếp chịu tác động của hành động 'trinken' nên biến đổi sang Akkusativ: 'einen Kaffee'.",
        },
        {
          id: "sb_de_3",
          level: "A2",
          words: ["Wir", "helfen", "der", "Frau", "im", "Krankenhaus"],
          expected: "Wir helfen der Frau im Krankenhaus.",
          acceptable: [
            "Wir helfen der Frau im Krankenhaus.",
            "Im Krankenhaus helfen wir der Frau.",
          ],
          promptVi: "Chúng tôi giúp đỡ người phụ nữ trong bệnh viện.",
          topic: "Cách 3 gián tiếp (Der Dativ)",
          rule: "Động từ 'helfen' luôn đi với tân ngữ ở cách 3 (Dativ). Do đó, danh từ giống cái 'die Frau' chuyển thành 'der Frau'.",
        },
        {
          id: "sb_de_4",
          level: "A1",
          words: ["Er", "steht", "jeden", "Tag", "um", "sechs", "Uhr", "auf"],
          expected: "Er steht jeden Tag um sechs Uhr auf.",
          acceptable: [
            "Er steht jeden Tag um sechs Uhr auf.",
            "Jeden Tag steht er um sechs Uhr auf.",
            "Um sechs Uhr steht er jeden Tag auf.",
          ],
          promptVi: "Anh ấy thức dậy lúc sáu giờ mỗi ngày.",
          topic: "Động từ tách (Trennbare Verben)",
          rule: "Động từ tách 'aufstehen' có tiền tố 'auf-' phải được chuyển về cuối câu trong thì hiện tại đơn Präsens.",
        },
        {
          id: "sb_de_5",
          level: "A2",
          words: ["Sie", "fährt", "mit", "dem", "Bus", "zur", "Arbeit"],
          expected: "Sie fährt mit dem Bus zur Arbeit.",
          acceptable: [
            "Sie fährt mit dem Bus zur Arbeit.",
            "Zur Arbeit fährt sie mit dem Bus.",
            "Mit dem Bus fährt sie zur Arbeit.",
          ],
          promptVi: "Cô ấy đi xe buýt đến nơi làm việc.",
          topic: "Giới từ đi với Dativ (mit dem Bus)",
          rule: "Giới từ 'mit' luôn đòi hỏi cách 3 (Dativ): der Bus ➔ dem Bus.",
        },
        {
          id: "sb_de_6",
          level: "A2",
          words: ["Ich", "gehe", "nach", "Hause", "weil", "ich", "müde", "bin"],
          expected: "Ich gehe nach Hause, weil ich müde bin.",
          acceptable: [
            "Ich gehe nach Hause, weil ich müde bin.",
            "Weil ich müde bin, gehe ich nach Hause.",
          ],
          promptVi: "Tôi đi về nhà vì tôi mệt.",
          topic: "Liên từ phụ thuộc weil (Động từ về cuối)",
          rule: "Trong mệnh đề phụ bắt đầu bằng liên từ 'weil', động từ liên kết 'bin' bắt buộc phải chuyển về cuối mệnh đề phụ.",
        },
        {
          id: "sb_de_7",
          level: "A1",
          words: ["Ich", "wohne", "in", "Berlin"],
          expected: "Ich wohne in Berlin.",
          acceptable: ["Ich wohne in Berlin."],
          promptVi: "Tôi sống ở Berlin.",
          topic: "Chia động từ wohnen ở ngôi ich",
          rule: "Động từ wohnen chia theo ngôi ich thành wohne. Câu trần thuật có thứ tự chủ ngữ, động từ đã chia, rồi đến phần thông tin còn lại.",
        },
        {
          id: "sb_de_8",
          level: "A1",
          words: ["Der", "Lehrer", "hat", "ein", "Buch"],
          expected: "Der Lehrer hat ein Buch.",
          acceptable: ["Der Lehrer hat ein Buch."],
          promptVi: "Người giáo viên có một quyển sách.",
          topic: "Động từ haben và mạo từ bất định",
          rule: "Danh từ das Buch giữ mạo từ ein trong vai trò tân ngữ trực tiếp giống trung. Động từ haben chia ở ngôi er/sie/es thành hat.",
        },
        {
          id: "sb_de_9",
          level: "A2",
          words: ["Ich", "habe", "gestern", "einen", "Film", "gesehen"],
          expected: "Ich habe gestern einen Film gesehen.",
          acceptable: ["Ich habe gestern einen Film gesehen."],
          promptVi: "Hôm qua tôi đã xem một bộ phim.",
          topic: "Thì Perfekt với haben",
          rule: "Thì Perfekt gồm động từ haben đã chia ở vị trí thứ hai và Partizip II ở cuối câu. sehen có dạng Partizip II là gesehen.",
        },
        {
          id: "sb_de_10",
          level: "A2",
          words: ["Wenn", "es", "regnet,", "bleiben", "wir", "zu", "Hause"],
          expected: "Wenn es regnet, bleiben wir zu Hause.",
          acceptable: ["Wenn es regnet, bleiben wir zu Hause."],
          promptVi: "Nếu trời mưa, chúng tôi sẽ ở nhà.",
          topic: "Mệnh đề phụ với wenn",
          rule: "Trong mệnh đề phụ bắt đầu bằng wenn, động từ chia regnet đứng cuối mệnh đề. Sau dấu phẩy, mệnh đề chính bắt đầu với động từ bleiben ở vị trí thứ nhất.",
        },
      ];

      const levelQuestions = germanTemplates.filter((template) => template.level === level);
      return levelQuestions.slice(0, count).map((t, idx) => ({
        id: `q_sb_de_${idx}`,
        questionId: t.id,
        orderIndex: idx,
        questionType: "sentence_order",
        prompt: "Sắp xếp các từ thành câu tiếng Đức hoàn chỉnh và chuẩn ngữ pháp:",
        promptVi: `Nghĩa câu: "${t.promptVi}"`,
        scrambledWords: [...t.words].sort(() => 0.5 - Math.random()),
        expectedAnswer: t.expected,
        acceptableAnswers: t.acceptable,
        topic: t.topic,
        level: t.level,
        language: "de",
        hintVi: `Gợi ý: Chú ý vị trí của động từ chính. Bắt đầu bằng chủ ngữ hoặc từ chỉ thời gian.`,
        grammarExplanationVi: t.rule,
        points: 15,
      }));
    } else {
      // Chinese Sentence Builder
      const chineseTemplates = [
        {
          id: "sb_zh_1",
          level: "HSK 2",
          words: ["我", "昨天", "在学校", "看书"],
          expected: "我昨天在学校看书。",
          acceptable: ["我昨天在学校看书。", "昨天我在学校看书。"],
          promptVi: "Hôm qua tôi đọc sách ở trường.",
          topic: "Trật tự câu Thời gian & Nơi chốn",
          rule: "Quy tắc ngữ pháp tiếng Trung: [Chủ ngữ] + [Thời gian] + [Địa điểm: 在...] + [Hành động]. Trạng từ thời gian '昨天' có thể đứng trước hoặc sau chủ ngữ '我'.",
        },
        {
          id: "sb_zh_2",
          level: "HSK 1",
          words: ["他", "买", "了", "三", "本", "书"],
          expected: "他买了三本书。",
          acceptable: ["他买了三本书。"],
          promptVi: "Anh ấy đã mua ba quyển sách.",
          topic: "Trợ từ động thái 了 & Lượng từ",
          rule: "Cấu trúc: Động từ + 了 + Số lượng từ (三本) + Danh từ (书). Lượng từ của sách là '本'.",
        },
        {
          id: "sb_zh_3",
          level: "HSK 2",
          words: ["今天", "比", "昨天", "冷", "得多"],
          expected: "今天比昨天冷得多。",
          acceptable: ["今天比昨天冷得多。"],
          promptVi: "Hôm nay lạnh hơn hôm qua rất nhiều.",
          topic: "Câu so sánh chữ 比",
          rule: "Cấu trúc so sánh chữ 比: A + 比 + B + Tính từ + 得多 / 多了 (mức độ chênh lệch nhiều).",
        },
        {
          id: "sb_zh_5",
          level: "HSK 2",
          words: ["因为", "下雨", "所以", "我", "没去", "图书馆"],
          expected: "因为下雨所以我没去图书馆。",
          acceptable: [
            "因为下雨所以我没去图书馆。",
            "因为下雨，所以我没去图书馆。",
            "我没去图书馆，因为下雨。",
          ],
          promptVi: "Bởi vì trời mưa nên tôi không đến thư viện.",
          topic: "Cặp liên từ Vì... Nên (因为...所以)",
          rule: "Cấu trúc quan hệ nguyên nhân - kết quả: 因为 [Nguyên nhân] 所以 [Kết quả]. Phủ định của hành động trong quá khứ dùng '没'.",
        },
        {
          id: "sb_zh_6",
          level: "HSK 1",
          words: ["我", "是", "学生"],
          expected: "我是学生。",
          acceptable: ["我是学生。"],
          promptVi: "Tôi là học sinh.",
          topic: "Câu khẳng định với 是",
          rule: "Dùng 我 + 是 + danh từ để nói nghề nghiệp hoặc thân phận: 我是学生。",
        },
        {
          id: "sb_zh_7",
          level: "HSK 1",
          words: ["你", "喝", "茶", "吗"],
          expected: "你喝茶吗？",
          acceptable: ["你喝茶吗？"],
          promptVi: "Bạn có uống trà không?",
          topic: "Câu hỏi có/không với 吗",
          rule: "Đặt trợ từ 吗 ở cuối câu trần thuật để tạo câu hỏi có/không; không đảo trật tự động từ và tân ngữ.",
        },
        {
          id: "sb_zh_8",
          level: "HSK 1",
          words: ["我", "有", "一个", "朋友"],
          expected: "我有一个朋友。",
          acceptable: ["我有一个朋友。"],
          promptVi: "Tôi có một người bạn.",
          topic: "Câu tồn tại với 有 và lượng từ 个",
          rule: "有 đứng trước tân ngữ để diễn đạt sở hữu. 个 là lượng từ phổ biến dùng giữa số 一 và danh từ 朋友.",
        },
        {
          id: "sb_zh_9",
          level: "HSK 1",
          words: ["今天", "我", "去", "学校"],
          expected: "今天我去学校。",
          acceptable: ["今天我去学校。", "我今天去学校。"],
          promptVi: "Hôm nay tôi đi đến trường.",
          topic: "Vị trí trạng từ thời gian",
          rule: "Trạng từ thời gian 今天 có thể đứng đầu câu hoặc sau chủ ngữ; động từ 去 đứng trước địa điểm 学校.",
        },
        {
          id: "sb_zh_10",
          level: "HSK 2",
          words: ["我", "想", "买", "一件", "衣服"],
          expected: "我想买一件衣服。",
          acceptable: ["我想买一件衣服。"],
          promptVi: "Tôi muốn mua một món đồ mặc.",
          topic: "Động từ năng nguyện 想 và lượng từ 件",
          rule: "想 đứng trước động từ để biểu đạt mong muốn. 件 là lượng từ thường dùng cho quần áo.",
        },
        {
          id: "sb_zh_11",
          level: "HSK 2",
          words: ["她", "比", "我", "高", "一点儿"],
          expected: "她比我高一点儿。",
          acceptable: ["她比我高一点儿。"],
          promptVi: "Cô ấy cao hơn tôi một chút.",
          topic: "So sánh hơn với 比",
          rule: "Cấu trúc A + 比 + B + tính từ diễn đạt so sánh hơn; 一点儿 cho biết mức chênh lệch nhỏ.",
        },
      ];

      const levelQuestions = chineseTemplates.filter((template) => template.level === level);
      return levelQuestions.slice(0, count).map((t, idx) => ({
        id: `q_sb_zh_${idx}`,
        questionId: t.id,
        orderIndex: idx,
        questionType: "sentence_order",
        prompt: "Sắp xếp các từ thành câu tiếng Trung hoàn chỉnh:",
        promptVi: `Nghĩa câu: "${t.promptVi}"`,
        scrambledWords: [...t.words].sort(() => 0.5 - Math.random()),
        expectedAnswer: t.expected,
        acceptableAnswers: t.acceptable,
        topic: t.topic,
        level: t.level,
        language: "zh",
        hintVi: `Gợi ý trật tự tiếng Trung: Ai + Khi nào + Ở đâu + Làm gì.`,
        grammarExplanationVi: t.rule,
        points: 15,
      }));
    }
  }

  // =========================================================================
  // 3. GAME 03: LISTENING DETECTIVE
  // =========================================================================
  private async generateListeningDetectiveQuestions(
    language: LanguageCode,
    level: string,
    count: number,
    modeId?: string,
    frameworkId?: string
  ): Promise<GameQuestion[]> {
    const contentQuestions = await this.getCatalogListeningQuestions(language, level, frameworkId || (language === "de" ? "cefr" : "hsk_legacy"), count);
    // Keep lesson-linked questions whenever they can satisfy the game's three-question minimum.
    // Older tracks with fewer authored listening items use their established, level-specific set.
    if (contentQuestions.length >= Math.min(count, 3)) return contentQuestions;
    if (language === "de") {
      const germanCases = [
        {
          id: "ld_de_a1_name",
          level: "A1",
          speakerName: "Giọng đọc trình duyệt",
          speakerRole: "Hội thoại giới thiệu ngắn",
          prompt: "Người nói tên là gì?",
          options: ["Anna", "Maria", "Lena", "Eva"],
          expectedAnswer: "Anna",
          transcriptOriginal: "Hallo! Ich heiße Anna.",
          transcriptVi: "Xin chào! Tôi tên là Anna.",
          topic: "Nghe tên trong lời chào",
          rule: "Nghe cụm 'Ich heiße ...' để nhận biết tên người nói. heiße là dạng chia của heißen với ngôi ich.",
        },
        {
          id: "ld_de_a1_drink",
          level: "A1",
          speakerName: "Giọng đọc trình duyệt",
          speakerRole: "Hội thoại hỏi đồ uống",
          prompt: "Người nói muốn uống gì?",
          options: ["Nước", "Trà", "Cà phê", "Sữa"],
          expectedAnswer: "Nước",
          transcriptOriginal: "Was trinkst du? Ich trinke Wasser.",
          transcriptVi: "Bạn uống gì? Tôi uống nước.",
          topic: "Nghe từ vựng đồ uống",
          rule: "Câu hỏi Was trinkst du? hỏi người nghe uống gì; danh từ Wasser là nước.",
        },
        {
          id: "ld_de_a1_time",
          level: "A1",
          speakerName: "Giọng đọc trình duyệt",
          speakerRole: "Hội thoại hỏi giờ",
          prompt: "Bây giờ là mấy giờ?",
          options: ["Bảy giờ", "Tám giờ", "Chín giờ", "Mười giờ"],
          expectedAnswer: "Bảy giờ",
          transcriptOriginal: "Wie spät ist es? Es ist sieben Uhr.",
          transcriptVi: "Mấy giờ rồi? Bây giờ là bảy giờ.",
          topic: "Nhận biết giờ tròn",
          rule: "Cụm 'sieben Uhr' có nghĩa là bảy giờ. sieben là số bảy.",
        },
        {
          id: "ld_de_a2_train",
          level: "A2",
          speakerName: "Giọng đọc trình duyệt",
          speakerRole: "Thông báo tàu ngắn",
          prompt: "Tàu đi Bonn khởi hành lúc mấy giờ và ở đường ray nào?",
          options: ["10:15, đường ray 2", "10:50, đường ray 3", "11:15, đường ray 2", "10:15, đường ray 5"],
          expectedAnswer: "10:15, đường ray 2",
          transcriptOriginal: "Der Zug nach Bonn fährt heute um zehn Uhr fünfzehn von Gleis zwei ab.",
          transcriptVi: "Hôm nay tàu đi Bonn khởi hành lúc 10 giờ 15 từ đường ray số 2.",
          topic: "Nghe thời gian và địa điểm khởi hành",
          rule: "zehn Uhr fünfzehn là 10:15; von Gleis zwei cho biết tàu đi từ đường ray số 2.",
        },
        {
          id: "ld_de_a2_appointment",
          level: "A2",
          speakerName: "Giọng đọc trình duyệt",
          speakerRole: "Hội thoại đổi lịch hẹn",
          prompt: "Cuộc hẹn mới được chuyển sang ngày nào?",
          options: ["Thứ Sáu", "Thứ Tư", "Thứ Năm", "Thứ Hai"],
          expectedAnswer: "Thứ Sáu",
          transcriptOriginal: "Am Mittwoch kann ich nicht. Passt Ihnen Freitag um neun Uhr? Ja, Freitag ist gut.",
          transcriptVi: "Thứ Tư tôi không thể đến. Thứ Sáu lúc chín giờ có phù hợp với ông/bà không? Vâng, thứ Sáu được.",
          topic: "Đổi lịch hẹn",
          rule: "Người nói từ chối Mittwoch (thứ Tư), đề nghị Freitag (thứ Sáu) và xác nhận ngày thứ Sáu.",
        },
        {
          id: "ld_de_a2_price",
          level: "A2",
          speakerName: "Giọng đọc trình duyệt",
          speakerRole: "Hội thoại thanh toán",
          prompt: "Khách hàng phải trả bao nhiêu tiền?",
          options: ["8 Euro 50", "18 Euro", "8 Euro 15", "5 Euro 80"],
          expectedAnswer: "8 Euro 50",
          transcriptOriginal: "Das macht zusammen acht Euro fünfzig, bitte. Zahlen Sie bar oder mit Karte?",
          transcriptVi: "Tất cả hết 8 Euro 50. Quý khách thanh toán bằng tiền mặt hay thẻ?",
          topic: "Nghe giá tiền",
          rule: "acht Euro fünfzig là 8 euro 50 cent. Câu hỏi về tổng tiền được trả lời bởi Das macht zusammen.",
        },
      ];

      return germanCases.filter((item) => item.level === level).slice(0, count).map((c, idx) => ({
        id: `q_ld_de_${idx}`,
        questionId: c.id,
        orderIndex: idx,
        questionType: "listening_detect",
        prompt: c.prompt,
        promptVi: `Nguồn âm thanh: ${c.speakerName} (${c.speakerRole})`,
        options: c.options,
        expectedAnswer: c.expectedAnswer,
        speakerName: c.speakerName,
        speakerRole: c.speakerRole,
        transcriptOriginal: c.transcriptOriginal,
        transcriptVi: c.transcriptVi,
        allowReplay: true,
        maxReplayCount: 3,
        topic: c.topic,
        level: c.level,
        language: "de",
        hintVi: "Hãy chú ý lắng nghe số lượng, ngày trong tuần hoặc danh từ riêng chỉ địa điểm.",
        grammarExplanationVi: c.rule,
        points: 20,
      }));
    } else {
      // Chinese Listening Detective
      const chineseCases = [
        {
          id: "ld_zh_hsk1_name",
          level: "HSK 1",
          speakerName: "Giọng đọc trình duyệt",
          speakerRole: "Hội thoại giới thiệu",
          prompt: "Người nói tên là gì?",
          options: ["王明", "李月", "小明", "大卫"],
          expectedAnswer: "王明",
          transcriptOriginal: "你叫什么名字？我叫王明。",
          transcriptVi: "Bạn tên là gì? Tôi tên là Vương Minh.",
          topic: "Hỏi và nói tên",
          rule: "你叫什么名字？ hỏi tên. Câu trả lời 我叫王明 cho biết người nói tên 王明.",
        },
        {
          id: "ld_zh_hsk1_family",
          level: "HSK 1",
          speakerName: "Giọng đọc trình duyệt",
          speakerRole: "Hội thoại về gia đình",
          prompt: "Gia đình người nói có bao nhiêu người?",
          options: ["Bốn người", "Ba người", "Năm người", "Hai người"],
          expectedAnswer: "Bốn người",
          transcriptOriginal: "你家有几口人？我家有四口人。",
          transcriptVi: "Nhà bạn có mấy người? Nhà tôi có bốn người.",
          topic: "Hỏi số người trong gia đình",
          rule: "几口人 hỏi số người trong gia đình; 四口人 nghĩa là bốn người.",
        },
        {
          id: "ld_zh_hsk1_time",
          level: "HSK 1",
          speakerName: "Giọng đọc trình duyệt",
          speakerRole: "Hội thoại hỏi giờ",
          prompt: "Bây giờ là mấy giờ?",
          options: ["Chín giờ", "Bảy giờ", "Tám giờ", "Mười giờ"],
          expectedAnswer: "Chín giờ",
          transcriptOriginal: "现在几点？现在九点。",
          transcriptVi: "Bây giờ là mấy giờ? Bây giờ là chín giờ.",
          topic: "Hỏi và nói giờ",
          rule: "现在几点？ hỏi giờ hiện tại; 九点 nghĩa là chín giờ.",
        },
        {
          id: "ld_zh_hsk2_yesterday",
          level: "HSK 2",
          speakerName: "Giọng đọc trình duyệt",
          speakerRole: "Hội thoại về ngày hôm qua",
          prompt: "Hôm qua người nói đã đi đâu?",
          options: ["Đến cửa hàng", "Đến trường", "Đến bệnh viện", "Đến công viên"],
          expectedAnswer: "Đến cửa hàng",
          transcriptOriginal: "你昨天去哪儿了？我去商店买东西了。",
          transcriptVi: "Hôm qua bạn đã đi đâu? Tôi đi cửa hàng mua đồ.",
          topic: "Hỏi nơi đã đến",
          rule: "昨天 là hôm qua; 商店 là cửa hàng. Câu trả lời cho biết người nói đã đến cửa hàng.",
        },
        {
          id: "ld_zh_hsk2_weather",
          level: "HSK 2",
          speakerName: "Giọng đọc trình duyệt",
          speakerRole: "Hội thoại về thời tiết",
          prompt: "Hai người sẽ đi đâu bằng phương tiện gì?",
          options: ["Đến công viên bằng taxi", "Đến trường bằng xe buýt", "Đến nhà bằng tàu", "Đến cửa hàng đi bộ"],
          expectedAnswer: "Đến công viên bằng taxi",
          transcriptOriginal: "外面下雨了，我们坐出租车去公园吧。",
          transcriptVi: "Ngoài trời mưa rồi, chúng ta đi công viên bằng taxi nhé.",
          topic: "Thời tiết và phương tiện",
          rule: "坐出租车 là đi bằng taxi; 去公园 là đi đến công viên.",
        },
        {
          id: "ld_zh_hsk2_compare",
          level: "HSK 2",
          speakerName: "Giọng đọc trình duyệt",
          speakerRole: "Hội thoại so sánh đồ vật",
          prompt: "Quả táo nào lớn hơn?",
          options: ["Quả táo này", "Quả táo kia", "Hai quả bằng nhau", "Không nói rõ"],
          expectedAnswer: "Quả táo này",
          transcriptOriginal: "这个苹果比那个大一点儿。",
          transcriptVi: "Quả táo này lớn hơn quả kia một chút.",
          topic: "Câu so sánh với 比",
          rule: "这个苹果 là quả táo này; 比那个大一点儿 cho biết nó lớn hơn quả kia một chút.",
        },
      ];

      return chineseCases.filter((item) => item.level === level).slice(0, count).map((c, idx) => ({
        id: `q_ld_zh_${idx}`,
        questionId: c.id,
        orderIndex: idx,
        questionType: "listening_detect",
        prompt: c.prompt,
        promptVi: `Nguồn âm thanh: ${c.speakerName} (${c.speakerRole})`,
        options: c.options,
        expectedAnswer: c.expectedAnswer,
        speakerName: c.speakerName,
        speakerRole: c.speakerRole,
        transcriptOriginal: c.transcriptOriginal,
        transcriptVi: c.transcriptVi,
        allowReplay: true,
        maxReplayCount: 3,
        topic: c.topic,
        level: c.level,
        language: "zh",
        hintVi: "Nghe từ khóa về tên riêng, thời gian, địa điểm hoặc số lượng trong câu hỏi.",
        grammarExplanationVi: c.rule,
        points: 20,
      }));
    }
  }

  // =========================================================================
  // 4. GAME 04: GRAMMAR BOSS (Wave 2 Beta)
  // =========================================================================
  private async generateGrammarBossQuestions(
    language: LanguageCode,
    level: string,
    count: number,
    _modeId?: string
  ): Promise<GameQuestion[]> {
    void _modeId;
    const allGrammar = await repository.getGrammarTopics(language);
    const levelMatched = allGrammar.filter(
      (g) => g.levelCode.toLowerCase() === level.toLowerCase()
    );
    const pool = levelMatched.length > 0 ? levelMatched : allGrammar;
    const formatRuleOption = (rule: string) => {
      const clean = rule.trim().replace(/\s+/g, " ");
      return clean.length > 110 ? `${clean.slice(0, 107).trimEnd()}...` : clean;
    };

    return pool.slice(0, count).map((g: GrammarTopic, idx: number) => {
      const correctOption = formatRuleOption(g.ruleExplanationVi);
      const otherRules = allGrammar
        .filter((other) => other.id !== g.id)
        .map((other) => formatRuleOption(other.ruleExplanationVi))
        .filter((opt, i, arr) => opt !== correctOption && arr.indexOf(opt) === i);

      const fallbackDistractors =
        language === "de"
          ? [
              "Động từ chia luôn đứng ở vị trí cuối cùng trong mọi câu trần thuật chính.",
              "Tất cả danh từ tiếng Đức đều dùng mạo từ 'die' ở số ít và không đổi theo cách.",
              "Tính từ tiếng Đức không bao giờ thay đổi đuôi khi đứng trước danh từ.",
            ]
          : [
              "Trong tiếng Trung, động từ luôn biến đổi đuôi theo ngôi thứ nhất, thứ hai và số nhiều.",
              "Trợ từ nghi vấn '吗' luôn đứng ở đầu câu trước chủ ngữ để đặt câu hỏi.",
              "Phó từ phủ định '不' chỉ được phép đứng sau danh từ và không đứng trước động từ.",
            ];

      const distractors = [...otherRules, ...fallbackDistractors]
        .filter((opt, i, arr) => opt !== correctOption && arr.indexOf(opt) === i)
        .slice(0, 3);

      const options = [correctOption, ...distractors].sort(() => 0.5 - Math.random());

      return {
        id: `q_gb_${language}_${g.id}_${idx}`,
        questionId: g.id,
        orderIndex: idx,
        questionType: "boss_challenge",
        prompt: `Chiến Đấu Với Trùm Ngữ Pháp: "${g.titleVi}"`,
        promptVi: `Chọn quy tắc ngữ pháp đúng cho chủ điểm: ${g.summaryVi || g.titleVi}`,
        options,
        expectedAnswer: correctOption,
        topic: g.titleVi,
        level: g.levelCode,
        language,
        hintVi: g.summaryVi,
        grammarExplanationVi: g.ruleExplanationVi,
        points: 25,
      };
    });
  }

  // =========================================================================
  // 5. GAME 05: HANZI & TONE MASTER (Wave 2 Beta)
  // =========================================================================
  private async generateHanziToneQuestions(
    level: string,
    count: number,
    _modeId?: string
  ): Promise<GameQuestion[]> {
    void _modeId;
    const toneChallenges = [
      {
        character: "妈 (mā)",
        meaning: "Mẹ",
        correctTone: "Thanh 1 (Âm Bình - Đọc cao đều)",
        options: [
          "Thanh 1 (Âm Bình - Đọc cao đều)",
          "Thanh 2 (Dương Bình - Đi lên)",
          "Thanh 3 (Thượng Thanh - Xuống rồi lên)",
          "Thanh 4 (Khứ Thanh - Dứt khoát đi xuống)",
        ],
        explanation: "Chữ 妈 đọc là mā, mang thanh 1 (thanh ngang, cao độ 5-5).",
      },
      {
        character: "麻 (má)",
        meaning: "Cây gai / Tê bì",
        correctTone: "Thanh 2 (Dương Bình - Đi lên)",
        options: [
          "Thanh 1 (Âm Bình - Đọc cao đều)",
          "Thanh 2 (Dương Bình - Đi lên)",
          "Thanh 3 (Thượng Thanh - Xuống rồi lên)",
          "Thanh 4 (Khứ Thanh - Dứt khoát đi xuống)",
        ],
        explanation: "Chữ 麻 đọc là má, mang thanh 2 (đi lên giống dấu sắc tiếng Việt, cao độ 3-5).",
      },
      {
        character: "马 (mǎ)",
        meaning: "Con ngựa",
        correctTone: "Thanh 3 (Thượng Thanh - Xuống rồi lên)",
        options: [
          "Thanh 1 (Âm Bình - Đọc cao đều)",
          "Thanh 2 (Dương Bình - Đi lên)",
          "Thanh 3 (Thượng Thanh - Xuống rồi lên)",
          "Thanh 4 (Khứ Thanh - Dứt khoát đi xuống)",
        ],
        explanation: "Chữ 马 đọc là mǎ, mang thanh 3 (hạ giọng xuống thấp rồi đưa lên, cao độ 2-1-4).",
      },
      {
        character: "骂 (mà)",
        meaning: "Mắng mỏ",
        correctTone: "Thanh 4 (Khứ Thanh - Dứt khoát đi xuống)",
        options: [
          "Thanh 1 (Âm Bình - Đọc cao đều)",
          "Thanh 2 (Dương Bình - Đi lên)",
          "Thanh 3 (Thượng Thanh - Xuống rồi lên)",
          "Thanh 4 (Khứ Thanh - Dứt khoát đi xuống)",
        ],
        explanation: "Chữ 骂 đọc là mà, mang thanh 4 (phát âm dứt khoát từ cao rơi xuống thấp, cao độ 5-1).",
      },
    ];

    return toneChallenges.slice(0, count).map((t, idx) => ({
      id: `q_htm_${idx}`,
      questionId: `hanzi_tone_${idx}`,
      orderIndex: idx,
      questionType: "tone_match",
      prompt: `Xác định thanh điệu của chữ Hán: "${t.character}" (${t.meaning})`,
      promptVi: `Phân biệt thanh điệu chuẩn Trung văn`,
      options: t.options,
      expectedAnswer: t.correctTone,
      topic: "Nhận diện & Biến điệu thanh điệu",
      level: "HSK 1",
      language: "zh",
      hintVi: "Chú ý ký hiệu dấu thanh trên chữ a trong Pinyin.",
      grammarExplanationVi: t.explanation,
      points: 15,
    }));
  }
}

export const gameQuestionService = new GameQuestionService();
