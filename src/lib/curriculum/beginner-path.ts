import type { LanguageCode } from "@/types";

export interface BeginnerExampleItem {
  source: string;
  traditional?: string;
  pronunciation: string;
  meaningVi: string;
  noteVi?: string;
  article?: "der" | "die" | "das";
}

export interface BeginnerQuizItem {
  id: string;
  promptVi: string;
  options: string[];
  correctAnswer: string;
  explanationVi: string;
}

export interface BeginnerStep {
  id: string;
  stepNumber: number;
  languageCode: LanguageCode;
  titleVi: string;
  subtitleVi: string;
  estimatedMinutes: number;
  summaryVi: string;
  keyRulesVi: string[];
  commonMistakeVi: string;
  examples: BeginnerExampleItem[];
  quiz: BeginnerQuizItem[];
  nextCourseLessonId?: string;
}

export const GERMAN_BEGINNER_STEPS: BeginnerStep[] = [
  {
    id: "de_b01_alphabet",
    stepNumber: 1,
    languageCode: "de",
    titleVi: "Bảng chữ cái tiếng Đức & Ký tự đặc biệt",
    subtitleVi: "26 chữ cái Latinh + 4 ký tự đặc trưng Ä, Ö, Ü, ß",
    estimatedMinutes: 6,
    summaryVi:
      "Tiếng Đức sử dụng bảng chữ cái Latinh quen thuộc với người Việt, bổ sung thêm 3 nguyên âm biến âm (Umlaut: ä, ö, ü) và chữ Eszett (ß).",
    keyRulesVi: [
      "ä đọc gần như 'e' mở miệng rộng (ví dụ: Mädchen, Bär).",
      "ö tròn môi như đọc 'ô' nhưng lưỡi đẩy ra vị trí âm 'ê' (ví dụ: schön, öffnen).",
      "ü tròn môi như đọc 'u' nhưng lưỡi đặt ở vị trí âm 'i' (ví dụ: Tür, fünf).",
      "ß (Eszett) luôn đọc là âm 's' mạnh (như 'x' tiếng Việt), chỉ đứng sau nguyên âm dài hoặc nguyên âm đôi (Straße, heiß).",
    ],
    commonMistakeVi:
      "Người Việt hay bỏ dấu hai chấm trên ä/ö/ü khi viết. Trong tiếng Đức, bỏ Umlaut sẽ làm sai hẳn nghĩa (ví dụ: schon = đã rồi, còn schön = đẹp!).",
    examples: [
      { source: "der Apfel / die Äpfel", pronunciation: "/ˈapfl̩/ – /ˈɛpfl̩/", meaningVi: "quả táo / những quả táo", article: "der" },
      { source: "schön", pronunciation: "/ʃøːn/", meaningVi: "đẹp, tuyệt vời" },
      { source: "die Tür", pronunciation: "/tyːɐ̯/", meaningVi: "cánh cửa", article: "die" },
      { source: "die Straße", pronunciation: "/ˈʃtʁaːsə/", meaningVi: "con đường", article: "die" },
    ],
    quiz: [
      {
        id: "de_b01_q1",
        promptVi: "Ký tự 'ß' (Eszett) trong từ 'Straße' được phát âm giống âm nào?",
        options: ["Âm 's' mạnh (như 'x' tiếng Việt)", "Âm 'b' như tiếng Anh", "Âm 'z' rung", "Âm 'p' bật hơi"],
        correctAnswer: "Âm 's' mạnh (như 'x' tiếng Việt)",
        explanationVi: "'ß' (Eszett / scharfes S) luôn đọc là âm /s/ vô thanh, không liên quan đến chữ B.",
      },
      {
        id: "de_b01_q2",
        promptVi: "Từ nào dưới đây có nghĩa là 'đẹp'?",
        options: ["schön", "schon", "schnell", "Schule"],
        correctAnswer: "schön",
        explanationVi: "'schön' (có ö-Umlaut) nghĩa là đẹp; còn 'schon' (không Umlaut) nghĩa là 'đã rồi'.",
      },
    ],
  },
  {
    id: "de_b02_pronunciation",
    stepNumber: 2,
    languageCode: "de",
    titleVi: "Quy tắc phát âm vàng trong tiếng Đức",
    subtitleVi: "Đọc chuẩn 90% từ mới ngay lần đầu nhìn thấy",
    estimatedMinutes: 7,
    summaryVi:
      "Khác với tiếng Anh, tiếng Đức phát âm rất nhất quán theo quy tắc ghép chữ. Chỉ cần nhớ 6 tổ hợp âm dưới đây, bạn có thể đọc chính xác hầu hết từ mới.",
    keyRulesVi: [
      "ei đọc là 'ai' (mein, eins); ngược lại ie đọc là 'i' dài (sieben, Liebe).",
      "eu và äu đều đọc là 'oi' (Deutsch, Häuser).",
      "sch đọc là 's' nặng cong lưỡi (Schule); sp/st ở đầu từ đọc là 's-p' / 's-t' nặng (Sport, Stadt).",
      "w đọc là 'v' (Wasser); v thường đọc là 'ph' (Vater); z luôn đọc là 'ts' (Zeit, Zug).",
    ],
    commonMistakeVi:
      "Rất nhiều người mới hay nhầm cặp 'ei' và 'ie'. Mẹo nhớ: luôn đọc theo chữ cái ĐỨNG SAU (e-i → ai; i-e → i dài).",
    examples: [
      { source: "eins / sieben", pronunciation: "/aɪ̯ns/ – /ˈziːbn̩/", meaningVi: "số 1 / số 7" },
      { source: "Deutsch", pronunciation: "/dɔɪ̯tʃ/", meaningVi: "tiếng Đức" },
      { source: "die Zeit", pronunciation: "/tsaɪ̯t/", meaningVi: "thời gian", article: "die" },
      { source: "das Wasser", pronunciation: "/ˈvasɐ/", meaningVi: "nước uống", article: "das" },
    ],
    quiz: [
      {
        id: "de_b02_q1",
        promptVi: "Tổ hợp 'ie' trong từ 'Liebe' (tình yêu) phát âm như thế nào?",
        options: ["Âm 'i' kéo dài (/iː/)", "Âm 'ai' (/aɪ̯/)", "Âm 'oi' (/ɔɪ̯/)", "Âm 'ê' (/eː/)"],
        correctAnswer: "Âm 'i' kéo dài (/iː/)",
        explanationVi: "'ie' đọc là /iː/ dài (Liebe = Li-bơ); còn 'ei' mới đọc là /aɪ̯/ (mein = mai-n).",
      },
      {
        id: "de_b02_q2",
        promptVi: "Chữ 'z' trong từ 'Zug' (tàu hỏa) được phát âm là:",
        options: ["/ts/ (bật nhẹ 'tx')", "/z/ như tiếng Anh", "/s/ nhẹ", "/k/"],
        correctAnswer: "/ts/ (bật nhẹ 'tx')",
        explanationVi: "Trong tiếng Đức, chữ 'z' luôn phát âm là tổ hợp âm /ts/ (Zug = Tsúc).",
      },
    ],
  },
  {
    id: "de_b03_greetings",
    stepNumber: 3,
    languageCode: "de",
    titleVi: "Chào hỏi & Giao tiếp mở đầu",
    subtitleVi: "Phân biệt thân mật (du) và trang trọng (Sie)",
    estimatedMinutes: 6,
    summaryVi:
      "Người Đức rất coi trọng cách xưng hô lịch sự với người lạ, thầy cô và đồng nghiệp mới (Sie) so với bạn bè, người thân (du).",
    keyRulesVi: [
      "Chào theo buổi: Guten Morgen (sáng), Guten Tag (trưa/chiều), Guten Abend (tối).",
      "Thân mật với bạn bè: Hallo! / Tschüss! (Tạm biệt).",
      "Trang trọng: Auf Wiedersehen! (Hẹn gặp lại).",
      "Hỏi thăm sức khỏe: Wie geht es Ihnen? (lịch sự) / Wie geht's dir? (thân mật).",
    ],
    commonMistakeVi:
      "Dùng 'Tschüss' hoặc 'Wie geht's dir?' với giám khảo thi Goethe hoặc nhân viên hành chính. Hãy dùng 'Auf Wiedersehen' và 'Wie geht es Ihnen?'.",
    examples: [
      { source: "Guten Tag! Wie geht es Ihnen?", pronunciation: "/ˈɡuːtn̩ taːk viː ɡeːt ɛs ˈiːnən/", meaningVi: "Xin chào! Ông/Bà có khỏe không?" },
      { source: "Mir geht es gut, danke.", pronunciation: "/miːɐ̯ ɡeːt ɛs ɡuːt ˈdaŋkə/", meaningVi: "Tôi khỏe, cảm ơn." },
      { source: "Ich heiße Minh.", pronunciation: "/ɪç ˈhaɪ̯sə mɪn/", meaningVi: "Tôi tên là Minh." },
      { source: "Auf Wiedersehen!", pronunciation: "/aʊ̯f ˈviːdɐˌzeːən/", meaningVi: "Tạm biệt (trang trọng)!" },
    ],
    quiz: [
      {
        id: "de_b03_q1",
        promptVi: "Khi gặp bác sĩ hoặc giám khảo vào buổi sáng, bạn nên chào như thế nào?",
        options: ["Guten Morgen!", "Tschüss!", "Gute Nacht!", "Bis bald!"],
        correctAnswer: "Guten Morgen!",
        explanationVi: "'Guten Morgen!' là câu chào buổi sáng chuẩn mực và lịch sự.",
      },
      {
        id: "de_b03_q2",
        promptVi: "Câu nào dùng để hỏi sức khỏe một cách trang trọng?",
        options: ["Wie geht es Ihnen?", "Wie geht's dir?", "Was machst du?", "Wer bist du?"],
        correctAnswer: "Wie geht es Ihnen?",
        explanationVi: "Đại từ 'Ihnen' (dạng Dativ của 'Sie' viết hoa) thể hiện sự trang trọng, lịch sự.",
      },
    ],
  },
  {
    id: "de_b04_pronouns",
    stepNumber: 4,
    languageCode: "de",
    titleVi: "Đại từ nhân xưng (Personalpronomen)",
    subtitleVi: "9 đại từ chủ ngữ cốt lõi phải thuộc lòng",
    estimatedMinutes: 6,
    summaryVi:
      "Mọi câu tiếng Đức đều chia động từ theo đại từ nhân xưng làm chủ ngữ. Đặc biệt lưu ý 3 nghĩa khác nhau của từ 'sie / Sie'.",
    keyRulesVi: [
      "Số ít: ich (tôi), du (bạn), er (anh ấy/giống đực), sie (cô ấy/giống cái), es (nó/giống trung).",
      "Số nhiều: wir (chúng tôi), ihr (các bạn), sie (họ).",
      "Trang trọng: Sie (Ngài/Ông/Bà/Quý vị — LUÔN viết hoa chữ S ở mọi vị trí trong câu!).",
    ],
    commonMistakeVi:
      "Nhầm lẫn giữa 'ihr' (các bạn — thân mật số nhiều) và 'Sie' (Ngài/Quý vị — trang trọng cho cả 1 người lẫn nhiều người).",
    examples: [
      { source: "Ich komme aus Vietnam.", pronunciation: "/ɪç ˈkɔmə aʊ̯s vi̯ɛtˈnam/", meaningVi: "Tôi đến từ Việt Nam." },
      { source: "Woher kommen Sie?", pronunciation: "/voˈheːɐ̯ ˈkɔmən ziː/", meaningVi: "Ông/Bà đến từ đâu ạ?" },
      { source: "Wir lernen Deutsch.", pronunciation: "/viːɐ̯ ˈlɛʁnən dɔɪ̯tʃ/", meaningVi: "Chúng tôi đang học tiếng Đức." },
      { source: "Ihr seid meine Freunde.", pronunciation: "/iːɐ̯ zaɪ̯t ˈmaɪ̯nə ˈfʁɔɪ̯ndə/", meaningVi: "Các bạn là bạn bè của tôi." },
    ],
    quiz: [
      {
        id: "de_b04_q1",
        promptVi: "Đại từ nào luôn phải viết hoa chữ cái đầu dù đứng giữa câu?",
        options: ["Sie (Ngài / Quý vị)", "ich (tôi)", "du (bạn)", "wir (chúng tôi)"],
        correctAnswer: "Sie (Ngài / Quý vị)",
        explanationVi: "Đại từ xưng hô trang trọng 'Sie' luôn viết hoa chữ S để phân biệt với 'sie' (cô ấy / họ).",
      },
      {
        id: "de_b04_q2",
        promptVi: "Để xưng hô với một nhóm 3 người bạn thân, bạn dùng đại từ nào?",
        options: ["ihr", "du", "er", "es"],
        correctAnswer: "ihr",
        explanationVi: "'ihr' là dạng số nhiều của 'du', dùng cho nhóm nhiều người thân mật.",
      },
    ],
  },
  {
    id: "de_b05_articles",
    stepNumber: 5,
    languageCode: "de",
    titleVi: "Quán từ xác định: der, die, das",
    subtitleVi: "Hệ thống 3 giống danh từ & Mã màu ghi nhớ",
    estimatedMinutes: 8,
    summaryVi:
      "Mỗi danh từ tiếng Đức đều viết hoa chữ cái đầu và mang 1 trong 3 giống: Đực (der - Xanh dương), Cái (die - Đỏ/Hồng), Trung (das - Xanh lá).",
    keyRulesVi: [
      "der = Giống đực (Maskulin): der Tisch (cái bàn), der Mann (người đàn ông).",
      "die = Giống cái (Feminin) & MỌI danh từ số nhiều: die Lampe (cái đèn), die Bücher (những cuốn sách).",
      "das = Giống trung (Neutrum): das Buch (cuốn sách), das Haus (ngôi nhà).",
      "Quán từ không xác định (một): ein (cho der & das), eine (cho die).",
    ],
    commonMistakeVi:
      "Chỉ học từ 'Tisch = cái bàn' mà quên học 'der Tisch'. Luôn học danh từ KÈM quán từ và màu sắc ngay từ ngày đầu!",
    examples: [
      { source: "der Tisch / ein Tisch", pronunciation: "/deːɐ̯ tɪʃ/", meaningVi: "cái bàn (giống đực)", article: "der" },
      { source: "die Tasche / eine Tasche", pronunciation: "/diː ˈtaʃə/", meaningVi: "cái túi xách (giống cái)", article: "die" },
      { source: "das Buch / ein Buch", pronunciation: "/das buːx/", meaningVi: "cuốn sách (giống trung)", article: "das" },
      { source: "die Bücher", pronunciation: "/diː ˈbyːçɐ/", meaningVi: "những cuốn sách (số nhiều luôn dùng die)", article: "die" },
    ],
    quiz: [
      {
        id: "de_b05_q1",
        promptVi: "Quán từ xác định của danh từ 'Buch' (cuốn sách) ở số ít là gì?",
        options: ["das Buch", "der Buch", "die Buch", "ein Buch"],
        correctAnswer: "das Buch",
        explanationVi: "'Buch' thuộc giống trung nên đi với quán từ xác định 'das'.",
      },
      {
        id: "de_b05_q2",
        promptVi: "Mọi danh từ số nhiều ở cách Chủ ngữ (Nominativ) đều dùng quán từ nào?",
        options: ["die", "der", "das", "ein"],
        correctAnswer: "die",
        explanationVi: "Bất kể số ít là der, die hay das, khi chuyển sang số nhiều ở Nominativ đều dùng 'die'.",
      },
    ],
  },
  {
    id: "de_b06_gender_plural",
    stepNumber: 6,
    languageCode: "de",
    titleVi: "Quy luật đoán giống danh từ & Số nhiều",
    subtitleVi: "Nhận diện nhanh giống danh từ qua đuôi từ",
    estimatedMinutes: 7,
    summaryVi:
      "Dù giống danh từ cần học thuộc, hơn 70% danh từ tiếng Đức có thể đoán chính xác nhờ hậu tố (đuôi từ) và nhóm ý nghĩa.",
    keyRulesVi: [
      "Luôn là 'die' (Giống cái): đuôi -ung (Wohnung), -heit/-keit (Freiheit), -schaft (Freundschaft), -tion (Station), -in (Lehrerin).",
      "Luôn là 'das' (Giống trung): đuôi -chen/-lein (Mädchen, Brötchen), -ment (Dokument), -um (Zentrum).",
      "Thường là 'der' (Giống đực): ngày trong tuần (der Montag), tháng, mùa, đuôi -er chỉ người/máy móc (der Lehrer, der Drucker).",
    ],
    commonMistakeVi:
      "Tưởng 'Mädchen' (cô gái) là 'die'. Vì có đuôi thu nhỏ '-chen', 'das Mädchen' luôn là giống trung!",
    examples: [
      { source: "die Wohnung → die Wohnungen", pronunciation: "/ˈvoːnʊŋ/", meaningVi: "căn hộ (đuôi -ung luôn là die)", article: "die" },
      { source: "das Brötchen → die Brötchen", pronunciation: "/ˈbʁøːtçən/", meaningVi: "bánh mì nhỏ (đuôi -chen luôn là das)", article: "das" },
      { source: "der Lehrer → die Lehrer", pronunciation: "/ˈleːʁɐ/", meaningVi: "thầy giáo (nam)", article: "der" },
      { source: "die Lehrerin → die Lehrerinnen", pronunciation: "/ˈleːʁəʁɪn/", meaningVi: "cô giáo (đuôi -in luôn là die)", article: "die" },
    ],
    quiz: [
      {
        id: "de_b06_q1",
        promptVi: "Danh từ 'Zeitung' (tờ báo) có đuôi '-ung', vậy nó thuộc giống nào?",
        options: ["die Zeitung (Giống cái)", "der Zeitung (Giống đực)", "das Zeitung (Giống trung)", "Không có quán từ"],
        correctAnswer: "die Zeitung (Giống cái)",
        explanationVi: "100% danh từ kết thúc bằng '-ung' đều là giống cái (die).",
      },
      {
        id: "de_b06_q2",
        promptVi: "Quán từ đúng của 'Mädchen' (cô bé/cô gái) là gì?",
        options: ["das Mädchen", "die Mädchen", "der Mädchen", "den Mädchen"],
        correctAnswer: "das Mädchen",
        explanationVi: "Mọi danh từ kết thúc bằng hậu tố '-chen' đều là giống trung (das).",
      },
    ],
  },
  {
    id: "de_b07_basic_verbs",
    stepNumber: 7,
    languageCode: "de",
    titleVi: "3 Động từ nền tảng: sein, haben, werden",
    subtitleVi: "Ba trụ cột dùng trong 60% câu giao tiếp",
    estimatedMinutes: 7,
    summaryVi:
      "Trước khi học hàng trăm động từ khác, bạn cần nắm vững cách chia bất quy tắc của 'sein' (thì/là/ở) và 'haben' (có).",
    keyRulesVi: [
      "sein (là/ở): ich bin, du bist, er/sie/es ist, wir sind, ihr seid, sie/Sie sind.",
      "haben (có): ich habe, du hast, er/sie/es hat, wir haben, ihr habt, sie/Sie haben.",
      "Dùng 'sein' cho tên, tuổi, nghề nghiệp, tính từ (Ich bin Student). Dùng 'haben' cho sở hữu (Ich habe Zeit).",
    ],
    commonMistakeVi:
      "Nói tuổi bằng 'haben' như tiếng Pháp/Tây Ban Nha. Tiếng Đức nói tuổi bằng 'sein': Ich bin 20 Jahre alt.",
    examples: [
      { source: "Ich bin 22 Jahre alt.", pronunciation: "/ɪç bɪn tsvaɪ̯ʊntˈtsvant͡sɪç ˈjaːʁə alt/", meaningVi: "Tôi 22 tuổi." },
      { source: "Er ist Arzt von Beruf.", pronunciation: "/eːɐ̯ ɪst aːɐ̯t͡st fɔn bəˈʁuːf/", meaningVi: "Anh ấy là bác sĩ." },
      { source: "Hast du heute Zeit?", pronunciation: "/hast duː ˈhɔɪ̯tə t͡saɪ̯t/", meaningVi: "Hôm nay bạn có thời gian không?" },
      { source: "Wir haben ein Problem.", pronunciation: "/viːɐ̯ ˈhaːbn̩ aɪ̯n pʁoˈbleːm/", meaningVi: "Chúng tôi có một vấn đề." },
    ],
    quiz: [
      {
        id: "de_b07_q1",
        promptVi: "Điền dạng đúng của động từ 'sein': 'Wir ___ aus Hanoi.'",
        options: ["sind", "seid", "bist", "ist"],
        correctAnswer: "sind",
        explanationVi: "Động từ 'sein' đi với chủ ngữ 'wir' (chúng tôi) chia là 'sind'.",
      },
      {
        id: "de_b07_q2",
        promptVi: "Điền dạng đúng của động từ 'haben': 'Du ___ eine schöne Tasche.'",
        options: ["hast", "habst", "hat", "habe"],
        correctAnswer: "hast",
        explanationVi: "Với 'du', 'haben' bỏ chữ b thành 'hast' (không phải 'habst').",
      },
    ],
  },
  {
    id: "de_b08_conjugation",
    stepNumber: 8,
    languageCode: "de",
    titleVi: "Quy tắc chia động từ hiện tại (Präsens)",
    subtitleVi: "Công thức E - ST - T - EN - T - EN cực dễ nhớ",
    estimatedMinutes: 7,
    summaryVi:
      "Động từ nguyên mẫu tiếng Đức thường kết thúc bằng '-en' (lernen, wohnen, kommen). Chỉ cần bỏ '-en' lấy gốc từ rồi gắn đuôi theo chủ ngữ.",
    keyRulesVi: [
      "ich → gốc + e (ich lerne, ich wohne).",
      "du → gốc + st (du lernst, du wohnst).",
      "er / sie / es → gốc + t (er lernt, sie wohnt).",
      "wir / sie / Sie → giữ nguyên -en (wir lernen); ihr → gốc + t (ihr lernt).",
    ],
    commonMistakeVi:
      "Quên chia đuôi động từ theo chủ ngữ (nói 'ich lernen' thay vì 'ich lerne').",
    examples: [
      { source: "lernen → ich lerne / du lernst / er lernt", pronunciation: "/ˈlɛʁnən/", meaningVi: "học tập" },
      { source: "wohnen → ich wohne in Berlin", pronunciation: "/ˈvoːnən/", meaningVi: "sống, cư trú ở Berlin" },
      { source: "arbeiten → er arbeitet (thêm -e-)", pronunciation: "/ˈaʁbaɪ̯tn̩/", meaningVi: "làm việc (gốc kết thúc bằng -t thêm e)" },
      { source: "trinken → wir trinken Kaffee", pronunciation: "/ˈtʁɪŋkn̩/", meaningVi: "chúng tôi uống cà phê" },
    ],
    quiz: [
      {
        id: "de_b08_q1",
        promptVi: "Chia động từ 'wohnen' (sống) với chủ ngữ 'er' (anh ấy):",
        options: ["er wohnt", "er wohne", "er wohnst", "er wohnen"],
        correctAnswer: "er wohnt",
        explanationVi: "Gốc 'wohn-' + đuôi '-t' cho ngôi thứ 3 số ít (er/sie/es) → 'er wohnt'.",
      },
      {
        id: "de_b08_q2",
        promptVi: "Điền động từ đúng: 'Ich ___ gerne grünen Tee.' (trinken)",
        options: ["trinke", "trinkst", "trinkt", "trinken"],
        correctAnswer: "trinke",
        explanationVi: "Với 'ich', gốc 'trink-' thêm đuôi '-e' → 'ich trinke'.",
      },
    ],
  },
  {
    id: "de_b09_v2_order",
    stepNumber: 9,
    languageCode: "de",
    titleVi: "Cấu trúc câu & Quy tắc V2 (Vị trí số 2)",
    subtitleVi: "Chìa khóa để đặt câu tiếng Đức tự nhiên",
    estimatedMinutes: 7,
    summaryVi:
      "Trong mọi câu trần thuật tiếng Đức, động từ đã chia LUÔN đứng ở vị trí thành phần thứ 2 (Position 2), bất kể yếu tố nào đứng đầu câu.",
    keyRulesVi: [
      "Trật tự chuẩn: [Chủ ngữ] + [Động từ (V2)] + [Thời gian / Địa điểm / Tân ngữ].",
      "Khi đảo thời gian lên đầu câu để nhấn mạnh: [Heute] + [lerne (V2)] + [ich] + [Deutsch].",
      "Chủ ngữ lúc này lùi ngay sau động từ (đảo ngữ) chứ KHÔNG đẩy động từ sang vị trí thứ 3!",
    ],
    commonMistakeVi:
      "Viết 'Heute ich lerne Deutsch' theo thói quen tiếng Việt/Anh. Phải đảo thành 'Heute lerne ich Deutsch'.",
    examples: [
      { source: "Ich lerne heute Deutsch.", pronunciation: "/ɪç ˈlɛʁnə ˈhɔɪ̯tə dɔɪ̯tʃ/", meaningVi: "Tôi học tiếng Đức hôm nay. (V2 = lerne)" },
      { source: "Heute lerne ich Deutsch.", pronunciation: "/ˈhɔɪ̯tə ˈlɛʁnə ɪç dɔɪ̯tʃ/", meaningVi: "Hôm nay tôi học tiếng Đức. (V2 vẫn là lerne!)" },
      { source: "Am Montag arbeite ich im Büro.", pronunciation: "/am ˈmoːntaːk ˈaʁbaɪ̯tə ɪç ɪm byˈʁoː/", meaningVi: "Vào thứ Hai tôi làm việc ở văn phòng." },
    ],
    quiz: [
      {
        id: "de_b09_q1",
        promptVi: "Câu nào dưới đây ĐÚNG quy tắc V2 khi đưa 'Morgen' (ngày mai) lên đầu câu?",
        options: [
          "Morgen fahre ich nach München.",
          "Morgen ich fahre nach München.",
          "Ich morgen fahre nach München.",
          "Morgen nach München ich fahre.",
        ],
        correctAnswer: "Morgen fahre ich nach München.",
        explanationVi: "'Morgen' chiếm vị trí 1, nên động từ 'fahre' bắt buộc đứng ở vị trí 2 và 'ich' đứng ngay sau nó.",
      },
    ],
  },
  {
    id: "de_b10_questions_negation",
    stepNumber: 10,
    languageCode: "de",
    titleVi: "Đặt câu hỏi & Phủ định (nicht vs. kein)",
    subtitleVi: "Hỏi thông tin với W-Fragen & Phủ định chuẩn xác",
    estimatedMinutes: 7,
    summaryVi:
      "Biết cách hỏi và nói 'không' giúp bạn chủ động trong mọi tình huống giao tiếp hàng ngày.",
    keyRulesVi: [
      "Câu hỏi có từ để hỏi (W-Fragen): [Từ hỏi: Wer/Was/Wo/Wann/Wie] + [Động từ (V2)] + [Chủ ngữ]?",
      "Câu hỏi Có/Không (Ja/Nein-Fragen): Đưa [Động từ] lên vị trí SỐ 1! (Sprechen Sie Deutsch?).",
      "Dùng 'kein / keine' để phủ định DANH TỪ không xác định (Ich habe keine Zeit).",
      "Dùng 'nicht' để phủ định ĐỘNG TỪ, TÍNH TỪ, TRẠNG TỪ (Ich komme heute nicht).",
    ],
    commonMistakeVi:
      "Dùng 'Ich habe nicht Zeit' thay vì 'Ich habe keine Zeit'. Trước danh từ không quán từ hoặc có ein/eine, luôn dùng 'kein/keine'!",
    examples: [
      { source: "Wo wohnen Sie?", pronunciation: "/voː ˈvoːnən ziː/", meaningVi: "Ông/Bà sống ở đâu?" },
      { source: "Sprechen Sie Deutsch?", pronunciation: "/ˈʃpʁɛçn̩ ziː dɔɪ̯tʃ/", meaningVi: "Ông/Bà có nói tiếng Đức không?" },
      { source: "Ich habe keine Zeit.", pronunciation: "/ɪç ˈhaːbə ˈkaɪ̯nə t͡saɪ̯t/", meaningVi: "Tôi không có thời gian." },
      { source: "Das Wetter ist nicht kalt.", pronunciation: "/das ˈvɛtɐ ɪst nɪçt kalt/", meaningVi: "Thời tiết không lạnh." },
    ],
    quiz: [
      {
        id: "de_b10_q1",
        promptVi: "Chọn từ phủ định đúng: 'Ich trinke ___ Kaffee.' (Tôi không uống cà phê)",
        options: ["keinen", "nicht", "nein", "nichts"],
        correctAnswer: "keinen",
        explanationVi: "'Kaffee' là danh từ giống đực không quán từ ở cách Akkusativ → dùng 'keinen'.",
      },
      {
        id: "de_b10_q2",
        promptVi: "Câu hỏi Có/Không nào đúng ngữ pháp?",
        options: ["Kommst du aus Vietnam?", "Du kommst aus Vietnam?", "Aus Vietnam kommst du?", "Kommst aus Vietnam du?"],
        correctAnswer: "Kommst du aus Vietnam?",
        explanationVi: "Trong câu hỏi Ja/Nein, động từ chia ('Kommst') phải đứng ở vị trí đầu tiên.",
      },
    ],
  },
  {
    id: "de_b11_basic_vocab",
    stepNumber: 11,
    languageCode: "de",
    titleVi: "Từ vựng sinh tồn mỗi ngày",
    subtitleVi: "Số đếm 1–10, ngày trong tuần & cụm từ lịch sự",
    estimatedMinutes: 6,
    summaryVi:
      "Trang bị ngay nhóm từ vựng tần suất cao nhất dùng khi mua sắm, hỏi đường, gọi món và cảm ơn.",
    keyRulesVi: [
      "Số đếm 1–5: eins, zwei, drei, vier, fünf · 6–10: sechs, sieben, acht, neun, zehn.",
      "Bộ tứ lịch sự: Bitte (Làm ơn / Không có gì), Danke (Cảm ơn), Entschuldigung (Xin lỗi để hỏi), Es tut mir leid (Tôi rất tiếc).",
    ],
    commonMistakeVi:
      "Đọc số 2 (zwei) giống âm 's'. Nhớ 'z' đọc là /ts/ và 'w' đọc là /v/ → /tsvaɪ̯/.",
    examples: [
      { source: "Entschuldigung, wo ist der Bahnhof?", pronunciation: "/ɛntˈʃʊldɪɡʊŋ voː ɪst deːɐ̯ ˈbaːnhoːf/", meaningVi: "Xin lỗi, nhà ga ở đâu ạ?" },
      { source: "Ein Kaffee, bitte!", pronunciation: "/aɪ̯n ˈkafe ˈbɪtə/", meaningVi: "Cho tôi một ly cà phê nhé!" },
      { source: "Vielen Dank!", pronunciation: "/ˈfiːlən daŋk/", meaningVi: "Cảm ơn rất nhiều!" },
      { source: "Wie viel kostet das?", pronunciation: "/viː fiːl ˈkɔstət das/", meaningVi: "Cái này giá bao nhiêu tiền?" },
    ],
    quiz: [
      {
        id: "de_b11_q1",
        promptVi: "Khi muốn hỏi giá tiền một món đồ ở siêu thị Đức, bạn nói gì?",
        options: ["Wie viel kostet das?", "Woher kommen Sie?", "Wie spät ist es?", "Wie heißen Sie?"],
        correctAnswer: "Wie viel kostet das?",
        explanationVi: "'Wie viel kostet das?' là mẫu câu hỏi giá chuẩn mực và thông dụng nhất.",
      },
    ],
  },
  {
    id: "de_b12_everyday_dialogue",
    stepNumber: 12,
    languageCode: "de",
    titleVi: "Hội thoại thực tế đầu tiên của bạn",
    subtitleVi: "Tự tin giới thiệu bản thân & gọi đồ uống tại quán Café",
    estimatedMinutes: 8,
    summaryVi:
      "Ghép toàn bộ kiến thức từ Bước 1 đến Bước 11 vào một tình huống thực tế tại Berlin. Hoàn thành bước này, bạn đã sẵn sàng bước vào khóa Tiếng Đức A1.1!",
    keyRulesVi: [
      "Dùng 'Ich möchte...' (Tôi muốn... lịch sự) khi gọi đồ ăn/thức uống thay vì 'Ich will...'.",
      "Nghe từng câu mẫu bằng nút Audio và đọc to theo tốc độ 1.0x để luyện phản xạ miệng.",
    ],
    commonMistakeVi:
      "Dùng 'Ich will einen Kaffee' nghe hơi thiếu lịch sự với người phục vụ; luôn dùng 'Ich möchte bitte einen Kaffee'.",
    examples: [
      { source: "Kellner: Guten Tag! Was möchten Sie trinken?", pronunciation: "/ˈɡuːtn̩ taːk vas ˈmœçtn̩ ziː ˈtʁɪŋkn̩/", meaningVi: "Phục vụ: Xin chào! Quý khách muốn uống gì ạ?" },
      { source: "Minh: Hallo! Ich möchte bitte einen Kaffee und ein Wasser.", pronunciation: "/ɪç ˈmœçtə ˈbɪtə ˈaɪ̯nən ˈkafe ʊnt aɪ̯n ˈvasɐ/", meaningVi: "Minh: Xin chào! Cho tôi một ly cà phê và một chai nước nhé." },
      { source: "Kellner: Sehr gerne! Das macht 5 Euro 50.", pronunciation: "/zeːɐ̯ ˈɡɛʁnə das maxt fʏnf ˈɔɪ̯ʁo ˈfʏnft͡sɪç/", meaningVi: "Phục vụ: Vâng ngay ạ! Của quý khách hết 5 Euro 50." },
      { source: "Minh: Hier, bitte. Vielen Dank!", pronunciation: "/hiːɐ̯ ˈbɪtə ˈfiːlən daŋk/", meaningVi: "Minh: Gửi bạn tiền. Cảm ơn rất nhiều!" },
    ],
    quiz: [
      {
        id: "de_b12_q1",
        promptVi: "Cách gọi đồ uống lịch sự nhất trong quán ăn Đức là gì?",
        options: [
          "Ich möchte bitte einen Tee.",
          "Ich will Tee.",
          "Gib mir Tee!",
          "Ich bin ein Tee.",
        ],
        correctAnswer: "Ich möchte bitte einen Tee.",
        explanationVi: "'Ich möchte bitte...' là cách diễn đạt yêu cầu lịch sự chuẩn mực tại Đức.",
      },
    ],
    nextCourseLessonId: "lesson_de_hello",
  },
];

export const CHINESE_BEGINNER_STEPS: BeginnerStep[] = [
  {
    id: "zh_b01_initials",
    stepNumber: 1,
    languageCode: "zh",
    titleVi: "21 Thanh mẫu Pinyin (Phụ âm đầu)",
    subtitleVi: "Phân biệt âm bật hơi & không bật hơi chuẩn Bắc Kinh",
    estimatedMinutes: 7,
    summaryVi:
      "Pinyin là hệ thống phiên âm Latinh giúp bạn đọc chuẩn mọi chữ Hán. Thanh mẫu (phụ âm đầu) được chia theo vị trí đặt lưỡi và môi — quan trọng nhất là phân biệt âm BẬT HƠI (p, t, k, q, ch, c) và KHÔNG BẬT HƠI (b, d, g, j, zh, z).",
    keyRulesVi: [
      "Nhóm môi (b, p, m, f): 'b' đọc như 'p' nhẹ không bật hơi; 'p' bật hơi mạnh (đặt tờ giấy trước miệng sẽ bay).",
      "Nhóm mặt lưỡi (j, q, x): 'j' giống 'ch' nhẹ, 'q' bật hơi mạnh, 'x' giống 'x' nhẹ.",
      "Nhóm uốn lưỡi (zh, ch, sh, r): uốn đầu lưỡi lên vòm miệng trên.",
      "Nhóm đầu lưỡi (z, c, s): đầu lưỡi chạm mặt sau răng cửa trên, thẳng lưỡi.",
    ],
    commonMistakeVi:
      "Đọc chữ 'b', 'd', 'g' trong Pinyin giống hệt tiếng Việt. Thực tế trong tiếng Trung, 'baba' đọc gần như 'pa-pa' (không rung dây thanh).",
    examples: [
      { source: "爸爸", traditional: "爸爸", pronunciation: "bàba", meaningVi: "bố, ba (b không bật hơi)" },
      { source: "朋友", traditional: "朋友", pronunciation: "péngyou", meaningVi: "bạn bè (p bật hơi mạnh)" },
      { source: "谢谢", traditional: "謝謝", pronunciation: "xièxie", meaningVi: "cảm ơn (âm x mặt lưỡi)" },
      { source: "中国", traditional: "中國", pronunciation: "Zhōngguó", meaningVi: "Trung Quốc (zh uốn lưỡi)" },
    ],
    quiz: [
      {
        id: "zh_b01_q1",
        promptVi: "Cặp thanh mẫu nào sau đây là âm BẬT HƠI mạnh?",
        options: ["p, t, k, q", "b, d, g, j", "m, n, l, r", "s, x, f, h"],
        correctAnswer: "p, t, k, q",
        explanationVi: "Các thanh mẫu p, t, k, q, c, ch đều là âm bật hơi mạnh; còn b, d, g, j, z, zh không bật hơi.",
      },
      {
        id: "zh_b01_q2",
        promptVi: "Nhóm thanh mẫu nào bắt buộc phải uốn lưỡi lên vòm miệng trên?",
        options: ["zh, ch, sh, r", "z, c, s", "b, p, m, f", "j, q, x"],
        correctAnswer: "zh, ch, sh, r",
        explanationVi: "zh, ch, sh, r là 4 thanh mẫu uốn lưỡi (âm quặt lưỡi) đặc trưng của tiếng Phổ thông.",
      },
    ],
  },
  {
    id: "zh_b02_finals",
    stepNumber: 2,
    languageCode: "zh",
    titleVi: "Vận mẫu Pinyin (Nguyên âm & Vần)",
    subtitleVi: "6 nguyên âm đơn (a, o, e, i, u, ü) & Vần mũi (-n / -ng)",
    estimatedMinutes: 7,
    summaryVi:
      "Vận mẫu đứng sau thanh mẫu tạo thành âm tiết hoàn chỉnh. Người Việt rất có lợi thế học vận mẫu, chỉ cần chú ý âm 'e' (đọc như 'ơ/ưa'), 'ü' (tròn môi 'uy') và phân biệt '-n' với '-ng'.",
    keyRulesVi: [
      "6 nguyên âm đơn: a (a), o (ô), e (ơ), i (i), u (u), ü (tròn môi phát âm 'i').",
      "Khi j, q, x, y đứng trước ü, hai dấu chấm bị lược bỏ nhưng VẪN đọc là ü (ví dụ: 去 qù, 女 nǚ).",
      "Phân biệt mũi trước -n (an, en, in) và mũi sau -ng (ang, eng, ing).",
    ],
    commonMistakeVi:
      "Đọc 'qù' (đi) thành 'cu'. Vì 'q' không bao giờ đi với 'u' thường, 'qù' thực chất là 'qǜ' (đọc 'chuy' bật hơi).",
    examples: [
      { source: "去", traditional: "去", pronunciation: "qù", meaningVi: "đi (q + ü lược 2 chấm)" },
      { source: "女儿", traditional: "女兒", pronunciation: "nǚ'ér", meaningVi: "con gái (n + ü giữ nguyên 2 chấm)" },
      { source: "喝茶", traditional: "喝茶", pronunciation: "hē chá", meaningVi: "uống trà (e đọc là ơ)" },
      { source: "学习", traditional: "學習", pronunciation: "xuéxí", meaningVi: "học tập" },
    ],
    quiz: [
      {
        id: "zh_b02_q1",
        promptVi: "Trong âm tiết 'qù' (去 - đi), nguyên âm 'u' thực chất đại diện cho âm nào?",
        options: ["Âm 'ü' tròn môi (bỏ dấu hai chấm sau j/q/x)", "Âm 'u' thường như 'bu'", "Âm 'o'", "Âm 'e'"],
        correctAnswer: "Âm 'ü' tròn môi (bỏ dấu hai chấm sau j/q/x)",
        explanationVi: "Theo quy tắc chính tả Pinyin, sau j, q, x, y thì 'ü' viết thành 'u' nhưng vẫn phát âm là 'ü'.",
      },
    ],
  },
  {
    id: "zh_b03_tones",
    stepNumber: 3,
    languageCode: "zh",
    titleVi: "4 Thanh điệu & Thanh nhẹ",
    subtitleVi: "Linh hồn của phát âm tiếng Trung (mā, má, mǎ, mà, ma)",
    estimatedMinutes: 8,
    summaryVi:
      "Tiếng Trung là ngôn ngữ thanh điệu giống tiếng Việt. Đọc sai thanh điệu sẽ đổi hẳn nghĩa chữ Hán — ví dụ 'mā' (mẹ) vs 'mǎ' (con ngựa) vs 'mà' (mắng).",
    keyRulesVi: [
      "Thanh 1 (ā — Ngang cao 5-5): Cao, đều và phẳng, cao hơn thanh ngang tiếng Việt một chút.",
      "Thanh 2 (á — Đi lên 3-5): Giống dấu sắc tiếng Việt, lên dứt khoát.",
      "Thanh 3 (ǎ — Xuống rồi lên 2-1-4): Hạ thấp giọng xuống đáy cổ họng rồi nhích nhẹ lên.",
      "Thanh 4 (à — Xuống mạnh 5-1): Rơi nhanh và dứt khoát từ cao xuống thấp.",
      "Thanh nhẹ (a — Không dấu): Đọc ngắn, nhẹ và lướt nhanh (ví dụ: 吗 ma, 爸爸 bàba).",
    ],
    commonMistakeVi:
      "Đọc Thanh 1 quá thấp (giống thanh ngang tiếng Việt) hoặc đọc Thanh 4 quá nhẹ khiến người bản xứ nghe thành Thanh 1.",
    examples: [
      { source: "妈", traditional: "媽", pronunciation: "mā (Thanh 1)", meaningVi: "mẹ" },
      { source: "麻", traditional: "麻", pronunciation: "má (Thanh 2)", meaningVi: "tê, cây gai" },
      { source: "马", traditional: "馬", pronunciation: "mǎ (Thanh 3)", meaningVi: "con ngựa" },
      { source: "骂", traditional: "罵", pronunciation: "mà (Thanh 4)", meaningVi: "mắng" },
    ],
    quiz: [
      {
        id: "zh_b03_q1",
        promptVi: "Thanh điệu nào đọc rơi nhanh và dứt khoát từ cao xuống thấp (cao độ 5→1)?",
        options: ["Thanh 4 (à)", "Thanh 1 (ā)", "Thanh 2 (á)", "Thanh 3 (ǎ)"],
        correctAnswer: "Thanh 4 (à)",
        explanationVi: "Thanh 4 (Khứ thanh) bắt đầu ở mức cao nhất (5) và rơi dứt khoát xuống thấp nhất (1).",
      },
      {
        id: "zh_b03_q2",
        promptVi: "Từ 'mǎ' (马 / 馬) mang thanh mấy và có nghĩa là gì?",
        options: ["Thanh 3 — Con ngựa", "Thanh 1 — Mẹ", "Thanh 4 — Mắng", "Thanh 2 — Cỏ gai"],
        correctAnswer: "Thanh 3 — Con ngựa",
        explanationVi: "Dấu mũ ngược (ǎ) là ký hiệu của Thanh 3; 'mǎ' (马) nghĩa là con ngựa.",
      },
    ],
  },
  {
    id: "zh_b04_combinations",
    stepNumber: 4,
    languageCode: "zh",
    titleVi: "Ghép vần & Quy tắc biến điệu",
    subtitleVi: "Tại sao 'Nǐ hǎo' đọc thành 'Ní hǎo'?",
    estimatedMinutes: 7,
    summaryVi:
      "Khi nói thành cụm từ tự nhiên, một số thanh điệu tự động biến đổi để dễ phát âm hơn. Nắm 3 quy tắc biến điệu sau giúp bạn nói mượt như người bản xứ.",
    keyRulesVi: [
      "Biến điệu Thanh 3: Khi 2 Thanh 3 đứng liền nhau (3 + 3), chữ đầu đọc thành Thanh 2 (2 + 3). Ví dụ: 你好 nǐ hǎo → đọc 'ní hǎo'.",
      "Biến điệu '不' (bù): Bình thường đọc Thanh 4; khi đứng trước chữ Thanh 4 khác sẽ đổi thành Thanh 2 (bú). Ví dụ: 不是 bú shì.",
      "Biến điệu '一' (yī): Đứng trước Thanh 4 đọc yí (一个 yí gè); đứng trước Thanh 1/2/3 đọc yì (一天 yì tiān).",
    ],
    commonMistakeVi:
      "Cố đọc cả hai chữ 'nǐ' và 'hǎo' xuống giọng nặng nề. Lưu ý: khi viết Pinyin vẫn viết 'nǐ hǎo', nhưng khi ĐỌC luôn đọc là 'ní hǎo'!",
    examples: [
      { source: "你好", traditional: "你好", pronunciation: "nǐ hǎo → đọc ní hǎo", meaningVi: "Xin chào (3+3 → 2+3)" },
      { source: "不是", traditional: "不是", pronunciation: "bù shì → đọc bú shì", meaningVi: "không phải (bù + T4 → bú)" },
      { source: "一个", traditional: "一個", pronunciation: "yī gè → đọc yí gè", meaningVi: "một cái (yī + T4 → yí)" },
      { source: "一天", traditional: "一天", pronunciation: "yī tiān → đọc yì tiān", meaningVi: "một ngày (yī + T1 → yì)" },
    ],
    quiz: [
      {
        id: "zh_b04_q1",
        promptVi: "Khi phát âm cụm từ '很好' (hěn hǎo — rất tốt), thanh điệu thực tế bạn đọc là gì?",
        options: ["hén hǎo (Thanh 2 + Thanh 3)", "hěn hǎo (Thanh 3 + Thanh 3)", "hèn hǎo (Thanh 4 + Thanh 3)", "hēn hǎo (Thanh 1 + Thanh 3)"],
        correctAnswer: "hén hǎo (Thanh 2 + Thanh 3)",
        explanationVi: "Hai âm tiết Thanh 3 đứng liền nhau (hěn + hǎo) thì âm đầu biến thành Thanh 2 → hén hǎo.",
      },
    ],
  },
  {
    id: "zh_b05_basic_hanzi",
    stepNumber: 5,
    languageCode: "zh",
    titleVi: "Chữ Hán cơ bản: Giản thể & Phồn thể",
    subtitleVi: "Hiểu cấu tạo chữ tượng hình & phân biệt HSK vs TOCFL",
    estimatedMinutes: 7,
    summaryVi:
      "Chữ Hán không phải những nét vẽ ngẫu nhiên — các chữ cổ nhất bắt nguồn từ hình vẽ sự vật (tượng hình). ChMany hỗ trợ song song chữ Giản thể (HSK Đại Lục) và Phồn thể (TOCFL Đài Loan).",
    keyRulesVi: [
      "Chữ tượng hình cơ bản: 人 (người), 日 (mặt trời), 月 (mặt trăng), 山 (núi), 水 (nước), 火 (lửa), 木 (cây).",
      "Chữ hội ý (ghép 2 ý): 日 + 月 = 明 (míng - sáng sủa); 木 + 木 = 林 (lín - rừng cây).",
      "Giản thể (简体 - dùng cho HSK) rút gọn nét so với Phồn thể (繁體 - dùng cho TOCFL Đài Loan): ví dụ 爱 ↔ 愛, 语 ↔ 語.",
    ],
    commonMistakeVi:
      "Học trộn lẫn Giản thể và Phồn thể trong cùng một bài thi. Hãy chọn rõ lộ trình HSK (Giản thể) hoặc TOCFL (Phồn thể) theo mục tiêu của bạn.",
    examples: [
      { source: "人 / 山 / 水", traditional: "人 / 山 / 水", pronunciation: "rén / shān / shuǐ", meaningVi: "người / núi / nước (giống nhau ở cả 2 hệ)" },
      { source: "明", traditional: "明", pronunciation: "míng", meaningVi: "sáng (ghép Nhật 日 + Nguyệt 月)" },
      { source: "汉语", traditional: "漢語", pronunciation: "Hànyǔ", meaningVi: "tiếng Hán (Giản: 汉语 · Phồn: 漢語)" },
      { source: "学习", traditional: "學習", pronunciation: "xuéxí", meaningVi: "học tập (Giản: 学习 · Phồn: 學習)" },
    ],
    quiz: [
      {
        id: "zh_b05_q1",
        promptVi: "Chữ '明' (míng - sáng sủa) được tạo thành từ hai thành phần nào?",
        options: ["日 (mặt trời) + 月 (mặt trăng)", "山 (núi) + 水 (nước)", "人 (người) + 口 (miệng)", "木 (cây) + 火 (lửa)"],
        correctAnswer: "日 (mặt trời) + 月 (mặt trăng)",
        explanationVi: "Mặt trời (日) và mặt trăng (月) cùng chiếu sáng tạo nên chữ 明 (minh - sáng).",
      },
    ],
  },
  {
    id: "zh_b06_stroke_order",
    stepNumber: 6,
    languageCode: "zh",
    titleVi: "7 Quy tắc bút thuận viết chữ Hán",
    subtitleVi: "Viết đúng thứ tự nét giúp nhớ chữ nhanh gấp đôi",
    estimatedMinutes: 6,
    summaryVi:
      "Mọi chữ Hán dù đơn giản (一, 二, 三) hay phức tạp đều tuân theo 7 quy tắc thứ tự nét (bút thuận) chuẩn mực.",
    keyRulesVi: [
      "1. Ngang trước, sổ sau (ví dụ chữ 十: nét ngang 一 trước, nét sổ 丨 sau).",
      "2. Phẩy trước, mác sau (ví dụ chữ 人, 八).",
      "3. Từ trên xuống dưới (ví dụ chữ 三, 京).",
      "4. Từ trái sang phải (ví dụ chữ 你, 好).",
      "5. Ngoài trước, trong sau; vào nhà rồi mới đóng cửa (ví dụ chữ 国/國: vẽ khung ngoài → viết bên trong → đóng nét đáy cuối cùng).",
      "6. Giữa trước, hai bên sau (ví dụ chữ 小, 水).",
    ],
    commonMistakeVi:
      "Viết chữ '国' (quốc) bằng cách vẽ kín khung vuông rồi mới nhồi chữ 玉 vào trong. Đúng chuẩn phải để mở nét ngang dưới cùng, viết 玉 xong mới đóng cửa!",
    examples: [
      { source: "十", traditional: "十", pronunciation: "shí (2 nét)", meaningVi: "số 10 (Ngang 一 → Sổ 丨)" },
      { source: "人", traditional: "人", pronunciation: "rén (2 nét)", meaningVi: "người (Phẩy 丿 → Mác ㇏)" },
      { source: "小", traditional: "小", pronunciation: "xiǎo (3 nét)", meaningVi: "nhỏ (Giữa 亅 → Trái → Phải)" },
      { source: "国", traditional: "國", pronunciation: "guó (8 nét)", meaningVi: "đất nước (Vào trong rồi mới đóng nét đáy)" },
    ],
    quiz: [
      {
        id: "zh_b06_q1",
        promptVi: "Khi viết chữ '十' (số 10), thứ tự nét đúng là gì?",
        options: ["Nét ngang trước, nét sổ sau", "Nét sổ trước, nét ngang sau", "Viết từ dưới lên trên", "Viết từ phải sang trái"],
        correctAnswer: "Nét ngang trước, nét sổ sau",
        explanationVi: "Quy tắc số 1 của bút thuận chữ Hán là: Ngang trước, sổ sau (先横后竖).",
      },
    ],
  },
  {
    id: "zh_b07_radicals",
    stepNumber: 7,
    languageCode: "zh",
    titleVi: "Nhận diện 10 Bộ thủ phổ biến nhất",
    subtitleVi: "Bí quyết nhìn chữ lạ vẫn đoán được nhóm nghĩa",
    estimatedMinutes: 7,
    summaryVi:
      "Hơn 80% chữ Hán là chữ hình thanh (1 phần gợi nghĩa = bộ thủ, 1 phần gợi âm). Thuộc các bộ thủ cốt lõi giúp bạn học từ vựng theo hệ thống cực nhanh.",
    keyRulesVi: [
      "亻 (Nhân đứng — người): 你 (bạn), 他 (anh ấy), 们 (số nhiều người).",
      "女 (Bộ Nữ — phụ nữ): 她 (cô ấy), 妈 (mẹ), 好 (tốt: nữ + tử).",
      "口 (Bộ Khẩu — miệng/lời nói): 吃 (ăn), 喝 (uống), 吗 (từ để hỏi).",
      "氵 (Chấm Thủy — nước/chất lỏng): 河 (sông), 海 (biển), 洗 (rửa).",
      "讠/ 言 (Bộ Ngôn — ngôn ngữ): 说 (nói), 语 (ngôn ngữ), 谢 (cảm ơn).",
    ],
    commonMistakeVi:
      "Cố ghi nhớ từng nét rời rạc của chữ 喝 (uống) thay vì tách thành bộ 口 (miệng) + 曷.",
    examples: [
      { source: "你 / 他", traditional: "你 / 他", pronunciation: "nǐ / tā", meaningVi: "bạn / anh ấy (Bộ Nhân đứng 亻)" },
      { source: "她 / 好", traditional: "她 / 好", pronunciation: "tā / hǎo", meaningVi: "cô ấy / tốt (Bộ Nữ 女)" },
      { source: "吃 / 喝", traditional: "吃 / 喝", pronunciation: "chī / hē", meaningVi: "ăn / uống (Bộ Khẩu 口)" },
      { source: "说话", traditional: "說話", pronunciation: "shuōhuà", meaningVi: "nói chuyện (Bộ Ngôn 讠/言)" },
    ],
    quiz: [
      {
        id: "zh_b07_q1",
        promptVi: "Các chữ 吃 (ăn), 喝 (uống), 叫 (gọi) đều có chung bộ thủ nào ở bên trái?",
        options: ["Bộ Khẩu 口 (miệng)", "Bộ Thủy 氵 (nước)", "Bộ Mộc 木 (cây)", "Bộ Tâm 忄 (tâm trạng)"],
        correctAnswer: "Bộ Khẩu 口 (miệng)",
        explanationVi: "Các hành động liên quan đến miệng (ăn, uống, gọi, hỏi) thường mang bộ Khẩu 口.",
      },
    ],
  },
  {
    id: "zh_b08_basic_vocab",
    stepNumber: 8,
    languageCode: "zh",
    titleVi: "Từ vựng cốt lõi cho người mới",
    subtitleVi: "Đại từ nhân xưng, số đếm & lời cảm ơn/xin lỗi",
    estimatedMinutes: 6,
    summaryVi:
      "Làm chủ nhóm từ vựng thiết yếu nhất của HSK 1 & TOCFL 1 để có thể ghép câu ngay lập tức.",
    keyRulesVi: [
      "Đại từ nhân xưng: 我 (wǒ - tôi), 你 (nǐ - bạn), 他/她 (tā - anh/cô ấy). Thêm 们/們 (men) thành số nhiều: 我们 (chúng tôi).",
      "Lịch sự: 谢谢 (xièxie - cảm ơn), 不客气 (bú kèqi - đừng khách sáo), 对不起 (duìbuqǐ - xin lỗi), 没关系 (méi guānxi - không sao đâu).",
    ],
    commonMistakeVi:
      "Dùng '他们' (họ) cho đồ vật. Hậu tố '们' chỉ dùng cho NGƯỜI, không dùng cho đồ vật hay động vật.",
    examples: [
      { source: "我 / 你 / 他", traditional: "我 / 你 / 他", pronunciation: "wǒ / nǐ / tā", meaningVi: "tôi / bạn / anh ấy" },
      { source: "谢谢 — 不客气", traditional: "謝謝 — 不客氣", pronunciation: "xièxie — bú kèqi", meaningVi: "Cảm ơn — Đừng khách sáo" },
      { source: "对不起 — 没关系", traditional: "對不起 — 沒關係", pronunciation: "duìbuqǐ — méi guānxi", meaningVi: "Xin lỗi — Không sao đâu" },
      { source: "再见", traditional: "再見", pronunciation: "zàijiàn", meaningVi: "Tạm biệt" },
    ],
    quiz: [
      {
        id: "zh_b08_q1",
        promptVi: "Khi ai đó nói '谢谢' (Cảm ơn), câu đáp lại tự nhiên nhất là gì?",
        options: ["不客气 (bú kèqi)", "对不起 (duìbuqǐ)", "再见 (zàijiàn)", "请问 (qǐngwèn)"],
        correctAnswer: "不客气 (bú kèqi)",
        explanationVi: "'不客气' nghĩa là 'Đừng khách sáo / Không có gì', dùng để đáp lại lời cảm ơn.",
      },
    ],
  },
  {
    id: "zh_b09_sentence_structure",
    stepNumber: 9,
    languageCode: "zh",
    titleVi: "Cấu trúc câu tiếng Trung (SVO + Thời gian + Địa điểm)",
    subtitleVi: "Điểm khác biệt quan trọng nhất so với tiếng Việt",
    estimatedMinutes: 7,
    summaryVi:
      "Tiếng Trung có cấu trúc cơ bản giống tiếng Việt (Chủ ngữ + Động từ + Tân ngữ), nhưng trạng ngữ Thời gian và Địa điểm luôn đứng TRƯỚC động từ!",
    keyRulesVi: [
      "Công thức vàng: [Chủ ngữ] + [Thời gian] + [Ở đâu (在 + Địa điểm)] + [Động từ] + [Tân ngữ].",
      "Ví dụ: 我今天在学校学习汉语 (Tôi hôm nay ở trường học tiếng Hán).",
      "Động từ tiếng Trung KHÔNG phải chia theo ngôi hay theo thì như tiếng Đức/Anh!",
    ],
    commonMistakeVi:
      "Đặt địa điểm ở cuối câu theo thói quen tiếng Việt ('我学习汉语在学校' — SAI). Phải đặt '在学校' TRƯỚC động từ '学习'!",
    examples: [
      { source: "我学习汉语。", traditional: "我學習漢語。", pronunciation: "Wǒ xuéxí Hànyǔ.", meaningVi: "Tôi học tiếng Hán. (S + V + O)" },
      { source: "我今天在家学习。", traditional: "我今天在家學習。", pronunciation: "Wǒ jīntiān zài jiā xuéxí.", meaningVi: "Hôm nay tôi học ở nhà. (S + Time + Place + V)" },
      { source: "他在咖啡店喝茶。", traditional: "他在咖啡店喝茶。", pronunciation: "Tā zài kāfēidiàn hē chá.", meaningVi: "Anh ấy uống trà ở quán cà phê." },
    ],
    quiz: [
      {
        id: "zh_b09_q1",
        promptVi: "Câu nào dịch ĐÚNG ngữ pháp câu 'Tôi ăn cơm ở nhà hàng'?",
        options: [
          "我在饭店吃饭。",
          "我吃饭在饭店。",
          "在饭店吃饭我。",
          "我饭店在吃饭。",
        ],
        correctAnswer: "我在饭店吃饭。",
        explanationVi: "Cụm địa điểm '在 + nơi chốn' (在饭店) luôn đứng TRƯỚC hành động '吃饭'.",
      },
    ],
  },
  {
    id: "zh_b10_basic_grammar",
    stepNumber: 10,
    languageCode: "zh",
    titleVi: "Ngữ pháp nền tảng: 是, 有, 不, 没, 吗",
    subtitleVi: "5 từ khóa quyền lực tạo mọi câu cơ bản",
    estimatedMinutes: 7,
    summaryVi:
      "Nắm chắc cách dùng 5 trợ từ và động từ cốt lõi này, bạn có thể giới thiệu, hỏi đáp và phủ định chính xác.",
    keyRulesVi: [
      "是 (shì - là): Nối danh từ (我是越南人 - Tôi là người Việt Nam). KHÔNG dùng 是 trước tính từ!",
      "Trước tính từ dùng 很 (hěn): 我很好 (Tôi rất khỏe — KHÔNG nói 我是好).",
      "Phủ định: 不 (bù) phủ định động từ/tính từ thường; 没 (méi) LUÔN đi với 有 → 没有 (không có).",
      "Đặt câu hỏi Có/Không: Chỉ cần thêm 吗 (ma) vào cuối câu trần thuật!",
    ],
    commonMistakeVi:
      "Nói '我不有钱' (SAI) hoặc '他是很高' (SAI). Luôn nhớ: phủ định của 有 là 没有, và trước tính từ KHÔNG dùng 是.",
    examples: [
      { source: "我是越南学生。", traditional: "我是越南學生。", pronunciation: "Wǒ shì Yuènán xuésheng.", meaningVi: "Tôi là học sinh Việt Nam." },
      { source: "我没有哥哥。", traditional: "我沒有哥哥。", pronunciation: "Wǒ méiyǒu gēge.", meaningVi: "Tôi không có anh trai. (Phủ định 有 dùng 没)" },
      { source: "你喜欢喝茶吗？", traditional: "你喜歡喝茶嗎？", pronunciation: "Nǐ xǐhuan hē chá ma?", meaningVi: "Bạn có thích uống trà không? (Thêm 吗)" },
    ],
    quiz: [
      {
        id: "zh_b10_q1",
        promptVi: "Cách nói 'Tôi không có thời gian' đúng ngữ pháp là gì?",
        options: ["我没有时间。", "我不有时间。", "我不是时间。", "我没是时间。"],
        correctAnswer: "我没有时间。",
        explanationVi: "Động từ '有' (có) chỉ được phủ định bằng '没' → '没有' (không có), tuyệt đối không dùng '不有'.",
      },
      {
        id: "zh_b10_q2",
        promptVi: "Câu nào nói 'Hôm nay rất nóng' ĐÚNG chuẩn tiếng Trung?",
        options: ["今天很热。", "今天是热。", "今天是很热。", "热今天很。"],
        correctAnswer: "今天很热。",
        explanationVi: "Trong tiếng Trung không dùng '是' trước tính từ (热); dùng phó từ '很' làm cầu nối: 今天很热.",
      },
    ],
  },
  {
    id: "zh_b11_daily_dialogue",
    stepNumber: 11,
    languageCode: "zh",
    titleVi: "Hội thoại hàng ngày đầu tiên",
    subtitleVi: "Chào hỏi, hỏi tên & quốc tịch tự nhiên",
    estimatedMinutes: 7,
    summaryVi:
      "Vận dụng Pinyin, thanh điệu và ngữ pháp đã học vào cuộc trò chuyện làm quen đầu tiên với bạn mới người Trung Quốc hoặc Đài Loan.",
    keyRulesVi: [
      "Hỏi tên lịch sự: 请问，你叫什么名字？(Xin hỏi bạn tên là gì?).",
      "Hỏi quốc tịch: 你是哪国人？(Bạn là người nước nào?) → 我是越南人。",
      "Đáp lại câu hỏi tương tự nhanh bằng '呢' (ne): 你呢？(Còn bạn thì sao?).",
    ],
    commonMistakeVi:
      "Đặt từ để hỏi '什么' lên đầu câu như tiếng Anh ('What is...'). Trong tiếng Trung, từ để hỏi giữ nguyên vị trí của câu trả lời: 你叫 [什么名字]？",
    examples: [
      { source: "A: 你好！请问你叫什么名字？", traditional: "A: 你好！請問你叫什麼名字？", pronunciation: "Nǐ hǎo! Qǐngwèn nǐ jiào shénme míngzi?", meaningVi: "Xin chào! Xin hỏi bạn tên là gì?" },
      { source: "B: 你好！我叫兰。你是哪国人？", traditional: "B: 你好！我叫蘭。你是哪國人？", pronunciation: "Nǐ hǎo! Wǒ jiào Lán. Nǐ shì nǎ guó rén?", meaningVi: "Chào bạn! Tôi tên là Lan. Bạn là người nước nào?" },
      { source: "A: 我是越南人。很高兴认识你！", traditional: "A: 我是越南人。很高興認識你！", pronunciation: "Wǒ shì Yuènán rén. Hěn gāoxìng rènshi nǐ!", meaningVi: "Tôi là người Việt Nam. Rất vui được quen bạn!" },
    ],
    quiz: [
      {
        id: "zh_b11_q1",
        promptVi: "Trợ từ nào đặt sau đại từ để hỏi ngược lại 'Còn bạn thì sao?'?",
        options: ["你呢？(Nǐ ne?)", "你吗？(Nǐ ma?)", "你的？(Nǐ de?)", "你了？(Nǐ le?)"],
        correctAnswer: "你呢？(Nǐ ne?)",
        explanationVi: "'...呢？' dùng để hỏi lại cùng nội dung vừa được nhắc đến ('Còn... thì sao?').",
      },
    ],
  },
  {
    id: "zh_b12_listening_speaking",
    stepNumber: 12,
    languageCode: "zh",
    titleVi: "Tổng kết Nghe – Nói & Sẵn sàng vào HSK / TOCFL",
    subtitleVi: "Phản xạ nghe thanh điệu & nói câu giao tiếp hoàn chỉnh",
    estimatedMinutes: 8,
    summaryVi:
      "Chúc mừng bạn đã đi tới bước cuối cùng của lộ trình 'Bắt đầu từ số 0'! Hãy luyện nghe và nhắc lại các mẫu câu nền tảng dưới đây để chính thức bước vào khóa HSK 1 hoặc TOCFL Level 1.",
    keyRulesVi: [
      "Bấm nghe mẫu âm thanh và nhại theo đúng cao độ 4 thanh điệu.",
      "Tự giới thiệu 3 câu liên tiếp: Chào → Tên → Quốc tịch → Mục tiêu học tiếng Trung.",
    ],
    commonMistakeVi:
      "Chỉ đọc thầm bằng mắt mà không mở miệng phát âm to. Giai đoạn mới bắt đầu, nói to giúp cơ miệng ghi nhớ thanh điệu nhanh hơn gấp 3 lần.",
    examples: [
      { source: "你好，我叫明，我是越南人。", traditional: "你好，我叫明，我是越南人。", pronunciation: "Nǐ hǎo, wǒ jiào Míng, wǒ shì Yuènán rén.", meaningVi: "Xin chào, tôi tên là Minh, tôi là người Việt Nam." },
      { source: "我现在学习汉语。", traditional: "我現在學習漢語。", pronunciation: "Wǒ xiànzài xuéxí Hànyǔ.", meaningVi: "Hiện tại tôi đang học tiếng Hán." },
      { source: "我想去台湾留学。", traditional: "我想去台灣留學。", pronunciation: "Wǒ xiǎng qù Táiwān liúxué.", meaningVi: "Tôi muốn đi du học Đài Loan." },
      { source: "谢谢你，再见！", traditional: "謝謝你，再見！", pronunciation: "Xièxie nǐ, zàijiàn!", meaningVi: "Cảm ơn bạn, tạm biệt!" },
    ],
    quiz: [
      {
        id: "zh_b12_q1",
        promptVi: "Câu '我现在学习汉语。' có nghĩa là gì?",
        options: [
          "Hiện tại tôi đang học tiếng Hán.",
          "Ngày mai tôi đi Trung Quốc.",
          "Tôi là giáo viên tiếng Hán.",
          "Tôi không biết nói tiếng Hán.",
        ],
        correctAnswer: "Hiện tại tôi đang học tiếng Hán.",
        explanationVi: "现在 (xiànzài) = hiện tại, 学习 (xuéxí) = học tập, 汉语 (Hànyǔ) = tiếng Hán.",
      },
    ],
    nextCourseLessonId: "lesson_zh_pinyin",
  },
];

export function getBeginnerSteps(language: LanguageCode): BeginnerStep[] {
  return language === "zh" ? CHINESE_BEGINNER_STEPS : GERMAN_BEGINNER_STEPS;
}
