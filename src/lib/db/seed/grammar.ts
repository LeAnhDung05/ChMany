import type { GrammarTopic } from "@/types";

// ==========================================
// 6. GRAMMAR TOPICS
// ==========================================
export const SEED_GRAMMAR: GrammarTopic[] = [
  // --- GERMAN A1 GRAMMAR ---
  {
    id: "gram_de_1",
    languageCode: "de",
    levelCode: "A1",
    titleVi: "Quán từ xác định, bất định & phủ định (Artikel im Nominativ)",
    summaryVi: "Phân biệt der/die/das, ein/eine/ein và kein/keine trong câu tiếng Đức.",
    ruleExplanationVi:
      "Trong tiếng Đức, khi nhắc đến một sự vật lần đầu tiên hoặc chung chung, ta dùng quán từ bất định (ein cho giống đực/trung, eine cho giống cái). Khi sự vật đã được xác định cụ thể, ta dùng quán từ xác định (der/die/das). Để phủ định danh từ có quán từ bất định hoặc không có quán từ, dùng kein/keine.",
    examples: [
      {
        source: "Das ist ein Tisch. Der Tisch ist sehr modern.",
        translationVi: "Kia là một cái bàn. Cái bàn đó rất hiện đại.",
        note: "Lần 1 dùng ein Tisch, lần 2 đã xác định dùng der Tisch.",
      },
      {
        source: "Ich habe kein Auto.",
        translationVi: "Tôi không có xe ô tô.",
        note: "Phủ định danh từ giống trung das Auto dùng kein.",
      },
    ],
    exceptionsVi: "Quán từ bất định 'ein' không có dạng số nhiều. Để diễn đạt số nhiều bất định, ta lược bỏ quán từ (Nullartikel): 'Ich kaufe Äpfel' (Tôi mua những quả táo).",
    orderIndex: 1,
  },
  {
    id: "gram_de_2",
    languageCode: "de",
    levelCode: "A1",
    titleVi: "Vị trí động từ trong câu trần thuật (V2-Stellung im Hauptsatz)",
    summaryVi: "Quy tắc vàng V2: Động từ chia luôn đứng ở vị trí thứ hai trong câu chính.",
    ruleExplanationVi:
      "Trong câu trần thuật tiếng Đức (Hauptsatz), dù thành phần đứng đầu câu là chủ ngữ, trạng từ chỉ thời gian hay địa điểm, động từ được chia luôn bắt buộc phải đứng ở vị trí thứ 2 (V2-Stellung).",
    examples: [
      {
        source: "Ich lerne heute Deutsch.",
        translationVi: "Hôm nay tôi học tiếng Đức. (Chủ ngữ ở vị trí 1, lerne ở vị trí 2)",
      },
      {
        source: "Heute lerne ich Deutsch.",
        translationVi: "Hôm nay tôi học tiếng Đức. (Trạng từ 'Heute' ở vị trí 1, lerne ở vị trí 2)",
        note: "Đảo ngữ: Chủ ngữ chuyển ra vị trí thứ 3 ngay sau động từ.",
      },
    ],
    orderIndex: 2,
  },
  {
    id: "gram_de_3",
    languageCode: "de",
    levelCode: "A1",
    titleVi: "Cách 4 trực tiếp (Der Akkusativ)",
    summaryVi: "Sự biến đổi của giống đực: der -> den, ein -> einen, kein -> keinen khi làm tân ngữ trực tiếp.",
    ruleExplanationVi:
      "Cách 4 (Akkusativ) dùng để chỉ đối tượng chịu tác động trực tiếp của hành động (hỏi bằng 'Wen?' - ai? hoặc 'Was?' - cái gì?). Trong cách 4, CHỈ CÓ GIỐNG ĐỰC BIẾN ĐỔI: der -> den, ein -> einen, kein -> keinen. Giống cái (die), giống trung (das) và số nhiều (die) giữ nguyên như Nominativ.",
    examples: [
      {
        source: "Der Mann kauft den Tisch.",
        translationVi: "Người đàn ông mua cái bàn. (der Tisch -> den Tisch)",
      },
      {
        source: "Ich trinke einen Apfelsaft.",
        translationVi: "Tôi uống một cốc nước ép táo. (der Saft -> einen Saft)",
      },
    ],
    orderIndex: 3,
  },

  // --- GERMAN A2 GRAMMAR ---
  {
    id: "gram_de_4",
    languageCode: "de",
    levelCode: "A2",
    titleVi: "Cách 3 gián tiếp (Der Dativ)",
    summaryVi: "Bảng biến đổi Dativ: der/das -> dem, die -> der, die (Pl.) -> den + n.",
    ruleExplanationVi:
      "Cách 3 (Dativ) thường chỉ đối tượng tiếp nhận hành động (tân ngữ gián tiếp, trả lời câu hỏi 'Wem?' - cho ai?), hoặc đi sau các giới từ cố định đi với Dativ (aus, bei, mit, nach, seit, von, zu).",
    examples: [
      {
        source: "Ich helfe dem Mann.",
        translationVi: "Tôi giúp đỡ người đàn ông. (Động từ helfen luôn đòi hỏi Dativ: der Mann -> dem Mann)",
      },
      {
        source: "Ich fahre mit dem Bus zur Schule.",
        translationVi: "Tôi đi học bằng xe buýt. (Giới từ mit đi với Dativ: der Bus -> dem Bus)",
      },
    ],
    exceptionsVi: "Ở số nhiều cách Dativ, danh từ nhận thêm đuôi -n nếu chưa có đuôi -n hoặc -s (ví dụ: den Kindern, den Freunden).",
    orderIndex: 4,
  },
  {
    id: "gram_de_5",
    languageCode: "de",
    levelCode: "A2",
    titleVi: "Giới từ 2 cách (Wechselpräpositionen mit Akkusativ & Dativ)",
    summaryVi: "Quy tắc: Chuyển động có hướng đích (Wohin?) đi với Akkusativ; Vị trí tĩnh tại (Wo?) đi với Dativ.",
    ruleExplanationVi:
      "9 giới từ 2 cách: in, an, auf, neben, hinter, über, unter, vor, zwischen. Nếu câu diễn tả sự chuyển động dịch chuyển sang vị trí mới (Wohin? - Đặt vào đâu? Đi đâu?), dùng Akkusativ. Nếu diễn tả vị trí cố định, không đổi vị trí (Wo? - Ở đâu?), dùng Dativ.",
    examples: [
      {
        source: "Ich lege das Buch auf den Tisch.",
        translationVi: "Tôi đặt cuốn sách lên bàn. (Wohin? -> Akkusativ: den Tisch)",
      },
      {
        source: "Das Buch liegt auf dem Tisch.",
        translationVi: "Cuốn sách đang nằm trên bàn. (Wo? -> Dativ: dem Tisch)",
      },
    ],
    orderIndex: 5,
  },
  {
    id: "gram_de_6",
    languageCode: "de",
    levelCode: "A2",
    titleVi: "Thì quá khứ hoàn thành (Das Perfekt mit haben und sein)",
    summaryVi: "Cách dùng haben/sein + Partizip II để nói về các sự việc trong quá khứ.",
    ruleExplanationVi:
      "Thì Perfekt là thì quá khứ phổ biến nhất trong khẩu ngữ tiếng Đức. Trợ động từ haben hoặc sein đứng ở vị trí thứ 2, còn phân từ hai (Partizip II) đứng ở cuối câu. Dùng trợ động từ 'sein' cho các động từ chuyển động (gehen, fahren, fliegen), biến đổi trạng thái (aufstehen, einschlafen) và động từ sein, bleiben, werden.",
    examples: [
      {
        source: "Gestern habe ich ein interessantes Buch gelesen.",
        translationVi: "Hôm qua tôi đã đọc một cuốn sách rất thú vị.",
      },
      {
        source: "Am Wochenende sind wir nach Berlin gefahren.",
        translationVi: "Vào cuối tuần chúng tôi đã lái xe đến Berlin. (Chuyển động đi với trợ động từ sein)",
      },
    ],
    orderIndex: 6,
  },
  {
    id: "gram_de_7",
    languageCode: "de",
    levelCode: "A2",
    titleVi: "Mệnh đề nguyên nhân với 'weil' (Kausalsätze mit weil)",
    summaryVi: "Liên từ 'weil' đẩy động từ chia xuống đứng ở vị trí cuối cùng của mệnh đề phụ.",
    ruleExplanationVi:
      "Mệnh đề chỉ nguyên nhân bắt đầu bằng liên từ 'weil' (bởi vì). Quy tắc trật tự từ: Chủ ngữ đứng ngay sau weil, các thành phần trạng từ/tân ngữ ở giữa, và động từ chia bắt buộc phải đứng ở CUỐI CÙNG của mệnh đề phụ.",
    examples: [
      {
        source: "Ich lerne Deutsch, weil ich in Deutschland studieren möchte.",
        translationVi: "Tôi học tiếng Đức bởi vì tôi muốn học đại học tại Đức.",
        note: "Động từ khuyết thiếu 'möchte' đứng ở vị trí cuối cùng.",
      },
    ],
    orderIndex: 7,
  },

  // --- CHINESE HSK 1 GRAMMAR ---
  {
    id: "gram_zh_1",
    languageCode: "zh",
    levelCode: "HSK 1",
    titleVi: "Câu vị ngữ chữ 是 (shì) - Khẳng định danh tính",
    summaryVi: "Cách dùng chữ '是' tương đương động từ 'to be' trong tiếng Anh và 'là' trong tiếng Việt.",
    ruleExplanationVi:
      "Cấu trúc: Chủ ngữ + 是 + Tân ngữ. Dùng để biểu thị người/vật này là ai hoặc cái gì. Phủ định dùng '不是' (bú shì). Lưu ý: Trong tiếng Trung, trước tính từ KHÔNG dùng 是.",
    examples: [
      {
        source: "我是越南人。(Wǒ shì Yuènán rén.)",
        translationVi: "Tôi là người Việt Nam.",
      },
      {
        source: "他不是老师，他是学生。(Tā bú shì lǎoshī, tā shì xuésheng.)",
        translationVi: "Anh ấy không phải là giáo viên, anh ấy là học sinh.",
      },
    ],
    exceptionsVi: "Không nói: '我好' (Wǒ shì hǎo - Sai!). Phải nói: '我很好' (Wǒ hěn hǎo - Đúng!).",
    orderIndex: 1,
  },
  {
    id: "gram_zh_2",
    languageCode: "zh",
    levelCode: "HSK 1",
    titleVi: "Trợ từ nghi vấn 吗 (ma) & Câu hỏi Yes/No",
    summaryVi: "Thêm '吗' vào cuối câu trần thuật để biến câu thành câu hỏi đúng/sai.",
    ruleExplanationVi:
      "Cấu trúc: Câu khẳng định + 吗? Không cần đảo ngữ trật tự câu như tiếng Anh hay tiếng Đức, chỉ cần thêm trợ từ nghi vấn 吗 ở cuối câu.",
    examples: [
      {
        source: "你喜欢喝茶吗？(Nǐ xǐhuan hē chá ma?)",
        translationVi: "Bạn có thích uống trà không?",
      },
      {
        source: "他是中国人吗？(Tā shì Zhōngguó rén ma?)",
        translationVi: "Anh ấy có phải là người Trung Quốc không?",
      },
    ],
    orderIndex: 2,
  },
  {
    id: "gram_zh_3",
    languageCode: "zh",
    levelCode: "HSK 1",
    titleVi: "Lượng từ cơ bản trong tiếng Hán (量词)",
    summaryVi: "Quy tắc: Số từ + Lượng từ + Danh từ (个, 本, 张, 杯).",
    ruleExplanationVi:
      "Trong tiếng Trung, danh từ không đi liền trực tiếp sau số từ mà bắt buộc phải có một lượng từ thích hợp đứng ở giữa. '个' (gè) là lượng từ phổ biến nhất dùng cho người và đồ vật thông dụng; '本' (běn) dùng cho sách vở; '张' (zhāng) dùng cho vật có mặt phẳng (bàn, vé, giấy); '杯' (bēi) dùng cho ly/tách.",
    examples: [
      {
        source: "一个人 (yí gè rén)",
        translationVi: "Một người",
      },
      {
        source: "两本书 (liǎng běn shū)",
        translationVi: "Hai cuốn sách (lưu ý dùng 'liǎng' trước lượng từ chứ không dùng 'èr')",
      },
    ],
    orderIndex: 3,
  },

  // --- CHINESE HSK 2 GRAMMAR ---
  {
    id: "gram_zh_4",
    languageCode: "zh",
    levelCode: "HSK 2",
    titleVi: "Cấu trúc câu so sánh chữ 比 (bǐ)",
    summaryVi: "Công thức: A + 比 + B + Tính từ (A hơn B về mặt nào đó).",
    ruleExplanationVi:
      "Dùng chữ '比' để so sánh giữa hai đối tượng A và B. Cấu trúc: A + 比 + B + Tính từ / Vị ngữ. Nếu muốn diễn tả mức độ hơn nhiều hoặc một chút, đặt '一点儿' (yìdiǎnr), '得多' (de duō) ở SAU tính từ. Tuyệt đối không thêm '很' hay '非常' trước tính từ trong câu so sánh chữ 比.",
    examples: [
      {
        source: "哥哥比弟弟高。(Gēge bǐ dìdi gāo.)",
        translationVi: "Anh trai cao hơn em trai.",
      },
      {
        source: "今天比昨天冷一点儿。(Jīntiān bǐ zuótiān lěng yìdiǎnr.)",
        translationVi: "Hôm nay lạnh hơn hôm qua một chút.",
      },
    ],
    exceptionsVi: "Không nói: '哥哥比弟弟很高' (Sai!). Hãy nói: '哥哥比弟弟高得多' (Đúng!).",
    orderIndex: 4,
  },
  {
    id: "gram_zh_5",
    languageCode: "zh",
    levelCode: "HSK 2",
    titleVi: "Cặp liên từ nguyên nhân - kết quả: 因为...所以...",
    summaryVi: "Bởi vì... cho nên... (Yīnwèi... suǒyǐ...).",
    ruleExplanationVi:
      "Dùng cặp liên từ '因为...所以...' để giải thích mối quan hệ nhân quả. '因为' đứng đầu phân câu nêu nguyên nhân, '所以' đứng đầu phân câu nêu kết quả.",
    examples: [
      {
        source: "因为下雨，所以我们没去公园。(Yīnwèi xiàyǔ, suǒyǐ wǒmen méi qù gōngyuán.)",
        translationVi: "Bởi vì trời mưa, cho nên chúng tôi không đi công viên.",
      },
    ],
    orderIndex: 5,
  },
  {
    id: "gram_zh_6",
    languageCode: "zh",
    levelCode: "HSK 2",
    titleVi: "Trợ từ động thái 过 (guò) biểu thị kinh nghiệm",
    summaryVi: "Cấu trúc: Động từ + 过 (Đã từng trải qua hành động trong quá khứ).",
    ruleExplanationVi:
      "Đặt '过' ngay sau động từ để biểu thị chủ ngữ đã từng có kinh nghiệm làm việc gì đó trong quá khứ và hiện tại hành động đó đã kết thúc. Phủ định dùng '没' hoặc '没有' đứng trước động từ (không dùng 不).",
    examples: [
      {
        source: "我去过北京。(Wǒ qù guò Běijīng.)",
        translationVi: "Tôi đã từng đi Bắc Kinh.",
      },
      {
        source: "我没吃过烤鸭。(Wǒ méi chī guò kǎoyā.)",
        translationVi: "Tôi chưa từng ăn vịt quay.",
      },
    ],
    orderIndex: 6,
  },

  // --- CHINESE TOCFL BAND A GRAMMAR (TAIWANESE FOCUS) ---
  {
    id: "gram_zh_tocfl_1",
    languageCode: "zh",
    levelCode: "Band A (Level 1-2)",
    titleVi: "Cấu trúc '在...呢' (zài... ne) - Hành động đang tiếp diễn",
    summaryVi: "Biểu đạt hành động đang xảy ra trong khẩu ngữ Đài Loan.",
    ruleExplanationVi:
      "Trong khẩu ngữ giao tiếp Đài Loan, cấu trúc '在 + Động từ + 呢' rất thường xuyên được sử dụng để nhấn mạnh hành động đang diễn ra tại thời điểm nói một cách sinh động, tự nhiên.",
    examples: [
      {
        source: "他正在看電視呢！(Tā zhèngzài kàn diànshì ne!)",
        translationVi: "Anh ấy đang xem tivi đấy!",
      },
      {
        source: "我們在夜市吃小吃呢。(Wǒmen zài yèshì chī xiǎochī ne.)",
        translationVi: "Chúng tôi đang ăn quà vặt ở chợ đêm này.",
      },
    ],
    orderIndex: 7,
  },
  {
    id: "gram_zh_tocfl_2",
    languageCode: "zh",
    levelCode: "Band A (Level 1-2)",
    titleVi: "Cấu trúc '跟...一起' (gēn... yìqǐ) - Cùng với ai làm gì",
    summaryVi: "Cấu trúc: Chủ ngữ + 跟 + Đối tượng + 一起 + Động từ.",
    ruleExplanationVi:
      "Tại Đài Loan, người dân rất chuộng dùng giới từ '跟' (gēn) thay vì '和' (hé) khi diễn đạt sự cùng làm việc gì đó với bạn bè hoặc người thân.",
    examples: [
      {
        source: "週末我想跟朋友一起去逛淡水老街。(Zhōumò wǒ xiǎng gēn péngyou yìqǐ qù guàng Dànshuǐ lǎojiē.)",
        translationVi: "Cuối tuần tôi muốn cùng bạn bè đi dạo phố cổ Đạm Thủy.",
      },
    ],
    orderIndex: 8,
  },

  // --- GERMAN B1 & B2 GRAMMAR (PRO) ---
  {
    id: "gram_de_b1_passiv",
    languageCode: "de",
    levelCode: "B1",
    titleVi: "Thể bị động trong tiếng Đức (Das Vorgangspassiv)",
    summaryVi: "Cấu trúc: werden (chia theo thì) + Partizip II. Dùng phổ biến trong văn bản kỹ thuật và công việc.",
    ruleExplanationVi:
      "Vorgangspassiv nhấn mạnh hành động đang diễn ra hoặc đã hoàn thành, không quan tâm đến người thực hiện. Nếu muốn nêu tác nhân gây ra hành động, dùng giới từ 'von + Dativ' (người) hoặc 'durch + Akkusativ' (phương tiện, nguyên nhân).",
    examples: [
      {
        source: "Die Patienten werden regelmäßig vom Facharzt untersucht.",
        translationVi: "Bệnh nhân được bác sĩ chuyên khoa thăm khám định kỳ.",
        note: "Präsens: werden + untersucht",
      },
      {
        source: "Der Arbeitsvertrag wurde gestern erfolgreich unterschrieben.",
        translationVi: "Hợp đồng lao động đã được ký kết thành công vào ngày hôm qua.",
        note: "Präteritum: wurde + unterschrieben",
      },
    ],
    exceptionsVi: "Các nội động từ (không có tân ngữ Akkusativ) hoặc động từ chỉ sự sở hữu (haben, besitzen, kennen) không thể chuyển sang dạng bị động.",
    orderIndex: 9,
  },
  {
    id: "gram_de_b1_konjunktiv2",
    languageCode: "de",
    levelCode: "B1",
    titleVi: "Giả định cách Konjunktiv II: Lời khuyên & Ước muốn lịch sự",
    summaryVi: "Diễn đạt giả định không có thật, ước muốn hoặc lời khuyên nhã nhặn (wäre, hätte, würde + Infinitiv).",
    ruleExplanationVi:
      "Trong giao tiếp hàng ngày và công sở, Konjunktiv II giúp câu nói trở nên lịch sự, tôn trọng đối phương. Công thức: würde + Động từ nguyên thể ở cuối câu (hoặc wäre/hätte đối với sein/haben).",
    examples: [
      {
        source: "Könnten Sie mir bitte die Unterlagen per E-Mail zusenden?",
        translationVi: "Ngài có thể vui lòng gửi tài liệu cho tôi qua email được không ạ?",
        note: "Yêu cầu lịch sự thay vì dùng 'Können Sie...'",
      },
      {
        source: "An Ihrer Stelle würde ich mich sofort für die Stelle bewerben.",
        translationVi: "Ở vị trí của bạn, tôi sẽ nộp đơn ứng tuyển cho vị trí đó ngay lập tức.",
        note: "Đưa ra lời khuyên nhã nhặn",
      },
    ],
    orderIndex: 10,
  },
  {
    id: "gram_de_b2_konnektoren",
    languageCode: "de",
    levelCode: "B2",
    titleVi: "Liên từ kép hai thành phần (Zweiteilige Konnektoren)",
    summaryVi: "Cấu trúc: nicht nur... sondern auch (không những... mà còn), sowohl... als auch (vừa... vừa), weder... noch (không... cũng không).",
    ruleExplanationVi:
      "Zweiteilige Konnektoren nâng cao độ lưu loát và học thuật trong các bài thi nói và viết B2 Goethe/telc. Giúp liên kết hai vế câu có mối quan hệ bổ sung hoặc tương phản rõ nét.",
    examples: [
      {
        source: "Dieser Studiengang bietet nicht nur hervorragende Theorie, sondern auch wertvolle Praxiserfahrung.",
        translationVi: "Ngành học này không những cung cấp lý thuyết xuất sắc, mà còn đem lại kinh nghiệm thực hành quý báu.",
      },
    ],
    orderIndex: 11,
  },

  // --- CHINESE HSK 3, 4 & TOCFL BAND B GRAMMAR (PRO) ---
  {
    id: "gram_zh_hsk3_ba",
    languageCode: "zh",
    levelCode: "HSK 3",
    titleVi: "Cấu trúc câu chữ 把 (把字句 - Bǎ Sentence)",
    summaryVi: "Cấu trúc: Chủ ngữ + 把 + Tân ngữ + Động từ + Thành phần khác (kết quả/nơi chốn/bổ ngữ).",
    ruleExplanationVi:
      "Câu chữ 把 được dùng khi người nói muốn nhấn mạnh hành động đã tác động lên đối tượng cụ thể (tân ngữ xác định) và tạo ra kết quả hoặc làm thay đổi vị trí của đối tượng đó.",
    examples: [
      {
        source: "请把空调关一下，有点冷。(Qǐng bǎ kōngtiáo guān yíxià, yǒudiǎn lěng.)",
        translationVi: "Xin hãy tắt điều hòa một chút, hơi lạnh rồi.",
      },
      {
        source: "他把今天的工作都完成了。(Tā bǎ jīntiān de gōngzuò dōu wánchéng le.)",
        translationVi: "Anh ấy đã hoàn thành toàn bộ công việc của ngày hôm nay rồi.",
      },
    ],
    exceptionsVi: "Không dùng câu chữ 把 với các động từ tri giác, tâm lý như: 是, 在, 有, 知道, 喜欢, 觉得.",
    orderIndex: 12,
  },
  {
    id: "gram_zh_hsk4_bei",
    languageCode: "zh",
    levelCode: "HSK 4",
    titleVi: "Cấu trúc câu bị động chữ 被 (被字句 - Bèi Passive Sentence)",
    summaryVi: "Cấu trúc: Tân ngữ chịu tác động + 被 + (Chủ thể gây ra) + Động từ + Thành phần khác.",
    ruleExplanationVi:
      "Câu chữ 被 dùng để biểu thị sự bị động, thường (nhưng không bắt buộc) mang sắc thái tiêu cực hoặc không mong muốn trong ngữ cảnh tự nhiên. Tác nhân gây ra hành động có thể được lược bỏ.",
    examples: [
      {
        source: "他的手机被偷了。(Tā de shǒujī bèi tōu le.)",
        translationVi: "Điện thoại của anh ấy đã bị trộm mất rồi.",
      },
      {
        source: "这道难题被同学们解决了。(Zhè dào nántí bèi tóngxuémen jiějué le.)",
        translationVi: "Câu hỏi hóc búa này đã được các bạn học sinh giải quyết.",
      },
    ],
    orderIndex: 13,
  },
  {
    id: "gram_zh_tocfl_b_jiran",
    languageCode: "zh",
    levelCode: "Band B (Level 3-4)",
    titleVi: "Cấu trúc '既然...就...' (jìrán... jiù...) - Đã... thì...",
    summaryVi: "Cấu trúc liên từ logic cao cấp: 既然 + Tiền đề đã biết + 就/便 + Kết luận tất yếu.",
    ruleExplanationVi:
      "Thường gặp trong các văn bản nghị luận và đề thi đọc hiểu TOCFL Band B Đài Loan. '既然' đưa ra một sự thật hiển nhiên hoặc quyết định đã đưa ra, '就' gợi ý hành động tiếp theo thích hợp.",
    examples: [
      {
        source: "既然決定要來臺灣留學，就應該提前做好語言和生活準備。(Jìrán juédìng yào lái Táiwān liúxué, jiù yīnggāi tíqián zuòhǎo yǔyán hé shēnghuó zhǔnbèi.)",
        translationVi: "Đã quyết định sang Đài Loan du học, thì nên chuẩn bị trước thật tốt về ngôn ngữ và đời sống.",
      },
    ],
    orderIndex: 14,
  },

  // --- PHASE 1 EXPANDED GERMAN GRAMMAR (A1–B2, WITH COMMON VIETNAMESE LEARNER ERRORS & PRACTICE) ---
  {
    id: "gram_de_a1_perfekt",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "A1",
    titleVi: "Thì quá khứ hoàn thành giao tiếp (Das Perfekt: haben vs. sein + Partizip II)",
    summaryVi: "Thì quá khứ dùng chủ yếu trong văn nói tiếng Đức. Phân biệt trợ động từ haben và sein + vị trí Partizip II ở cuối câu.",
    formula: "Chủ ngữ + haben/sein (chia ở vị trí 2) + ... + Partizip II (cuối câu)",
    ruleExplanationVi:
      "Perfekt là thì quá khứ quan trọng nhất trong giao tiếp hằng ngày tiếng Đức. Dùng trợ động từ 'sein' với các động từ chỉ sự di chuyển thay đổi vị trí (gehen, fahren, fliegen, kommen), thay đổi trạng thái (aufwachen, einschlafen, sterben) cùng 3 động từ đặc biệt (sein, werden, bleiben). Các ngoại động từ và phần lớn động từ còn lại dùng 'haben'.",
    examples: [
      {
        source: "Gestern habe ich zwei Stunden Deutsch gelernt.",
        translationVi: "Hôm qua tôi đã học tiếng Đức hai tiếng.",
        note: "lernen dùng trợ động từ haben; Partizip II 'gelernt' đứng cuối câu (Satzklammer).",
      },
      {
        source: "Am Wochenende sind wir nach München gefahren.",
        translationVi: "Cuối tuần rồi chúng tôi đã đi München.",
        note: "fahren chỉ sự di chuyển sang địa điểm mới nên dùng trợ động từ sein.",
      },
    ],
    commonErrorsVi:
      "Người Việt hay đặt Partizip II ngay sau haben/sein (sai: 'Ich habe gelernt Deutsch') hoặc dùng 'haben' cho 'gehen/fahren'. Luôn đẩy Partizip II về cuối câu.",
    exceptionsVi:
      "Động từ có tiền tố không tách (be-, er-, ver-, zer-, ent-, emp-, ge-, miss-) và động từ kết thúc bằng '-ieren' KHÔNG thêm 'ge-' ở Partizip II (ví dụ: besuchen → besucht, studieren → studiert).",
    practiceItem: {
      title: "Chọn trợ động từ Perfekt đúng",
      prompt: "Hoàn thiện câu: 'Letztes Jahr ___ meine Schwester nach Berlin gezogen.'",
      options: ["hat", "ist", "wurde", "war"],
      answer: "ist",
      explanation: "'umziehen / ziehen' (chuyển nhà sang nơi khác) diễn tả sự thay đổi vị trí nên dùng trợ động từ 'sein' → ist gezogen.",
    },
    orderIndex: 15,
  },
  {
    id: "gram_de_a2_nebensatz",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "A2",
    titleVi: "Mệnh đề phụ với weil, dass, obwohl, wenn (Nebensatz & Verb-Endstellung)",
    summaryVi: "Trong mệnh đề phụ tiếng Đức, động từ được chia bắt buộc đẩy về cuối cùng của mệnh đề.",
    formula: "Hauptsatz, weil / dass / obwohl / wenn + Chủ ngữ + ... + Động từ chia (cuối câu)",
    ruleExplanationVi:
      "Các liên từ phụ thuộc (Subjunktionen) như weil (bởi vì), dass (rằng), obwohl (mặc dù), wenn (khi/nếu), als (khi - 1 lần trong quá khứ) mở đầu một Nebensatz. Quy tắc sắt: động từ chia luôn đứng ở vị trí cuối cùng. Nếu đưa Nebensatz lên đầu câu làm vị trí 1, mệnh đề chính ngay sau dấu phẩy phải đảo động từ lên đứng ngay sau dấu phẩy (Verb-Komma-Verb).",
    examples: [
      {
        source: "Ich bleibe heute zu Hause, weil ich krank bin.",
        translationVi: "Hôm nay tôi ở nhà vì tôi bị ốm.",
        note: "Động từ 'bin' đứng cuối mệnh đề 'weil'.",
      },
      {
        source: "Obwohl es stark regnet, gehen wir spazieren.",
        translationVi: "Mặc dù trời mưa to, chúng tôi vẫn đi dạo.",
        note: "Mệnh đề 'Obwohl...' ở vị trí 1 → động từ chính 'gehen' đứng ngay sau dấu phẩy (vị trí 2).",
      },
    ],
    commonErrorsVi:
      "Rất nhiều học viên nhầm trật tự 'weil' với 'denn' (sai: 'weil ich bin krank'). Nhớ: 'denn' giữ trật tự V2 bình thường, còn 'weil' đẩy động từ ra cuối câu.",
    exceptionsVi:
      "Nếu mệnh đề phụ có động từ khuyết thiếu (Modalverb), động từ chia (Modalverb) đứng sau cùng sau cả động từ nguyên mẫu: '... weil ich heute arbeiten muss.'",
    practiceItem: {
      title: "Trật tự câu mệnh đề phụ (Nebensatz)",
      prompt: "Chọn câu đúng ngữ pháp tiếng Đức:",
      options: [
        "Weil ich habe keine Zeit, ich komme nicht.",
        "Weil ich keine Zeit habe, komme ich nicht.",
        "Weil ich keine Zeit habe, ich komme nicht.",
        "Weil habe ich keine Zeit, komme ich nicht.",
      ],
      answer: "Weil ich keine Zeit habe, komme ich nicht.",
      explanation: "Trong mệnh đề 'weil', động từ 'habe' đứng cuối; do mệnh đề phụ đứng đầu câu nên mệnh đề chính đảo động từ 'komme' lên ngay sau dấu phẩy.",
    },
    orderIndex: 16,
  },
  {
    id: "gram_de_a2_modalverben",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "A2",
    titleVi: "Động từ khuyết thiếu & khung câu (Modalverben im Präsens & Präteritum)",
    summaryVi: "6 động từ khuyết thiếu (können, müssen, dürfen, sollen, wollen, mögen) chia ở vị trí 2 và đẩy động từ chính nguyên mẫu ra cuối câu.",
    formula: "Chủ ngữ + Modalverb (V2) + ... + Infinitiv (cuối câu)",
    ruleExplanationVi:
      "Động từ khuyết thiếu tạo khung câu (Satzklammer). Đặc biệt ở thì quá khứ giao tiếp, người Đức ưu tiên dùng Präteritum cho Modalverben (konnte, musste, durfte, sollte, wollte) thay vì Perfekt vì ngắn gọn và tự nhiên hơn.",
    examples: [
      {
        source: "Hier darf man nicht rauchen.",
        translationVi: "Ở đây không được phép hút thuốc.",
        note: "'nicht dürfen' = không được phép (cấm); phân biệt với 'nicht müssen' = không cần thiết.",
      },
      {
        source: "Gestern musste ich Überstunden machen.",
        translationVi: "Hôm qua tôi đã phải làm thêm giờ.",
        note: "Dùng Präteritum 'musste' tự nhiên hơn Perfekt.",
      },
    ],
    commonErrorsVi:
      "Nhầm nghĩa phủ định: 'Du musst nicht kommen' nghĩa là 'Bạn không cần phải đến' (không phải 'cấm đến'). Muốn nói cấm phải dùng 'nicht dürfen'.",
    exceptionsVi:
      "Ngôi số ít 1 (ich) và 3 (er/sie/es) của Modalverben ở thì hiện tại giống hệt nhau và không có đuôi -e/-t (ich kann, er kann; ich muss, sie muss).",
    practiceItem: {
      title: "Phân biệt müssen và dürfen khi phủ định",
      prompt: "Biển báo 'Cấm đỗ xe ở đây' diễn đạt chuẩn là:",
      options: [
        "Man muss hier nicht parken.",
        "Man darf hier nicht parken.",
        "Man will hier nicht parken.",
        "Man soll hier nicht parken.",
      ],
      answer: "Man darf hier nicht parken.",
      explanation: "'nicht dürfen' diễn tả sự cấm đoán theo luật hoặc quy định.",
    },
    orderIndex: 17,
  },
  {
    id: "gram_de_b1_relativsatz",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "B1",
    titleVi: "Mệnh đề quan hệ (Relativsätze im Nominativ, Akkusativ, Dativ & Genitiv)",
    summaryVi: "Đại từ quan hệ (der/die/das/den/dem/deren/dessen) lấy giống & số theo danh từ đứng trước, lấy cách theo chức năng trong mệnh đề phụ.",
    formula: "Danh từ tiền ngữ, + Relativpronomen (giống/số theo tiền ngữ; cách theo mệnh đề phụ) + ... + Động từ (cuối)",
    ruleExplanationVi:
      "Mệnh đề quan hệ bổ nghĩa cho một danh từ và luôn là mệnh đề phụ (động từ đứng cuối, ngăn cách bởi dấu phẩy). Để chọn đúng đại từ quan hệ, kiểm tra 2 bước: (1) Danh từ đứng trước thuộc giống/số nào? (2) Trong mệnh đề quan hệ, đại từ đó làm Nominativ, Akkusativ, Dativ hay đi kèm giới từ nào?",
    examples: [
      {
        source: "Das ist die Kollegin, mit der ich das Projekt leite.",
        translationVi: "Đó là người đồng nghiệp nữ mà tôi cùng phụ trách dự án.",
        note: "die Kollegin (giống cái) + giới từ 'mit' (Dativ) → 'mit der'.",
      },
      {
        source: "Der Kurs, den ich letzte Woche gebucht habe, beginnt am Montag.",
        translationVi: "Khóa học mà tôi đã đăng ký tuần trước bắt đầu vào thứ Hai.",
        note: "der Kurs (giống đực) + buchen (+ Akkusativ) → 'den'.",
      },
    ],
    commonErrorsVi:
      "Học viên hay nhầm cách của tiền ngữ trong mệnh đề chính với cách của đại từ quan hệ trong mệnh đề phụ. Luôn xác định cách dựa vào động từ/giới từ BÊN TRONG mệnh đề quan hệ.",
    exceptionsVi:
      "Số nhiều cách Dativ dùng 'denen' (không dùng 'den'); sở hữu Genitiv dùng 'dessen' (đực/trung) và 'deren' (cái/số nhiều).",
    practiceItem: {
      title: "Chọn đại từ quan hệ B1",
      prompt: "Điền đúng đại từ quan hệ: 'Die Freunde, ___ ich gestern geholfen habe, kommen aus Hamburg.'",
      options: ["die", "den", "denen", "deren"],
      answer: "denen",
      explanation: "'Die Freunde' là số nhiều; động từ 'helfen' đòi hỏi Dativ → đại từ quan hệ số nhiều Dativ là 'denen'.",
    },
    orderIndex: 18,
  },
  {
    id: "gram_de_b2_verben_praepositionen",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "B2",
    titleVi: "Động từ đi với giới từ cố định & đại từ trạng ngữ (Verben mit Präpositionen & Pronominaladverbien)",
    summaryVi: "Cách dùng chuẩn các cặp cố định (sich interessieren für + A, teilnehmen an + D, abhängen von + D) và đại từ da(r)- / wo(r)-.",
    formula: "Vật/Sự việc: da(r) + Präposition / wo(r) + Präposition | Người: Präposition + Đại từ (ihm/ihr/ihn/wen/wem)",
    ruleExplanationVi:
      "Ở trình độ B1–B2 Goethe/telc, rất nhiều động từ đòi hỏi giới từ và cách cố định. Khi hỏi hoặc thay thế cho SỰ VẬT/MỆNH ĐỀ, ghép 'wo(r)-' / 'da(r)-' với giới từ (ví dụ: Wofür interessierst du dich? — Dafür, dass...). Khi nói về NGƯỜI, bắt buộc tách riêng giới từ + đại từ (Auf wen wartest du? — Auf ihn).",
    examples: [
      {
        source: "Wir freuen uns sehr darauf, dass das Projekt erfolgreich startet.",
        translationVi: "Chúng tôi rất mong chờ việc dự án khởi động thành công.",
        note: "sich freuen auf + Akk (tương lai) → 'darauf, dass...'",
      },
      {
        source: "Die Entscheidung hängt stark von den aktuellen Kosten ab.",
        translationVi: "Quyết định phụ thuộc mạnh vào chi phí hiện tại.",
        note: "abhängen von + Dativ.",
      },
    ],
    commonErrorsVi:
      "Dùng 'darauf / worauf' để chỉ người (sai: 'Worauf wartest du? — Auf meinen Bruder' → đúng phải hỏi 'Auf wen wartest du?').",
    exceptionsVi:
      "Phân biệt 'sich freuen auf + A' (mong chờ việc chưa xảy ra) và 'sich freuen über + A' (vui mừng về việc đã/đang xảy ra).",
    practiceItem: {
      title: "Pronominaladverbien ở trình độ B2",
      prompt: "Chọn đáp án chuẩn: 'Er hat sich ___ entschieden, eine Weiterbildung zu machen.'",
      options: ["dafür", "darüber", "damit", "davon"],
      answer: "dafür",
      explanation: "Động từ 'sich entscheiden für + Akkusativ' → khi dẫn mệnh đề Infinitiv/dass dùng 'dafür'.",
    },
    orderIndex: 19,
  },
  {
    id: "gram_de_b2_nominalisierung",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "B2",
    titleVi: "Danh từ hóa trong văn phong học thuật B2 (Nominalisierung vs. Verbalisierung)",
    summaryVi: "Chuyển đổi mệnh đề phụ (weil, obwohl, während, wenn) sang cụm giới từ + danh từ (wegen, trotz, während, bei) chuẩn viết học thuật B2.",
    formula: "weil → wegen (+ Gen.) | obwohl → trotz (+ Gen.) | wenn → bei (+ Dat.) | bevor → vor (+ Dat.)",
    ruleExplanationVi:
      "Bài thi Goethe/telc B2 (đặc biệt phần Schreiben và Lesen) đánh giá rất cao khả năng viết súc tích bằng danh từ hóa (Nominalstil). Việc chuyển động từ/tính từ thành danh từ giúp câu văn trang trọng, khách quan và gọn hơn trong báo cáo, thư công việc và bài luận.",
    examples: [
      {
        source: "Trotz der hohen Kosten investiert das Unternehmen in erneuerbare Energien.",
        translationVi: "Mặc dù chi phí cao, doanh nghiệp vẫn đầu tư vào năng lượng tái tạo.",
        note: "Chuyển từ 'Obwohl die Kosten hoch sind...' sang 'Trotz + Genitiv'.",
      },
      {
        source: "Bei der Vorbereitung auf die Prüfung hilft regelmäßiges Üben.",
        translationVi: "Trong quá trình chuẩn bị cho kỳ thi, việc luyện tập đều đặn rất hữu ích.",
        note: "Chuyển từ 'Wenn man sich vorbereitet...' sang 'Bei der Vorbereitung...'",
      },
    ],
    commonErrorsVi:
      "Quên biến đổi cách Genitiv sau 'wegen / trotz / während' (ví dụ: 'trotz dem Regen' chỉ chấp nhận trong khẩu ngữ, văn viết B2 cần 'trotz des Regens').",
    exceptionsVi:
      "Danh từ hóa từ động từ nguyên mẫu (das Lernen, das Lesen) luôn mang giống trung 'das'.",
    practiceItem: {
      title: "Chuyển đổi sang cụm danh từ hóa B2",
      prompt: "Câu nào tương đương chuẩn văn viết B2 với 'Weil der Verkehr stark war, kamen wir zu spät'?",
      options: [
        "Trotz des starken Verkehrs kamen wir zu spät.",
        "Wegen des starken Verkehrs kamen wir zu spät.",
        "Während dem starken Verkehr kamen wir zu spät.",
        "Bei dem starken Verkehr kamen wir zu spät.",
      ],
      answer: "Wegen des starken Verkehrs kamen wir zu spät.",
      explanation: "Quan hệ nguyên nhân 'weil' chuyển sang Nominalstil dùng 'wegen + Genitiv' (des starken Verkehrs).",
    },
    orderIndex: 20,
  },

  // --- PHASE 1 EXPANDED CHINESE GRAMMAR (HSK 1–6 & TOCFL BAND A–B) ---
  {
    id: "gram_zh_hsk2_le_vs_guo",
    languageCode: "zh",
    frameworkId: "hsk_3_0",
    levelCode: "2",
    titleVi: "Phân biệt trợ từ động thái 了 (le) và 过 (guo)",
    summaryVi: "了 nhấn mạnh hành động đã hoàn thành hoặc sự thay đổi trạng thái; 过 nhấn mạnh từng có trải nghiệm trong quá khứ (nay đã kết thúc).",
    formula: "Hoàn thành/Thay đổi: V + 了 / Câu + 了 | Trải nghiệm từng làm: V + 过 (Phủ định: 没 + V + 过)",
    ruleExplanationVi:
      "Người học tiếng Trung rất dễ nhầm 了 và 过 vì tiếng Việt đều hay dịch là 'đã'. Tuy nhiên: '我去过北京' (Tôi đã từng đi Bắc Kinh — nhấn mạnh kinh nghiệm, hiện không ở Bắc Kinh nữa), còn '他去北京了' (Anh ấy đi Bắc Kinh rồi — có thể hiện vẫn đang ở đó hoặc đang trên đường đi).",
    examples: [
      {
        source: "我吃过四川菜，非常辣。(Wǒ chīguo Sìchuān cài, fēicháng là.)",
        translationVi: "Tôi đã từng ăn món Tứ Xuyên rồi, rất cay.",
        note: "Dùng 过 nhấn mạnh từng có trải nghiệm.",
      },
      {
        source: "下雨了，快带伞吧。(Xiàyǔ le, kuài dài sǎn ba.)",
        translationVi: "Trời đổ mưa rồi, mau mang ô đi.",
        note: "了 cuối câu diễn tả sự thay đổi trạng thái (từ không mưa sang mưa).",
      },
    ],
    commonErrorsVi:
      "Dùng '没 + V + 了' khi phủ định quá khứ (sai: '我没去了' → đúng: '我没去'). Khi phủ định với 没/没有 phải bỏ 了 động thái, nhưng vẫn GIỮ 过 ('我没去过').",
    exceptionsVi:
      "Trong câu tường thuật thói quen lặp lại ở quá khứ không dùng 了 (ví dụ: 以前我每天早上跑步).",
    practiceItem: {
      title: "Phủ định đúng với 了 và 过",
      prompt: "Chọn câu nói đúng cho 'Tôi chưa từng học tiếng Đức':",
      options: [
        "我没学了德语。",
        "我没学过德语。",
        "我不学过德语。",
        "我没过学德语。",
      ],
      answer: "我没学过德语。",
      explanation: "Phủ định trải nghiệm trong quá khứ dùng cấu trúc cố định: 没(有) + Động từ + 过.",
    },
    orderIndex: 21,
  },
  {
    id: "gram_zh_hsk3_shi_de",
    languageCode: "zh",
    frameworkId: "hsk_3_0",
    levelCode: "3",
    titleVi: "Cấu trúc nhấn mạnh 是……的 (shì... de)",
    summaryVi: "Dùng để nhấn mạnh thời gian, địa điểm, phương thức hoặc người thực hiện của một sự việc ĐÃ xảy ra.",
    formula: "Chủ ngữ + 是 + [Thời gian / Địa điểm / Phương thức / Tác nhân] + Động từ + (Tân ngữ) + 的",
    ruleExplanationVi:
      "Khi cả người nói và người nghe đều biết hành động đã xảy ra, muốn làm rõ chi tiết 'khi nào / ở đâu / bằng cách nào / ai làm', ta đặt chi tiết cần nhấn mạnh ngay sau 是 và kết thúc câu bằng 的.",
    examples: [
      {
        source: "我是去年开始学中文的。(Wǒ shì qùnián kāishǐ xué Zhōngwén de.)",
        translationVi: "Tôi bắt đầu học tiếng Trung là vào năm ngoái.",
        note: "Nhấn mạnh thời điểm '去年' (năm ngoái).",
      },
      {
        source: "我们是坐高铁去上海的。(Wǒmen shì zuò gāotiě qù Shànghǎi de.)",
        translationVi: "Chúng tôi đi Thượng Hải bằng tàu cao tốc.",
        note: "Nhấn mạnh phương tiện '坐高铁'.",
      },
    ],
    commonErrorsVi:
      "Đặt 是 sai vị trí (sai: '我去年是来中国的') hoặc dùng 是……的 cho sự việc chưa xảy ra trong tương lai.",
    exceptionsVi:
      "Trong câu khẳng định có thể lược bỏ 是, nhưng trong câu phủ định bắt buộc giữ 不是 (ví dụ: 我不是坐飞机来的).",
    practiceItem: {
      title: "Vị trí đặt 是……的",
      prompt: "Câu nào nhấn mạnh đúng địa điểm mua sách trong quá khứ?",
      options: [
        "这本书我在书店是买的。",
        "这本书是我买的在书店。",
        "这本书我是在书店买的。",
        "这本书是在书店我买了的。",
      ],
      answer: "这本书我是在书店买的。",
      explanation: "Đặt '是' ngay trước thành phần cần nhấn mạnh ('在书店') và kết thúc bằng '的' (không dùng kèm 了).",
    },
    orderIndex: 22,
  },
  {
    id: "gram_zh_hsk3_result_complement",
    languageCode: "zh",
    frameworkId: "hsk_3_0",
    levelCode: "3",
    titleVi: "Bổ ngữ kết quả trong tiếng Trung (结果补语: 完, 懂, 见, 到, 好, 错)",
    summaryVi: "Đặt động từ/tính từ ngay sau động từ chính để diễn đạt kết quả đạt được của hành động.",
    formula: "Động từ + Bổ ngữ kết quả (完/懂/到/见/好/清楚/错) + (了) + Tân ngữ",
    ruleExplanationVi:
      "Tiếng Trung phân biệt rất rõ hành động (看 = nhìn, 听 = nghe, 找 = tìm) và kết quả của hành động đó (看见 = nhìn thấy, 听懂 = nghe hiểu, 找到 = tìm thấy). Giữa động từ và bổ ngữ kết quả KHÔNG được chèn 了 hay tân ngữ.",
    examples: [
      {
        source: "老师讲的语法我都听懂了。(Lǎoshī jiǎng de yǔfǎ wǒ dōu tīngdǒng le.)",
        translationVi: "Ngữ pháp thầy cô giảng tôi đều nghe hiểu hết rồi.",
        note: "听 (nghe) + 懂 (hiểu) = nghe hiểu.",
      },
      {
        source: "我还没做完今天的作业。(Wǒ hái méi zuòwán jīntiān de zuòyè.)",
        translationVi: "Tôi vẫn chưa làm xong bài tập hôm nay.",
        note: "Phủ định bổ ngữ kết quả dùng 没(有) đứng trước động từ.",
      },
    ],
    commonErrorsVi:
      "Người Việt dịch từng chữ 'tìm thấy chìa khóa' thành '找钥匙到' (sai!). Bắt buộc ghép liền động từ + kết quả: '找到钥匙'.",
    exceptionsVi:
      "Khi kết hợp với bổ ngữ khả năng 得/不, chèn 得 hoặc 不 vào giữa động từ và kết quả: 听得懂 (nghe hiểu nổi) / 听不懂 (nghe không hiểu).",
    practiceItem: {
      title: "Ghép bổ ngữ kết quả chuẩn HSK 3",
      prompt: "Chọn câu đúng cho 'Tôi đã tìm thấy hộ chiếu rồi':",
      options: [
        "我找护照到了。",
        "我找了到护照。",
        "我找到护照了。",
        "我到了找护照。",
      ],
      answer: "我找到护照了。",
      explanation: "Động từ 找 và bổ ngữ kết quả 到 phải dính liền nhau ('找到'), sau đó mới đến tân ngữ '护照'.",
    },
    orderIndex: 23,
  },
  {
    id: "gram_zh_hsk4_bujin_erqie",
    languageCode: "zh",
    frameworkId: "hsk_3_0",
    levelCode: "4",
    titleVi: "Cấu trúc tăng tiến 不仅……而且…… (bùjǐn... érqiě...)",
    summaryVi: "Không những... mà còn... Dùng nối 2 vế câu tăng tiến mức độ trong bài viết và nói HSK 4.",
    formula: "Cùng chủ ngữ: S + 不仅 + Vế 1, 而且 + Vế 2 | Khác chủ ngữ: 不仅 + S1 + Vế 1, 而且 + S2 + 也/还 + Vế 2",
    ruleExplanationVi:
      "Cấu trúc 不仅……而且…… giúp câu nói giàu sắc thái lập luận ở trình độ HSK 4. Cần chú ý vị trí chủ ngữ: nếu hai vế cùng một chủ ngữ, 不仅 đứng SAU chủ ngữ; nếu hai vế khác chủ ngữ, 不仅 đứng TRƯỚC chủ ngữ 1.",
    examples: [
      {
        source: "这个软件不仅免费，而且非常好用。(Zhège ruǎnjiàn bùjǐn miǎnfèi, érqiě fēicháng hǎoyòng.)",
        translationVi: "Phần mềm này không những miễn phí mà còn rất dễ dùng.",
        note: "Cùng 1 chủ ngữ '这个软件' nên 不仅 đứng sau chủ ngữ.",
      },
      {
        source: "不仅学生喜欢这位老师，而且家长也很尊重她。(Bùjǐn xuéshēng xǐhuan zhè wèi lǎoshī, érqiě jiāzhǎng yě hěn zūnzhòng tā.)",
        translationVi: "Không chỉ học sinh quý cô giáo này, mà phụ huynh cũng rất kính trọng cô ấy.",
        note: "Hai chủ ngữ khác nhau (学生 vs 家长) nên 不仅 đứng đầu câu.",
      },
    ],
    commonErrorsVi:
      "Đặt 不仅 trước chủ ngữ ngay cả khi hai vế chỉ có một chủ ngữ duy nhất (sai: '不仅他会德语，而且会汉语' → đúng: '他不仅会德语，而且会汉语').",
    exceptionsVi:
      "Trong văn nói thường thay 不仅 bằng 不但 (búdàn) với quy tắc vị trí chủ ngữ tương tự.",
    practiceItem: {
      title: "Vị trí chủ ngữ trong 不仅……而且……",
      prompt: "Chọn câu đúng ngữ pháp HSK 4:",
      options: [
        "不仅她会说德语，而且会说中文。",
        "她不仅会说德语，而且会说中文。",
        "她会不仅说德语，而且会说中文。",
        "不仅会说德语她，而且会说中文。",
      ],
      answer: "她不仅会说德语，而且会说中文。",
      explanation: "Vì hai vế dùng chung một chủ ngữ '她', liên từ '不仅' phải đặt SAU chủ ngữ.",
    },
    orderIndex: 24,
  },
  {
    id: "gram_zh_hsk4_lian_dou",
    languageCode: "zh",
    frameworkId: "hsk_3_0",
    levelCode: "4",
    titleVi: "Cấu trúc nhấn mạnh cực độ 连……都/也…… (lián... dōu/yě...)",
    summaryVi: "Đến cả... cũng... Nhấn mạnh một trường hợp cực đoan để suy ra các trường hợp khác đương nhiên đúng.",
    formula: "Chủ ngữ + 连 + [Đối tượng cực đoan] + 都 / 也 + Vị ngữ",
    ruleExplanationVi:
      "连……都/也…… là cấu trúc nhấn mạnh cực kỳ phổ biến trong khẩu ngữ và đề thi HSK 4. Đối tượng đứng sau 连 thường là điều nhỏ nhất, dễ nhất hoặc bất ngờ nhất.",
    examples: [
      {
        source: "他太忙了，连午饭都没时间吃。(Tā tài máng le, lián wǔfàn dōu méi shíjiān chī.)",
        translationVi: "Anh ấy bận quá, đến cả bữa trưa cũng không có thời gian ăn.",
        note: "Nhấn mạnh mức độ bận rộn qua chi tiết '午饭'.",
      },
      {
        source: "这道题很简单，连小学生都会做。(Zhè dào tí hěn jiǎndān, lián xiǎoxuéshēng dōu huì zuò.)",
        translationVi: "Bài này rất dễ, đến cả học sinh tiểu học cũng biết làm.",
      },
    ],
    commonErrorsVi:
      "Quên dùng 都 hoặc 也 ở vế sau (sai: '连我不知道' → đúng: '连我也不知道').",
    exceptionsVi:
      "Có thể dùng '连 + 一 + Lượng từ + Danh từ + 都/也 + 不/没 + V' để nhấn mạnh phủ định hoàn toàn (ví dụ: 他连一句话也没说 — Anh ấy đến một câu cũng không nói).",
    practiceItem: {
      title: "Hoàn thiện câu nhấn mạnh 连……都/也……",
      prompt: "Điền vào chỗ trống: '这几天太冷了，我 ___ 门 ___ 不想出。'",
      options: ["连 …… 都", "把 …… 都", "被 …… 也", "虽然 …… 但是"],
      answer: "连 …… 都",
      explanation: "Cấu trúc '连 + 门 + 都 + 不想出' nhấn mạnh: đến cả ra khỏi cửa cũng chẳng muốn.",
    },
    orderIndex: 25,
  },
  {
    id: "gram_zh_tocfl_b_jishi_ye",
    languageCode: "zh",
    frameworkId: "tocfl",
    levelCode: "Band B (Level 3-4)",
    titleVi: "Cấu trúc nhượng bộ giả định 即使……也…… (jíshǐ... yě...)",
    summaryVi: "Cho dù / Ngay cả khi (giả định)... cũng vẫn... Phân biệt rõ với 虽然……但是…… (sự thật đã xảy ra).",
    formula: "即使 + [Tình huống giả định / cực đoan], Chủ ngữ + 也 + [Kết quả không đổi]",
    ruleExplanationVi:
      "Trong đề đọc hiểu TOCFL Band B Đài Loan và HSK 4–5, cần phân biệt chặt: 虽然……但是…… dùng cho sự thật ĐÃ/ĐANG xảy ra; còn 即使……也…… (hoặc 就算……也……) dùng cho tình huống GIẢ ĐỊNH hoặc chưa xảy ra, nhấn mạnh ý chí/kết luận không thay đổi.",
    examples: [
      {
        source: "即使遇到困難，我們也不能輕易放棄。(Jíshǐ yùdào kùnnán, wǒmen yě bù néng qīngyì fàngqì.)",
        translationVi: "Cho dù gặp khó khăn, chúng ta cũng không thể dễ dàng bỏ cuộc.",
        note: "Vế 1 là giả định, vế 2 bắt buộc phối hợp với 也.",
      },
      {
        source: "即使明天下大雨，這場音樂會也會照常舉行。(Jíshǐ míngtiān xià dàyǔ, zhè chǎng yīnyuèhuì yě huì zhàocháng jǔxíng.)",
        translationVi: "Cho dù ngày mai trời mưa to, buổi hòa nhạc này cũng vẫn diễn ra như thường lệ.",
      },
    ],
    commonErrorsVi:
      "Ghép sai 即使 với 但是 (sai: '即使下雨，但是我去' → đúng: '即使下雨，我也去').",
    exceptionsVi:
      "Trong khẩu ngữ Đài Loan thường gặp dạng tương đương '就算……也……' (jiùsuàn... yě...) hoặc '哪怕……也……'.",
    practiceItem: {
      title: "Phân biệt 即使……也…… và 虽然……但是……",
      prompt: "Chọn cặp liên từ đúng: '___ 工作再忙，每天 ___ 要抽空複習二十分鐘。'",
      options: ["即使 …… 也", "雖然 …… 也", "因為 …… 所以", "既然 …… 但是"],
      answer: "即使 …… 也",
      explanation: "Nhượng bộ giả định dùng cặp cố định '即使 …… 也 ……'.",
    },
    orderIndex: 26,
  },
];
