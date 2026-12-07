import type { Lesson } from "@/types";

export const SEED_LESSONS_CORE: Lesson[] = [
  // Lesson 1: German A1 Hello
  {
    id: "lesson_de_hello",
    unitId: "unit_de_1",
    titleVi: "Bài 1: Hallo! Wie geht's? (Chào hỏi & Tự giới thiệu)",
    estimatedMinutes: 20,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b1",
        lessonId: "lesson_de_hello",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Lời mở đầu",
          body: "Trong bài học đầu tiên này, chúng ta sẽ làm quen với những câu chào hỏi thông dụng nhất tại Đức và cách tự giới thiệu bản thân.",
        },
      },
      {
        id: "b2",
        lessonId: "lesson_de_hello",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại mẫu: Tại lớp học tiếng Đức",
          lines: [
            { speaker: "Anna", text: "Guten Tag! Ich heiße Anna. Wie heißen Sie?", translationVi: "Xin chào! Tôi tên là Anna. Ngài tên là gì?" },
            { speaker: "Nam", text: "Guten Tag! Mein Name ist Nam. Ich komme aus Vietnam.", translationVi: "Xin chào! Tên tôi là Nam. Tôi đến từ Việt Nam." },
            { speaker: "Anna", text: "Freut mich, Nam! Sprechen Sie Deutsch?", translationVi: "Rất vui được gặp bạn, Nam! Bạn có nói tiếng Đức không?" },
            { speaker: "Nam", text: "Ja, ein bisschen. Ich lerne gerade Deutsch A1.", translationVi: "Vâng, một chút. Tôi đang học tiếng Đức A1." },
          ],
        },
      },
      {
        id: "b3",
        lessonId: "lesson_de_hello",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng trọng tâm trong bài",
          words: [
            { word: "heißen", translation: "tên là (động từ)", example: "Ich heiße Anna." },
            { word: "kommen aus", translation: "đến từ", example: "Ich komme aus Vietnam." },
            { word: "sprechen", translation: "nói", example: "Ich spreche Deutsch." },
            { word: "Guten Tag", translation: "Xin chào (ban ngày)", example: "Guten Tag, Herr Müller!" },
          ],
        },
      },
      {
        id: "b4",
        lessonId: "lesson_de_hello",
        blockType: "tip",
        orderIndex: 4,
        content: {
          title: "Mẹo văn hóa Đức",
          text: "Ở Đức, khi nói chuyện với người mới quen hoặc trong môi trường công sở, luôn dùng đại từ lịch sự 'Sie' (viết hoa chữ S). Chỉ dùng 'du' với bạn bè thân thiết, người trong gia đình hoặc trẻ em.",
        },
      },
      {
        id: "b4_ex",
        lessonId: "lesson_de_hello",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành tương tác: Chọn cách chia động từ đúng",
          prompt: "Điền dạng động từ thích hợp: 'Guten Tag! Ich ___ Anna. Wie heißen Sie?'",
          questionType: "single_choice",
          options: ["heiße", "heißt", "heißen", "heiß"],
          correctAnswer: "heiße",
          explanationVi: "Chủ ngữ là đại từ ngôi thứ nhất số ít 'Ich' thì động từ heißen chia thêm đuôi '-e' thành 'heiße'.",
        },
      },
    ],
  },

  // Lesson 2: German A1 Articles
  {
    id: "lesson_de_articles",
    unitId: "unit_de_2",
    titleVi: "Bài 2: Der, Die, Das - Bí quyết làm chủ giống danh từ",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b5",
        lessonId: "lesson_de_articles",
        blockType: "grammar_breakdown",
        orderIndex: 1,
        content: {
          title: "3 giống danh từ trong tiếng Đức",
          explanation: "Mỗi danh từ tiếng Đức đều mang một giống ngữ pháp nhất định: Giống đực (maskulin - der), Giống cái (feminin - die), Giống trung (neutral - das). Khi học danh từ mới, bắt buộc phải học kèm quán từ và dạng số nhiều!",
          table: [
            { gender: "Giống đực (maskulin)", article: "der", example: "der Tisch (cái bàn)", plural: "die Tische" },
            { gender: "Giống cái (feminin)", article: "die", example: "die Lampe (cây đèn)", plural: "die Lampen" },
            { gender: "Giống trung (neutral)", article: "das", example: "das Buch (cuốn sách)", plural: "die Bücher" },
          ],
        },
      },
      {
        id: "b5_dlg",
        lessonId: "lesson_de_articles",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Tìm đồ vật trong phòng học",
          lines: [
            { speaker: "Lehrerin", text: "Was ist das hier auf dem Tisch?", translationVi: "Đây là cái gì ở trên bàn?" },
            { speaker: "Minh", text: "Das ist das Kursbuch. Und dort steht die Lampe.", translationVi: "Đó là cuốn giáo trình. Và đằng kia là cây đèn." },
            { speaker: "Lehrerin", text: "Sehr gut! Und wie heißt der Artikel von 'Tisch'?", translationVi: "Rất tốt! Thế quán từ của 'Tisch' là gì?" },
            { speaker: "Minh", text: "Der Tisch! Und im Plural sagt man 'die Tische'.", translationVi: "Der Tisch! Và ở dạng số nhiều người ta nói là 'die Tische'." },
          ],
        },
      },
      {
        id: "b5_voc",
        lessonId: "lesson_de_articles",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng danh từ kèm quán từ & số nhiều",
          words: [
            { word: "der Tisch", pronunciation: "[tɪʃ]", translation: "cái bàn (số nhiều: die Tische)", example: "Der Tisch ist neu." },
            { word: "die Lampe", pronunciation: "[ˈlampə]", translation: "cây đèn (số nhiều: die Lampen)", example: "Die Lampe ist sehr hell." },
            { word: "das Buch", pronunciation: "[buːx]", translation: "cuốn sách (số nhiều: die Bücher)", example: "Wo ist das Buch?" },
            { word: "die Zeitung", pronunciation: "[ˈt͡saɪ̯tʊŋ]", translation: "tờ báo (đuôi -ung luôn là die)", example: "Ich lese die Zeitung." },
            { word: "das Mädchen", pronunciation: "[ˈmɛːtçən]", translation: "cô bé (đuôi -chen luôn là das)", example: "Das Mädchen lernt Deutsch." },
            { word: "der Schlüssel", pronunciation: "[ˈʃlʏsl̩]", translation: "chìa khóa (số nhiều: die Schlüssel)", example: "Hier ist der Schlüssel." },
          ],
        },
      },
      {
        id: "b5_tip",
        lessonId: "lesson_de_articles",
        blockType: "tip",
        orderIndex: 4,
        content: {
          title: "Mẹo nhận diện nhanh giống danh từ theo hậu tố (Suffix-Regel)",
          text: "100% danh từ tận cùng bằng -ung, -heit, -keit, -schaft, -tion, -tät mang giống cái (die). 100% danh từ giảm nhẹ tận cùng bằng -chen, -lein mang giống trung (das). Danh từ tận cùng bằng -ling, -ismus, -ig mang giống đực (der).",
        },
      },
      {
        id: "b5_ex",
        lessonId: "lesson_de_articles",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành 1: Xác định quán từ đúng",
          prompt: "Chọn quán từ xác định đúng cho danh từ 'Buch' (cuốn sách): 'Wo ist ___ Buch?'",
          questionType: "single_choice",
          options: ["das", "der", "die", "den"],
          correctAnswer: "das",
          explanationVi: "Danh từ 'Buch' trong tiếng Đức thuộc giống trung (neutral), do đó quán từ xác định cách Nominativ là 'das'.",
        },
      },
      {
        id: "b5_ex2",
        lessonId: "lesson_de_articles",
        blockType: "exercise_embed",
        orderIndex: 6,
        content: {
          title: "Thực hành 2: Quy tắc hậu tố danh từ",
          prompt: "Dựa vào quy tắc hậu tố '-ung', danh từ 'Wohnung' (căn hộ) đi với quán từ nào?",
          questionType: "single_choice",
          options: ["die Wohnung", "der Wohnung", "das Wohnung", "den Wohnung"],
          correctAnswer: "die Wohnung",
          explanationVi: "Mọi danh từ tiếng Đức có hậu tố '-ung' (die Wohnung, die Zeitung, die Übung) đều thuộc giống cái (die).",
        },
      },
    ],
  },

  // Lesson 3: German A1.2 Essen & Supermarkt
  {
    id: "lesson_de_essen",
    unitId: "unit_de_3",
    titleVi: "Bài 3: Im Supermarkt & Restaurant (Đi siêu thị & Gọi món)",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_de_3_1",
        lessonId: "lesson_de_essen",
        blockType: "dialogue",
        orderIndex: 1,
        content: {
          title: "Hội thoại tại nhà hàng Đức",
          lines: [
            { speaker: "Kellner", text: "Guten Abend! Was möchten Sie bestellen?", translationVi: "Chào buổi tối! Quý khách muốn gọi món gì ạ?" },
            { speaker: "Lukas", text: "Ich möchte ein Wiener Schnitzel mit Kartoffelsalat, bitte.", translationVi: "Tôi muốn một phần Schnitzel phong cách Vienna với salad khoai tây, xin cảm ơn." },
            { speaker: "Kellner", text: "Und zu trinken?", translationVi: "Còn đồ uống thì sao ạ?" },
            { speaker: "Lukas", text: "Ein Glas Mineralwasser, bitte. Zahlen bitte, zusammen!", translationVi: "Cho tôi một ly nước khoáng. Làm ơn tính tiền chung nhé!" },
          ],
        },
      },
      {
        id: "b_de_3_voc",
        lessonId: "lesson_de_essen",
        blockType: "vocabulary_spotlight",
        orderIndex: 2,
        content: {
          title: "Từ vựng gọi món & thanh toán tại nhà hàng",
          words: [
            { word: "die Speisekarte", pronunciation: "[ˈʃpaɪ̯zəˌkaʁtə]", translation: "thực đơn (menu)", example: "Bringen Sie mir bitte die Speisekarte!" },
            { word: "bestellen", pronunciation: "[bəˈʃtɛlən]", translation: "gọi món, đặt hàng", example: "Was möchten Sie bestellen?" },
            { word: "das Mineralwasser", pronunciation: "[minəˈʁaːlˌvasɐ]", translation: "nước khoáng", example: "Ich trinke gern ein Glas Mineralwasser." },
            { word: "die Rechnung", pronunciation: "[ˈʁɛçnʊŋ]", translation: "hóa đơn thanh toán", example: "Die Rechnung, bitte!" },
          ],
        },
      },
      {
        id: "b_de_3_2",
        lessonId: "lesson_de_essen",
        blockType: "grammar_breakdown",
        orderIndex: 3,
        content: {
          title: "Cách 4 trực tiếp (Akkusativ) với đồ ăn thức uống",
          explanation: "Khi gọi món hoặc mua đồ, tân ngữ trực tiếp chịu tác động của động từ (nehmen, bestellen, kaufen, haben, essen) sẽ biến đổi ở giống đực: der -> den, ein -> einen, kein -> keinen. Giống cái và giống trung giữ nguyên dạng.",
          table: [
            { gender: "Giống đực (der Salat)", article: "den / einen / keinen", example: "Ich nehme einen Salat.", plural: "Biến đổi der -> den" },
            { gender: "Giống cái (die Suppe)", article: "die / eine / keine", example: "Ich bestelle eine Suppe.", plural: "Giữ nguyên như Nominativ" },
            { gender: "Giống trung (das Wasser)", article: "das / ein / kein", example: "Ich möchte ein Glas Wasser.", plural: "Giữ nguyên như Nominativ" },
          ],
        },
      },
      {
        id: "b_de_3_tip",
        lessonId: "lesson_de_essen",
        blockType: "tip",
        orderIndex: 4,
        content: {
          title: "Văn hóa thanh toán tại Đức: Zusammen oder getrennt?",
          text: "Khi bạn nói 'Zahlen, bitte!' (Tính tiền!), bồi bàn ở Đức luôn hỏi: 'Zusammen oder getrennt?' (Tính chung hay tính riêng từng người?). Việc chia hóa đơn trả riêng ('Getrennt, bitte!') rất phổ biến và lịch sự ở Đức.",
        },
      },
      {
        id: "b_de_3_ex",
        lessonId: "lesson_de_essen",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành: Gọi món và dùng Akkusativ",
          prompt: "Chọn câu gọi một ly nước khoáng đúng ngữ pháp.",
          questionType: "single_choice",
          options: ["Ich möchte ein Glas Mineralwasser.", "Ich möchte einen Glas Mineralwasser.", "Ich möchten ein Glas Mineralwasser."],
          correctAnswer: "Ich möchte ein Glas Mineralwasser.",
          explanationVi: "Glas là danh từ giống trung (das Glas), nên mạo từ không xác định ở Akkusativ vẫn là ein. Động từ möchten chia theo chủ ngữ ich thành möchte.",
        },
      },
    ],
  },

  // Lesson 4: German A1.2 Uhrzeit & Termine
  {
    id: "lesson_de_uhrzeit",
    unitId: "unit_de_4",
    titleVi: "Bài 4: Wie viel Uhr ist es? (Hỏi giờ & Lên lịch hẹn)",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_de_4_1",
        lessonId: "lesson_de_uhrzeit",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Hệ thống chỉ giờ trong tiếng Đức",
          body: "Trong tiếng Đức có 2 cách xem giờ: Cách chuẩn trang trọng (Offizielle Uhrzeit: 14:30 = vierzehn Uhr dreißig) và cách giao tiếp thân mật (Inoffizielle Uhrzeit: 14:30 = halb drei). Lưu ý 'halb drei' nghĩa là 2 giờ rưỡi!",
        },
      },
      {
        id: "b_de_4_dlg",
        lessonId: "lesson_de_uhrzeit",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Hỏi giờ và hẹn xem phim",
          lines: [
            { speaker: "Julia", text: "Entschuldigung, wie spät ist es jetzt?", translationVi: "Xin lỗi, bây giờ là mấy giờ rồi?" },
            { speaker: "Markus", text: "Es ist Viertel vor sieben. Wann beginnt der Film?", translationVi: "Bây giờ là 7 giờ kém 15 (6:45). Khi nào bộ phim bắt đầu?" },
            { speaker: "Julia", text: "Um halb acht! Wir haben noch fünfundvierzig Minuten Zeit.", translationVi: "Lúc 7 giờ rưỡi (7:30)! Chúng ta vẫn còn 45 phút nữa." },
          ],
        },
      },
      {
        id: "b_de_4_voc",
        lessonId: "lesson_de_uhrzeit",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng hỏi giờ & cuộc hẹn",
          words: [
            { word: "Viertel nach", pronunciation: "[ˈfɪʁtl̩ nax]", translation: "hơn 15 phút (VD: Viertel nach drei = 3:15)", example: "Es ist Viertel nach acht." },
            { word: "Viertel vor", pronunciation: "[ˈfɪʁtl̩ foːɐ̯]", translation: "kém 15 phút (VD: Viertel vor vier = 3:45)", example: "Wir treffen uns um Viertel vor sieben." },
            { word: "halb", pronunciation: "[halp]", translation: "rưỡi (tính hướng tới giờ tiếp theo)", example: "Um halb drei (lúc 2:30)." },
            { word: "pünktlich", pronunciation: "[ˈpʏŋktlɪç]", translation: "đúng giờ", example: "Bitte komm morgen pünktlich!" },
          ],
        },
      },
      {
        id: "b_de_4_gram",
        lessonId: "lesson_de_uhrzeit",
        blockType: "grammar_breakdown",
        orderIndex: 4,
        content: {
          title: "So sánh Giờ hành chính (24h) và Giờ giao tiếp (12h)",
          explanation: "Giờ hành chính đọc: Giờ + Uhr + Phút. Giờ giao tiếp dùng nach (hơn), vor (kém) và halb (rưỡi - cộng thêm 1 đơn vị giờ).",
          table: [
            { gender: "14:15", article: "vierzehn Uhr fünfzehn", example: "Es ist Viertel nach zwei.", plural: "2 giờ 15 chiều" },
            { gender: "14:30", article: "vierzehn Uhr dreißig", example: "Es ist halb drei.", plural: "2 giờ 30 chiều" },
            { gender: "14:45", article: "vierzehn Uhr fünfundvierzig", example: "Es ist Viertel vor drei.", plural: "3 giờ kém 15 chiều" },
          ],
        },
      },
      {
        id: "b_de_4_ex",
        lessonId: "lesson_de_uhrzeit",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành: Xem giờ thân mật",
          prompt: "Trong tiếng Đức giao tiếp hàng ngày, 'halb vier' có nghĩa là mấy giờ?",
          questionType: "single_choice",
          options: ["3 giờ 30 phút (3:30)", "4 giờ 30 phút (4:30)", "3 giờ 15 phút (3:15)", "4 giờ kém 15 (3:45)"],
          correctAnswer: "3 giờ 30 phút (3:30)",
          explanationVi: "'halb vier' mang ý nghĩa là đã đi được một nửa chặng đường đến 4 giờ, tức là 3 giờ 30 phút.",
        },
      },
    ],
  },

  // Lesson 5: German A2.1 Wohnen & Wechselpräpositionen
  {
    id: "lesson_de_wohnen",
    unitId: "unit_de_5",
    titleVi: "Bài 5: Mein Zuhause & Giới từ 2 cách (Wechselpräpositionen)",
    estimatedMinutes: 30,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_de_5_1",
        lessonId: "lesson_de_wohnen",
        blockType: "grammar_breakdown",
        orderIndex: 1,
        content: {
          title: "Quy tắc vàng: Wohin? (Akkusativ) vs. Wo? (Dativ)",
          explanation: "9 giới từ 2 cách (an, auf, hinter, in, neben, über, unter, vor, zwischen) đi với Akkusativ khi chỉ phương hướng chuyển động (Wohin? - Đặt vào đâu?), và đi với Dativ khi chỉ vị trí tĩnh tại (Wo? - Nằm ở đâu?).",
          table: [
            { question: "Wohin? (Hành động / Akkusativ)", example: "Ich stelle das Buch auf den Tisch.", note: "der Tisch -> den Tisch" },
            { question: "Wo? (Vị trí tĩnh / Dativ)", example: "Das Buch liegt auf dem Tisch.", note: "der Tisch -> dem Tisch" },
          ],
        },
      },
      {
        id: "b_de_5_dlg",
        lessonId: "lesson_de_wohnen",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Sắp xếp căn hộ mới",
          lines: [
            { speaker: "Clara", text: "Wohin stellen wir das neue Sofa?", translationVi: "Chúng ta đặt chiếc ghế sofa mới vào đâu?" },
            { speaker: "Tobias", text: "Wir stellen das Sofa vor das Fenster. Und der Teppich liegt schon unter dem Tisch.", translationVi: "Chúng ta đặt sofa trước cửa sổ. Còn tấm thảm thì đã trải dưới bàn rồi." },
            { speaker: "Clara", text: "Super! Ich hänge noch das Bild an die Wand neben die Tür.", translationVi: "Tuyệt! Mình treo thêm bức tranh lên tường cạnh cửa ra vào nhé." },
          ],
        },
      },
      {
        id: "b_de_5_voc",
        lessonId: "lesson_de_wohnen",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng không gian sống & giới từ 2 cách",
          words: [
            { word: "die Wand", pronunciation: "[vant]", translation: "bức tường (dùng với giới từ an)", example: "Das Bild hängt an der Wand." },
            { word: "der Teppich", pronunciation: "[ˈtɛpɪç]", translation: "tấm thảm trải sàn", example: "Der Teppich liegt auf dem Boden." },
            { word: "zwischen", pronunciation: "[ˈt͡svɪʃn̩]", translation: "ở giữa (hai vật)", example: "Der Stuhl steht zwischen dem Tisch und dem Schrank." },
            { word: "neben", pronunciation: "[ˈneːbn̩]", translation: "bên cạnh", example: "Die Lampe steht neben dem Sofa." },
          ],
        },
      },
      {
        id: "b_de_5_ex",
        lessonId: "lesson_de_wohnen",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Xác định vị trí tĩnh (Wo - Dativ)",
          prompt: "Chọn câu đúng để diễn tả: 'Cuốn sách đang nằm trên bàn (vị trí tĩnh)':",
          questionType: "single_choice",
          options: [
            "Das Buch liegt auf dem Tisch. (Dativ - dem Tisch)",
            "Das Buch liegt auf den Tisch.",
            "Das Buch stellt auf dem Tisch.",
            "Das Buch liegt in der Tisch.",
          ],
          correctAnswer: "Das Buch liegt auf dem Tisch. (Dativ - dem Tisch)",
          explanationVi: "Vị trí tĩnh trả lời câu hỏi 'Wo?' (Ở đâu?), do đó giới từ 'auf' đi với cách Dativ: der Tisch -> dem Tisch.",
        },
      },
    ],
  },

  // Lesson 6: German A2.1 Körper & Gesundheit
  {
    id: "lesson_de_gesundheit",
    unitId: "unit_de_6",
    titleVi: "Bài 6: Beim Arzt (Đi khám bệnh & Lời khuyên sức khỏe)",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_de_6_1",
        lessonId: "lesson_de_gesundheit",
        blockType: "dialogue",
        orderIndex: 1,
        content: {
          title: "Hội thoại tại phòng khám bác sĩ",
          lines: [
            { speaker: "Arzt", text: "Guten Tag! Was fehlt Ihnen denn?", translationVi: "Chào anh! Anh cảm thấy không khỏe ở đâu?" },
            { speaker: "Patient", text: "Ich habe seit drei Tagen starke Kopfschmerzen und Fieber.", translationVi: "Tôi bị đau đầu dữ dội và sốt suốt 3 ngày nay." },
            { speaker: "Arzt", text: "Sie sollten viel Tee trinken und zwei Tage im Bett bleiben. Ich schreibe Sie krank.", translationVi: "Anh nên uống nhiều trà và nghỉ ngơi trên giường 2 ngày. Tôi sẽ viết giấy nghỉ ốm cho anh." },
          ],
        },
      },
      {
        id: "b_de_6_voc",
        lessonId: "lesson_de_gesundheit",
        blockType: "vocabulary_spotlight",
        orderIndex: 2,
        content: {
          title: "Từ vựng y tế & triệu chứng bệnh",
          words: [
            { word: "die Kopfschmerzen", pronunciation: "[ˈkɔpfˌʃmɛʁt͡sn̩]", translation: "chứng đau đầu (luôn dùng số nhiều)", example: "Ich habe starke Kopfschmerzen." },
            { word: "das Fieber", pronunciation: "[ˈfiːbɐ]", translation: "cơn sốt", example: "Das Kind hat hohes Fieber." },
            { word: "das Rezept", pronunciation: "[ʁeˈt͡sɛpt]", translation: "đơn thuốc bác sĩ kê", example: "Hier ist das Rezept für die Apotheke." },
            { word: "die Krankmeldung", pronunciation: "[ˈkʁaŋkˌmɛldʊŋ]", translation: "giấy xác nhận nghỉ ốm", example: "Ich brauche eine Krankmeldung für meinen Arbeitgeber." },
          ],
        },
      },
      {
        id: "b_de_6_gram",
        lessonId: "lesson_de_gesundheit",
        blockType: "grammar_breakdown",
        orderIndex: 3,
        content: {
          title: "3 cách diễn tả cơn đau trong tiếng Đức",
          explanation: "Bạn có thể dùng: (1) Ich habe + Bộ phận + -schmerzen; (2) Mein/Meine + Bộ phận + tut/tun weh; (3) Mir tut/tun + der/die/das Bộ phận + weh.",
          table: [
            { gender: "Cách 1 (haben)", article: "Kopfschmerzen / Halsschmerzen", example: "Ich habe Halsschmerzen.", plural: "Đau họng" },
            { gender: "Cách 2 (wehtun số ít)", article: "tut weh", example: "Mein Kopf tut weh.", plural: "Đầu tôi bị đau" },
            { gender: "Cách 3 (wehtun số nhiều)", article: "tun weh", example: "Meine Augen tun weh.", plural: "Đôi mắt tôi bị đau" },
          ],
        },
      },
      {
        id: "b_de_6_ex",
        lessonId: "lesson_de_gesundheit",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Khám bệnh",
          prompt: "Khi bác sĩ hỏi 'Was fehlt Ihnen?', câu này mang ý nghĩa gì?",
          questionType: "single_choice",
          options: ["Bạn cảm thấy không khỏe ở đâu / Bạn có triệu chứng gì?", "Bạn bao nhiêu tuổi?", "Bạn sống ở đâu?", "Bạn làm nghề gì?"],
          correctAnswer: "Bạn cảm thấy không khỏe ở đâu / Bạn có triệu chứng gì?",
          explanationVi: "'Was fehlt Ihnen?' là câu hỏi thông dụng chuẩn mực của các bác sĩ Đức khi bắt đầu khám bệnh.",
        },
      },
    ],
  },

  // Lesson 7: German A2.2 Perfekt
  {
    id: "lesson_de_perfekt",
    unitId: "unit_de_7",
    titleVi: "Bài 7: Was hast du gemacht? (Thì quá khứ hoàn thành Perfekt)",
    estimatedMinutes: 30,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_de_7_1",
        lessonId: "lesson_de_perfekt",
        blockType: "grammar_breakdown",
        orderIndex: 1,
        content: {
          title: "Cấu trúc thì Perfekt trong giao tiếp hàng ngày",
          explanation: "Công thức: haben / sein (chia ở vị trí 2) + ... + Partizip II (ở cuối câu). Dùng 'sein' cho các động từ chuyển động (gehen, fahren, fliegen, kommen) hoặc biến đổi trạng thái (aufwachen, einschlafen) và 2 động từ đặc biệt (sein, bleiben). Đa số các động từ còn lại dùng 'haben'.",
          table: [
            { gender: "Nhóm dùng haben", article: "haben + ge-...-t / -en", example: "Ich habe gestern Deutsch gelernt.", plural: "Động từ có tân ngữ / tĩnh" },
            { gender: "Nhóm dùng sein", article: "sein + ge-...-en", example: "Am Wochenende bin ich nach München gefahren.", plural: "Di chuyển / đổi trạng thái" },
          ],
        },
      },
      {
        id: "b_de_7_dlg",
        lessonId: "lesson_de_perfekt",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Kể chuyện cuối tuần vừa qua",
          lines: [
            { speaker: "Lena", text: "Hallo Paul! Was hast du am Wochenende gemacht?", translationVi: "Chào Paul! Cuối tuần vừa rồi bạn đã làm gì?" },
            { speaker: "Paul", text: "Am Samstag habe ich eingekauft und meine Wohnung geputzt.", translationVi: "Thứ Bảy mình đã đi mua đồ và dọn dẹp căn hộ." },
            { speaker: "Lena", text: "Und am Sonntag? Bist du zu Hause geblieben?", translationVi: "Còn Chủ nhật thì sao? Bạn đã ở nhà à?" },
            { speaker: "Paul", text: "Nein, ich bin mit Freunden nach Potsdam gefahren!", translationVi: "Không, mình đã đi tàu cùng bạn bè tới Potsdam!" },
          ],
        },
      },
      {
        id: "b_de_7_voc",
        lessonId: "lesson_de_perfekt",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Các dạng quá khứ phân từ (Partizip II) quan trọng",
          words: [
            { word: "gemacht", pronunciation: "[ɡəˈmaxt]", translation: "đã làm (từ machen -> haben)", example: "Was hast du gestern gemacht?" },
            { word: "eingekauft", pronunciation: "[ˈaɪ̯nɡəˌkaʊ̯ft]", translation: "đã mua sắm (động từ tách einkaufen)", example: "Wir haben im Supermarkt eingekauft." },
            { word: "gefahren", pronunciation: "[ɡəˈfaːʁən]", translation: "đã đi xe/tàu (từ fahren -> sein)", example: "Ich bin mit dem Zug gefahren." },
            { word: "geblieben", pronunciation: "[ɡəˈbliːbn̩]", translation: "đã ở lại (từ bleiben -> sein)", example: "Er ist gestern zu Hause geblieben." },
          ],
        },
      },
      {
        id: "b_de_7_ex",
        lessonId: "lesson_de_perfekt",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Thì quá khứ Perfekt",
          prompt: "Chọn câu thì Perfekt đúng: 'Hôm qua tôi đã mua một cuốn sách.'",
          questionType: "single_choice",
          options: [
            "Gestern habe ich ein Buch gekauft.",
            "Gestern bin ich ein Buch gekauft.",
            "Gestern habe ich ein Buch kaufen.",
            "Gestern kaufe ich ein Buch.",
          ],
          correctAnswer: "Gestern habe ich ein Buch gekauft.",
          explanationVi: "Động từ 'kaufen' đi với trợ động từ 'haben' và dạng quá khứ phân từ Partizip II là 'gekauft'.",
        },
      },
    ],
  },

  // Lesson 8: German A2.2 Kausalsatz mit weil
  {
    id: "lesson_de_weil",
    unitId: "unit_de_8",
    titleVi: "Bài 8: Im Büro & Mệnh đề chỉ nguyên nhân với weil",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_de_8_1",
        lessonId: "lesson_de_weil",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Quy tắc trật tự từ với liên từ phụ thuộc 'weil'",
          body: "Khi dùng liên từ 'weil' (bởi vì) để giải thích lý do, động từ được chia sẽ bị đẩy xuống đứng ở vị trí CUỐI CÙNG của mệnh đề phụ: 'Ich lerne Deutsch, weil ich in Deutschland arbeiten möchte.'",
        },
      },
      {
        id: "b_de_8_dlg",
        lessonId: "lesson_de_weil",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Xin đến muộn vì tàu trễ",
          lines: [
            { speaker: "Herr Weber", text: "Hallo Minh, warum kommst du heute später ins Büro?", translationVi: "Chào Minh, sao hôm nay bạn đến văn phòng muộn vậy?" },
            { speaker: "Minh", text: "Es tut mir leid, weil die S-Bahn zwanzig Minuten Verspätung hat.", translationVi: "Tôi rất xin lỗi, bởi vì tàu S-Bahn bị trễ 20 phút." },
            { speaker: "Herr Weber", text: "Kein Problem! Wir fangen mit der Besprechung um zehn Uhr an.", translationVi: "Không sao đâu! Chúng ta sẽ bắt đầu cuộc họp lúc 10 giờ." },
          ],
        },
      },
      {
        id: "b_de_8_voc",
        lessonId: "lesson_de_weil",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng công sở & liên từ nguyên nhân",
          words: [
            { word: "weil", pronunciation: "[vaɪ̯l]", translation: "bởi vì (động từ chia đứng cuối câu)", example: "Ich bleibe zu Hause, weil ich krank bin." },
            { word: "die Verspätung", pronunciation: "[fɛɐ̯ˈʃpɛːtʊŋ]", translation: "sự trễ giờ", example: "Der Zug hat leider Verspätung." },
            { word: "die Besprechung", pronunciation: "[bəˈʃpʁɛçʊŋ]", translation: "cuộc họp công việc", example: "Die Besprechung dauert eine Stunde." },
            { word: "deshalb", pronunciation: "[ˈdɛshalp]", translation: "vì vậy, do đó (động từ đứng ngay sau deshalb)", example: "Ich bin krank, deshalb bleibe ich zu Hause." },
          ],
        },
      },
      {
        id: "b_de_8_ex",
        lessonId: "lesson_de_weil",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Mệnh đề liên từ weil",
          prompt: "Điền câu chính xác: 'Er bleibt zu Hause, weil er krank ___.'",
          questionType: "single_choice",
          options: ["ist", "sein", "wird", "war"],
          correctAnswer: "ist",
          explanationVi: "Trong mệnh đề phụ với 'weil', động từ chia theo ngôi 'er' là 'ist' và đứng ở vị trí cuối cùng của câu.",
        },
      },
    ],
  },

  // Lesson 9: Chinese HSK 1 Pinyin
  {
    id: "lesson_zh_pinyin",
    unitId: "unit_zh_1",
    titleVi: "Bài 1: Nǐ hǎo! Thanh điệu & Chào hỏi cơ bản",
    estimatedMinutes: 20,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b6",
        lessonId: "lesson_zh_pinyin",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Hệ thống Thanh điệu tiếng Trung",
          body: "Tiếng Trung có 4 thanh điệu chính và 1 thanh nhẹ. Thay đổi thanh điệu sẽ thay đổi hoàn toàn ý nghĩa của từ. Ví dụ: mā (mẹ), má (cây gai), mǎ (ngựa), mà (mắng).",
        },
      },
      {
        id: "b7",
        lessonId: "lesson_zh_pinyin",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại chào hỏi",
          lines: [
            { speaker: "Lý Lôi (李雷)", text: "你好！(Nǐ hǎo!)", translationVi: "Xin chào!" },
            { speaker: "Hàn Mai Mai (韩梅梅)", text: "你好！很高兴认识你。(Nǐ hǎo! Hěn gāoxìng rènshí nǐ.)", translationVi: "Xin chào! Rất vui được quen biết bạn." },
            { speaker: "Lý Lôi (李雷)", text: "你学习汉语吗？(Nǐ xuéxí hànyǔ ma?)", translationVi: "Bạn có học tiếng Trung không?" },
            { speaker: "Hàn Mai Mai (韩梅梅)", text: "是的，我正在学习HSK 1。(Shì de, wǒ zhèngzài xuéxí HSK 1.)", translationVi: "Đúng vậy, tôi đang học HSK 1." },
          ],
        },
      },
      {
        id: "b7_voc",
        lessonId: "lesson_zh_pinyin",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng giao tiếp mở đầu HSK 1",
          words: [
            { word: "你好", pronunciation: "nǐ hǎo", simplified: "你好", traditional: "你好", translation: "xin chào", example: "你好！我是李雷。" },
            { word: "谢谢", pronunciation: "xièxie", simplified: "谢谢", traditional: "謝謝", translation: "cảm ơn", example: "谢谢你的帮助！" },
            { word: "不客气", pronunciation: "bú kèqi", simplified: "不客气", traditional: "不客氣", translation: "đừng khách sáo / không có chi", example: "谢谢！— 不客气！" },
            { word: "认识", pronunciation: "rènshi", simplified: "认识", traditional: "認識", translation: "quen biết", example: "很高兴认识你。" },
          ],
        },
      },
      {
        id: "b7_tip",
        lessonId: "lesson_zh_pinyin",
        blockType: "tip",
        orderIndex: 4,
        content: {
          title: "Quy tắc biến điệu của Thanh 3 (nǐ + hǎo -> ní hǎo)",
          text: "Khi hai âm tiết mang Thanh 3 đi liền nhau (ví dụ: 你 nǐ + 好 hǎo), âm tiết thứ nhất sẽ được đọc thành Thanh 2 (ní hǎo) để phát âm tự nhiên và mượt mà hơn, nhưng khi viết Pinyin vẫn giữ nguyên dấu Thanh 3 (nǐ hǎo).",
        },
      },
      {
        id: "b7_ex",
        lessonId: "lesson_zh_pinyin",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành tương tác: Nhận diện Thanh điệu",
          prompt: "Chữ '妈' (mẹ) có thanh điệu nào chuẩn xác nhất?",
          questionType: "single_choice",
          options: ["mā (Thanh 1 - ngang cao)", "má (Thanh 2 - sắc)", "mǎ (Thanh 3 - hỏi)", "mà (Thanh 4 - huyền ngắt)"],
          correctAnswer: "mā (Thanh 1 - ngang cao)",
          explanationVi: "Chữ '妈' (mẹ) phát âm là mā, thuộc Thanh 1 (âm vực cao 55, đọc ngân đều và phẳng).",
        },
      },
    ],
  },

  // Lesson 10: Chinese HSK 1 Family
  {
    id: "lesson_zh_family",
    unitId: "unit_zh_2",
    titleVi: "Bài 2: Wǒ de jiā (Gia đình tôi & Trợ từ sở hữu 的)",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_2_1",
        lessonId: "lesson_zh_family",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Cách dùng trợ từ kết cấu 的 (de)",
          body: "Cấu trúc: Người sở hữu + 的 + Danh từ. Ví dụ: 我的书 (wǒ de shū - sách của tôi). Khi quan hệ là thân thuộc ruột thịt (bố mẹ, anh chị) hoặc cơ quan tập thể, có thể lược bỏ chữ 的: 我爸爸 (bố tôi).",
        },
      },
      {
        id: "b_zh_2_dlg",
        lessonId: "lesson_zh_family",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Giới thiệu các thành viên trong gia đình",
          lines: [
            { speaker: "Vương Phương", text: "林明，你家有几口人？(Lín Míng, nǐ jiā yǒu jǐ kǒu rén?)", translationVi: "Lâm Minh, gia đình bạn có mấy người?" },
            { speaker: "Lâm Minh", text: "我家有四口人：爸爸、妈妈、姐姐和我。(Wǒ jiā yǒu sì kǒu rén: bàba, māma, jiějie hé wǒ.)", translationVi: "Nhà mình có 4 người: bố, mẹ, chị gái và mình." },
            { speaker: "Vương Phương", text: "你爸爸妈妈做什么工作？(Nǐ bàba māma zuò shénme gōngzuò?)", translationVi: "Bố mẹ bạn làm nghề gì?" },
            { speaker: "Lâm Minh", text: "我爸爸是医生，我妈妈是老师。(Wǒ bàba shì yīshēng, wǒ māma shì lǎoshī.)", translationVi: "Bố mình là bác sĩ, mẹ mình là giáo viên." },
          ],
        },
      },
      {
        id: "b_zh_2_voc",
        lessonId: "lesson_zh_family",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng gia đình & lượng từ",
          words: [
            { word: "家", pronunciation: "jiā", simplified: "家", traditional: "家", translation: "nhà, gia đình", example: "我家在河内。(Nhà tôi ở Hà Nội.)" },
            { word: "口", pronunciation: "kǒu", simplified: "口", traditional: "口", translation: "lượng từ chỉ nhân khẩu trong nhà", example: "我家有四口人。" },
            { word: "爸爸", pronunciation: "bàba", simplified: "爸爸", traditional: "爸爸", translation: "bố, ba", example: "我爸爸是医生。" },
            { word: "姐姐", pronunciation: "jiějie", simplified: "姐姐", traditional: "姐姐", translation: "chị gái", example: "我姐姐在北京工作。" },
          ],
        },
      },
      {
        id: "b_zh_2_ex",
        lessonId: "lesson_zh_family",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Lượng từ cho thành viên gia đình",
          prompt: "Chọn câu đúng để nói: 'Nhà tôi có 4 người':",
          questionType: "single_choice",
          options: [
            "我家有四口人。(Wǒ jiā yǒu sì kǒu rén.)",
            "我家有四个人。(Wǒ jiā yǒu sì ge rén.)",
            "我家有四本。(Wǒ jiā yǒu sì běn.)",
            "我家有四个。(Wǒ jiā yǒu sì ge.)",
          ],
          correctAnswer: "我家有四口人。(Wǒ jiā yǒu sì kǒu rén.)",
          explanationVi: "Khi nói về số lượng nhân khẩu trong một gia đình, lượng từ chuẩn mực và phổ biến nhất trong tiếng Trung là '口' (kǒu).",
        },
      },
    ],
  },

  // Lesson 11: Chinese HSK 2 Shopping
  {
    id: "lesson_zh_restaurant",
    unitId: "unit_zh_3",
    titleVi: "Bài 3: Zài fànguǎn (Tại nhà hàng & Đặt món với 想/要)",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_3_1",
        lessonId: "lesson_zh_restaurant",
        blockType: "dialogue",
        orderIndex: 1,
        content: {
          title: "Hội thoại gọi món ăn Trung Hoa",
          lines: [
            { speaker: "Phục vụ", text: "请问两位想吃点儿什么？(Qǐngwèn liǎng wèi xiǎng chī diǎnr shénme?)", translationVi: "Xin hỏi hai vị muốn dùng món gì ạ?" },
            { speaker: "Trương Vĩ", text: "我们要一份北京烤鸭和一碗米饭。(Wǒmen yào yí fèn Běijīng kǎoyā hé yì wǎn mǐfàn.)", translationVi: "Chúng tôi muốn một phần vịt quay Bắc Kinh và một bát cơm trắng." },
            { speaker: "Phục vụ", text: "好的，请稍等。(Hǎo de, qǐng shāoděng.)", translationVi: "Dạ vâng, xin quý khách chờ trong giây lát." },
          ],
        },
      },
      {
        id: "b_zh_3_voc",
        lessonId: "lesson_zh_restaurant",
        blockType: "vocabulary_spotlight",
        orderIndex: 2,
        content: {
          title: "Từ vựng nhà hàng & lượng từ món ăn",
          words: [
            { word: "服务员", pronunciation: "fúwùyuán", simplified: "服务员", traditional: "服務員", translation: "nhân viên phục vụ", example: "服务员，请给我菜单！" },
            { word: "点菜", pronunciation: "diǎncài", simplified: "点菜", traditional: "點菜", translation: "gọi món", example: "请问现在可以点菜吗？" },
            { word: "一份", pronunciation: "yí fèn", simplified: "一份", traditional: "一份", translation: "một phần / một suất ăn", example: "我要一份牛肉面。" },
            { word: "稍等", pronunciation: "shāoděng", simplified: "稍等", traditional: "稍等", translation: "đợi một lát", example: "请稍等一下。" },
          ],
        },
      },
      {
        id: "b_zh_3_ex",
        lessonId: "lesson_zh_restaurant",
        blockType: "exercise_embed",
        orderIndex: 3,
        content: {
          title: "Thực hành: Gọi món trong nhà hàng",
          prompt: "Chọn câu gọi món lịch sự: 'Cho tôi một bát cơm trắng':",
          questionType: "single_choice",
          options: [
            "我要一碗米饭。(Wǒ yào yì wǎn mǐfàn.)",
            "我是一碗米饭。(Wǒ shì yì wǎn mǐfàn.)",
            "我吃米饭一碗。(Wǒ chī mǐfàn yì wǎn.)",
            "一碗我是米饭。(Yì wǎn wǒ shì mǐfàn.)",
          ],
          correctAnswer: "我要一碗米饭。(Wǒ yào yì wǎn mǐfàn.)",
          explanationVi: "Cấu trúc gọi món chuẩn: Chủ ngữ + 要 (muốn lấy) + Số lượng từ + Món ăn. '碗' (wǎn) là lượng từ cái bát.",
        },
      },
    ],
  },

  // Lesson 12: Chinese HSK 2 Comparison
  {
    id: "lesson_zh_comparison",
    unitId: "unit_zh_4",
    titleVi: "Bài 4: Bǐyù jù (Cấu trúc câu so sánh chữ 比 & Sức khỏe)",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_4_1",
        lessonId: "lesson_zh_comparison",
        blockType: "grammar_breakdown",
        orderIndex: 1,
        content: {
          title: "Cấu trúc câu so sánh với chữ 比 (bǐ)",
          explanation: "Công thức cơ bản: A + 比 + B + Tính từ. Ví dụ: 今天比昨天冷 (Hôm nay lạnh hơn hôm qua). Phủ định: A + 没有 + B + Tính từ (Hôm nay không lạnh bằng hôm qua). Tuyệt đối không dùng '很' hoặc '非常' trước tính từ trong câu so sánh chữ 比!",
          table: [
            { gender: "So sánh hơn", article: "A + 比 + B + Adj", example: "今天比昨天冷。(Jīntiān bǐ zuótiān lěng.)", plural: "Hôm nay lạnh hơn hôm qua." },
            { gender: "So sánh kém", article: "A + 没有 + B + Adj", example: "今天没有昨天冷。", plural: "Hôm nay không lạnh bằng hôm qua." },
            { gender: "So sánh hơn có mức độ", article: "A + 比 + B + Adj + 得多/一点儿", example: "飞机比火车快得多。", plural: "Máy bay nhanh hơn tàu hỏa nhiều." },
          ],
        },
      },
      {
        id: "b_zh_4_dlg",
        lessonId: "lesson_zh_comparison",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: So sánh thời tiết và phương tiện đi lại",
          lines: [
            { speaker: "Lan", text: "北京的冬天比河内冷吗？(Běijīng de dōngtiān bǐ Hénèi lěng ma?)", translationVi: "Mùa đông ở Bắc Kinh có lạnh hơn Hà Nội không?" },
            { speaker: "Trương Vĩ", text: "是的，北京比河内冷得多，常常下雪。(Shì de, Běijīng bǐ Hénèi lěng de duō, chángcháng xià xuě.)", translationVi: "Đúng vậy, Bắc Kinh lạnh hơn Hà Nội rất nhiều, thường xuyên có tuyết rơi." },
            { speaker: "Lan", text: "那坐高铁去上海比坐飞机便宜吗？(Nà zuò gāotiě qù Shànghǎi bǐ zuò fēijī piányi ma?)", translationVi: "Vậy đi tàu cao tốc tới Thượng Hải có rẻ hơn đi máy bay không?" },
            { speaker: "Trương Vĩ", text: "高铁比飞机便宜一点儿，而且非常方便。(Gāotiě bǐ fēijī piányi yìdiǎnr, érqiě fēicháng fāngbiàn.)", translationVi: "Tàu cao tốc rẻ hơn máy bay một chút, hơn nữa còn rất thuận tiện." },
          ],
        },
      },
      {
        id: "b_zh_4_voc",
        lessonId: "lesson_zh_comparison",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng câu so sánh chữ 比",
          words: [
            { word: "比", pronunciation: "bǐ", simplified: "比", traditional: "比", translation: "so với, hơn (giới từ so sánh)", example: "哥哥比我高。" },
            { word: "没有", pronunciation: "méiyǒu", simplified: "没有", traditional: "沒有", translation: "không bằng (phủ định của 比)", example: "今天没有昨天热。" },
            { word: "得多", pronunciation: "de duō", simplified: "得多", traditional: "得多", translation: "hơn nhiều (đứng sau tính từ)", example: "这件衣服贵得多。" },
            { word: "便宜", pronunciation: "piányi", simplified: "便宜", traditional: "便宜", translation: "rẻ", example: "苹果比西瓜便宜。" },
          ],
        },
      },
      {
        id: "b_zh_4_ex",
        lessonId: "lesson_zh_comparison",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Câu so sánh chữ 比",
          prompt: "Chọn câu so sánh chữ 比 ĐÚNG ngữ pháp:",
          questionType: "single_choice",
          options: [
            "今天比昨天热。(Hôm nay nóng hơn hôm qua)",
            "今天比昨天很热。(Sai vì có chữ '很')",
            "今天比昨天非常热。(Sai vì có chữ '非常')",
            "今天比昨天最热。(Sai vì có chữ '最')",
          ],
          correctAnswer: "今天比昨天热。(Hôm nay nóng hơn hôm qua)",
          explanationVi: "Trong câu so sánh chữ 比 của tiếng Trung, tính từ KHÔNG ĐƯỢC đi kèm các phó từ chỉ mức độ như 很, 非常, 最.",
        },
      },
    ],
  },

  // Lesson 13: Chinese TOCFL Level 1 MRT
  {
    id: "lesson_zh_tocfl_mrt",
    unitId: "unit_zh_5",
    titleVi: "Bài 1: Zuò jiéyùn (Đi tàu điện ngầm MRT & Thẻ EasyCard)",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_tocfl_1",
        lessonId: "lesson_zh_tocfl_mrt",
        blockType: "dialogue",
        orderIndex: 1,
        content: {
          title: "Hội thoại đi tàu điện ngầm tại Đài Bắc (Taipei MRT)",
          lines: [
            { speaker: "Minh", text: "請問，去台北101要坐哪一條捷運線？(Qǐngwèn, qù Táiběi 101 yào zuò nǎ yì tiáo jiéyùn xiàn?)", translationVi: "Xin hỏi, đi Taipei 101 thì đi tuyến MRT nào ạ?" },
            { speaker: "Nhân viên ga", text: "請搭乘淡水信義線（紅線），在大安站轉車。(Qǐng dāchéng Dànshuǐ Xìnyì xiàn, zài Dà'ān zhàn zhuǎnchē.)", translationVi: "Xin hãy đi tuyến Đạm Thủy - Tín Nghĩa (tuyến đỏ), chuyển tàu tại ga Đại An." },
            { speaker: "Minh", text: "可以用悠遊卡感應進站嗎？(Kěyǐ yòng yōuyóukǎ gǎnyìng jìnzhàn ma?)", translationVi: "Có thể dùng thẻ EasyCard để quẹt vào ga không ạ?" },
            { speaker: "Nhân viên ga", text: "可以的，感應一下就可以了。(Kěyǐ de, gǎnyìng yíxià jiù kěyǐ le.)", translationVi: "Được chứ, quẹt thẻ một chạm là qua được ngay." },
          ],
        },
      },
      {
        id: "b_tocfl_1_voc",
        lessonId: "lesson_zh_tocfl_mrt",
        blockType: "vocabulary_spotlight",
        orderIndex: 2,
        content: {
          title: "Từ vựng giao thông MRT Đài Loan (Phồn thể)",
          words: [
            { word: "捷運", pronunciation: "jiéyùn (ㄐㄧㄝˊ ㄩㄣˋ)", simplified: "捷运", traditional: "捷運", translation: "tàu điện ngầm MRT Đài Loan", example: "我每天搭捷運上學。" },
            { word: "悠遊卡", pronunciation: "yōuyóukǎ (ㄧㄡ ㄧㄡˊ ㄎㄚˇ)", simplified: "悠游卡", traditional: "悠遊卡", translation: "thẻ giao thông EasyCard", example: "請用悠遊卡感應進站。" },
            { word: "轉車", pronunciation: "zhuǎnchē (ㄓㄨㄢˇ ㄔㄜ)", simplified: "转车", traditional: "轉車", translation: "chuyển tuyến tàu/xe", example: "請在台北車站轉車。" },
            { word: "月台", pronunciation: "yuètái (ㄩㄝˋ ㄊㄞˊ)", simplified: "月台", traditional: "月台", translation: "sân ga (ke tàu)", example: "請在第一月台候車。" },
          ],
        },
      },
      {
        id: "b_tocfl_1_tip",
        lessonId: "lesson_zh_tocfl_mrt",
        blockType: "tip",
        orderIndex: 3,
        content: {
          title: "Điểm khác biệt từ vựng Đài Loan",
          text: "Tại Đài Loan, hệ thống tàu điện ngầm luôn được gọi là 捷運 (jiéyùn), không dùng 地鐵 (dìtiě) như đại lục. Thẻ thanh toán giao thông phổ biến nhất là 悠遊卡 (yōuyóukǎ - EasyCard).",
        },
      },
      {
        id: "b_tocfl_mrt_ex",
        lessonId: "lesson_zh_tocfl_mrt",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Hỏi tuyến MRT",
          prompt: "Bạn muốn hỏi ga tàu điện ngầm ở đâu. Chọn câu hỏi tự nhiên nhất bằng chữ Phồn thể.",
          questionType: "single_choice",
          options: ["捷運站在哪裡？", "捷運站是幾歲？", "捷運站喜歡什麼？"],
          correctAnswer: "捷運站在哪裡？",
          explanationVi: "在哪裡 (zài nǎlǐ) dùng để hỏi vị trí. Hai lựa chọn còn lại lần lượt hỏi tuổi và sở thích nên không phù hợp với địa điểm.",
        },
      },
    ],
  },

  // Lesson 14: Chinese TOCFL Level 1 Night Market
  {
    id: "lesson_zh_tocfl_market",
    unitId: "unit_zh_6",
    titleVi: "Bài 2: Zài yèshì (Tại chợ đêm & Thưởng thức Trà sữa trân châu)",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_tocfl_2",
        lessonId: "lesson_zh_tocfl_market",
        blockType: "dialogue",
        orderIndex: 1,
        content: {
          title: "Gọi món tại tiệm trà sữa Đài Loan",
          lines: [
            { speaker: "Chủ quán", text: "歡迎光臨！請問甜度和冰塊怎麼調？(Huānyíng guānglín! Qǐngwèn tiándù hé bīngkuài zěnme tiáo?)", translationVi: "Kính chào quý khách! Cho hỏi độ ngọt và đá chỉnh thế nào ạ?" },
            { speaker: "Khách", text: "我要一杯珍珠奶茶，半糖去冰，謝謝！(Wǒ yào yì bēi zhēnzhū nǎichá, bàn táng qù bīng, xièxie!)", translationVi: "Cho tôi một ly trà sữa trân châu, nửa đường (50% đường), không đá, cảm ơn!" },
            { speaker: "Chủ quán", text: "好的一共五十塊，這邊幫您結帳。(Hǎo de, yígòng wǔshí kuài, zhèbiān bāng nín jiézhàng.)", translationVi: "Dạ vâng, tổng cộng 50 Đài tệ, mời bạn thanh toán tại đây." },
          ],
        },
      },
      {
        id: "b_tocfl_2_voc",
        lessonId: "lesson_zh_tocfl_market",
        blockType: "vocabulary_spotlight",
        orderIndex: 2,
        content: {
          title: "Từ vựng ẩm thực chợ đêm Đài Loan",
          words: [
            { word: "珍珠奶茶", pronunciation: "zhēnzhū nǎichá", simplified: "珍珠奶茶", traditional: "珍珠奶茶", translation: "trà sữa trân châu", example: "台灣最有名的是珍珠奶茶。" },
            { word: "半糖去冰", pronunciation: "bàn táng qù bīng", simplified: "半糖去冰", traditional: "半糖去冰", translation: "50% đường, không đá", example: "我習慣喝半糖去冰。" },
            { word: "夜市", pronunciation: "yèshì", simplified: "夜市", traditional: "夜市", translation: "chợ đêm", example: "週末我們去士林夜市吧！" },
            { word: "結帳", pronunciation: "jiézhàng", simplified: "结账", traditional: "結帳", translation: "thanh toán / tính tiền", example: "請到櫃檯結帳。" },
          ],
        },
      },
      {
        id: "b_tocfl_2_ex",
        lessonId: "lesson_zh_tocfl_market",
        blockType: "exercise_embed",
        orderIndex: 3,
        content: {
          title: "Thực hành: Văn hóa trà sữa Đài Loan",
          prompt: "Khi gọi trà sữa ở Đài Loan, '半糖去冰' (bàn táng qù bīng) có nghĩa là gì?",
          questionType: "single_choice",
          options: ["50% đường, không đá", "100% đường, nhiều đá", "Không đường, ít đá", "70% đường, bình thường đá"],
          correctAnswer: "50% đường, không đá",
          explanationVi: "'半糖' = 50% đường (nửa đường); '去冰' = bỏ đá / không đá. Đây là mức điều chỉnh cực kỳ phổ biến tại Đài Loan.",
        },
      },
    ],
  },

  // ==========================================
  // ADVANCED PRO LESSONS (GERMAN B1, B2 & CHINESE HSK 3, 4, TOCFL BAND B)
  // ==========================================
  // Lesson 15: German B1 Bewerbung
  {
    id: "lesson_de_b1_bewerbung",
    unitId: "unit_de_b1_1",
    titleVi: "Bài 1: Die Bewerbung & Das Vorstellungsgespräch (Hồ sơ & Phỏng vấn du học nghề)",
    estimatedMinutes: 30,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_b1_1",
        lessonId: "lesson_de_b1_bewerbung",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Chuẩn bị cho kỳ phỏng vấn Ausbildung tại Đức",
          body: "Trong lộ trình B1 hướng nghiệp, kỹ năng trả lời phỏng vấn lưu loát và viết thư ứng tuyển (Anschreiben) đạt chuẩn là yếu tố quyết định để giành hợp đồng du học nghề.",
        },
      },
      {
        id: "b_b1_2",
        lessonId: "lesson_de_b1_bewerbung",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại phỏng vấn xin học nghề điều dưỡng (Pflegefachkraft)",
          lines: [
            { speaker: "Người phỏng vấn", text: "Guten Tag! Warum haben Sie sich für eine Ausbildung in Deutschland entschieden?", translationVi: "Xin chào! Tại sao bạn lại quyết định theo học nghề tại Đức?" },
            { speaker: "Ứng viên (Hà)", text: "Ich möchte eine fundierte Ausbildung absolvieren. Das duale System in Deutschland verbindet Theorie und Praxis optimal.", translationVi: "Tôi muốn hoàn thành một chương trình đào tạo bài bản. Hệ thống đào tạo kép của Đức kết hợp tối ưu giữa lý thuyết và thực hành." },
            { speaker: "Người phỏng vấn", text: "Welche Erfahrungen bringen Sie bereits mit?", translationVi: "Bạn đã tích lũy được những kinh nghiệm gì trước đây?" },
            { speaker: "Ứng viên (Hà)", text: "Ich habe bereits ein sechsmonatiges Praktikum im Krankenhaus absolviert und spreche fließend Deutsch.", translationVi: "Tôi đã hoàn thành 6 tháng thực tập tại bệnh viện và nói tiếng Đức trôi chảy." },
          ],
        },
      },
      {
        id: "b_b1_3",
        lessonId: "lesson_de_b1_bewerbung",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng trọng điểm B1 nghề nghiệp",
          words: [
            { word: "die Bewerbung", translation: "hồ sơ ứng tuyển", example: "Ich habe meine Bewerbung gestern abgeschickt." },
            { word: "das Vorstellungsgespräch", translation: "buổi phỏng vấn xin việc", example: "Das Vorstellungsgespräch verlief sehr positiv." },
            { word: "die Ausbildung", translation: "chương trình đào tạo nghề", example: "Die Ausbildung dauert in der Regel drei Jahre." },
            { word: "die Voraussetzung", translation: "điều kiện tiên quyết", example: "Deutschkenntnisse auf B2-Niveau sind eine Voraussetzung." },
          ],
        },
      },
      {
        id: "b_b1_3_ex",
        lessonId: "lesson_de_b1_bewerbung",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Phỏng vấn xin học nghề",
          prompt: "Cụm từ 'sich um eine Ausbildungsstelle bewerben' đi với giới từ nào?",
          questionType: "single_choice",
          options: ["um (+ Akkusativ)", "für (+ Dativ)", "auf (+ Dativ)", "über (+ Akkusativ)"],
          correctAnswer: "um (+ Akkusativ)",
          explanationVi: "Động từ phản thân 'sich bewerben' khi nói ứng tuyển vào một vị trí luôn đi kèm giới từ 'um' + Akkusativ (sich um eine Stelle bewerben).",
        },
      },
    ],
  },

  // Lesson 16: German B1 Passiv
  {
    id: "lesson_de_b1_passiv",
    unitId: "unit_de_b1_2",
    titleVi: "Bài 1: Das Passiv im Berufsalltag (Thể bị động trong công việc)",
    estimatedMinutes: 30,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_b1_4",
        lessonId: "lesson_de_b1_passiv",
        blockType: "grammar_breakdown",
        orderIndex: 1,
        content: {
          title: "Cấu trúc Thể bị động (Vorgangspassiv)",
          explanation: "Thể bị động được sử dụng thường xuyên trong văn bản hướng dẫn, báo cáo và quy trình công việc tại Đức khi hành động quan trọng hơn người thực hiện. Công thức: werden (chia theo thì) + Partizip II.",
          table: [
            { gender: "Hiện tại (Präsens)", article: "werden + P.II", example: "Die Patienten werden täglich untersucht.", plural: "Bệnh nhân được thăm khám hàng ngày." },
            { gender: "Quá khứ (Präteritum)", article: "wurden + P.II", example: "Der Vertrag wurde gestern unterschrieben.", plural: "Hợp đồng đã được ký vào hôm qua." },
            { gender: "Hoàn thành (Perfekt)", article: "ist + P.II + worden", example: "Die E-Mail ist gesendet worden.", plural: "Email đã được gửi đi." },
          ],
        },
      },
      {
        id: "b_b1_4_dlg",
        lessonId: "lesson_de_b1_passiv",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Quy trình bàn giao ca trực tại bệnh viện Đức",
          lines: [
            { speaker: "Stationsleiterin", text: "Wurden die Medikamente für Zimmer 12 schon vorbereitet?", translationVi: "Thuốc cho phòng số 12 đã được chuẩn bị xong chưa?" },
            { speaker: "Pfleger Nam", text: "Ja, die Medikamente wurden bereits kontrolliert und verteilt.", translationVi: "Dạ rồi, thuốc đã được kiểm tra và phát xong." },
            { speaker: "Stationsleiterin", text: "Sehr gut. Um 14 Uhr wird der neue Patient von Dr. Klein untersucht.", translationVi: "Tốt lắm. Lúc 14 giờ bệnh nhân mới sẽ được bác sĩ Klein thăm khám." },
          ],
        },
      },
      {
        id: "b_b1_4_voc",
        lessonId: "lesson_de_b1_passiv",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng quy trình công việc với Passiv",
          words: [
            { word: "untersuchen", translation: "khám, kiểm tra (P.II: untersucht)", example: "Der Patient wird gründlich untersucht." },
            { word: "unterschreiben", translation: "ký tên (P.II: unterschrieben)", example: "Der Arbeitsvertrag wurde gestern unterschrieben." },
            { word: "vorbereiten", translation: "chuẩn bị (P.II: vorbereitet)", example: "Das Zimmer wird für die Gäste vorbereitet." },
            { word: "informieren", translation: "thông báo (P.II: informiert)", example: "Alle Mitarbeiter werden rechtzeitig informiert." },
          ],
        },
      },
      {
        id: "b_b1_5",
        lessonId: "lesson_de_b1_passiv",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Luyện tập: Chuyển câu sang Thể bị động (Passiv)",
          prompt: "Chuyển câu sau sang bị động thì Präsens: 'Der Arzt untersucht den Patienten.'",
          question: "Chuyển câu sau sang bị động thì Präsens: 'Der Arzt untersucht den Patienten.'",
          options: [
            "Der Patient wird vom Arzt untersucht.",
            "Der Patient wurde vom Arzt untersucht.",
            "Der Patient ist vom Arzt untersucht worden.",
            "Der Arzt wird vom Patienten untersucht."
          ],
          correctAnswer: "Der Patient wird vom Arzt untersucht.",
          explanationVi: "Präsens Passiv: 'wird' (ngôi er/der Patient) + 'untersucht' (P.II). Tác nhân 'der Arzt' chuyển thành 'vom Arzt' (von + Dativ)."
        },
      },
    ],
  },

  // Lesson 17: German B2 Präsentation
  {
    id: "lesson_de_b2_praesentation",
    unitId: "unit_de_b2_1",
    titleVi: "Bài 1: Erfolgreich präsentieren (Kỹ năng thuyết trình & Tranh luận chuyên môn)",
    estimatedMinutes: 35,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_b2_1",
        lessonId: "lesson_de_b2_praesentation",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Cấu trúc một bài thuyết trình chuẩn B2/C1",
          body: "Ở trình độ B2, bạn cần sử dụng các liên từ học thuật và diễn đạt lập luận chặt chẽ (Einleitung, Hauptteil mit Vor- und Nachteilen, Schlussfolgerung).",
        },
      },
      {
        id: "b_b2_dlg",
        lessonId: "lesson_de_b2_praesentation",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Thảo luận chiến lược số hóa trong cuộc họp",
          lines: [
            { speaker: "Frau Schneider", text: "In meiner heutigen Präsentation geht es um die Digitalisierung unserer Arbeitsprozesse.", translationVi: "Trong bài thuyết trình hôm nay của tôi, nội dung xoay quanh việc số hóa quy trình làm việc của chúng ta." },
            { speaker: "Herr ডক্টর (Dr. Braun)", text: "Ein wesentlicher Vorteil liegt auf der Hand: Wir sparen dadurch erheblich Zeit.", translationVi: "Một ưu điểm cốt lõi rất rõ ràng: Nhờ đó chúng ta tiết kiệm được đáng kể thời gian." },
            { speaker: "Frau Schneider", text: "Dem stimme ich vollkommen zu. Zusammenfassend lässt sich sagen, dass sich die Investition lohnt.", translationVi: "Tôi hoàn toàn đồng ý với điều đó. Tóm lại có thể nói rằng khoản đầu tư này rất xứng đáng." },
          ],
        },
      },
      {
        id: "b_b2_2",
        lessonId: "lesson_de_b2_praesentation",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Các cụm từ dẫn dắt thuyết trình đắt giá",
          words: [
            { word: "der Standpunkt", translation: "quan điểm, lập trường", example: "Aus meiner Sicht vertrete ich den Standpunkt, dass..." },
            { word: "der Vorteil", translation: "lợi thế, ưu điểm", example: "Ein wesentlicher Vorteil dieser Methode liegt auf der Hand." },
            { word: "die Verhandlung", translation: "cuộc đàm phán", example: "Die Verhandlungen führten zu einem erfolgreichen Abschluss." },
            { word: "zusammenfassend", translation: "tóm lại là", example: "Zusammenfassend lässt sich sagen, dass..." },
          ],
        },
      },
      {
        id: "b_b2_ex",
        lessonId: "lesson_de_b2_praesentation",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Cụm động từ - danh từ cố định B2 (Nomen-Verb-Verbindungen)",
          prompt: "Chọn động từ phù hợp để hoàn thành cụm từ trang trọng: 'Einen wichtigen Beitrag ___ (đóng góp một phần quan trọng)'",
          questionType: "single_choice",
          options: ["leisten", "machen", "tun", "legen"],
          correctAnswer: "leisten",
          explanationVi: "Ở trình độ B2, 'einen Beitrag leisten' là cụm Nomen-Verb-Verbindung chuẩn mực mang nghĩa 'đóng góp'.",
        },
      },
    ],
  },

  // Lesson 18: Chinese HSK 3 Ba Sentence
  {
    id: "lesson_zh_hsk3_ba",
    unitId: "unit_zh_hsk3_1",
    titleVi: "Bài 1: 把字句在职场的运用 (Ứng dụng câu chữ 把 trong công việc)",
    estimatedMinutes: 25,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_hsk3_1",
        lessonId: "lesson_zh_hsk3_ba",
        blockType: "dialogue",
        orderIndex: 1,
        content: {
          title: "Hội thoại giao việc trong văn phòng",
          lines: [
            { speaker: "Giám đốc Vương", text: "小李，请把这份文件打印两份，然后送到会议室。(Xiǎo Lǐ, qǐng bǎ zhè fèn wénjiàn dǎyìn liǎng fèn, ránhòu sòng dào huìyìshì.)", translationVi: "Tiểu Lý, hãy in tài liệu này thành hai bản, sau đó mang đến phòng họp nhé." },
            { speaker: "Tiểu Lý", text: "好的经理，我已经把报表发到您的邮箱了。(Hǎo de jīnglǐ, wǒ yǐjīng bǎ bàobiǎo fā dào nín de yóuxiāng le.)", translationVi: "Dạ vâng giám đốc, em cũng đã gửi báo cáo vào hòm thư của anh rồi ạ." },
          ],
        },
      },
      {
        id: "b_hsk3_2",
        lessonId: "lesson_zh_hsk3_ba",
        blockType: "grammar_breakdown",
        orderIndex: 2,
        content: {
          title: "Quy tắc câu chữ 把 (把字句)",
          explanation: "Câu chữ 把 nhấn mạnh sự tác động của chủ ngữ lên tân ngữ làm thay đổi vị trí, trạng thái hoặc kết quả của tân ngữ đó. Công thức: Chủ ngữ + 把 + Tân ngữ + Động từ + Thành phần khác (kết quả/nơi chốn/bổ ngữ).",
          table: [
            { gender: "Đưa vật đến nơi", article: "把 + N + 送到 + Địa điểm", example: "请把书放在桌子上。(Qǐng bǎ shū fàng zài zhuōzi shàng.)", plural: "Xin hãy để sách trên bàn." },
            { gender: "Hoàn tất xử lý", article: "把 + N + V + xong/hết", example: "我已经把作业做完了。(Wǒ yǐjīng bǎ zuòyè zuò wán le.)", plural: "Tôi đã làm xong bài tập rồi." },
          ],
        },
      },
      {
        id: "b_hsk3_voc",
        lessonId: "lesson_zh_hsk3_ba",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng công sở HSK 3",
          words: [
            { word: "文件", pronunciation: "wénjiàn", simplified: "文件", traditional: "文件", translation: "tài liệu, văn kiện", example: "请把这份文件发给我。" },
            { word: "打印", pronunciation: "dǎyìn", simplified: "打印", traditional: "打印", translation: "in ấn", example: "我已经把合同打印好了。" },
            { word: "会议室", pronunciation: "huìyìshì", simplified: "会议室", traditional: "會議室", translation: "phòng họp", example: "大家都在会议室等你。" },
            { word: "邮箱", pronunciation: "yóuxiāng", simplified: "邮箱", traditional: "郵箱", translation: "hộp thư điện tử (email)", example: "请检查一下你的邮箱。" },
          ],
        },
      },
      {
        id: "b_hsk3_ex",
        lessonId: "lesson_zh_hsk3_ba",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Trật tự từ trong câu chữ 把",
          prompt: "Chọn câu chữ 把 ĐÚNG ngữ pháp để nói: 'Tôi đã làm xong bài tập rồi':",
          questionType: "single_choice",
          options: [
            "我已经把作业做完了。(Wǒ yǐjīng bǎ zuòyè zuò wán le.)",
            "我已经做完把作业了。",
            "我把作业已经做了。",
            "把作业我已经做。",
          ],
          correctAnswer: "我已经把作业做完了。(Wǒ yǐjīng bǎ zuòyè zuò wán le.)",
          explanationVi: "Trạng từ chỉ thời gian/phủ định (已经, 没, 别) luôn đứng TRƯỚC chữ 把, và sau động từ chính phải có bổ ngữ kết quả (完 le).",
        },
      },
    ],
  },

  // Lesson 19: Chinese HSK 4 Bei Sentence & Environment
  {
    id: "lesson_zh_hsk4_environment",
    unitId: "unit_zh_hsk4_1",
    titleVi: "Bài 1: 绿色生活与被字句 (Bảo vệ môi trường & Câu bị động chữ 被)",
    estimatedMinutes: 30,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_hsk4_1",
        lessonId: "lesson_zh_hsk4_environment",
        blockType: "dialogue",
        orderIndex: 1,
        content: {
          title: "Thảo luận về phân loại rác và môi trường đô thị",
          lines: [
            { speaker: "Minh", text: "这片森林曾经被严重破坏，现在经过大家的保护，环境越来越好了。(Zhè piàn sēnlín céngjīng bèi yánzhòng pòhuài, xiànzài jīngguò dàjiā de bǎohù, huánjìng yuè lái yuè hǎo le.)", translationVi: "Khu rừng này từng bị tàn phá nghiêm trọng, hiện nay nhờ sự bảo vệ của mọi người, môi trường ngày càng tốt hơn." },
            { speaker: "Lan", text: "不仅政府重视环保，而且市民的垃圾分类意识也提高了。(Bùjǐn zhèngfǔ zhòngshì huánbǎo, érqiě shìmín de lājī fēnlèi yìshí yě tígāo le.)", translationVi: "Không những chính phủ chú trọng bảo vệ môi trường, mà ý thức phân loại rác của người dân cũng được nâng cao." },
          ],
        },
      },
      {
        id: "b_hsk4_2",
        lessonId: "lesson_zh_hsk4_environment",
        blockType: "vocabulary_spotlight",
        orderIndex: 2,
        content: {
          title: "Từ vựng HSK 4 chuyên đề",
          words: [
            { word: "环境保护", pronunciation: "huánjìng bǎohù", simplified: "环境保护", traditional: "環境保護", translation: "bảo vệ môi trường", example: "保护环境是每个人的责任。(Bǎohù huánjìng shì měi gè rén de zérèn.)" },
            { word: "垃圾分类", pronunciation: "lājī fēnlèi", simplified: "垃圾分类", traditional: "垃圾分類", translation: "phân loại rác", example: "我们应该做好垃圾分类。" },
            { word: "不仅...而且...", pronunciation: "bùjǐn... érqiě...", simplified: "不仅...而且...", traditional: "不僅...而且...", translation: "không những... mà còn...", example: "他不仅聪明，而且很努力。" },
            { word: "坚持", pronunciation: "jiānchí", simplified: "坚持", traditional: "堅持", translation: "kiên trì, bền bỉ", example: "只要坚持努力，就一定会成功。(Zhǐyào jiānchí nǔlì, jiù yídìng huì chénggōng.)" },
          ],
        },
      },
      {
        id: "b_hsk4_ex",
        lessonId: "lesson_zh_hsk4_environment",
        blockType: "exercise_embed",
        orderIndex: 3,
        content: {
          title: "Thực hành: Câu bị động chữ 被 (被字句)",
          prompt: "Chọn câu bị động chữ 被 đúng ngữ pháp: 'Chiếc bánh ngọt đã bị em trai ăn mất rồi':",
          questionType: "single_choice",
          options: [
            "蛋糕被弟弟吃掉了。(Dàngāo bèi dìdi chī diào le.)",
            "弟弟被蛋糕吃掉了。",
            "蛋糕吃掉被弟弟了。",
            "被蛋糕弟弟吃了。",
          ],
          correctAnswer: "蛋糕被弟弟吃掉了。(Dàngāo bèi dìdi chī diào le.)",
          explanationVi: "Cấu trúc câu bị động: Chủ ngữ chịu tác động (蛋糕) + 被 + Tác nhân gây ra hành động (弟弟) + Động từ + Bổ ngữ kết quả (吃掉了).",
        },
      },
    ],
  },

  // Lesson 20: Chinese TOCFL Band B Campus Life
  {
    id: "lesson_zh_tocfl_campus",
    unitId: "unit_zh_tocfl_b_1",
    titleVi: "Bài 1: 大學校園選課與學術生活 (Đăng ký môn học & Đời sống đại học Đài Loan)",
    estimatedMinutes: 30,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_tocfl_b_1",
        lessonId: "lesson_zh_tocfl_campus",
        blockType: "dialogue",
        orderIndex: 1,
        content: {
          title: "Tư vấn chọn môn học tại văn phòng khoa Đại học Đài Loan",
          lines: [
            { speaker: "Sinh viên", text: "教授您好，我想請教這門專業課程的學分規定。(Jiàoshòu nín hǎo, wǒ xiǎng qǐngjiào zhè mén zhuānyè kèchéng de xuéfēn guīdìng.)", translationVi: "Em chào Giáo sư, em muốn xin thỉnh giáo về quy định tín chỉ của môn học chuyên ngành này ạ." },
            { speaker: "Giáo sư", text: "這門課是必修課，共三學分。期末需要繳交一份專題報告。(Zhè mén kè shì bìxiūkè, gòng sān xuéfēn. Qímò xūyào jiǎojiāo yí fèn zhuāntí bàogào.)", translationVi: "Môn này là môn bắt buộc, gồm 3 tín chỉ. Cuối kỳ cần nộp một bài báo cáo chuyên đề." },
            { speaker: "Sinh viên", text: "好的，我一定會努力達到要求，爭取申請校級獎學金！(Hǎo de, wǒ yídìng huì nǔlì dádào yāoqiú, zhēngqǔ shēnqǐng xiàojí jiǎngxuéjīn!)", translationVi: "Dạ vâng, em nhất định sẽ nỗ lực đạt yêu cầu để cố gắng xin học bổng cấp trường!" },
          ],
        },
      },
      {
        id: "b_tocfl_b_voc",
        lessonId: "lesson_zh_tocfl_campus",
        blockType: "vocabulary_spotlight",
        orderIndex: 2,
        content: {
          title: "Từ vựng học thuật Đại học Đài Loan (Phồn thể)",
          words: [
            { word: "必修課", pronunciation: "bìxiūkè", simplified: "必修课", traditional: "必修課", translation: "môn học bắt buộc", example: "這門課是大一的必修課。" },
            { word: "選修課", pronunciation: "xuǎnxiūkè", simplified: "选修课", traditional: "選修課", translation: "môn học tự chọn", example: "我這學期選了兩門選修課。" },
            { word: "學分", pronunciation: "xuéfēn", simplified: "学分", traditional: "學分", translation: "tín chỉ đại học", example: "畢業至少需要一百二十八個學分。" },
            { word: "獎學金", pronunciation: "jiǎngxuéjīn", simplified: "奖学金", traditional: "獎學金", translation: "học bổng", example: "她成功申請到了台灣獎學金。" },
          ],
        },
      },
      {
        id: "b_tocfl_b_2",
        lessonId: "lesson_zh_tocfl_campus",
        blockType: "exercise_embed",
        orderIndex: 3,
        content: {
          title: "Luyện tập TOCFL: Từ vựng học đường Đài Loan",
          prompt: "Trong câu đối thoại, từ '必修課' (bìxiūkè) có nghĩa là gì?",
          question: "Trong câu đối thoại, từ '必修課' (bìxiūkè) có nghĩa là gì?",
          options: [
            "Môn học bắt buộc",
            "Môn học tự chọn",
            "Buổi thảo luận nhóm",
            "Kỳ thi tốt nghiệp"
          ],
          correctAnswer: "Môn học bắt buộc",
          explanationVi: "必修 (bìxiū) = bắt buộc phải tu học/học tập. 必修課 = môn học bắt buộc. Ngược lại là 選修課 (xuǎnxiūkè: môn tự chọn)."
        },
      },
    ],
  },
];
