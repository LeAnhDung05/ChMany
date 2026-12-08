import type { LanguageCode } from "@/types";

export interface RoleplayMission {
  id: string;
  labelVi: string;
  hintNative: string;
  hintTraditional?: string;
  hintPinyin?: string;
  keywords: string[];
}

export interface RoleplayPhrase {
  native: string;
  traditional?: string;
  pinyin?: string;
  meaningVi: string;
  article?: string;
}

export interface RoleplayScenario {
  id: string;
  languageCode: LanguageCode;
  levelCode: string;
  category: "daily" | "travel" | "work";
  categoryLabelVi: string;
  titleVi: string;
  settingVi: string;
  aiRoleVi: string;
  estimatedMinutes: number;
  openingLine: {
    native: string;
    traditional?: string;
    pinyin?: string;
    translationVi: string;
  };
  missions: RoleplayMission[];
  usefulPhrases: RoleplayPhrase[];
  fallbackReplies: Array<{
    native: string;
    traditional?: string;
    pinyin?: string;
    translationVi: string;
  }>;
}

export const ROLEPLAY_SCENARIOS: RoleplayScenario[] = [
  // =========================================================================
  // GERMAN (DE) — 6 REAL-LIFE SCENARIOS (A1 -> B2)
  // =========================================================================
  {
    id: "de_cafe_berlin",
    languageCode: "de",
    levelCode: "A1",
    category: "daily",
    categoryLabelVi: "Đời sống",
    titleVi: "Gọi cà phê & bánh tại quán ở Berlin",
    settingVi: "Bạn bước vào một tiệm cà phê nhỏ ở Kreuzberg vào buổi sáng và gọi đồ tại quầy.",
    aiRoleVi: "Nhân viên pha chế (Barista)",
    estimatedMinutes: 3,
    openingLine: {
      native: "Guten Morgen! Herzlich willkommen. Was darf ich Ihnen heute bringen?",
      translationVi: "Chào buổi sáng! Rất hân hạnh chào đón. Hôm nay tôi có thể mang gì cho bạn?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Chào và gọi 1 đồ uống (Cappuccino / Kaffee / Tee)",
        hintNative: "Guten Morgen! Ich möchte bitte einen Cappuccino.",
        keywords: ["kaffee", "cappuccino", "tee", "latte", "espresso", "möchte", "hätte", "bitte"],
      },
      {
        id: "m2",
        labelVi: "Gọi thêm bánh hoặc chọn uống tại chỗ / mang đi",
        hintNative: "Und ein Croissant zum Mitnehmen, bitte.",
        keywords: ["croissant", "kuchen", "brötchen", "mitnehmen", "hier", "trinken", "hafermilch", "auch"],
      },
      {
        id: "m3",
        labelVi: "Hỏi tổng tiền và nói muốn thanh toán bằng thẻ",
        hintNative: "Was macht das zusammen? Kann ich mit Karte zahlen?",
        keywords: ["zahlen", "bezahlen", "karte", "bar", "kostet", "zusammen", "euro", "rechnung"],
      },
    ],
    usefulPhrases: [
      { native: "Ich hätte gern einen Cappuccino.", meaningVi: "Tôi muốn gọi một ly Cappuccino." },
      { native: "Zum Mitnehmen, bitte.", meaningVi: "Cho tôi mang đi nhé." },
      { native: "Kann ich mit Karte zahlen?", meaningVi: "Tôi trả bằng thẻ được không?" },
      { native: "die Rechnung", meaningVi: "Hóa đơn", article: "die" },
    ],
    fallbackReplies: [
      {
        native: "Sehr gerne! Möchten Sie das hier trinken oder zum Mitnehmen? Und vielleicht noch ein frisches Croissant dazu?",
        translationVi: "Rất sẵn lòng! Bạn muốn uống tại đây hay mang đi? Và có muốn thêm một chiếc bánh sừng bò nóng không?",
      },
      {
        native: "Alles klar, notiert! Das macht zusammen 6,50 Euro. Möchten Sie bar oder mit Karte zahlen?",
        translationVi: "Rõ rồi, tôi đã ghi lại! Tổng cộng là 6,50 Euro. Bạn muốn trả tiền mặt hay thẻ?",
      },
      {
        native: "Wunderbar, die Zahlung hat geklappt! Hier ist Ihr Cappuccino. Einen schönen Tag noch!",
        translationVi: "Tuyệt vời, thanh toán thành công! Cappuccino của bạn đây. Chúc bạn một ngày tốt lành!",
      },
    ],
  },
  {
    id: "de_bahn_ticket",
    languageCode: "de",
    levelCode: "A1",
    category: "travel",
    categoryLabelVi: "Di chuyển",
    titleVi: "Mua vé tàu DB & hỏi sân ga tại Hauptbahnhof",
    settingVi: "Bạn đang đứng ở quầy vé Deutsche Bahn để mua vé đi Hamburg vào chiều nay.",
    aiRoleVi: "Nhân viên quầy vé DB",
    estimatedMinutes: 4,
    openingLine: {
      native: "Guten Tag! Wie kann ich Ihnen weiterhelfen?",
      translationVi: "Xin chào! Tôi có thể giúp gì cho bạn?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Hỏi mua vé tàu đi Hamburg (một chiều hoặc khứ hồi)",
        hintNative: "Ich brauche eine Fahrkarte nach Hamburg, bitte.",
        keywords: ["fahrkarte", "ticket", "hamburg", "hin", "zurück", "einfach", "zug", "fahren"],
      },
      {
        id: "m2",
        labelVi: "Hỏi giờ khởi hành và số sân ga (Gleis)",
        hintNative: "Wann fährt der nächste Zug und von welchem Gleis?",
        keywords: ["wann", "gleis", "uhr", "nächste", "abfahrt", "fährt"],
      },
      {
        id: "m3",
        labelVi: "Hỏi xem có cần đổi tàu (umsteigen) không",
        hintNative: "Muss ich unterwegs umsteigen oder fährt der Zug direkt?",
        keywords: ["umsteigen", "direkt", "verbindung", "danke", "vielen"],
      },
    ],
    usefulPhrases: [
      { native: "die Fahrkarte", meaningVi: "Vé tàu / vé xe", article: "die" },
      { native: "das Gleis", meaningVi: "Sân ga / đường ray", article: "das" },
      { native: "Muss ich umsteigen?", meaningVi: "Tôi có phải đổi tàu không?" },
      { native: "Wann fährt der Zug ab?", meaningVi: "Khi nào tàu khởi hành?" },
    ],
    fallbackReplies: [
      {
        native: "Gerne, eine Fahrkarte nach Hamburg kostet heute 39 Euro. Der nächste ICE fährt um 14:20 Uhr von Gleis 7 ab.",
        translationVi: "Vâng, vé đi Hamburg hôm nay giá 39 Euro. Chuyến ICE tiếp theo rời ga lúc 14:20 tại sân ga số 7.",
      },
      {
        native: "Das ist eine Direktverbindung, Sie müssen also nicht umsteigen. Die Fahrt dauert ungefähr zwei Stunden.",
        translationVi: "Đây là chuyến đi thẳng nên bạn không cần đổi tàu. Chuyến đi mất khoảng hai tiếng.",
      },
      {
        native: "Hier ist Ihr Ticket. Gute Reise nach Hamburg!",
        translationVi: "Vé của bạn đây. Chúc bạn có chuyến đi tới Hamburg vui vẻ!",
      },
    ],
  },
  {
    id: "de_anmeldung",
    languageCode: "de",
    levelCode: "A2",
    category: "work",
    categoryLabelVi: "Thủ tục & Công việc",
    titleVi: "Đăng ký địa chỉ cư trú (Anmeldung) tại Bürgeramt",
    settingVi: "Bạn mới chuyển đến Đức và có lịch hẹn đăng ký địa chỉ tại văn phòng quận (Bürgeramt).",
    aiRoleVi: "Cán bộ hành chính Bürgeramt",
    estimatedMinutes: 4,
    openingLine: {
      native: "Guten Tag! Nehmen Sie bitte Platz. Worum geht es heute bei Ihrem Termin?",
      translationVi: "Xin chào! Mời bạn ngồi. Hôm nay lịch hẹn của bạn về việc gì?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Nói mục đích đến làm Anmeldung và nộp hộ chiếu + giấy chủ nhà",
        hintNative: "Ich möchte meine Wohnung anmelden. Hier sind mein Pass und die Wohnungsgeberbestätigung.",
        keywords: ["anmelden", "anmeldung", "pass", "reisepass", "wohnung", "wohnungsgeber", "adresse"],
      },
      {
        id: "m2",
        labelVi: "Xác nhận ngày chuyển vào và địa chỉ hiện tại",
        hintNative: "Ich bin am ersten Mai in die Berliner Straße 12 eingezogen.",
        keywords: ["eingezogen", "straße", "mai", "monat", "adresse", "wohne", "seit"],
      },
      {
        id: "m3",
        labelVi: "Hỏi lấy giấy xác nhận (Meldebestätigung) và mã số thuế",
        hintNative: "Bekomme ich heute sofort die Meldebestätigung?",
        keywords: ["meldebestätigung", "steuer", "bestätigung", "dokument", "bekomme", "post", "danke"],
      },
    ],
    usefulPhrases: [
      { native: "die Anmeldung", meaningVi: "Đăng ký địa chỉ cư trú", article: "die" },
      { native: "der Reisepass", meaningVi: "Hộ chiếu", article: "der" },
      { native: "Ich bin am ... eingezogen.", meaningVi: "Tôi đã chuyển vào ở từ ngày ..." },
      { native: "die Meldebestätigung", meaningVi: "Giấy xác nhận đăng ký cư trú", article: "die" },
    ],
    fallbackReplies: [
      {
        native: "Vielen Dank für die Unterlagen. Seit wann genau wohnen Sie an der neuen Adresse?",
        translationVi: "Cảm ơn bạn đã nộp giấy tờ. Chính xác thì bạn sống tại địa chỉ mới từ khi nào?",
      },
      {
        native: "Alles ist vollständig. Ich drucke Ihnen sofort die Meldebestätigung aus. Die Steuer-ID kommt in etwa zwei Wochen per Post.",
        translationVi: "Mọi thứ đều đầy đủ. Tôi in ngay giấy xác nhận cư trú cho bạn. Mã số thuế sẽ gửi qua bưu điện sau khoảng hai tuần.",
      },
      {
        native: "Bitte schön, hier ist Ihre Meldebestätigung. Alles Gute in Ihrer neuen Wohnung!",
        translationVi: "Xin mời, giấy xác nhận của bạn đây. Chúc bạn mọi điều tốt đẹp ở căn hộ mới!",
      },
    ],
  },
  {
    id: "de_arzt_termin",
    languageCode: "de",
    levelCode: "A2",
    category: "daily",
    categoryLabelVi: "Đời sống",
    titleVi: "Đi khám bác sĩ & mô tả triệu chứng",
    settingVi: "Bạn bị cảm sốt từ 2 hôm nay và đang ngồi trong phòng khám với bác sĩ gia đình (Hausarzt).",
    aiRoleVi: "Bác sĩ (Dr. Weber)",
    estimatedMinutes: 4,
    openingLine: {
      native: "Guten Tag! Setzen Sie sich bitte. Welche Beschwerden haben Sie denn?",
      translationVi: "Xin chào! Mời bạn ngồi. Bạn đang có những triệu chứng khó chịu nào?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Mô tả ít nhất 2 triệu chứng (đau họng, sốt, ho, đau đầu...)",
        hintNative: "Ich habe seit zwei Tagen Halsschmerzen und leichtes Fieber.",
        keywords: ["halsschmerzen", "fieber", "husten", "kopfschmerzen", "schnupfen", "schmerzen", "müde", "krank"],
      },
      {
        id: "m2",
        labelVi: "Trả lời câu hỏi về thời gian bị & tiền sử dị ứng thuốc",
        hintNative: "Es hat vorgestern angefangen. Nein, ich habe keine Allergien.",
        keywords: ["tage", "gestern", "vorgestern", "allergie", "allergien", "medikamente", "nein", "ja"],
      },
      {
        id: "m3",
        labelVi: "Hỏi đơn thuốc (Rezept) và giấy xin nghỉ ốm (Krankschreibung)",
        hintNative: "Können Sie mir bitte ein Rezept und eine Krankschreibung geben?",
        keywords: ["rezept", "krankschreibung", "attest", "apotheke", "arbeit", "tabletten", "ruhe"],
      },
    ],
    usefulPhrases: [
      { native: "Ich habe Halsschmerzen.", meaningVi: "Tôi bị đau họng." },
      { native: "das Rezept", meaningVi: "Đơn thuốc", article: "das" },
      { native: "die Krankschreibung", meaningVi: "Giấy chứng nhận nghỉ ốm", article: "die" },
      { native: "Keine Allergien.", meaningVi: "Không bị dị ứng gì." },
    ],
    fallbackReplies: [
      {
        native: "Das klingt nach einer Erkältung. Seit wann haben Sie die Beschwerden und sind Sie gegen bestimmte Medikamente allergisch?",
        translationVi: "Nghe giống bị cảm lạnh rồi. Bạn bị từ khi nào và có dị ứng với loại thuốc nào không?",
      },
      {
        native: "Gut, ich verschreibe Ihnen etwas gegen die Halsschmerzen. Brauchen Sie auch eine Krankschreibung für die Arbeit oder die Uni?",
        translationVi: "Tốt, tôi sẽ kê thuốc giảm đau họng cho bạn. Bạn có cần giấy nghỉ ốm cho công ty hoặc trường đại học không?",
      },
      {
        native: "Ich schreibe Sie bis Freitag krank. Trinken Sie viel warmen Tee und ruhen Sie sich gut aus. Gute Besserung!",
        translationVi: "Tôi cho bạn nghỉ ốm đến hết thứ Sáu. Hãy uống nhiều trà ấm và nghỉ ngơi thật tốt. Chúc bạn mau khỏe!",
      },
    ],
  },
  {
    id: "de_wg_casting",
    languageCode: "de",
    levelCode: "B1",
    category: "daily",
    categoryLabelVi: "Đời sống",
    titleVi: "Phỏng vấn thuê phòng chung (WG-Casting)",
    settingVi: "Bạn đến xem phòng trong một căn hộ ở ghép (WG) ở Munich và trò chuyện với bạn cùng nhà tương lai.",
    aiRoleVi: "Bạn cùng phòng (Lukas)",
    estimatedMinutes: 5,
    openingLine: {
      native: "Hi, schön dass du da bist! Erzähl doch mal kurz über dich – was machst du hier in München?",
      translationVi: "Chào bạn, vui quá khi bạn tới! Kể ngắn gọn về bản thân đi – bạn đang làm gì ở Munich vậy?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Giới thiệu ngắn về việc học / công việc của bạn tại Đức",
        hintNative: "Hi Lukas! Ich studiere Informatik und arbeite nebenbei als Werkstudent.",
        keywords: ["studiere", "arbeite", "ausbildung", "informatik", "student", "beruf", "münchen", "komme"],
      },
      {
        id: "m2",
        labelVi: "Nêu phong cách sống hòa đồng, giữ gìn vệ sinh chung",
        hintNative: "Mir ist Sauberkeit wichtig und ich koche abends gern zusammen.",
        keywords: ["sauber", "sauberkeit", "kochen", "ruhig", "ordentlich", "zusammen", "putzen", "freizeit"],
      },
      {
        id: "m3",
        labelVi: "Hỏi về tiền thuê trọn gói (Warmmiete) và ngày chuyển vào",
        hintNative: "Wie hoch ist die Warmmiete und ab wann ist das Zimmer frei?",
        keywords: ["warmmiete", "miete", "kaution", "nebenkosten", "frei", "einziehen", "wann", "euro"],
      },
    ],
    usefulPhrases: [
      { native: "die Warmmiete", meaningVi: "Tiền thuê nhà đã gồm chi phí phụ", article: "die" },
      { native: "die Kaution", meaningVi: "Tiền đặt cọc nhà", article: "die" },
      { native: "Mir ist ein ordentliches Zusammenleben wichtig.", meaningVi: "Với tôi việc sống chung gọn gàng rất quan trọng." },
    ],
    fallbackReplies: [
      {
        native: "Das klingt super sympathisch! Wie stellst du dir das Zusammenleben in der WG vor? Kochst du gern oder bist du eher ruhig?",
        translationVi: "Nghe dễ mến quá! Bạn hình dung cuộc sống ở ghép thế nào? Bạn thích nấu ăn chung hay sống yên tĩnh?",
      },
      {
        native: "Das passt perfekt zu uns! Die Warmmiete beträgt 620 Euro inklusive WLAN und Strom, und das Zimmer ist ab dem 1. nächsten Monats frei.",
        translationVi: "Quá hợp với tụi mình luôn! Tiền thuê trọn gói là 620 Euro gồm Wi-Fi và điện, phòng trống từ mùng 1 tháng sau.",
      },
      {
        native: "Mega, wir melden uns morgen Abend bei dir. Hat mich sehr gefreut!",
        translationVi: "Tuyệt lắm, tối mai bọn mình sẽ nhắn lại cho bạn nhé. Rất vui được gặp bạn!",
      },
    ],
  },
  {
    id: "de_ausbildung_interview",
    languageCode: "de",
    levelCode: "B2",
    category: "work",
    categoryLabelVi: "Thủ tục & Công việc",
    titleVi: "Phỏng vấn nghề nghiệp / Ausbildung tại Đức",
    settingVi: "Bạn đang tham gia phỏng vấn trực tuyến với trưởng phòng nhân sự cho vị trí Ausbildung / Junior.",
    aiRoleVi: "Quản lý nhân sự (Frau Schneider)",
    estimatedMinutes: 5,
    openingLine: {
      native: "Guten Tag und vielen Dank für Ihre Bewerbung! Warum möchten Sie genau diese Ausbildung bei uns machen?",
      translationVi: "Xin chào và cảm ơn hồ sơ ứng tuyển của bạn! Vì sao bạn muốn theo học/làm vị trí này tại công ty chúng tôi?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Trình bày động lực rõ ràng khi chọn ngành & công ty",
        hintNative: "Ich interessiere mich sehr für Praxis und möchte meine Fähigkeiten in Ihrem Team weiterentwickeln.",
        keywords: ["interessiere", "praxis", "team", "lernen", "unternehmen", "zukunft", "erfahrung", "motiviert"],
      },
      {
        id: "m2",
        labelVi: "Nêu 1–2 điểm mạnh thực tế (đúng giờ, làm việc nhóm, giải quyết vấn đề)",
        hintNative: "Meine Stärken sind Zuverlässigkeit, Teamfähigkeit und schnelles Lernen.",
        keywords: ["stärke", "stärken", "zuverlässig", "pünktlich", "teamfähig", "verantwortung", "organisiert"],
      },
      {
        id: "m3",
        labelVi: "Đặt 1 câu hỏi ngược thông minh cho nhà tuyển dụng",
        hintNative: "Wie sieht eine typische Arbeitswoche für neue Auszubildende aus?",
        keywords: ["frage", "arbeitsalltag", "woche", "team", "einarbeitung", "weiterbildung", "wie", "wann"],
      },
    ],
    usefulPhrases: [
      { native: "die Zuverlässigkeit", meaningVi: "Sự đáng tin cậy", article: "die" },
      { native: "die Teamfähigkeit", meaningVi: "Kỹ năng làm việc nhóm", article: "die" },
      { native: "Darf ich noch eine Frage stellen?", meaningVi: "Tôi có thể đặt thêm một câu hỏi không?" },
    ],
    fallbackReplies: [
      {
        native: "Das ist eine sehr überzeugende Motivation. Welche persönlichen Stärken bringen Sie für die tägliche Arbeit im Team mit?",
        translationVi: "Động lực rất thuyết phục. Bạn mang đến những điểm mạnh cá nhân nào cho công việc hằng ngày trong nhóm?",
      },
      {
        native: "Genau diese Eigenschaften schätzen wir sehr. Haben Sie noch Fragen an uns zum Ablauf oder zum Team?",
        translationVi: "Chúng tôi rất trân trọng đúng những tố chất đó. Bạn có câu hỏi nào dành cho chúng tôi về quy trình hay đội ngũ không?",
      },
      {
        native: "Eine sehr gute Frage! Neue Kolleginnen und Kollegen erhalten bei uns einen festen Mentor. Wir geben Ihnen diese Woche Rückmeldung.",
        translationVi: "Câu hỏi rất hay! Nhân sự mới ở chỗ chúng tôi đều có người hướng dẫn riêng. Tuần này chúng tôi sẽ phản hồi kết quả cho bạn.",
      },
    ],
  },

  // =========================================================================
  // CHINESE (ZH) — 6 REAL-LIFE SCENARIOS (HSK 1 -> HSK 5 / TOCFL)
  // =========================================================================
  {
    id: "zh_milktea_order",
    languageCode: "zh",
    levelCode: "HSK 1",
    category: "daily",
    categoryLabelVi: "Đời sống",
    titleVi: "Gọi trà sữa & chọn mức đường/đá tại quán",
    settingVi: "Bạn đứng trước quầy trà sữa ở Thượng Hải / Đài Bắc và gọi đồ uống đúng gu của mình.",
    aiRoleVi: "Nhân viên quầy trà sữa",
    estimatedMinutes: 3,
    openingLine: {
      native: "你好！欢迎光临，今天想喝点什么？",
      traditional: "你好！歡迎光臨，今天想喝點什麼？",
      pinyin: "Nǐ hǎo! Huānyíng guānglín, jīntiān xiǎng hē diǎn shénme?",
      translationVi: "Xin chào! Chào mừng quý khách, hôm nay bạn muốn uống gì?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Chào và gọi 1 ly trà sữa / trà hoa quả",
        hintNative: "你好，我要一杯珍珠奶茶。",
        hintTraditional: "你好，我要一杯珍珠奶茶。",
        hintPinyin: "Nǐ hǎo, wǒ yào yī bēi zhēnzhū nǎichá.",
        keywords: ["奶茶", "茶", "咖啡", "一杯", "我要", "点", "珍珠", "naicha", "cha"],
      },
      {
        id: "m2",
        labelVi: "Yêu cầu độ ngọt & lượng đá (ít đường, ít đá, ấm...)",
        hintNative: "请帮我做半糖、少冰。",
        hintTraditional: "請幫我做半糖、少冰。",
        hintPinyin: "Qǐng bāng wǒ zuò bàntáng, shǎobīng.",
        keywords: ["糖", "冰", "少", "半", "无", "微", "热", "去冰", "tang", "bing"],
      },
      {
        id: "m3",
        labelVi: "Hỏi bao nhiêu tiền & thanh toán QR / thẻ",
        hintNative: "一共多少钱？可以扫码付款吗？",
        hintTraditional: "一共多少錢？可以掃碼付款嗎？",
        hintPinyin: "Yīgòng duōshǎo qián? Kěyǐ sǎomǎ fùkuǎn ma?",
        keywords: ["多少", "钱", "錢", "扫码", "掃碼", "微信", "支付宝", "刷卡", "付款", "买单", "買單", "qian"],
      },
    ],
    usefulPhrases: [
      { native: "我要一杯珍珠奶茶。", traditional: "我要一杯珍珠奶茶。", pinyin: "Wǒ yào yī bēi zhēnzhū nǎichá.", meaningVi: "Cho tôi một ly trà sữa trân châu." },
      { native: "半糖，少冰。", traditional: "半糖，少冰。", pinyin: "Bàntáng, shǎobīng.", meaningVi: "Nửa đường, ít đá." },
      { native: "可以扫码付款吗？", traditional: "可以掃碼付款嗎？", pinyin: "Kěyǐ sǎomǎ fùkuǎn ma?", meaningVi: "Có thể quét mã thanh toán không?" },
    ],
    fallbackReplies: [
      {
        native: "好的，一杯珍珠奶茶！请问甜度和冰度要怎么调呢？",
        traditional: "好的，一杯珍珠奶茶！請問甜度和冰度要怎麼調呢？",
        pinyin: "Hǎo de, yī bēi zhēnzhū nǎichá! Qǐngwèn tiándù hé bīngdù yào zěnme tiáo ne?",
        translationVi: "Vâng, một ly trà sữa trân châu! Xin hỏi bạn muốn chọn độ ngọt và lượng đá thế nào?",
      },
      {
        native: "没问题，半糖少冰。一共十八块，可以直接扫码付款。",
        traditional: "沒問題，半糖少冰。一共十八塊，可以直接掃碼付款。",
        pinyin: "Méi wèntí, bàntáng shǎobīng. Yīgòng shíbā kuài, kěyǐ zhíjiē sǎomǎ fùkuǎn.",
        translationVi: "Không vấn đề, nửa đường ít đá. Tổng cộng 18 tệ, bạn có thể quét mã trả luôn.",
      },
      {
        native: "收到啦！请稍等两分钟，好了我叫您。谢谢光临！",
        traditional: "收到啦！請稍等兩分鐘，好了我叫您。謝謝光臨！",
        pinyin: "Shōudào la! Qǐng shāoděng liǎng fēnzhōng, hǎole wǒ jiào nín. Xièxie guānglín!",
        translationVi: "Đã nhận tiền rồi ạ! Đợi hai phút nhé, xong tôi sẽ gọi bạn. Cảm ơn quý khách!",
      },
    ],
  },
  {
    id: "zh_taxi_directions",
    languageCode: "zh",
    levelCode: "HSK 1",
    category: "travel",
    categoryLabelVi: "Di chuyển",
    titleVi: "Đi taxi & hỏi thời gian di chuyển tới ga tàu",
    settingVi: "Bạn vừa lên xe taxi để ra ga tàu cao tốc và cần trao đổi nhanh với tài xế.",
    aiRoleVi: "Tài xế taxi (师傅)",
    estimatedMinutes: 3,
    openingLine: {
      native: "您好，请系好安全带。咱们去哪儿？",
      traditional: "您好，請繫好安全帶。咱們去哪裡？",
      pinyin: "Nín hǎo, qǐng jì hǎo ānquándài. Zánmen qù nǎr?",
      translationVi: "Xin chào, mời bạn thắt dây an toàn. Chúng ta đi đâu nhỉ?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Nói rõ điểm đến (ga tàu / sân bay / khách sạn)",
        hintNative: "师傅，我要去火车站。",
        hintTraditional: "師傅，我要去火車站。",
        hintPinyin: "Shīfu, wǒ yào qù huǒchēzhàn.",
        keywords: ["火车站", "火車站", "高铁", "高鐵", "机场", "機場", "酒店", "飯店", "去", "车站", "車站"],
      },
      {
        id: "m2",
        labelVi: "Hỏi đi mất bao lâu & đường có tắc không",
        hintNative: "现在堵车吗？大概需要多长时间？",
        hintTraditional: "現在塞車嗎？大概需要多長時間？",
        hintPinyin: "Xiànzài dǔchē ma? Dàgài xūyào duō cháng shíjiān?",
        keywords: ["多久", "多长", "多長", "时间", "時間", "堵车", "塞車", "分钟", "分鐘", "快"],
      },
      {
        id: "m3",
        labelVi: "Nhờ dừng ở cổng trước và cảm ơn tài xế",
        hintNative: "请在前面门口停一下，谢谢师傅！",
        hintTraditional: "請在前面門口停一下，謝謝師傅！",
        hintPinyin: "Qǐng zài qiánmiàn ménkǒu tíng yīxià, xièxie shīfu!",
        keywords: ["停", "门口", "門口", "这里", "這裡", "谢谢", "謝謝", "辛苦", "下车", "下車"],
      },
    ],
    usefulPhrases: [
      { native: "我要去火车站。", traditional: "我要去火車站。", pinyin: "Wǒ yào qù huǒchēzhàn.", meaningVi: "Tôi muốn đi ra ga tàu." },
      { native: "大概需要多长时间？", traditional: "大概需要多長時間？", pinyin: "Dàgài xūyào duō cháng shíjiān?", meaningVi: "Khoảng mất bao lâu vậy?" },
      { native: "在这里停一下，谢谢！", traditional: "在這裡停一下，謝謝！", pinyin: "Zài zhèlǐ tíng yīxià, xièxie!", meaningVi: "Cho tôi dừng ở đây nhé, cảm ơn!" },
    ],
    fallbackReplies: [
      {
        native: "好嘞，去火车站！现在路上不太堵，大概二十分钟就能到。",
        traditional: "好喔，去火車站！現在路上不太塞，大概二十分鐘就能到。",
        pinyin: "Hǎo lei, qù huǒchēzhàn! Xiànzài lùshang bù tài dǔ, dàgài èrshí fēnzhōng jiù néng dào.",
        translationVi: "Rõ rồi, đi ga tàu! Giờ đường không tắc lắm, khoảng 20 phút là tới.",
      },
      {
        native: "快到了，您是要在北广场还是正门口下车？",
        traditional: "快到了，您是要在北廣場還是正門口下車？",
        pinyin: "Kuài dàole, nín shì yào zài běi guǎngchǎng háishì zhèng ménkǒu xiàchē?",
        translationVi: "Sắp tới rồi, bạn muốn xuống ở quảng trường Bắc hay ngay cổng chính?",
      },
      {
        native: "停稳啦，请带好随身物品，一路顺风！",
        traditional: "停穩啦，請帶好隨身物品，一路順風！",
        pinyin: "Tíng wěn la, qǐng dài hǎo suíshēn wùpǐn, yīlù shùnfēng!",
        translationVi: "Đỗ gọn rồi, nhớ cầm đủ đồ cá nhân nhé, thượng lộ bình an!",
      },
    ],
  },
  {
    id: "zh_market_bargain",
    languageCode: "zh",
    levelCode: "HSK 2",
    category: "daily",
    categoryLabelVi: "Đời sống",
    titleVi: "Mua áo khoác & mặc cả khéo tại cửa hàng",
    settingVi: "Bạn chọn được một chiếc áo khoác rất ưng ý ở khu mua sắm và muốn thử size rồi thương lượng giá.",
    aiRoleVi: "Chủ cửa hàng",
    estimatedMinutes: 4,
    openingLine: {
      native: "欢迎来看看！这件外套是今年新款，您可以试试看。",
      traditional: "歡迎來看看！這件外套是今年新款，您可以試試看。",
      pinyin: "Huānyíng lái kànkan! Zhè jiàn wàitào shì jīnnián xīnkuǎn, nín kěyǐ shìshi kàn.",
      translationVi: "Mời bạn vào xem! Chiếc áo khoác này là mẫu mới năm nay, bạn có thể thử xem sao.",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Hỏi giá và hỏi xem có cỡ / màu khác không",
        hintNative: "这件多少钱？有中号或者黑色的吗？",
        hintTraditional: "這件多少錢？有中號或者黑色的嗎？",
        hintPinyin: "Zhè jiàn duōshǎo qián? Yǒu zhōnghào huòzhě hēisè de ma?",
        keywords: ["多少", "钱", "錢", "号", "號", "码", "碼", "颜色", "顏色", "试", "試"],
      },
      {
        id: "m2",
        labelVi: "Mặc cả lịch sự (hơi đắt, bớt chút được không)",
        hintNative: "有点贵，能便宜一点吗？",
        hintTraditional: "有點貴，能便宜一點嗎？",
        hintPinyin: "Yǒudiǎn guì, néng piányi yīdiǎn ma?",
        keywords: ["贵", "貴", "便宜", "打折", "优惠", "優惠", "少一点", "少一點"],
      },
      {
        id: "m3",
        labelVi: "Chốt mua và nhờ gói lại",
        hintNative: "好的，就买这件，请帮我包起来。",
        hintTraditional: "好的，就買這件，請幫我包起來。",
        hintPinyin: "Hǎo de, jiù mǎi zhè jiàn, qǐng bāng wǒ bāo qǐlái.",
        keywords: ["买", "買", "要这件", "要這件", "包", "袋子", "好", "成交"],
      },
    ],
    usefulPhrases: [
      { native: "能便宜一点吗？", traditional: "能便宜一點嗎？", pinyin: "Néng piányi yīdiǎn ma?", meaningVi: "Có thể bớt một chút được không?" },
      { native: "有大一号的吗？", traditional: "有大一號的嗎？", pinyin: "Yǒu dà yī hào de ma?", meaningVi: "Có cỡ lớn hơn một size không?" },
      { native: "请帮我包起来。", traditional: "請幫我包起來。", pinyin: "Qǐng bāng wǒ bāo qǐlái.", meaningVi: "Làm ơn gói lại giúp tôi." },
    ],
    fallbackReplies: [
      {
        native: "这件卖三百二十块，黑色和米色都有中号，面料特别舒服。",
        traditional: "這件賣三百二十塊，黑色和米色都有中號，布料特別舒服。",
        pinyin: "Zhè jiàn mài sānbǎi èrshí kuài, hēisè hé mǐsè dōu yǒu zhōnghào, miànliào tèbié shūfu.",
        translationVi: "Chiếc này giá 320 tệ, màu đen và màu be đều có cỡ M, chất vải cực kỳ dễ chịu.",
      },
      {
        native: "看您这么有诚意，给您打个折，算两百八十块吧，真不能再低了！",
        traditional: "看您這麼有誠意，給您打個折，算兩百八十塊吧，真不能再低了！",
        pinyin: "Kàn nín zhème yǒu chéngyì, gěi nín dǎ gè zhé, suàn liǎngbǎi bāshí kuài ba, zhēn bù néng zài dī le!",
        translationVi: "Thấy bạn nhiệt tình thế, tôi giảm giá tính 280 tệ nhé, thật sự không giảm thêm được nữa!",
      },
      {
        native: "太好了！我马上帮您装进袋子里，欢迎下次再来！",
        traditional: "太好了！我馬上幫您裝進袋子裡，歡迎下次再來！",
        pinyin: "Tài hǎole! Wǒ mǎshàng bāng nín zhuāng jìn dàizi lǐ, huānyíng xià cì zài lái!",
        translationVi: "Tuyệt quá! Tôi bỏ vào túi giúp bạn ngay đây, hẹn gặp lại lần sau!",
      },
    ],
  },
  {
    id: "zh_restaurant_taipei",
    languageCode: "zh",
    levelCode: "HSK 2",
    category: "daily",
    categoryLabelVi: "Đời sống",
    titleVi: "Đặt bàn & gọi món đặc sản tại nhà hàng",
    settingVi: "Bạn cùng 1 người bạn vào nhà hàng địa phương ăn tối và muốn hỏi món ngon nhưng không cay.",
    aiRoleVi: "Nhân viên phục vụ nhà hàng",
    estimatedMinutes: 4,
    openingLine: {
      native: "晚上好！请问几位用餐？",
      traditional: "晚上好！請問幾位用餐？",
      pinyin: "Wǎnshang hǎo! Qǐngwèn jǐ wèi yòngcān?",
      translationVi: "Chào buổi tối! Xin hỏi quý khách đi mấy người ạ?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Báo số người (2 người) & hỏi bàn gần cửa sổ",
        hintNative: "两位，有靠窗的位子吗？",
        hintTraditional: "兩位，有靠窗的位子嗎？",
        hintPinyin: "Liǎng wèi, yǒu kàochuāng de wèizi ma?",
        keywords: ["两位", "兩位", "两个", "兩個", "靠窗", "位子", "桌子", "菜单", "菜單"],
      },
      {
        id: "m2",
        labelVi: "Hỏi món đặc sản & nhắc không ăn cay",
        hintNative: "这里有什么招牌菜？请不要放辣。",
        hintTraditional: "這裡有什麼招牌菜？請不要放辣。",
        hintPinyin: "Zhèlǐ yǒu shénme zhāopáicài? Qǐng bùyào fàng là.",
        keywords: ["推荐", "推薦", "招牌", "特色", "辣", "不辣", "点菜", "點菜", "吃"],
      },
      {
        id: "m3",
        labelVi: "Gọi thêm trà/nước và xin thanh toán",
        hintNative: "再来一壶热茶，吃好了请帮我们买单。",
        hintTraditional: "再來一壺熱茶，吃好了請幫我們結帳。",
        hintPinyin: "Zài lái yī hú rèchá, chī hǎole qǐng bāng wǒmen mǎidān.",
        keywords: ["茶", "水", "买单", "買單", "结账", "結帳", "打包", "谢谢", "謝謝"],
      },
    ],
    usefulPhrases: [
      { native: "两位，有靠窗的位子吗？", traditional: "兩位，有靠窗的位子嗎？", pinyin: "Liǎng wèi, yǒu kàochuāng de wèizi ma?", meaningVi: "Hai người, có bàn gần cửa sổ không?" },
      { native: "请问有什么招牌菜？", traditional: "請問有什麼招牌菜？", pinyin: "Qǐngwèn yǒu shénme zhāopáicài?", meaningVi: "Xin hỏi quán có món đặc sản nào?" },
      { native: "请不要放辣。", traditional: "請不要放辣。", pinyin: "Qǐng bùyào fàng là.", meaningVi: "Làm ơn đừng cho cay." },
    ],
    fallbackReplies: [
      {
        native: "这边请，正好有一个靠窗的位子！这是菜单，您先看看想吃点什么。",
        traditional: "這邊請，正好有一個靠窗的位子！這是菜單，您先看看想吃點什麼。",
        pinyin: "Zhèbiān qǐng, zhènghǎo yǒu yīgè kàochuāng de wèizi! Zhè shì càidān, nín xiān kànkan xiǎng chī diǎn shénme.",
        translationVi: "Mời lối này, vừa hay còn một bàn gần cửa sổ! Đây là thực đơn, mời bạn xem trước muốn ăn gì.",
      },
      {
        native: "我们的清蒸鱼和小笼包特别受欢迎，而且完全不辣。需要配一壶热茶吗？",
        traditional: "我們的清蒸魚和小籠包特別受歡迎，而且完全不辣。需要配一壺熱茶嗎？",
        pinyin: "Wǒmen de qīngzhēngyú hé xiǎolóngbāo tèbié shòu huānyíng, érqiě wánquán bù là. Xūyào pèi yī hú rèchá ma?",
        translationVi: "Món cá hấp và tiểu long bao của quán rất được yêu thích, lại hoàn toàn không cay. Bạn có dùng thêm ấm trà nóng không?",
      },
      {
        native: "好的，一共一百六十块，祝您用餐愉快，欢迎下次再来！",
        traditional: "好的，一共一百六十塊，祝您用餐愉快，歡迎下次再來！",
        pinyin: "Hǎo de, yīgòng yībǎi liùshí kuài, zhù nín yòngcān yúkuài, huānyíng xià cì zài lái!",
        translationVi: "Vâng, tổng cộng 160 tệ, chúc quý khách ngon miệng, hẹn gặp lại lần sau!",
      },
    ],
  },
  {
    id: "zh_delivery_support",
    languageCode: "zh",
    levelCode: "HSK 3",
    category: "work",
    categoryLabelVi: "Thủ tục & Công việc",
    titleVi: "Xử lý đơn hàng online giao nhầm màu",
    settingVi: "Đơn hàng bạn đặt online vừa giao đến nhưng sai màu sắc, bạn nhắn/gọi cho chăm sóc khách hàng để đổi.",
    aiRoleVi: "Chăm sóc khách hàng (客服)",
    estimatedMinutes: 4,
    openingLine: {
      native: "您好，这里是店铺客服！请问您的订单遇到了什么问题？",
      traditional: "您好，這裡是店鋪客服！請問您的訂單遇到了什麼問題？",
      pinyin: "Nín hǎo, zhèlǐ shì diànpù kèfú! Qǐngwèn nín de dìngdān yùdàole shénme wèntí?",
      translationVi: "Xin chào, đây là bộ phận CSKH của shop! Xin hỏi đơn hàng của bạn gặp vấn đề gì ạ?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Trình bày rõ vấn đề: nhận được hàng nhưng giao nhầm màu / sai mẫu",
        hintNative: "我刚收到快递，但是你们发错颜色了。",
        hintTraditional: "我剛收到快遞，但是你們發錯顏色了。",
        hintPinyin: "Wǒ gāng shōudào kuàidì, dànshì nǐmen fā cuò yánsè le.",
        keywords: ["错", "錯", "颜色", "顏色", "快递", "快遞", "收到", "订单", "訂單", "不一样", "不一樣"],
      },
      {
        id: "m2",
        labelVi: "Đề nghị đổi đúng hàng mới hoặc hoàn tiền (退货 / 换货)",
        hintNative: "我希望能换货，运费由你们承担可以吗？",
        hintTraditional: "我希望能換貨，運費由你們承擔可以嗎？",
        hintPinyin: "Wǒ xīwàng néng huànhuò, yùnfèi yóu nǐmen chéngdān kěyǐ ma?",
        keywords: ["换货", "換貨", "退货", "退貨", "退款", "运费", "運費", "重新"],
      },
      {
        id: "m3",
        labelVi: "Xác nhận thời gian gửi lại và cảm ơn",
        hintNative: "请问大概几天能寄到？谢谢你的帮忙。",
        hintTraditional: "請問大概幾天能寄到？謝謝你的幫忙。",
        hintPinyin: "Qǐngwèn dàgài jǐ tiān néng jì dào? Xièxie nǐ de bāngmáng.",
        keywords: ["几天", "幾天", "什么时候", "什麼時候", "寄", "收到", "谢谢", "謝謝", "处理", "處理"],
      },
    ],
    usefulPhrases: [
      { native: "你们发错颜色了。", traditional: "你們發錯顏色了。", pinyin: "Nǐmen fā cuò yánsè le.", meaningVi: "Các bạn gửi nhầm màu rồi." },
      { native: "我想申请换货。", traditional: "我想申請換貨。", pinyin: "Wǒ xiǎng shēnqǐng huànhuò.", meaningVi: "Tôi muốn yêu cầu đổi hàng." },
      { native: "运费由谁承担？", traditional: "運費由誰承擔？", pinyin: "Yùnfèi yóu shéi chéngdān?", meaningVi: "Phí vận chuyển do ai chịu?" },
    ],
    fallbackReplies: [
      {
        native: "非常抱歉给您带来不便！麻烦发一下照片，请问您是想直接换货还是申请退款呢？",
        traditional: "非常抱歉給您帶來不便！麻煩發一下照片，請問您是想直接換貨還是申請退款呢？",
        pinyin: "Fēicháng bàoqiàn gěi nín dàilái bùbiàn! Máfán fā yīxià zhàopiàn, qǐngwèn nín shì xiǎng zhíjiē huànhuò háishì shēnqǐng tuìkuǎn ne?",
        translationVi: "Rất xin lỗi vì sự bất tiện này! Phiền bạn gửi ảnh, bạn muốn đổi hàng trực tiếp hay hoàn tiền ạ?",
      },
      {
        native: "没问题，因为是我们的失误，来回运费全部由店铺承担，我们马上安排顺丰上门取件。",
        traditional: "沒問題，因為是我們的失誤，來回運費全部由店鋪承擔，我們馬上安排快遞上門取件。",
        pinyin: "Méi wèntí, yīnwèi shì wǒmen de shīwù, láihuí yùnfèi quánbù yóu diànpù chéngdān.",
        translationVi: "Không vấn đề, vì đây là lỗi của shop nên toàn bộ phí ship hai chiều shop chịu, tụi mình hẹn giao hàng qua lấy ngay.",
      },
      {
        native: "新的商品今天下午就会发出，预计两到三天送达。非常感谢您的理解！",
        traditional: "新的商品今天下午就會發出，預計兩到三天送達。非常感謝您的理解！",
        pinyin: "Xīn de shāngpǐn jīntiān xiàwǔ jiù huì fāchū, yùjì liǎng dào sān tiān sòngdá.",
        translationVi: "Sản phẩm mới sẽ được gửi ngay chiều nay, dự kiến 2–3 ngày tới tay. Cảm ơn bạn đã thông cảm!",
      },
    ],
  },
  {
    id: "zh_work_meeting",
    languageCode: "zh",
    levelCode: "HSK 4",
    category: "work",
    categoryLabelVi: "Thủ tục & Công việc",
    titleVi: "Họp tiến độ dự án với đối tác / đồng nghiệp",
    settingVi: "Bạn họp ngắn 5 phút với quản lý dự án người Trung để báo cáo tiến độ và chốt lịch bàn giao.",
    aiRoleVi: "Quản lý dự án (王经理)",
    estimatedMinutes: 5,
    openingLine: {
      native: "你好！咱们快速同步一下这周的项目进度吧，目前完成得怎么样了？",
      traditional: "你好！咱們快速同步一下這週的專案進度吧，目前完成得怎麼樣了？",
      pinyin: "Nǐ hǎo! Zánmen kuàisù tóngbù yīxià zhè zhōu de xiàngmù jìndù ba, mùqián wánchéng de zěnmeyàng le?",
      translationVi: "Chào bạn! Mình cập nhật nhanh tiến độ dự án tuần này nhé, hiện tại hoàn thành tới đâu rồi?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Báo cáo phần việc đã hoàn thành (VD: đã xong 80% / xong bản thiết kế)",
        hintNative: "王经理你好，目前主要功能已经完成了百分之八十。",
        hintTraditional: "王經理你好，目前主要功能已經完成了百分之八十。",
        hintPinyin: "Wáng jīnglǐ nǐ hǎo, mùqián zhǔyào gōngnéng yǐjīng wánchéngle bǎifēnzhī bāshí.",
        keywords: ["完成", "进度", "進度", "已经", "已經", "百分之", "部分", "资料", "資料", "设计", "設計"],
      },
      {
        id: "m2",
        labelVi: "Nêu 1 vướng mắc nhỏ và đề xuất giải pháp chủ động",
        hintNative: "不过测试阶段遇到一个小问题，我建议明天上午和团队一起确认一下。",
        hintTraditional: "不過測試階段遇到一個小問題，我建議明天上午和團隊一起確認一下。",
        hintPinyin: "Bùguò cèshì jiēduàn yùdàole yīgè xiǎo wèntí, wǒ jiànyì míngtiān shàngwǔ hé tuánduì yīqǐ quèrèn.",
        keywords: ["问题", "問題", "建议", "建議", "方案", "解决", "解決", "需要", "支持", "不过", "不過"],
      },
      {
        id: "m3",
        labelVi: "Chốt mốc thời gian bàn giao rõ ràng",
        hintNative: "放心吧，这周五下午五点前我会把最终版本发给您。",
        hintTraditional: "放心吧，這週五下午五點前我會把最終版本發給您。",
        hintPinyin: "Fàngxīn ba, zhè zhōuwǔ xiàwǔ wǔ diǎn qián wǒ huì bǎ zuìzhōng bǎnběn fā gěi nín.",
        keywords: ["周五", "週五", "明天", "下周", "下週", "发给", "發給", "提交", "截止", "放心", "准时", "準時"],
      },
    ],
    usefulPhrases: [
      { native: "目前已经完成了百分之八十。", traditional: "目前已經完成了百分之八十。", pinyin: "Mùqián yǐjīng wánchéngle bǎifēnzhī bāshí.", meaningVi: "Hiện tại đã hoàn thành được 80%." },
      { native: "我建议咱们这样调整。", traditional: "我建議咱們這樣調整。", pinyin: "Wǒ jiànyì zánmen zhèyàng tiáozhěng.", meaningVi: "Tôi đề xuất chúng ta điều chỉnh như thế này." },
      { native: "周五前我会准时提交。", traditional: "週五前我會準時提交。", pinyin: "Zhōuwǔ qián wǒ huì zhǔnshí tíjiāo.", meaningVi: "Trước thứ Sáu tôi sẽ nộp đúng hạn." },
    ],
    fallbackReplies: [
      {
        native: "效率很高！推进过程中有没有遇到什么卡点，或者需要我这边协调的资源？",
        traditional: "效率很高！推進過程中有沒有遇到什麼困難，或者需要我這邊協調的資源？",
        pinyin: "Xiàolǜ hěn gāo! Tuījìn guòchéng zhōng yǒu méiyǒu yùdào shénme kǎdiǎn?",
        translationVi: "Hiệu suất tốt lắm! Trong lúc triển khai có vướng mắc gì hay cần mình hỗ trợ điều phối thêm nguồn lực không?",
      },
      {
        native: "这个方案很清晰，我完全同意。那最终版本大概什么时候能交付呢？",
        traditional: "這個方案很清晰，我完全同意。那最終版本大概什麼時候能交付呢？",
        pinyin: "Zhège fāng'àn hěn qīngxī, wǒ wánquán tóngyì. Nà zuìzhōng bǎnběn dàgài shénme shíhou néng jiāofù ne?",
        translationVi: "Phương án này rất rõ ràng, tôi hoàn toàn đồng ý. Vậy bản cuối cùng khoảng khi nào có thể bàn giao nhỉ?",
      },
      {
        native: "太棒了，那就这么定！辛苦你了，有问题随时联系我。",
        traditional: "太棒了，那就這麼定！辛苦你了，有問題隨時聯繫我。",
        pinyin: "Tài bàngle, nà jiù zhème dìng! Xīnkǔ nǐ le, yǒu wèntí suíshí liánxì wǒ.",
        translationVi: "Tuyệt vời, chốt vậy nhé! Vất vả cho bạn rồi, có gì cứ nhắn tôi bất cứ lúc nào.",
      },
    ],
  },
];

export function getRoleplayScenariosByLanguage(languageCode: LanguageCode): RoleplayScenario[] {
  return ROLEPLAY_SCENARIOS.filter((s) => s.languageCode === languageCode);
}

export function getRoleplayScenarioById(id: string): RoleplayScenario | undefined {
  return ROLEPLAY_SCENARIOS.find((s) => s.id === id);
}
