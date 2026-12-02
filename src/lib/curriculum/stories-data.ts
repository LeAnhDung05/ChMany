import type { LanguageCode } from "@/types";

export interface StoryVocabNote {
  id: string;
  word: string;
  traditional?: string;
  pronunciation: string;
  meaningVi: string;
  partOfSpeech: string;
  grammarNoteVi?: string;
  vocabularyItemId?: string;
}

export interface StorySentence {
  id: string;
  text: string;
  traditional?: string;
  pinyin?: string;
  translationVi: string;
  highlightWords?: string[];
}

export interface StoryQuizQuestion {
  id: string;
  promptVi: string;
  options: string[];
  correctAnswer: string;
  explanationVi: string;
}

export interface BilingualStory {
  id: string;
  languageCode: LanguageCode;
  frameworkId: "cefr" | "hsk_legacy" | "hsk_3_0" | "tocfl";
  levelCode: string;
  topicVi: string;
  titleSource: string;
  titleTraditional?: string;
  titleVi: string;
  estimatedMinutes: number;
  summaryVi: string;
  sentences: StorySentence[];
  vocabulary: StoryVocabNote[];
  grammarHighlightsVi: { title: string; formula: string; explanationVi: string }[];
  quiz: StoryQuizQuestion[];
}

export const BILINGUAL_STORIES: BilingualStory[] = [
  {
    id: "story_de_a1_berlin_morning",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "A1",
    topicVi: "Đời sống hàng ngày",
    titleSource: "Ein ruhiger Morgen in Berlin",
    titleVi: "Một buổi sáng yên bình ở Berlin",
    estimatedMinutes: 5,
    summaryVi:
      "Theo chân Minh trong buổi sáng đi học tiếng Đức tại Berlin: mua bánh mì ở tiệm bánh, đi tàu điện ngầm và chào hỏi bạn cùng lớp.",
    sentences: [
      {
        id: "s1",
        text: "Es ist sieben Uhr morgens in Berlin.",
        translationVi: "Bây giờ là bảy giờ sáng ở Berlin.",
        highlightWords: ["morgens"],
      },
      {
        id: "s2",
        text: "Minh steht früh auf und trinkt eine Tasse Kaffee.",
        translationVi: "Minh thức dậy sớm và uống một tách cà phê.",
        highlightWords: ["steht", "Kaffee"],
      },
      {
        id: "s3",
        text: "Auf dem Weg zur Sprachschule kauft er ein frisches Brötchen beim Bäcker.",
        translationVi: "Trên đường đến trường ngôn ngữ, anh ấy mua một chiếc bánh mì tươi ở tiệm bánh.",
        highlightWords: ["Sprachschule", "Brötchen", "Bäcker"],
      },
      {
        id: "s4",
        text: "Dann fährt er mit der U-Bahn direkt zum Alexanderplatz.",
        translationVi: "Sau đó anh ấy đi tàu điện ngầm thẳng đến quảng trường Alexanderplatz.",
        highlightWords: ["U-Bahn"],
      },
      {
        id: "s5",
        text: "Im Kurs begrüßt er seine Lehrerin: 'Guten Morgen, Frau Weber!'",
        translationVi: "Trong lớp học, anh ấy chào cô giáo: 'Chào buổi sáng, cô Weber!'",
        highlightWords: ["Lehrerin"],
      },
    ],
    vocabulary: [
      {
        id: "sv_de_1",
        word: "das Brötchen",
        pronunciation: "/ˈbʁøːtçən/",
        meaningVi: "bánh mì nhỏ (ổ tròn)",
        partOfSpeech: "Danh từ (das)",
        grammarNoteVi: "Đuôi '-chen' luôn mang giống trung (das), số nhiều giữ nguyên: die Brötchen.",
        vocabularyItemId: "vocab_de_005",
      },
      {
        id: "sv_de_2",
        word: "die Sprachschule",
        pronunciation: "/ˈʃpʁaːxˌʃuːlə/",
        meaningVi: "trường dạy ngoại ngữ",
        partOfSpeech: "Danh từ ghép (die)",
        grammarNoteVi: "Danh từ ghép lấy giống theo từ cuối cùng: die Schule → die Sprachschule.",
      },
      {
        id: "sv_de_3",
        word: "die U-Bahn",
        pronunciation: "/ˈuːbaːn/",
        meaningVi: "tàu điện ngầm",
        partOfSpeech: "Danh từ (die)",
        grammarNoteVi: "Đi sau giới từ 'mit' chia cách Dativ: 'mit der U-Bahn'.",
      },
      {
        id: "sv_de_4",
        word: "aufstehen",
        pronunciation: "/ˈaʊ̯fˌʃteːən/",
        meaningVi: "thức dậy (động từ tách)",
        partOfSpeech: "Động từ tách",
        grammarNoteVi: "Trong câu hiện tại, tiền tố 'auf' tách ra cuối câu: Minh steht früh auf.",
      },
    ],
    grammarHighlightsVi: [
      {
        title: "Động từ tách (Trennbare Verben)",
        formula: "Chủ ngữ + gốc động từ (V2) + ... + tiền tố (cuối câu)",
        explanationVi: "Động từ 'aufstehen' tách thành 'steht ... auf' trong câu 'Minh steht früh auf'.",
      },
      {
        title: "Giới từ 'mit' + Cách Dativ",
        formula: "mit + der (die → der) / dem (der, das → dem)",
        explanationVi: "'die U-Bahn' sau giới từ 'mit' chuyển thành 'mit der U-Bahn' (bằng tàu điện ngầm).",
      },
    ],
    quiz: [
      {
        id: "sq_de_1",
        promptVi: "Minh mua món gì trên đường đến trường ngôn ngữ?",
        options: ["Một chiếc bánh mì tươi (ein frisches Brötchen)", "Một tờ báo Đức", "Một chiếc vé máy bay", "Một quyển từ điển"],
        correctAnswer: "Một chiếc bánh mì tươi (ein frisches Brötchen)",
        explanationVi: "Câu 3 ghi rõ: 'kauft er ein frisches Brötchen beim Bäcker'.",
      },
      {
        id: "sq_de_2",
        promptVi: "Minh di chuyển tới Alexanderplatz bằng phương tiện nào?",
        options: ["Tàu điện ngầm (U-Bahn)", "Xe đạp (Fahrrad)", "Ô tô riêng (Auto)", "Đi bộ (zu Fuß)"],
        correctAnswer: "Tàu điện ngầm (U-Bahn)",
        explanationVi: "Câu 4 nêu: 'Dann fährt er mit der U-Bahn direkt zum Alexanderplatz.'",
      },
    ],
  },
  {
    id: "story_de_a2_doctor",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "A2",
    topicVi: "Sức khỏe & Cuộc hẹn",
    titleSource: "Ein Termin beim Hausarzt",
    titleVi: "Cuộc hẹn tại phòng khám bác sĩ gia đình",
    estimatedMinutes: 6,
    summaryVi:
      "Luyện mẫu câu mô tả triệu chứng cảm cúm, mang thẻ bảo hiểm y tế và xin giấy nghỉ ốm (Krankschreibung) tại Đức.",
    sentences: [
      {
        id: "s1",
        text: "Seit gestern hat Linh starke Halsschmerzen und leichtes Fieber.",
        translationVi: "Từ hôm qua Linh bị đau họng nặng và sốt nhẹ.",
        highlightWords: ["Halsschmerzen", "Fieber"],
      },
      {
        id: "s2",
        text: "Deshalb ruft sie morgens sofort in der Arztpraxis an.",
        translationVi: "Vì vậy buổi sáng cô ấy gọi điện ngay đến phòng khám bác sĩ.",
        highlightWords: ["Deshalb", "Arztpraxis"],
      },
      {
        id: "s3",
        text: "Die Sprechstundenhilfe gibt ihr einen Termin um 11:00 Uhr.",
        translationVi: "Trợ lý phòng khám sắp xếp cho cô ấy một lịch hẹn lúc 11 giờ.",
        highlightWords: ["Termin"],
      },
      {
        id: "s4",
        text: "Linh vergisst ihre Versichertenkarte nicht und nimmt sie mit.",
        translationVi: "Linh không quên thẻ bảo hiểm y tế và mang theo bên mình.",
        highlightWords: ["Versichertenkarte"],
      },
      {
        id: "s5",
        text: "Der Arzt untersucht sie und schreibt sie für drei Tage krank.",
        translationVi: "Bác sĩ khám cho cô ấy và kê giấy nghỉ ốm ba ngày.",
        highlightWords: ["untersucht", "krank"],
      },
    ],
    vocabulary: [
      {
        id: "sv_de_a2_1",
        word: "die Halsschmerzen",
        pronunciation: "/ˈhalsˌʃmɛʁt͡sn̩/",
        meaningVi: "đau họng (luôn dùng số nhiều)",
        partOfSpeech: "Danh từ (Pl.)",
        grammarNoteVi: "Cấu trúc ghép: Bộ phận cơ thể + Schmerzen (Kopfschmerzen = đau đầu, Bauchschmerzen = đau bụng).",
      },
      {
        id: "sv_de_a2_2",
        word: "die Versichertenkarte",
        pronunciation: "/fɛɐ̯ˈzɪçɐtn̩ˌkaʁtə/",
        meaningVi: "thẻ bảo hiểm y tế (eGK tại Đức)",
        partOfSpeech: "Danh từ (die)",
        grammarNoteVi: "Vật bắt buộc phải xuất trình mỗi khi đi khám bệnh tại Đức.",
      },
      {
        id: "sv_de_a2_3",
        word: "krankschreiben",
        pronunciation: "/ˈkʁaŋkˌʃʁaɪ̯bn̩/",
        meaningVi: "cấp giấy chứng nhận nghỉ ốm",
        partOfSpeech: "Động từ tách",
        grammarNoteVi: "Động từ tách: Der Arzt schreibt mich krank (Bác sĩ cấp giấy nghỉ ốm cho tôi).",
      },
    ],
    grammarHighlightsVi: [
      {
        title: "Trạng từ liên kết 'Deshalb' (Vì vậy)",
        formula: "Deshalb (Pos 1) + Động từ (Pos 2) + Chủ ngữ",
        explanationVi: "'Deshalb' chiếm vị trí số 1, bắt buộc đảo động từ lên vị trí số 2: 'Deshalb ruft sie... an'.",
      },
    ],
    quiz: [
      {
        id: "sq_de_a2_1",
        promptVi: "Linh cần mang theo giấy tờ quan trọng nào khi đến phòng khám?",
        options: ["Thẻ bảo hiểm y tế (Versichertenkarte)", "Hộ chiếu nước ngoài", "Bằng lái xe", "Hợp đồng thuê nhà"],
        correctAnswer: "Thẻ bảo hiểm y tế (Versichertenkarte)",
        explanationVi: "Câu 4 ghi: 'Linh vergisst ihre Versichertenkarte nicht und nimmt sie mit.'",
      },
    ],
  },
  {
    id: "story_de_b1_ausbildung",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "B1",
    topicVi: "Du học nghề & Công việc",
    titleSource: "Das erste Vorstellungsgespräch in Hamburg",
    titleVi: "Buổi phỏng vấn du học nghề đầu tiên ở Hamburg",
    estimatedMinutes: 7,
    summaryVi:
      "Nam chuẩn bị cho cuộc phỏng vấn vị trí học nghề điều dưỡng (Pflegefachmann) tại Hamburg với mệnh đề phụ 'weil' và cấu trúc 'um ... zu'.",
    sentences: [
      {
        id: "s1",
        text: "Nam ist heute sehr nervös, weil er um zehn Uhr ein Vorstellungsgespräch hat.",
        translationVi: "Hôm nay Nam rất hồi hộp vì lúc mười giờ anh ấy có buổi phỏng vấn xin việc.",
        highlightWords: ["Vorstellungsgespräch", "weil"],
      },
      {
        id: "s2",
        text: "Er zieht ein sauberes Hemd an, um einen professionellen Eindruck zu machen.",
        translationVi: "Anh ấy mặc một chiếc áo sơ mi gọn gàng để tạo ấn tượng chuyên nghiệp.",
        highlightWords: ["Eindruck", "um"],
      },
      {
        id: "s3",
        text: "Die Personalchefin fragt ihn, warum er eine Ausbildung in der Pflege machen möchte.",
        translationVi: "Trưởng phòng nhân sự hỏi anh ấy tại sao lại muốn học nghề trong ngành điều dưỡng.",
        highlightWords: ["Personalchefin", "Ausbildung"],
      },
      {
        id: "s4",
        text: "Nam antwortet ruhig, dass er gerne mit Menschen arbeitet und zuverlässig ist.",
        translationVi: "Nam trả lời bình tĩnh rằng anh ấy thích làm việc với con người và rất đáng tin cậy.",
        highlightWords: ["zuverlässig"],
      },
    ],
    vocabulary: [
      {
        id: "sv_de_b1_1",
        word: "das Vorstellungsgespräch",
        pronunciation: "/ˈfoːɐ̯ʃtɛlʊŋsɡəˌʃpʁɛːç/",
        meaningVi: "buổi phỏng vấn xin việc / học nghề",
        partOfSpeech: "Danh từ (das)",
        grammarNoteVi: "Từ khóa xuất hiện thường xuyên trong đề thi Goethe/telc B1.",
      },
      {
        id: "sv_de_b1_2",
        word: "zuverlässig",
        pronunciation: "/ˈt͡suːfɛɐ̯ˌlɛsɪç/",
        meaningVi: "đáng tin cậy, có trách nhiệm",
        partOfSpeech: "Tính từ",
        grammarNoteVi: "Tính từ điểm cộng cực mạnh khi mô tả điểm mạnh bản thân trong phỏng vấn Đức.",
      },
    ],
    grammarHighlightsVi: [
      {
        title: "Cấu trúc chỉ mục đích 'um ... zu + Infinitiv'",
        formula: "Mệnh đề chính, + um + ... + zu + Động từ nguyên mẫu",
        explanationVi: "Dùng khi hai vế có cùng chủ ngữ: 'um einen professionellen Eindruck zu machen' (để tạo ấn tượng chuyên nghiệp).",
      },
    ],
    quiz: [
      {
        id: "sq_de_b1_1",
        promptVi: "Nam nêu ra hai phẩm chất/lý do nào khi trả lời trưởng phòng nhân sự?",
        options: [
          "Thích làm việc với con người và đáng tin cậy",
          "Muốn có lương cao và ít giờ làm",
          "Thích sống gần biển và đi du lịch",
          "Muốn chuyển sang ngành công nghệ",
        ],
        correctAnswer: "Thích làm việc với con người và đáng tin cậy",
        explanationVi: "Câu 4: 'dass er gerne mit Menschen arbeitet und zuverlässig ist'.",
      },
    ],
  },
  {
    id: "story_zh_hsk1_beijing",
    languageCode: "zh",
    frameworkId: "hsk_legacy",
    levelCode: "HSK 1",
    topicVi: "Du lịch & Giao tiếp",
    titleSource: "北京的第一天",
    titleTraditional: "北京的第一天",
    titleVi: "Ngày đầu tiên ở Bắc Kinh",
    estimatedMinutes: 5,
    summaryVi:
      "Câu chuyện ngắn HSK 1 dùng toàn bộ từ vựng cốt lõi về chào hỏi, thời tiết, ăn uống và hỏi đường bằng câu ngắn rõ ràng.",
    sentences: [
      {
        id: "s1",
        text: "今天是我来北京的第一天。",
        traditional: "今天是我來北京的第一天。",
        pinyin: "Jīntiān shì wǒ lái Běijīng de dì yī tiān.",
        translationVi: "Hôm nay là ngày đầu tiên tôi đến Bắc Kinh.",
        highlightWords: ["今天", "北京"],
      },
      {
        id: "s2",
        text: "北京的天气很好，不冷也不热。",
        traditional: "北京的天氣很好，不冷也不熱。",
        pinyin: "Běijīng de tiānqì hěn hǎo, bù lěng yě bú rè.",
        translationVi: "Thời tiết Bắc Kinh rất đẹp, không lạnh cũng không nóng.",
        highlightWords: ["天气", "冷", "热"],
      },
      {
        id: "s3",
        text: "中午我和中国朋友在饭店吃午饭。",
        traditional: "中午我和中國朋友在飯店吃午飯。",
        pinyin: "Zhōngwǔ wǒ hé Zhōngguó péngyou zài fàndiàn chī wǔfàn.",
        translationVi: "Buổi trưa tôi và bạn Trung Quốc ăn cơm trưa ở nhà hàng.",
        highlightWords: ["朋友", "饭店"],
      },
      {
        id: "s4",
        text: "中国菜很好吃，我也很喜欢喝茶。",
        traditional: "中國菜很好吃，我也很喜歡喝茶。",
        pinyin: "Zhōngguó cài hěn hǎochī, wǒ yě hěn xǐhuan hē chá.",
        translationVi: "Món ăn Trung Quốc rất ngon, tôi cũng rất thích uống trà.",
        highlightWords: ["好吃", "喜欢", "喝茶"],
      },
      {
        id: "s5",
        text: "今天我非常高兴！",
        traditional: "今天我非常高興！",
        pinyin: "Jīntiān wǒ fēicháng gāoxìng!",
        translationVi: "Hôm nay tôi vô cùng vui vẻ!",
        highlightWords: ["高兴"],
      },
    ],
    vocabulary: [
      {
        id: "sv_zh_1",
        word: "天气",
        traditional: "天氣",
        pronunciation: "tiānqì",
        meaningVi: "thời tiết",
        partOfSpeech: "Danh từ",
        grammarNoteVi: "Đi kèm tính từ qua 很: 天气很好 (thời tiết rất đẹp).",
      },
      {
        id: "sv_zh_2",
        word: "饭店",
        traditional: "飯店",
        pronunciation: "fàndiàn",
        meaningVi: "nhà hàng / khách sạn",
        partOfSpeech: "Danh từ",
        grammarNoteVi: "Đặt sau '在' đứng trước động từ: 在饭店吃午饭.",
      },
      {
        id: "sv_zh_3",
        word: "好吃",
        traditional: "好吃",
        pronunciation: "hǎochī",
        meaningVi: "ngon miệng (đồ ăn)",
        partOfSpeech: "Tính từ",
        grammarNoteVi: "Tương tự: 好喝 (hǎohē) = ngon (dùng cho đồ uống).",
      },
      {
        id: "sv_zh_4",
        word: "高兴",
        traditional: "高興",
        pronunciation: "gāoxìng",
        meaningVi: "vui vẻ, phấn khởi",
        partOfSpeech: "Tính từ",
        grammarNoteVi: "Rất hay đi với 很 hoặc 非常 (vô cùng).",
      },
    ],
    grammarHighlightsVi: [
      {
        title: "Cấu trúc '不 A 也不 B' (Không A cũng không B)",
        formula: "不 + Tính từ 1 + 也不 + Tính từ 2",
        explanationVi: "Ví dụ: 不冷也不热 (không lạnh cũng không nóng). Lưu ý '不' trước '热' (Thanh 4) đọc biến điệu thành 'bú'.",
      },
    ],
    quiz: [
      {
        id: "sq_zh_1",
        promptVi: "Thời tiết Bắc Kinh hôm nay trong câu chuyện như thế nào?",
        options: ["Rất đẹp, không lạnh cũng không nóng", "Rất lạnh và có tuyết", "Rất nóng và mưa to", "Nhiều gió và rét"],
        correctAnswer: "Rất đẹp, không lạnh cũng không nóng",
        explanationVi: "Câu 2: '北京的天气很好，不冷也不热。'",
      },
    ],
  },
  {
    id: "story_zh_hsk2_transport",
    languageCode: "zh",
    frameworkId: "hsk_legacy",
    levelCode: "HSK 2",
    topicVi: "Đi lại & Cuối tuần",
    titleSource: "周末去书店",
    titleTraditional: "週末去書店",
    titleVi: "Cuối tuần đi hiệu sách",
    estimatedMinutes: 6,
    summaryVi:
      "Thực hành câu so sánh '比', cách nói phương tiện giao tiếp '坐地铁' và trợ từ hoàn thành '了' ở trình độ HSK 2.",
    sentences: [
      {
        id: "s1",
        text: "星期六上午，我和妹妹一起坐地铁去市中心的书店。",
        traditional: "星期六上午，我和妹妹一起坐地鐵去市中心的書店。",
        pinyin: "Xīngqīliù shàngwǔ, wǒ hé mèimei yìqǐ zuò dìtiě qù shìzhōngxīn de shūdiàn.",
        translationVi: "Sáng thứ Bảy, tôi và em gái cùng đi tàu điện ngầm đến hiệu sách trung tâm thành phố.",
        highlightWords: ["坐地铁", "书店"],
      },
      {
        id: "s2",
        text: "坐地铁比坐公共汽车快多了。",
        traditional: "坐地鐵比坐公共汽車快多了。",
        pinyin: "Zuò dìtiě bǐ zuò gōnggòng qìchē kuài duō le.",
        translationVi: "Đi tàu điện ngầm nhanh hơn đi xe buýt nhiều lắm.",
        highlightWords: ["比", "快多了"],
      },
      {
        id: "s3",
        text: "书店里有很多中文书，我买了一本故事书。",
        traditional: "書店裡有很多中文書，我買了一本故事書。",
        pinyin: "Shūdiàn lǐ yǒu hěn duō Zhōngwén shū, wǒ mǎi le yì běn gùshishū.",
        translationVi: "Trong hiệu sách có rất nhiều sách tiếng Trung, tôi đã mua một cuốn sách truyện.",
        highlightWords: ["一本", "故事书"],
      },
      {
        id: "s4",
        text: "买完书以后，我们在旁边的咖啡馆休息了一会儿。",
        traditional: "買完書以後，我們在旁邊的咖啡館休息了一會兒。",
        pinyin: "Mǎi wán shū yǐhòu, wǒmen zài pángbiān de kāfēiguǎn xiūxi le yíhuìr.",
        translationVi: "Sau khi mua sách xong, chúng tôi nghỉ ngơi một lát ở quán cà phê bên cạnh.",
        highlightWords: ["以后", "一会儿"],
      },
    ],
    vocabulary: [
      {
        id: "sv_zh_2_1",
        word: "地铁",
        traditional: "地鐵",
        pronunciation: "dìtiě",
        meaningVi: "tàu điện ngầm (Đại Lục; Đài Loan gọi là 捷運 jiéyùn)",
        partOfSpeech: "Danh từ",
        grammarNoteVi: "Đi tàu/xe dùng động từ 坐 (zuò): 坐地铁, 坐公共汽车.",
      },
      {
        id: "sv_zh_2_2",
        word: "一会儿",
        traditional: "一會兒",
        pronunciation: "yíhuìr",
        meaningVi: "một lát, một chốc",
        partOfSpeech: "Danh từ thời lượng",
        grammarNoteVi: "Đứng sau động từ: 休息了一会儿 (nghỉ ngơi một lát).",
      },
    ],
    grammarHighlightsVi: [
      {
        title: "Câu so sánh chữ 比 nhấn mạnh mức độ",
        formula: "A + 比 + B + Tính từ + 多了",
        explanationVi: "Thêm '多了' sau tính từ mang nghĩa 'hơn nhiều lắm': 坐地铁比坐公共汽车快多了.",
      },
    ],
    quiz: [
      {
        id: "sq_zh_2_1",
        promptVi: "Tại sao hai chị em chọn đi tàu điện ngầm thay vì xe buýt?",
        options: ["Vì đi tàu điện ngầm nhanh hơn nhiều", "Vì tàu điện ngầm miễn phí", "Vì trời đang có bão", "Vì gần nhà không có bến xe"],
        correctAnswer: "Vì đi tàu điện ngầm nhanh hơn nhiều",
        explanationVi: "Câu 2 nêu: '坐地铁比坐公共汽车快多了。'",
      },
    ],
  },
  {
    id: "story_zh_tocfl_taipei",
    languageCode: "zh",
    frameworkId: "tocfl",
    levelCode: "TOCFL Band A",
    topicVi: "Đời sống Đài Loan (Phồn thể)",
    titleSource: "台北的週末咖啡館",
    titleTraditional: "台北的週末咖啡館",
    titleVi: "Quán cà phê cuối tuần ở Đài Bắc (Chữ Phồn thể)",
    estimatedMinutes: 6,
    summaryVi:
      "Truyện song ngữ chuyên biệt chuẩn TOCFL Đài Loan sử dụng chữ Phồn thể và từ vựng thực tế tại Đài Bắc (捷運, 珍珠奶茶, 便宜).",
    sentences: [
      {
        id: "s1",
        text: "我現在在台灣的大學讀書，每個週末都很喜歡去逛街。",
        traditional: "我現在在台灣的大學讀書，每個週末都很喜歡去逛街。",
        pinyin: "Wǒ xiànzài zài Táiwān de dàxué dúshū, měi gè zhōumò dōu hěn xǐhuan qù guàngjiē.",
        translationVi: "Hiện tại tôi đang học đại học tại Đài Loan, mỗi cuối tuần đều rất thích đi dạo phố.",
        highlightWords: ["台灣", "週末", "逛街"],
      },
      {
        id: "s2",
        text: "今天下午我搭捷運去淡水看海。",
        traditional: "今天下午我搭捷運去淡水看海。",
        pinyin: "Jīntiān xiàwǔ wǒ dā jiéyùn qù Dànshuǐ kàn hǎi.",
        translationVi: "Chiều nay tôi bắt tàu điện MRT đi Đạm Thủy ngắm biển.",
        highlightWords: ["搭捷運", "淡水"],
      },
      {
        id: "s3",
        text: "我點了一杯半糖去冰的珍珠奶茶，味道非常好喝！",
        traditional: "我點了一杯半糖去冰的珍珠奶茶，味道非常好喝！",
        pinyin: "Wǒ diǎn le yì bēi bàntáng qùbīng de zhēnzhū nǎichá, wèidào fēicháng hǎohē!",
        translationVi: "Tôi gọi một ly trà sữa trân châu nửa đường không đá, hương vị cực kỳ ngon!",
        highlightWords: ["半糖去冰", "珍珠奶茶"],
      },
    ],
    vocabulary: [
      {
        id: "sv_zh_tc_1",
        word: "捷運",
        traditional: "捷運",
        pronunciation: "jiéyùn",
        meaningVi: "tàu điện ngầm MRT (từ chuẩn tại Đài Loan)",
        partOfSpeech: "Danh từ (TOCFL)",
        grammarNoteVi: "Tại Đài Loan thường dùng động từ 搭 (dā) đi với phương tiện: 搭捷運, 搭公車.",
      },
      {
        id: "sv_zh_tc_2",
        word: "珍珠奶茶",
        traditional: "珍珠奶茶",
        pronunciation: "zhēnzhū nǎichá",
        meaningVi: "trà sữa trân châu",
        partOfSpeech: "Danh từ",
        grammarNoteVi: "Mẫu gọi nước ở Đài Loan: 半糖 (nửa đường), 微糖 (ít đường), 去冰 (không đá).",
      },
    ],
    grammarHighlightsVi: [
      {
        title: "Từ vựng đặc trưng Đài Loan (TOCFL)",
        formula: "搭捷運 (MRT) · 公車 (Xe buýt) · 週末 (Cuối tuần)",
        explanationVi: "Khác với Đại Lục (坐地铁, 公共汽车), tại Đài Loan người bản xứ nói 搭捷運 và 搭公車.",
      },
    ],
    quiz: [
      {
        id: "sq_zh_tc_1",
        promptVi: "Nhân vật gọi ly trà sữa trân châu với yêu cầu đường và đá như thế nào?",
        options: ["Nửa đường, không đá (半糖去冰)", "Ít đường, nhiều đá", "Không đường, ít đá", "Nhiều đường, không đá"],
        correctAnswer: "Nửa đường, không đá (半糖去冰)",
        explanationVi: "Câu 3: '半糖去冰的珍珠奶茶' (bàntáng = nửa đường, qùbīng = không đá).",
      },
    ],
  },
];
