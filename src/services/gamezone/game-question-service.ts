import { repository } from "@/lib/db/repository";
import { GameQuestion, GameDifficulty } from "@/types/gamezone";
import { LanguageCode, VocabularyItem, GrammarTopic, QuestionBankItem } from "@/types";

export class GameQuestionService {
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
  }): Promise<GameQuestion[]> {
    const { gameId, language, level, count = 10, modeId } = params;

    switch (gameId) {
      case "word-master":
        return this.generateWordMasterQuestions(language, level, count, modeId);
      case "sentence-builder":
        return this.generateSentenceBuilderQuestions(language, level, count, modeId);
      case "listening-detective":
        return this.generateListeningDetectiveQuestions(language, level, count, modeId);
      case "grammar-boss":
        return this.generateGrammarBossQuestions(language, level, count, modeId);
      case "hanzi-tone-master":
        return this.generateHanziToneQuestions(level, count, modeId);
      default:
        return this.generateWordMasterQuestions(language, level, count, modeId);
    }
  }

  // =========================================================================
  // 1. GAME 01: WORD MASTER
  // =========================================================================
  private async generateWordMasterQuestions(
    language: LanguageCode,
    level: string,
    count: number,
    modeId?: string
  ): Promise<GameQuestion[]> {
    const allVocab = await repository.getVocabulary({ language });
    // Filter matching level or fallback to all in language
    let filtered = allVocab.filter((v) =>
      level === "all" ? true : v.levelCode.toLowerCase().includes(level.toLowerCase().replace("hsk ", "hsk"))
    );
    if (filtered.length < count) {
      filtered = allVocab;
    }

    // Shuffle and pick
    const shuffled = [...filtered].sort(() => 0.5 - Math.random()).slice(0, count);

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
        const distractorPool = allVocab.filter((item) => item.id !== v.id).map((item) => item.translationVi);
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
        const distractorPool = allVocab.filter((item) => item.id !== v.id).map((item) => `${item.translationVi} (${item.zhPinyin})`);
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
    modeId?: string
  ): Promise<GameQuestion[]> {
    if (language === "de") {
      const germanTemplates = [
        {
          id: "sb_de_1",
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
      ];

      return germanTemplates.slice(0, count).map((t, idx) => ({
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
        level: "A1-A2",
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
          words: ["我", "昨天", "在学校", "看书"],
          expected: "我昨天在学校看书。",
          acceptable: ["我昨天在学校看书。", "昨天我在学校看书。"],
          promptVi: "Hôm qua tôi đọc sách ở trường.",
          topic: "Trật tự câu Thời gian & Nơi chốn",
          rule: "Quy tắc ngữ pháp tiếng Trung: [Chủ ngữ] + [Thời gian] + [Địa điểm: 在...] + [Hành động]. Trạng từ thời gian '昨天' có thể đứng trước hoặc sau chủ ngữ '我'.",
        },
        {
          id: "sb_zh_2",
          words: ["他", "买", "了", "三", "本", "书"],
          expected: "他买了三本书。",
          acceptable: ["他买了三本书。"],
          promptVi: "Anh ấy đã mua ba quyển sách.",
          topic: "Trợ từ động thái 了 & Lượng từ",
          rule: "Cấu trúc: Động từ + 了 + Số lượng từ (三本) + Danh từ (书). Lượng từ của sách là '本'.",
        },
        {
          id: "sb_zh_3",
          words: ["今天", "比", "昨天", "冷", "得多"],
          expected: "今天比昨天冷得多。",
          acceptable: ["今天比昨天冷得多。"],
          promptVi: "Hôm nay lạnh hơn hôm qua rất nhiều.",
          topic: "Câu so sánh chữ 比",
          rule: "Cấu trúc so sánh chữ 比: A + 比 + B + Tính từ + 得多 / 多了 (mức độ chênh lệch nhiều).",
        },
        {
          id: "sb_zh_4",
          words: ["请", "把", "作业", "给", "老师"],
          expected: "请把作业给老师。",
          acceptable: ["请把作业给老师。"],
          promptVi: "Xin hãy nộp bài tập cho giáo viên.",
          topic: "Câu chữ 把 (Bǎ construction)",
          rule: "Cấu trúc câu chữ 把: Chủ ngữ + 把 + Tân ngữ chịu tác động (作业) + Động từ (给) + Tân ngữ gián tiếp (老师).",
        },
        {
          id: "sb_zh_5",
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
      ];

      return chineseTemplates.slice(0, count).map((t, idx) => ({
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
        level: "HSK 1-2",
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
    modeId?: string
  ): Promise<GameQuestion[]> {
    if (language === "de") {
      const germanCases = [
        {
          id: "ld_de_1",
          audioUrl: "/audio/listening/de_a1_train_station.mp3",
          audioDurationSeconds: 12,
          speakerName: "Thông báo viên Nhà ga Berlin Hbf",
          speakerRole: "Ga đường sắt Deutsche Bahn",
          prompt: "Chuyến tàu ICE đi München sẽ khởi hành lúc mấy giờ và tại sân ga nào?",
          options: [
            "Lúc 14:30 tại Sân ga số 4",
            "Lúc 14:15 tại Sân ga số 7",
            "Lúc 15:00 tại Sân ga số 2",
            "Lúc 13:45 tại Sân ga số 4",
          ],
          expectedAnswer: "Lúc 14:30 tại Sân ga số 4",
          transcriptOriginal: "Achtung am Gleis 4: Der ICE nach München Hauptbahnhof, planmäßige Abfahrt um vierzehn Uhr dreißig, fährt jetzt ein.",
          transcriptVi: "Xin chú ý tại đường ray số 4: Tàu ICE đi ga chính Munich, giờ khởi hành theo lịch lúc 14 giờ 30, hiện đang tiến vào ga.",
          topic: "Nghe thông báo nhà ga (Thời gian & Số hiệu sân ga)",
          rule: "Từ khóa: 'Gleis 4' (sân ga 4), 'vierzehn Uhr dreißig' = 14:30. Trong bài thi Goethe A1 Hören Teil 1, các con số giờ giấc và sân ga là bẫy phổ biến.",
        },
        {
          id: "ld_de_2",
          audioUrl: "/audio/listening/de_a1_supermarket.mp3",
          audioDurationSeconds: 10,
          speakerName: "Khách hàng & Thu ngân siêu thị",
          speakerRole: "Hội thoại mua sắm đời sống",
          prompt: "Khách hàng phải thanh toán tổng cộng bao nhiêu tiền cho giỏ hoa quả?",
          options: ["8 Euro 50 Cent", "18 Euro", "8 Euro 15 Cent", "5 Euro 80 Cent"],
          expectedAnswer: "8 Euro 50 Cent",
          transcriptOriginal: "Das macht zusammen acht Euro fünfzig, bitte. Zahlen Sie bar oder mit Karte?",
          transcriptVi: "Tất cả hết 8 Euro 50 Cent. Quý khách thanh toán bằng tiền mặt hay thẻ?",
          topic: "Hỏi giá tiền & Mua sắm siêu thị",
          rule: "Từ khóa: 'acht Euro fünfzig' = 8,50 Euro. 'Bar' là tiền mặt, 'mit Karte' là qua thẻ.",
        },
        {
          id: "ld_de_3",
          audioUrl: "/audio/listening/de_a1_doctor.mp3",
          audioDurationSeconds: 14,
          speakerName: "Lễ tân phòng khám bác sĩ",
          speakerRole: "Hẹn khám bệnh (Termin vereinbaren)",
          prompt: "Cuộc hẹn khám bệnh tiếp theo của bệnh nhân được chốt vào thứ mấy?",
          options: ["Thứ Năm lúc 10 giờ sáng", "Thứ Ba lúc 14 giờ", "Thứ Sáu lúc 9 giờ sáng", "Thứ Hai lúc 16 giờ"],
          expectedAnswer: "Thứ Năm lúc 10 giờ sáng",
          transcriptOriginal: "Herr Schmidt, Ihr nächster Termin bei Dr. Müller ist am Donnerstag um zehn Uhr morgens.",
          transcriptVi: "Ông Schmidt, cuộc hẹn khám tiếp theo của ông với bác sĩ Müller là vào Thứ Năm lúc 10 giờ sáng.",
          topic: "Đặt lịch hẹn (Termine vereinbaren)",
          rule: "Từ khóa: 'Donnerstag' = Thứ Năm; 'zehn Uhr morgens' = 10 giờ sáng.",
        },
      ];

      return germanCases.slice(0, count).map((c, idx) => ({
        id: `q_ld_de_${idx}`,
        questionId: c.id,
        orderIndex: idx,
        questionType: "listening_detect",
        prompt: c.prompt,
        promptVi: `Nguồn âm thanh: ${c.speakerName} (${c.speakerRole})`,
        options: c.options,
        expectedAnswer: c.expectedAnswer,
        audioUrl: c.audioUrl,
        audioDurationSeconds: c.audioDurationSeconds,
        speakerName: c.speakerName,
        speakerRole: c.speakerRole,
        transcriptOriginal: c.transcriptOriginal,
        transcriptVi: c.transcriptVi,
        allowReplay: true,
        maxReplayCount: 3,
        topic: c.topic,
        level: "A1-A2",
        language: "de",
        hintVi: "Hãy chú ý lắng nghe số lượng, ngày trong tuần hoặc danh từ riêng chỉ địa điểm.",
        grammarExplanationVi: c.rule,
        points: 20,
      }));
    } else {
      // Chinese Listening Detective
      const chineseCases = [
        {
          id: "ld_zh_1",
          audioUrl: "/audio/listening/zh_hsk1_airport.mp3",
          audioDurationSeconds: 11,
          speakerName: "Nhân viên sân bay",
          speakerRole: "Thông báo chuyến bay đi Thượng Hải",
          prompt: "Chuyến bay đi Thượng Hải sẽ bắt đầu lên máy bay tại cửa số mấy?",
          options: ["Cửa số 18", "Cửa số 80", "Cửa số 8", "Cửa số 28"],
          expectedAnswer: "Cửa số 18",
          transcriptOriginal: "前往上海的CA1502次航班现在开始在18号登机口登机。",
          transcriptVi: "Chuyến bay CA1502 đi Thượng Hải hiện bắt đầu lên máy bay tại cửa số 18.",
          topic: "Sân bay & Số đếm",
          rule: "Từ khóa: '十八号登机口' (Cửa lên máy bay số 18). Phân biệt số '十八' (18) và '八十' (80).",
        },
        {
          id: "ld_zh_2",
          audioUrl: "/audio/listening/zh_hsk1_restaurant.mp3",
          audioDurationSeconds: 9,
          speakerName: "Phục vụ quán ăn",
          speakerRole: "Gọi món ăn gia đình",
          prompt: "Khách hàng đã gọi bao nhiêu bát cơm trắng?",
          options: ["Hai bát", "Một bát", "Ba bát", "Bốn bát"],
          expectedAnswer: "Hai bát",
          transcriptOriginal: "服务员，我们要两碗米饭，一份宫保鸡丁。",
          transcriptVi: "Phục vụ ơi, chúng tôi lấy hai bát cơm trắng và một phần gà xào Cung Bảo.",
          topic: "Gọi món quán ăn (Lượng từ 碗 và số 两)",
          rule: "Từ khóa: '两碗米饭' (Hai bát cơm). Chú ý khi đi với lượng từ, số 2 dùng '两' (liǎng) chứ không dùng '二' (èr).",
        },
      ];

      return chineseCases.slice(0, count).map((c, idx) => ({
        id: `q_ld_zh_${idx}`,
        questionId: c.id,
        orderIndex: idx,
        questionType: "listening_detect",
        prompt: c.prompt,
        promptVi: `Nguồn âm thanh: ${c.speakerName} (${c.speakerRole})`,
        options: c.options,
        expectedAnswer: c.expectedAnswer,
        audioUrl: c.audioUrl,
        audioDurationSeconds: c.audioDurationSeconds,
        speakerName: c.speakerName,
        speakerRole: c.speakerRole,
        transcriptOriginal: c.transcriptOriginal,
        transcriptVi: c.transcriptVi,
        allowReplay: true,
        maxReplayCount: 3,
        topic: c.topic,
        level: "HSK 1-2",
        language: "zh",
        hintVi: "Chú ý lắng nghe lượng từ và số lượng món ăn hoặc số cửa phòng.",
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
    modeId?: string
  ): Promise<GameQuestion[]> {
    const allGrammar = await repository.getGrammarTopics(language);
    return allGrammar.slice(0, count).map((g: GrammarTopic, idx: number) => ({
      id: `q_gb_${language}_${g.id}_${idx}`,
      questionId: g.id,
      orderIndex: idx,
      questionType: "boss_challenge",
      prompt: `Chiến Đấu Với Trùm Ngữ Pháp: "${g.titleVi}"`,
      promptVi: `Chủ điểm: ${g.summaryVi}`,
      options: [
        g.ruleExplanationVi.slice(0, 80) + "...",
        "Đáp án bẫy trật tự từ",
        "Đáp án biến đổi cách sai",
        "Đáp án chia động từ không theo quy tắc",
      ].sort(() => 0.5 - Math.random()),
      expectedAnswer: g.ruleExplanationVi.slice(0, 80) + "...",
      topic: g.titleVi,
      level: g.levelCode,
      language,
      hintVi: g.summaryVi,
      grammarExplanationVi: g.ruleExplanationVi,
      points: 25,
    }));
  }

  // =========================================================================
  // 5. GAME 05: HANZI & TONE MASTER (Wave 2 Beta)
  // =========================================================================
  private async generateHanziToneQuestions(
    level: string,
    count: number,
    modeId?: string
  ): Promise<GameQuestion[]> {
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
