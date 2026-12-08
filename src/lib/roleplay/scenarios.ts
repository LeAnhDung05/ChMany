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
  // GERMAN (DE) — 12 REAL-LIFE SCENARIOS (A1 -> B2)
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
  {
    id: "de_supermarket_bakery",
    languageCode: "de",
    levelCode: "A1",
    category: "daily",
    categoryLabelVi: "Đời sống",
    titleVi: "Mua bánh mì & thanh toán tại tiệm bánh / siêu thị Đức",
    settingVi: "Sáng thứ Bảy, bạn ghé tiệm bánh (Bäckerei) ở góc phố mua đồ ăn sáng và hỏi thêm về túi đựng & tiền lẻ.",
    aiRoleVi: "Nhân viên tiệm bánh (Bäckerin)",
    estimatedMinutes: 3,
    openingLine: {
      native: "Guten Morgen! Was darf es heute für Sie sein?",
      translationVi: "Chào buổi sáng! Hôm nay bạn muốn mua gì nào?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Gọi số lượng bánh mì (Brötchen / Vollkornbrot / Brezel)",
        hintNative: "Guten Morgen! Ich hätte gern vier Brötchen und eine Brezel.",
        keywords: ["brötchen", "brot", "brezel", "vollkorn", "semmel", "hätte", "möchte", "bitte"],
      },
      {
        id: "m2",
        labelVi: "Trả lời xem có mua thêm gì không và hỏi xin túi giấy (Tüte)",
        hintNative: "Das ist alles, danke. Kann ich bitte noch eine kleine Tüte haben?",
        keywords: ["alles", "tüte", "sackerl", "tasche", "nein", "danke", "noch"],
      },
      {
        id: "m3",
        labelVi: "Hỏi tổng tiền và thanh toán (tiền mặt hoặc thẻ)",
        hintNative: "Wie viel kostet das zusammen? Ich zahle gern mit Karte.",
        keywords: ["kostet", "zusammen", "karte", "bar", "zahlen", "bezahlen", "euro", "quittung"],
      },
    ],
    usefulPhrases: [
      { native: "das Brötchen (A: die Semmel)", meaningVi: "Bánh mì ổ nhỏ ăn sáng", article: "das" },
      { native: "die Tüte (A: das Sackerl)", meaningVi: "Túi đựng đồ", article: "die" },
      { native: "Das ist alles, danke.", meaningVi: "Bấy nhiêu thôi, cảm ơn." },
      { native: "Stimmt so!", meaningVi: "Giữ lại tiền thừa nhé!" },
    ],
    fallbackReplies: [
      {
        native: "Sehr gerne, vier frische Brötchen und eine Brezel! Darf es sonst noch etwas sein? Vielleicht ein Stück Apfelkuchen?",
        translationVi: "Có ngay, bốn ổ bánh mì nóng và một chiếc bánh vòng! Bạn có muốn lấy thêm gì nữa không? Một miếng bánh táo nhé?",
      },
      {
        native: "Natürlich, hier ist eine Papiertüte. Das macht zusammen 4,80 Euro. Möchten Sie bar oder mit Karte zahlen?",
        translationVi: "Tất nhiên rồi, túi giấy đây ạ. Tổng cộng là 4,80 Euro. Bạn muốn trả tiền mặt hay thẻ?",
      },
      {
        native: "Vielen Dank und guten Appetit! Ein schönes Wochenende wünsche ich Ihnen!",
        translationVi: "Cảm ơn bạn và chúc ngon miệng! Chúc bạn cuối tuần vui vẻ!",
      },
    ],
  },
  {
    id: "de_hotel_checkin",
    languageCode: "de",
    levelCode: "A2",
    category: "travel",
    categoryLabelVi: "Di chuyển",
    titleVi: "Check-in khách sạn & xử lý sự cố phòng tại Munich",
    settingVi: "Bạn đến khách sạn ở Munich lúc tối muộn sau chuyến tàu dài, làm thủ tục nhận phòng và hỏi giờ ăn sáng + Wi-Fi.",
    aiRoleVi: "Lễ tân khách sạn (Rezeptionist)",
    estimatedMinutes: 4,
    openingLine: {
      native: "Guten Abend und herzlich willkommen im Hotel Isar! Haben Sie bei uns eine Reservierung?",
      translationVi: "Chào buổi tối và chào mừng quý khách đến khách sạn Isar! Bạn đã đặt phòng trước chưa?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Xác nhận đặt phòng kèm tên, số đêm và xuất trình hộ chiếu",
        hintNative: "Ja, ich habe ein Einzelzimmer für drei Nächte auf den Namen Nguyen reserviert. Hier ist mein Reisepass.",
        keywords: ["reserviert", "reservierung", "zimmer", "nächte", "name", "reisepass", "pass", "ausweis"],
      },
      {
        id: "m2",
        labelVi: "Hỏi giờ ăn sáng (Frühstück) và mật khẩu Wi-Fi (WLAN-Passwort)",
        hintNative: "Wann gibt es morgens Frühstück und wie lautet das WLAN-Passwort?",
        keywords: ["frühstück", "wann", "uhr", "wlan", "internet", "passwort"],
      },
      {
        id: "m3",
        labelVi: "Báo nhẹ 1 yêu cầu/sự cố (thêm gối, phòng yên tĩnh hoặc kiểm tra máy sưởi)",
        hintNative: "Entschuldigung, die Heizung im Zimmer funktioniert nicht richtig. Könnten Sie das prüfen?",
        keywords: ["heizung", "kissen", "handtuch", "ruhig", "funktioniert", "problem", "prüfen", "danke"],
      },
    ],
    usefulPhrases: [
      { native: "die Reservierung", meaningVi: "Việc đặt chỗ / đặt phòng", article: "die" },
      { native: "das Einzelzimmer / Doppelzimmer", meaningVi: "Phòng đơn / phòng đôi", article: "das" },
      { native: "die Heizung funktioniert nicht", meaningVi: "Máy sưởi không hoạt động" },
      { native: "die Übernachtung", meaningVi: "Việc lưu trú qua đêm", article: "die" },
    ],
    fallbackReplies: [
      {
        native: "Vielen Dank! Ich habe Ihre Reservierung gefunden — Zimmer 304 im dritten Stock mit Blick in den ruhigen Innenhof. Haben Sie noch Fragen zum Aufenthalt?",
        translationVi: "Cảm ơn bạn! Tôi đã thấy đặt phòng của bạn — phòng 304 tầng 3 nhìn ra sân trong yên tĩnh. Bạn còn câu hỏi nào về kỳ lưu trú không?",
      },
      {
        native: "Das Frühstücksbuffet ist von 7:00 bis 10:30 Uhr geöffnet. Das WLAN-Passwort steht auf Ihrer Zimmerkarte. Kann ich sonst noch etwas für Sie tun?",
        translationVi: "Buffet sáng mở từ 7:00 đến 10:30. Mật khẩu Wi-Fi in sẵn trên thẻ phòng. Tôi có thể hỗ trợ thêm gì nữa không?",
      },
      {
        native: "Kein Problem, unser Hausmeister schaut sofort nach der Heizung und bringt auch ein zusätzliches Kissen vorbei. Angenehme Nachtruhe!",
        translationVi: "Không vấn đề gì, kỹ thuật viên của chúng tôi sẽ kiểm tra máy sưởi ngay và mang thêm gối lên. Chúc bạn ngủ ngon!",
      },
    ],
  },
  {
    id: "de_krankschreibung_arbeit",
    languageCode: "de",
    levelCode: "B1",
    category: "work",
    categoryLabelVi: "Thủ tục & Công việc",
    titleVi: "Gọi điện báo nghỉ ốm & gửi giấy Krankschreibung (eAU)",
    settingVi: "Sáng nay bạn bị sốt cao không thể đi làm. Bạn gọi điện cho trưởng nhóm (Teamleiterin) báo nghỉ đúng quy trình tại Đức.",
    aiRoleVi: "Trưởng nhóm (Frau Schneider)",
    estimatedMinutes: 4,
    openingLine: {
      native: "Guten Morgen, Schneider am Apparat. Alles in Ordnung bei Ihnen?",
      translationVi: "Chào buổi sáng, Schneider đang nghe máy. Mọi chuyện bên bạn ổn chứ?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Xin lỗi và thông báo bị ốm, nêu ngắn gọn tình trạng sức khỏe",
        hintNative: "Guten Morgen Frau Schneider, es tut mir leid, aber ich bin heute krank und habe Fieber.",
        keywords: ["krank", "fieber", "erkältet", "kopfschmerzen", "krankmelden", "tut mir leid", "nicht kommen"],
      },
      {
        id: "m2",
        labelVi: "Nói rõ lịch đi khám bác sĩ gia đình (Hausarzt) và thời gian dự kiến nghỉ",
        hintNative: "Ich gehe heute Vormittag zum Hausarzt und lasse mir eine Krankschreibung ausstellen.",
        keywords: ["hausarzt", "arzt", "krankschreibung", "attest", "eau", "tage", "bescheid"],
      },
      {
        id: "m3",
        labelVi: "Chủ động bàn giao việc gấp cho đồng nghiệp (Vertretung) để sếp yên tâm",
        hintNative: "Ich habe die dringenden Aufgaben schon per E-Mail an meinen Kollegen übergeben.",
        keywords: ["aufgaben", "kollege", "kollegin", "vertretung", "email", "e-mail", "übergeben", "projekt", "danke"],
      },
    ],
    usefulPhrases: [
      { native: "sich krankmelden", meaningVi: "Báo nghỉ ốm với công ty" },
      { native: "die Krankschreibung (eAU)", meaningVi: "Giấy chứng nhận nghỉ ốm điện tử", article: "die" },
      { native: "die Vertretung", meaningVi: "Người làm thay / bàn giao tạm thời", article: "die" },
      { native: "Ich gebe Ihnen sofort Bescheid.", meaningVi: "Tôi sẽ báo lại ngay cho anh/chị." },
    ],
    fallbackReplies: [
      {
        native: "Ohje, das tut mir leid zu hören! Gehen Sie heute zum Hausarzt, damit wir wissen, wie lange Sie voraussichtlich ausfallen?",
        translationVi: "Ôi, rất tiếc khi nghe vậy! Hôm nay bạn có đi khám bác sĩ gia đình để công ty biết dự kiến bạn nghỉ mấy ngày không?",
      },
      {
        native: "Super, die elektronische Krankschreibung (eAU) ruft unsere Personalabteilung dann ab. Wie sieht es mit den Terminen heute aus — braucht jemand eine kurze Übergabe?",
        translationVi: "Tuyệt, phòng nhân sự sẽ tự tải giấy nghỉ ốm điện tử eAU. Còn các lịch hôm nay thì sao — có cần bàn giao nhanh cho ai không?",
      },
      {
        native: "Vielen Dank für die schnelle Information und die tolle Vorbereitung! Kurieren Sie sich gut aus — gute Besserung!",
        translationVi: "Cảm ơn bạn đã báo sớm và chuẩn bị bàn giao chu đáo! Bạn nghỉ ngơi cho mau khỏe nhé!",
      },
    ],
  },
  {
    id: "de_nachbar_laerm",
    languageCode: "de",
    levelCode: "B1",
    category: "daily",
    categoryLabelVi: "Đời sống",
    titleVi: "Trao đổi lịch sự với hàng xóm về tiếng ồn chung cư",
    settingVi: "Đã 22:30 (giờ yên lặng Nachtruhe tại Đức) mà căn hộ bên cạnh vẫn mở nhạc khá lớn. Bạn sang gõ cửa trao đổi nhẹ nhàng.",
    aiRoleVi: "Hàng xóm căn hộ bên cạnh (Lukas)",
    estimatedMinutes: 4,
    openingLine: {
      native: "Hallo! Oh, entschuldige — ist unsere Musik etwa zu laut bei dir drüben?",
      translationVi: "Chào bạn! Ôi xin lỗi — nhạc bên mình mở có bị to quá sang bên phòng bạn không?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Trình bày lịch sự rằng nhạc hơi to và ngày mai bạn phải dậy sớm",
        hintNative: "Hallo Lukas, ja, die Musik ist leider ziemlich laut und ich muss morgen früh arbeiten.",
        keywords: ["laut", "musik", "früh", "arbeiten", "schlafen", "prüfung", "morgen", "leider"],
      },
      {
        id: "m2",
        labelVi: "Nhắc khéo giờ yên lặng (Ruhezeit sau 22h) và mong tôn trọng nhau (Rücksicht)",
        hintNative: "Ab 22 Uhr gilt im Haus die Ruhezeit. Könntest du die Musik bitte etwas leiser drehen?",
        keywords: ["ruhezeit", "hausordnung", "leiser", "rücksicht", "22", "uhr", "bitte"],
      },
      {
        id: "m3",
        labelVi: "Thống nhất giải pháp vui vẻ để giữ hòa khí hàng xóm",
        hintNative: "Kein Problem, am Wochenende ist es entspannter — danke für dein Verständnis!",
        keywords: ["verständnis", "danke", "wochenende", "bescheid", "kein problem", "schönen abend", "nacht"],
      },
    ],
    usefulPhrases: [
      { native: "die Ruhezeit / Nachtruhe", meaningVi: "Khung giờ giữ yên lặng (22:00–06:00)", article: "die" },
      { native: "Rücksicht nehmen auf + Akk.", meaningVi: "Tôn trọng / để ý tới người khác" },
      { native: "Könnten Sie es bitte etwas leiser stellen?", meaningVi: "Bạn có thể vặn nhỏ xuống một chút được không?" },
      { native: "die Hausordnung", meaningVi: "Nội quy tòa nhà / chung cư", article: "die" },
    ],
    fallbackReplies: [
      {
        native: "Oh Mann, das war mir gar nicht bewusst, dass die Wände hier so dünn sind! Ab wann gilt hier nochmal die offizielle Ruhezeit im Mietshaus?",
        translationVi: "Ôi trời, mình không để ý tường ở đây cách âm kém thế! Ở tòa nhà mình giờ yên lặng chính thức bắt đầu từ mấy giờ nhỉ?",
      },
      {
        native: "Verstehe total, ich drehe die Lautstärke sofort runter und mache das Fenster zu. Wenn ich am Wochenende mal Besuch habe, gebe ich dir vorher kurz Bescheid!",
        translationVi: "Mình hiểu hoàn toàn, mình vặn nhỏ nhạc ngay và đóng cửa sổ lại. Cuối tuần nào có khách mình sẽ báo trước cho bạn nhé!",
      },
      {
        native: "Danke, dass du direkt vorbeigekommen bist statt dich beim Vermieter zu beschweren. Schlaf gut!",
        translationVi: "Cảm ơn bạn đã sang nói trực tiếp thay vì phàn nàn với chủ nhà. Chúc bạn ngủ ngon!",
      },
    ],
  },
  {
    id: "de_duales_studium_ausbildung",
    languageCode: "de",
    levelCode: "B2",
    category: "work",
    categoryLabelVi: "Thủ tục & Công việc",
    titleVi: "Phỏng vấn chọn lộ trình Ausbildung / Duales Studium",
    settingVi: "Bạn trao đổi với cán bộ phụ trách đào tạo (Ausbildungsleiter) về nguyện vọng học nghề kép / đại học kép tại Đức.",
    aiRoleVi: "Cán bộ đào tạo doanh nghiệp (Herr Brandt)",
    estimatedMinutes: 5,
    openingLine: {
      native: "Schön, dass Sie heute da sind! Warum haben Sie sich speziell für eine Ausbildung beziehungsweise ein duales Studium bei uns entschieden?",
      translationVi: "Rất vui được gặp bạn hôm nay! Vì sao bạn lại đặc biệt chọn chương trình học nghề / đại học kép tại công ty chúng tôi?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Giải thích lý do chọn kết hợp lý thuyết (Theorie) và thực hành (Praxis)",
        hintNative: "Ich habe mich für dieses Modell entschieden, weil ich Theorie und Praxis direkt verbinden möchte.",
        keywords: ["theorie", "praxis", "verbinden", "ausbildung", "studium", "duales", "erfahrung", "entschieden"],
      },
      {
        id: "m2",
        labelVi: "Trình bày 1 kinh nghiệm thực tập / kỹ năng làm việc thực tế bạn đã có",
        hintNative: "Während meines Praktikums habe ich gelernt, selbstständig zu arbeiten und Verantwortung zu übernehmen.",
        keywords: ["praktikum", "erfahrung", "selbstständig", "verantwortung", "team", "gelernt", "nebenjob"],
      },
      {
        id: "m3",
        labelVi: "Hỏi về cơ hội được giữ lại làm việc (Übernahme) hoặc mô hình giờ làm",
        hintNative: "Wie hoch sind die Chancen auf eine Übernahme nach dem Abschluss und welche Weiterbildungen gibt es?",
        keywords: ["übernahme", "weiterbildung", "abschluss", "arbeitszeit", "chancen", "frage", "perspektive"],
      },
    ],
    usefulPhrases: [
      { native: "sich entscheiden für + Akk.", meaningVi: "Quyết định chọn phương án nào" },
      { native: "Theorie und Praxis verbinden", meaningVi: "Kết hợp lý thuyết và thực hành" },
      { native: "die Übernahmechance", meaningVi: "Cơ hội được tuyển chính thức sau tốt nghiệp", article: "die" },
      { native: "Verantwortung übernehmen", meaningVi: "Đảm nhận trách nhiệm" },
    ],
    fallbackReplies: [
      {
        native: "Die Verbindung von Theorie und Praxis ist tatsächlich der größte Vorteil unseres Programms. Haben Sie bereits praktische Erfahrungen, etwa durch ein Praktikum oder einen Nebenjob?",
        translationVi: "Sự kết hợp lý thuyết và thực hành đúng là ưu điểm lớn nhất của chương trình bên tôi. Bạn đã có kinh nghiệm thực tế nào qua kỳ thực tập hay việc làm thêm chưa?",
      },
      {
        native: "Das klingt nach einer sehr soliden Basis! Haben Sie noch konkrete Fragen zur Vergütung, zu den Arbeitszeitmodellen oder zu den Übernahmechancen nach dem Abschluss?",
        translationVi: "Nghe rất có nền tảng vững chắc! Bạn còn câu hỏi cụ thể nào về trợ cấp đào tạo, mô hình giờ làm hay cơ hội giữ lại sau tốt nghiệp không?",
      },
      {
        native: "Über 85 Prozent unserer Absolventen übernehmen wir direkt in ein unbefristetes Arbeitsverhältnis. Vielen Dank für das überzeugende Gespräch!",
        translationVi: "Hơn 85% học viên tốt nghiệp được chúng tôi ký hợp đồng chính thức không thời hạn. Cảm ơn bạn vì buổi trao đổi rất thuyết phục!",
      },
    ],
  },
  {
    id: "de_goethe_b1_b2_diskussion",
    languageCode: "de",
    levelCode: "B2",
    category: "work",
    categoryLabelVi: "Luyện nói Goethe B1/B2",
    titleVi: "Tranh luận Pro & Kontra chuẩn Goethe B2: Homeoffice hay Văn phòng?",
    settingVi: "Mô phỏng phần thi Nói Goethe B2 (Diskussion): Bạn và bạn thi cần cân nhắc ưu/nhược điểm của làm việc tại nhà (Homeoffice) và chốt giải pháp chung.",
    aiRoleVi: "Bạn thi cùng phòng Goethe B2 (Jonas)",
    estimatedMinutes: 5,
    openingLine: {
      native: "Lass uns direkt starten! Immer mehr Firmen bieten Homeoffice an. Ich finde, man spart enorm viel Pendelzeit. Wie siehst du das?",
      translationVi: "Bắt đầu ngay nhé! Ngày càng nhiều công ty cho làm việc tại nhà. Mình thấy tiết kiệm được rất nhiều thời gian đi lại. Bạn nghĩ sao?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Bày tỏ quan điểm (đồng tình 1 phần) và nêu 1 lợi ích của Homeoffice",
        hintNative: "Da stimme ich dir teilweise zu. Einerseits spart man Zeit und kann konzentrierter arbeiten.",
        keywords: ["stimme", "meinung", "einerseits", "vorteil", "zeit", "flexibel", "konzentriert", "recht"],
      },
      {
        id: "m2",
        labelVi: "Phản biện nêu 1 nhược điểm (thiếu giao tiếp nhóm / khó tách bạch công việc)",
        hintNative: "Andererseits fehlt der persönliche Austausch im Team und man muss manchmal Isolation in Kauf nehmen.",
        keywords: ["andererseits", "nachteil", "kontakt", "austausch", "team", "grenze", "kauf nehmen", "aber", "jedoch"],
      },
      {
        id: "m3",
        labelVi: "Đề xuất giải pháp trung hòa (mô hình Hybrid 2–3 ngày/tuần) để kết luận chung",
        hintNative: "Deshalb wäre ein hybrides Arbeitszeitmodell der beste Kompromiss — zum Beispiel drei Tage Büro und zwei Tage Homeoffice.",
        keywords: ["kompromiss", "hybrid", "lösung", "vorschlag", "einigen", "tage", "büro", "deshalb", "zusammenfassend"],
      },
    ],
    usefulPhrases: [
      { native: "Meiner Meinung nach ...", meaningVi: "Theo quan điểm của tôi..." },
      { native: "Einerseits ..., andererseits ...", meaningVi: "Một mặt ..., mặt khác..." },
      { native: "etwas in Kauf nehmen", meaningVi: "Chấp nhận đánh đổi điều gì" },
      { native: "einen guten Kompromiss finden", meaningVi: "Tìm ra một giải pháp dung hòa tốt" },
    ],
    fallbackReplies: [
      {
        native: "Guter Punkt! Wenn ich allerdings an neue Mitarbeitende denke, befürchte ich, dass der spontane Austausch im Team leidet. Welche Nachteile siehst du denn im reinen Homeoffice?",
        translationVi: "Ý hay đấy! Tuy nhiên nếu nghĩ đến nhân viên mới, mình lo là sự trao đổi tự nhiên trong nhóm sẽ bị giảm. Bạn thấy làm ở nhà hoàn toàn có nhược điểm gì?",
      },
      {
        native: "Da hast du absolut recht — die Grenze zwischen Arbeit und Freizeit verschwimmt schnell. Auf welche gemeinsame Lösung könnten wir uns also einigen?",
        translationVi: "Bạn hoàn toàn có lý — ranh giới giữa công việc và thời gian riêng rất dễ bị mờ. Vậy chúng ta có thể thống nhất giải pháp chung nào?",
      },
      {
        native: "Ein hybrides Modell mit festen Teamtagen im Büro klingt nach einem perfekten Kompromiss! Damit haben wir beide Seiten super abgedeckt.",
        translationVi: "Mô hình kết hợp (Hybrid) có ngày họp nhóm cố định tại văn phòng nghe như một thỏa hiệp hoàn hảo! Vậy là hai đứa đã bao quát cả hai chiều rất tốt.",
      },
    ],
  },

  // =========================================================================
  // CHINESE (ZH) — 12 REAL-LIFE SCENARIOS (HSK 1 -> HSK 5 / TOCFL)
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
  {
    id: "zh_hotel_checkin",
    languageCode: "zh",
    levelCode: "HSK 2",
    category: "travel",
    categoryLabelVi: "Di chuyển",
    titleVi: "Nhận phòng khách sạn & xin đổi phòng yên tĩnh",
    settingVi: "Bạn vừa đến khách sạn ở Hàng Châu/Đài Bắc, làm thủ tục nhận phòng và muốn xin phòng tầng cao yên tĩnh.",
    aiRoleVi: "Lễ tân khách sạn (前台)",
    estimatedMinutes: 4,
    openingLine: {
      native: "您好，欢迎入住本酒店！请问您有预订房间吗？",
      traditional: "您好，歡迎入住本飯店！請問您有預訂房間嗎？",
      pinyin: "Nín hǎo, huānyíng rùzhù běn jiǔdiàn! Qǐngwèn nín yǒu yùdìng fángjiān ma?",
      translationVi: "Xin chào, chào mừng quý khách! Xin hỏi bạn đã đặt phòng trước chưa ạ?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Báo tên đặt phòng và đưa hộ chiếu làm thủ tục nhận phòng",
        hintNative: "你好，我预订了一间双人房，这是我的护照。",
        hintTraditional: "你好，我預訂了一間雙人房，這是我的護照。",
        hintPinyin: "Nǐ hǎo, wǒ yùdìngle yī jiān shuāngrénfáng, zhè shì wǒ de hùzhào.",
        keywords: ["预订", "預訂", "房间", "房間", "护照", "護照", "入住", "名字"],
      },
      {
        id: "m2",
        labelVi: "Xin phòng tầng cao yên tĩnh & hỏi giờ ăn sáng / Wi-Fi",
        hintNative: "请问可以安排安静一点的高楼层房间吗？早餐几点开始？",
        hintTraditional: "請問可以安排安靜一點的高樓層房間嗎？早餐幾點開始？",
        hintPinyin: "Qǐngwèn kěyǐ ānpái ānjìng yīdiǎn de gāolóucéng fángjiān ma? Zǎocān jǐ diǎn kāishǐ?",
        keywords: ["安静", "安靜", "楼层", "樓層", "早餐", "wifi", "网络", "網絡", "密码", "密碼"],
      },
      {
        id: "m3",
        labelVi: "Hỏi giờ trả phòng (退房) & cảm ơn lễ tân",
        hintNative: "请问退房时间是几点？谢谢你的安排。",
        hintTraditional: "請問退房時間是幾點？謝謝你的安排。",
        hintPinyin: "Qǐngwèn tuìfáng shíjiān shì jǐ diǎn? Xièxie nǐ de ānpái.",
        keywords: ["退房", "几点", "幾點", "时间", "時間", "谢谢", "謝謝", "房卡"],
      },
    ],
    usefulPhrases: [
      { native: "我预订了一间房。", traditional: "我預訂了一間房。", pinyin: "Wǒ yùdìngle yī jiān fáng.", meaningVi: "Tôi đã đặt một phòng." },
      { native: "请问早餐几点开始？", traditional: "請問早餐幾點開始？", pinyin: "Qǐngwèn zǎocān jǐ diǎn kāishǐ?", meaningVi: "Xin hỏi bữa sáng mấy giờ bắt đầu?" },
      { native: "退房时间是几点？", traditional: "退房時間是幾點？", pinyin: "Tuìfáng shíjiān shì jǐ diǎn?", meaningVi: "Giờ trả phòng là mấy giờ?" },
    ],
    fallbackReplies: [
      {
        native: "查到您的预订了！请问对房间楼层或者朝向有什么特别要求吗？",
        traditional: "查到您的預訂了！請問對房間樓層或者方向有什麼特別要求嗎？",
        pinyin: "Chádào nín de yùdìng le! Qǐngwèn duì fángjiān lóucéng yǒu shénme yāoqiú ma?",
        translationVi: "Tôi thấy đơn đặt của bạn rồi! Bạn có yêu cầu gì đặc biệt về tầng hay hướng phòng không?",
      },
      {
        native: "没问题，帮您安排在十二楼不临街的房间！早餐是早上七点到十点，在二楼餐厅。",
        traditional: "沒問題，幫您安排在十二樓安靜的房間！早餐是早上七點到十點，在二樓餐廳。",
        pinyin: "Méi wèntí, bāng nín ānpái zài shí'èr lóu! Zǎocān shì zǎoshang qī diǎn dào shí diǎn.",
        translationVi: "Không vấn đề, tôi xếp cho bạn phòng tầng 12 yên tĩnh! Bữa sáng từ 7h đến 10h ở nhà hàng tầng 2.",
      },
      {
        native: "退房时间是中午十二点前。这是您的房卡，祝您入住愉快！",
        traditional: "退房時間是中午十二點前。這是您的房卡，祝您入住愉快！",
        pinyin: "Tuìfáng shíjiān shì zhōngwǔ shí'èr diǎn qián. Zhè shì nín de fángkǎ!",
        translationVi: "Giờ trả phòng là trước 12h trưa. Thẻ phòng của bạn đây, chúc bạn nghỉ ngơi thoải mái!",
      },
    ],
  },
  {
    id: "zh_clinic_pharmacy",
    languageCode: "zh",
    levelCode: "HSK 3",
    category: "daily",
    categoryLabelVi: "Đời sống",
    titleVi: "Mua thuốc tại hiệu thuốc & mô tả triệu chứng cảm",
    settingVi: "Bạn bị đau họng và hơi sốt khi đi công tác ở Trung Quốc, ghé hiệu thuốc nhờ dược sĩ tư vấn.",
    aiRoleVi: "Dược sĩ hiệu thuốc (药师)",
    estimatedMinutes: 4,
    openingLine: {
      native: "您好！请问哪里不舒服，想买什么药？",
      traditional: "您好！請問哪裡不舒服，想買什麼藥？",
      pinyin: "Nín hǎo! Qǐngwèn nǎlǐ bù shūfu, xiǎng mǎi shénme yào?",
      translationVi: "Xin chào! Xin hỏi bạn thấy khó chịu ở đâu và muốn mua thuốc gì ạ?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Mô tả rõ 2 triệu chứng (đau họng, ho, sốt, nghẹt mũi...)",
        hintNative: "我从昨天开始嗓子疼，还有点咳嗽和发烧。",
        hintTraditional: "我從昨天開始喉嚨痛，還有點咳嗽和發燒。",
        hintPinyin: "Wǒ cóng zuótiān kāishǐ sǎngzi téng, hái yǒudiǎn késou hé fāshāo.",
        keywords: ["嗓子", "喉咙", "喉嚨", "疼", "痛", "发烧", "發燒", "咳嗽", "感冒", "头疼", "頭痛"],
      },
      {
        id: "m2",
        labelVi: "Hỏi liều dùng (ngày uống mấy lần, trước hay sau ăn)",
        hintNative: "请问这个药一天吃几次？饭前还是饭后吃？",
        hintTraditional: "請問這個藥一天吃幾次？飯前還是飯後吃？",
        hintPinyin: "Qǐngwèn zhège yào yītiān chī jǐ cì? Fànqián háishì fànhòu chī?",
        keywords: ["几次", "幾次", "饭后", "飯後", "饭前", "飯前", "怎么吃", "怎麼吃", "过敏", "過敏"],
      },
      {
        id: "m3",
        labelVi: "Hỏi có gây buồn ngủ không & cảm ơn thanh toán",
        hintNative: "吃了会犯困吗？好的，请帮我结账，谢谢！",
        hintTraditional: "吃了會想睡覺嗎？好的，請幫我結帳，謝謝！",
        hintPinyin: "Chīle huì fànkùn ma? Hǎo de, qǐng bāng wǒ jiézhàng, xièxie!",
        keywords: ["困", "睡觉", "睡覺", "结账", "結帳", "多少钱", "多少錢", "谢谢", "謝謝"],
      },
    ],
    usefulPhrases: [
      { native: "我嗓子疼，有点发烧。", traditional: "我喉嚨痛，有點發燒。", pinyin: "Wǒ sǎngzi téng, yǒudiǎn fāshāo.", meaningVi: "Tôi bị đau họng và hơi sốt." },
      { native: "一天吃几次？饭后吃吗？", traditional: "一天吃幾次？飯後吃嗎？", pinyin: "Yītiān chī jǐ cì? Fànhòu chī ma?", meaningVi: "Một ngày uống mấy lần? Uống sau ăn phải không?" },
      { native: "吃了会犯困吗？", traditional: "吃了會想睡覺嗎？", pinyin: "Chīle huì fànkùn ma?", meaningVi: "Uống vào có bị buồn ngủ không?" },
    ],
    fallbackReplies: [
      {
        native: "听起来是风热感冒。您对什么药物过敏吗？我可以给您配一款喉片和感冒药。",
        traditional: "聽起來是一般感冒。您對什麼藥物過敏嗎？我幫您配潤喉片和感冒藥。",
        pinyin: "Tīng qǐlái shì gǎnmào. Nín duì shénme yàowù guòmǐn ma?",
        translationVi: "Nghe giống bị cảm rồi. Bạn có dị ứng thuốc gì không? Tôi lấy cho bạn viên ngậm họng và thuốc cảm nhé.",
      },
      {
        native: "这款药一天吃三次，每次两粒，建议饭后用温水送服。白天吃的这盒不会犯困。",
        traditional: "這款藥一天吃三次，每次兩顆，建議飯後配溫開水服用，不會想睡覺。",
        pinyin: "Zhè kuǎn yào yītiān chī sān cì, jiànyì fànhòu yòng wēnshuǐ fúyòng, bù huì fànkùn.",
        translationVi: "Thuốc này uống ngày 3 lần, mỗi lần 2 viên sau bữa ăn với nước ấm. Loại ban ngày không gây buồn ngủ đâu.",
      },
      {
        native: "一共四十五块。记得多喝温水早点休息，祝您早日康复！",
        traditional: "一共四十五塊。記得多喝溫水早點休息，祝您早日康復！",
        pinyin: "Yīgòng sìshíwǔ kuài. Jìde duō hē wēnshuǐ, zhù nín zǎorì kāngfù!",
        translationVi: "Tổng cộng 45 tệ. Nhớ uống nhiều nước ấm và nghỉ sớm, chúc bạn mau khỏi!",
      },
    ],
  },
  {
    id: "zh_factory_quote",
    languageCode: "zh",
    levelCode: "HSK 3",
    category: "work",
    categoryLabelVi: "Thương mại & XNK",
    titleVi: "Hỏi báo giá, MOQ & mẫu thử với xưởng Trung Quốc",
    settingVi: "Bạn làm việc với nhà cung cấp tại Quảng Châu/Thâm Quyến để hỏi đơn giá sỉ, số lượng đặt tối thiểu (MOQ) và gửi hàng mẫu.",
    aiRoleVi: "Quản lý kinh doanh xưởng (林经理)",
    estimatedMinutes: 5,
    openingLine: {
      native: "您好！感谢咨询我们工厂的产品，请问您目前对哪一款感兴趣，预计采购量是多少？",
      traditional: "您好！感謝諮詢我們工廠的產品，請問您目前對哪一款感興趣，預計採購量是多少？",
      pinyin: "Nín hǎo! Gǎnxiè zīxún wǒmen gōngchǎng de chǎnpǐn, qǐngwèn yùjì cǎigòuliàng shì duōshǎo?",
      translationVi: "Xin chào! Cảm ơn bạn đã liên hệ xưởng chúng tôi, bạn đang quan tâm mẫu nào và dự kiến nhập số lượng bao nhiêu?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Hỏi bảng báo giá (报价) và số lượng đặt tối thiểu (起订量 MOQ)",
        hintNative: "林经理你好，麻烦发一下最新报价表，这款的起订量是多少？",
        hintTraditional: "林經理你好，麻煩發一下最新報價表，這款的起訂量是多少？",
        hintPinyin: "Lín jīnglǐ nǐ hǎo, máfan fā yīxià zuìxīn bàojiàbiǎo, qǐdìngliàng shì duōshǎo?",
        keywords: ["报价", "報價", "价格", "價格", "起订量", "起訂量", "moq", "单价", "單價"],
      },
      {
        id: "m2",
        labelVi: "Đề nghị gửi hàng mẫu (样品) và hỏi thời gian sản xuất (交货期)",
        hintNative: "下大单之前我们可以先拿样品测试吗？交货期大概几天？",
        hintTraditional: "下大單之前我們可以先拿樣品測試嗎？交貨期大概幾天？",
        hintPinyin: "Xià dàdān zhīqián kěyǐ xiān ná yàngpǐn cèshì ma? Jiāohuòqī dàgài jǐ tiān?",
        keywords: ["样品", "樣品", "测试", "測試", "交货", "交貨", "生产", "生產", "几天", "幾天"],
      },
      {
        id: "m3",
        labelVi: "Thương lượng mức chiết khấu nếu đặt 500–1000 sản phẩm",
        hintNative: "如果我们首单订五百件，价格能再优惠一点吗？",
        hintTraditional: "如果我們首單訂五百件，價格能再優惠一點嗎？",
        hintPinyin: "Rúguǒ wǒmen shǒudān dìng wǔbǎi jiàn, jiàgé néng zài yōuhuì yīdiǎn ma?",
        keywords: ["优惠", "優惠", "便宜", "折扣", "五百", "一千", "长期", "長期", "合作"],
      },
    ],
    usefulPhrases: [
      { native: "这款产品的起订量是多少？", traditional: "這款產品的起訂量是多少？", pinyin: "Zhè kuǎn chǎnpǐn de qǐdìngliàng shì duōshǎo?", meaningVi: "Số lượng đặt tối thiểu (MOQ) của mẫu này là bao nhiêu?" },
      { native: "可以先寄样品确认质量吗？", traditional: "可以先寄樣品確認品質嗎？", pinyin: "Kěyǐ xiān jì yàngpǐn quèrèn zhìliàng ma?", meaningVi: "Có thể gửi hàng mẫu kiểm tra chất lượng trước không?" },
      { native: "长期合作的话价格能优惠吗？", traditional: "長期合作的話價格能優惠嗎？", pinyin: "Chángqī hézuò dehuà jiàgé néng yōuhuì ma?", meaningVi: "Nếu hợp tác lâu dài thì giá có ưu đãi thêm không?" },
    ],
    fallbackReplies: [
      {
        native: "标准款起订量是三百件，单价三十八块人民币。如果您需要定制Logo，起订量是五百件。",
        traditional: "標準款起訂量是三百件，單價三十八塊人民幣。客製Logo起訂量是五百件。",
        pinyin: "Biāozhǔnkuǎn qǐdìngliàng shì sānbǎi jiàn, dānjià sānshíbā kuài.",
        translationVi: "Mẫu tiêu chuẩn MOQ là 300 chiếc, đơn giá 38 tệ. Nếu in logo riêng thì MOQ là 500 chiếc.",
      },
      {
        native: "完全可以！样品三天内就能顺丰发出，正式大货的交货期大概在十到十二个工作日。",
        traditional: "完全可以！樣品三天內寄出，正式大貨的交貨期約十到十二個工作天。",
        pinyin: "Wánquán kěyǐ! Yàngpǐn sān tiān nèi fāchū, jiāohuòqī dàgài shí dào shí'èr gè gōngzuòrì.",
        translationVi: "Hoàn toàn được! Mẫu gửi đi trong 3 ngày, còn đơn lớn thời gian sản xuất khoảng 10–12 ngày làm việc.",
      },
      {
        native: "如果是五百件并且长期合作，我可以帮您申请九五折优惠。我马上把正式报价单发到您邮箱！",
        traditional: "如果是五百件且長期合作，我幫您申請九五折優惠，馬上把報價單寄給您！",
        pinyin: "Rúguǒ shì wǔbǎi jiàn qiě chángqī hézuò, kěyǐ shēnqǐng jiǔwǔ zhé yōuhuì.",
        translationVi: "Nếu đơn 500 chiếc và hợp tác lâu dài, tôi xin giảm thêm 5% cho bạn. Tôi gửi bảng báo giá chính thức qua email ngay!",
      },
    ],
  },
  {
    id: "zh_logistics_customs",
    languageCode: "zh",
    levelCode: "HSK 4",
    category: "work",
    categoryLabelVi: "Thương mại & XNK",
    titleVi: "Xử lý lô hàng chậm tiến độ & đối chiếu vận đơn",
    settingVi: "Lô hàng xuất sang Việt Nam bị chậm 2 ngày so với kế hoạch, bạn gọi cho đối tác logistics để tra vận đơn và chốt ngày về kho.",
    aiRoleVi: "Điều phối vận tải (张主管)",
    estimatedMinutes: 5,
    openingLine: {
      native: "您好，这边是跨境物流部。请问您要查询哪一票货物的运单号？",
      traditional: "您好，這裡是跨境物流部。請問您要查詢哪一批貨的運單號？",
      pinyin: "Nín hǎo, zhèbiān shì kuàjìng wùliúbù. Qǐngwèn yào cháxún nǎ yī piào huòwù?",
      translationVi: "Xin chào, đây là bộ phận Logistics xuyên biên giới. Bạn cần tra cứu mã vận đơn của lô hàng nào ạ?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Báo lô hàng bị trễ và hỏi rõ nguyên nhân đang kẹt ở đâu (hải quan / kho)",
        hintNative: "张主管您好，我们这批货已经延误两天了，目前卡在海关还是中转仓？",
        hintTraditional: "張主管您好，我們這批貨已經延誤兩天了，目前卡在海關還是中轉倉？",
        hintPinyin: "Zhāng zhǔguǎn nín hǎo, zhè pī huò yǐjīng yánwù liǎng tiān le, mùqián kǎ zài hǎiguān ma?",
        keywords: ["延误", "延誤", "迟", "遲", "海关", "海關", "清关", "清關", "运单", "運單", "物流"],
      },
      {
        id: "m2",
        labelVi: "Hỏi có cần bổ sung chứng từ (hóa đơn / packing list) để thông quan nhanh không",
        hintNative: "清关那边需要我们补充发票或者装箱单吗？",
        hintTraditional: "清關那邊需要我們補充發票或者裝箱單嗎？",
        hintPinyin: "Qīngguān nàbiān xūyào bǔchōng fāpiào huòzhě zhuāngxiāngdān ma?",
        keywords: ["发票", "發票", "装箱单", "裝箱單", "资料", "資料", "文件", "补充", "補充", "清关", "清關"],
      },
      {
        id: "m3",
        labelVi: "Chốt mốc thời gian dự kiến hàng về kho để báo lại khách hàng",
        hintNative: "客户催得很紧，请问最晚什么时候能入库？麻烦发一下最新追踪链接。",
        hintTraditional: "客戶催得很緊，請問最晚什麼時候能入庫？麻煩發一下最新追蹤連結。",
        hintPinyin: "Kèhù cuī de hěn jǐn, zuìwǎn shénme shíhou néng rùkù?",
        keywords: ["入库", "入庫", "到达", "到達", "最晚", "什么时候", "什麼時候", "客户", "客戶", "追踪", "追蹤"],
      },
    ],
    usefulPhrases: [
      { native: "这批货目前清关进度如何？", traditional: "這批貨目前清關進度如何？", pinyin: "Zhè pī huò mùqián qīngguān jìndù rúhé?", meaningVi: "Tiến độ thông quan lô hàng này hiện ra sao?" },
      { native: "需要补充商业发票和装箱单吗？", traditional: "需要補充商業發票和裝箱單嗎？", pinyin: "Xūyào bǔchōng shāngyè fāpiào hé zhuāngxiāngdān ma?", meaningVi: "Có cần bổ sung hóa đơn thương mại và packing list không?" },
      { native: "最晚什么时候能入库？", traditional: "最晚什麼時候能入庫？", pinyin: "Zuìwǎn shénme shíhou néng rùkù?", meaningVi: "Muộn nhất khi nào hàng có thể nhập kho?" },
    ],
    fallbackReplies: [
      {
        native: "刚核实过了，这票货昨晚已经在口岸排队查验，因为天气原因清关稍慢了一天。",
        traditional: "剛核實過了，這批貨昨晚已在口岸排隊查驗，因天氣原因清關慢了一天。",
        pinyin: "Gāng héshí guò le, zhè piào huò yǐjīng zài kǒu'àn páiduì cháyàn.",
        translationVi: "Tôi vừa kiểm tra xong, lô hàng tối qua đã xếp hàng kiểm hóa tại cửa khẩu, do thời tiết nên thông quan chậm mất 1 ngày.",
      },
      {
        native: "单证都齐全，不需要补资料。我们的报关行正在加急跟进放行。",
        traditional: "單證都齊全，不需要補資料。報關行正在加急跟進放行。",
        pinyin: "Dānzhèng dōu qíquán, bù xūyào bǔ zīliào, zhèngzài jiājí gēnjìn.",
        translationVi: "Chứng từ đều đầy đủ, không cần bổ sung thêm. Bên khai hải quan đang thúc đẩy thông quan khẩn rồi.",
      },
      {
        native: "预计明天下午五点前一定能顺利入库，放行后我第一时间把回单发给您！",
        traditional: "預計明天下午五點前一定能順利入庫，放行後我第一時間通知您！",
        pinyin: "Yùjì míngtiān xiàwǔ wǔ diǎn qián shùnlì rùkù.",
        translationVi: "Dự kiến trước 5h chiều mai chắc chắn nhập kho suôn sẻ, thông quan xong tôi gửi biên bản cho bạn ngay!",
      },
    ],
  },
  {
    id: "zh_hskk_opinion",
    languageCode: "zh",
    levelCode: "HSK 4",
    category: "work",
    categoryLabelVi: "Khẩu ngữ HSKK",
    titleVi: "Thực chiến Khẩu ngữ HSKK — Trình bày quan điểm tự nhiên",
    settingVi: "Mô phỏng phần trả lời câu hỏi tình huống HSKK Trung cấp: giám khảo hỏi quan điểm về việc học ngoại ngữ online và làm việc từ xa.",
    aiRoleVi: "Giám khảo Khẩu ngữ HSKK",
    estimatedMinutes: 4,
    openingLine: {
      native: "你好！欢迎来到HSKK口语实战环节。请问你觉得在线学习外语最大的优点是什么？",
      traditional: "你好！歡迎來到HSKK口語實戰環節。請問你覺得線上學習外語最大的優點是什麼？",
      pinyin: "Nǐ hǎo! Qǐngwèn nǐ juéde zàixiàn xuéxí wàiyǔ zuìdà de yōudiǎn shì shénme?",
      translationVi: "Xin chào! Chào mừng đến vòng thực chiến khẩu ngữ HSKK. Bạn thấy ưu điểm lớn nhất của học ngoại ngữ online là gì?",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Nêu rõ quan điểm kèm 1 cặp từ nối (因为…所以… / 不但…而且…)",
        hintNative: "我觉得在线学习不但时间灵活，而且可以反复练习听力和口语。",
        hintTraditional: "我覺得線上學習不但時間靈活，而且可以反覆練習聽力和口語。",
        hintPinyin: "Wǒ juéde zàixiàn xuéxí bùdàn shíjiān línghuó, érqiě kěyǐ fǎnfù liànxí.",
        keywords: ["因为", "因為", "所以", "不但", "而且", "虽然", "雖然", "方便", "灵活", "靈活"],
      },
      {
        id: "m2",
        labelVi: "Đưa ra 1 ví dụ thực tế từ thói quen học hằng ngày của chính bạn",
        hintNative: "比如我每天早上用十五分钟复习生词和做对话练习。",
        hintTraditional: "比如我每天早上用十五分鐘複習生詞和做對話練習。",
        hintPinyin: "Bǐrú wǒ měitiān zǎoshang yòng shíwǔ fēnzhōng fùxí shēngcí.",
        keywords: ["比如", "每天", "习惯", "習慣", "练习", "練習", "复习", "複習", "自己"],
      },
      {
        id: "m3",
        labelVi: "Nêu 1 thách thức nhỏ và cách khắc phục (VD: cần tính tự giác)",
        hintNative: "不过在线学习需要很强的自律，只要坚持下去就会看到效果。",
        hintTraditional: "不過線上學習需要很強的自律，只要堅持下去就會看到效果。",
        hintPinyin: "Bùguò xūyào hěn qiáng de zìlǜ, zhǐyào jiānchí jiù huì kàndào xiàoguǒ.",
        keywords: ["不过", "不過", "但是", "坚持", "堅持", "自律", "只要", "克服", "效果"],
      },
    ],
    usefulPhrases: [
      { native: "在我看来，最大的优点是……", traditional: "在我看來，最大的優點是……", pinyin: "Zài wǒ kànlái, zuìdà de yōudiǎn shì...", meaningVi: "Theo quan điểm của tôi, ưu điểm lớn nhất là..." },
      { native: "举个例子来说，……", traditional: "舉個例子來說，……", pinyin: "Jǔ gè lìzi lái shuō, ...", meaningVi: "Lấy một ví dụ cụ thể thì..." },
      { native: "只要坚持下去，就会有进步。", traditional: "只要堅持下去，就會有進步。", pinyin: "Zhǐyào jiānchí xiàqù, jiù huì yǒu jìnbù.", meaningVi: "Chỉ cần kiên trì thì chắc chắn sẽ tiến bộ." },
    ],
    fallbackReplies: [
      {
        native: "逻辑很清晰！你能结合自己的经历，举一个具体的例子吗？",
        traditional: "邏輯很清晰！你能結合自己的經驗，舉一個具體的例子嗎？",
        pinyin: "Luóji hěn qīngxī! Nǐ néng jǔ yīgè jùtǐ de lìzi ma?",
        translationVi: "Lập luận rất rõ ràng! Bạn có thể gắn với trải nghiệm của bản thân để đưa 1 ví dụ cụ thể không?",
      },
      {
        native: "例子非常生动！那你觉得在线学习有没有什么缺点，应该怎么克服呢？",
        traditional: "例子非常生動！那你覺得線上學習有沒有什麼缺點，應該怎麼克服呢？",
        pinyin: "Lìzi fēicháng shēngdòng! Nà yǒu méiyǒu shénme quēdiǎn, zěnme kèfú ne?",
        translationVi: "Ví dụ rất sinh động! Vậy bạn thấy học online có nhược điểm gì không và nên khắc phục thế nào?",
      },
      {
        native: "回答得非常完整，既有观点又有例子和总结，达到了HSKK中级优秀水平！",
        traditional: "回答得非常完整，既有觀點又有例子和總結，達到了HSKK中級優秀水準！",
        pinyin: "Huídá de fēicháng wánzhěng, dádàole HSKK zhōngjí yōuxiù shuǐpíng!",
        translationVi: "Câu trả lời rất trọn vẹn — có quan điểm, ví dụ và đúc kết, đạt mức xuất sắc của HSKK Trung cấp!",
      },
    ],
  },
  {
    id: "zh_job_interview",
    languageCode: "zh",
    levelCode: "HSK 4",
    category: "work",
    categoryLabelVi: "Thủ tục & Công việc",
    titleVi: "Phỏng vấn ứng tuyển vị trí nhân sự / phiên dịch tiếng Trung",
    settingVi: "Bạn tham gia phỏng vấn trực tuyến với trưởng phòng nhân sự một doanh nghiệp Trung Quốc / Đài Loan tại Việt Nam.",
    aiRoleVi: "Trưởng phòng nhân sự (陈总)",
    estimatedMinutes: 5,
    openingLine: {
      native: "你好，欢迎参加今天的面试！请先用一分钟简单介绍一下你自己吧。",
      traditional: "你好，歡迎參加今天的面試！請先用一分鐘簡單介紹一下你自己吧。",
      pinyin: "Nǐ hǎo, huānyíng cānjiā jīntiān de miànshì! Qǐng xiān jiǎndān jièshào yīxià nǐ zìjǐ ba.",
      translationVi: "Xin chào, chào mừng bạn đến buổi phỏng vấn hôm nay! Trước tiên hãy tự giới thiệu ngắn gọn về bản thân nhé.",
    },
    missions: [
      {
        id: "m1",
        labelVi: "Giới thiệu ngắn về học vấn, kinh nghiệm và khả năng tiếng Trung",
        hintNative: "陈总您好，我大学学的是国际贸易，目前已经通过了HSK四级。",
        hintTraditional: "陳總您好，我大學學的是國際貿易，目前已經通過了HSK四級。",
        hintPinyin: "Chén zǒng nín hǎo, wǒ dàxué xué de shì guójì màoyì, yǐjīng tōngguòle HSK sìjí.",
        keywords: ["大学", "大學", "毕业", "畢業", "经验", "經驗", "hsk", "工作", "专业", "專業", "中文"],
      },
      {
        id: "m2",
        labelVi: "Nêu 2 điểm mạnh thực tế (giao tiếp tốt, học nhanh, chịu áp lực)",
        hintNative: "我的优点是沟通能力强，而且学习新业务非常快。",
        hintTraditional: "我的優點是溝通能力強，而且學習新業務非常快。",
        hintPinyin: "Wǒ de yōudiǎn shì gōutōng nénglì qiáng, érqiě xuéxí xīn yèwù fēicháng kuài.",
        keywords: ["优点", "優點", "优势", "優勢", "沟通", "溝通", "团队", "團隊", "负责", "負責", "学习", "學習"],
      },
      {
        id: "m3",
        labelVi: "Đặt 1 câu hỏi ngược thể hiện sự quan tâm công việc (đào tạo / lộ trình)",
        hintNative: "请问入职后前三个月主要负责哪些工作内容？",
        hintTraditional: "請問入職後前三個月主要負責哪些工作內容？",
        hintPinyin: "Qǐngwèn rùzhí hòu qián sān gè yuè zhǔyào fùzé nǎxiē gōngzuò nèiróng?",
        keywords: ["入职", "入職", "负责", "負責", "培训", "培訓", "团队", "團隊", "发展", "發展", "请问", "請問"],
      },
    ],
    usefulPhrases: [
      { native: "我的优点是沟通能力强。", traditional: "我的優點是溝通能力強。", pinyin: "Wǒ de yōudiǎn shì gōutōng nénglì qiáng.", meaningVi: "Điểm mạnh của tôi là khả năng giao tiếp tốt." },
      { native: "请问这个岗位主要负责哪些内容？", traditional: "請問這個職位主要負責哪些內容？", pinyin: "Qǐngwèn zhège gǎngwèi zhǔyào fùzé nǎxiē nèiróng?", meaningVi: "Xin hỏi vị trí này phụ trách chính những mảng nào?" },
      { native: "感谢贵公司给我这次面试机会。", traditional: "感謝貴公司給我這次面試機會。", pinyin: "Gǎnxiè guì gōngsī gěi wǒ zhè cì miànshì jīhuì.", meaningVi: "Cảm ơn quý công ty đã cho tôi cơ hội phỏng vấn này." },
    ],
    fallbackReplies: [
      {
        native: "你的中文发音很标准！能具体说说你觉得自己最适合这个岗位的优势是什么吗？",
        traditional: "你的中文發音很標準！能具體說說你最適合這個職位的優勢是什麼嗎？",
        pinyin: "Nǐ de Zhōngwén fāyīn hěn biāozhǔn! Nǐ zuì shìhé zhège gǎngwèi de yōushì shì shénme?",
        translationVi: "Phát âm tiếng Trung của bạn rất chuẩn! Bạn có thể nói cụ thể ưu thế phù hợp nhất của bạn với vị trí này không?",
      },
      {
        native: "很符合我们团队的需求！关于这个职位或者公司文化，你有什么想问我们的吗？",
        traditional: "很符合我們團隊的需求！關於這個職位或公司文化，你有什麼想問我們的嗎？",
        pinyin: "Hěn fúhé wǒmen tuánduì de xūqiú! Nǐ yǒu shénme xiǎng wèn wǒmen de ma?",
        translationVi: "Rất hợp với nhu cầu đội ngũ của tụi mình! Về vị trí hoặc văn hóa công ty, bạn có câu hỏi nào muốn hỏi lại không?",
      },
      {
        native: "问题很专业！前三个月会有资深同事一对一带教。我们这周五前会通知面试结果！",
        traditional: "問題很專業！前三個月會有資深同事一對一指導。這週五前會通知您結果！",
        pinyin: "Wèntí hěn zhuānyè! Wǒmen zhè zhōuwǔ qián huì tōngzhī miànshì jiéguǒ!",
        translationVi: "Câu hỏi rất chuyên nghiệp! 3 tháng đầu sẽ có đồng nghiệp kỳ cựu kèm 1-1. Trước thứ Sáu tụi mình sẽ báo kết quả nhé!",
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
