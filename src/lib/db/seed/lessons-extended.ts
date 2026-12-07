import type { Lesson } from "@/types";

export const SEED_LESSONS_EXTENDED: Lesson[] = [
  // --- NEW EXPANDED COMPREHENSIVE LESSONS FOR ACTIVE PROGRAMS ---

  // 1. German A1.1 Unit 1 - Lesson 2: Bảng chữ cái, Phát âm & Số đếm
  {
    id: "lesson_de_alphabet_zahlen",
    unitId: "unit_de_1",
    titleVi: "Bài 2: Bảng chữ cái tiếng Đức, Phát âm chuẩn & Số đếm 0-100",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_de_az_1",
        lessonId: "lesson_de_alphabet_zahlen",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Sau bài học này, bạn có thể: 1. Đánh vần tên mình bằng bảng chữ cái tiếng Đức; 2. Phát âm chính xác các nguyên âm biến đổi Umlaut (ä, ö, ü) và chữ ß; 3. Đọc và nhận diện các số đếm từ 0 đến 100 để hỏi số điện thoại và giá tiền.",
        },
      },
      {
        id: "b_de_az_2",
        lessonId: "lesson_de_alphabet_zahlen",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Hỏi số điện thoại & Đánh vần tên",
          lines: [
            { speaker: "Lễ tân", text: "Wie ist Ihre Telefonnummer, bitte?", translationVi: "Xin hỏi số điện thoại của bạn là gì?" },
            { speaker: "Nam", text: "Meine Handynummer ist 0176 4589 2310.", translationVi: "Số di động của tôi là 0176 4589 2310." },
            { speaker: "Lễ tân", text: "Und wie buchstabieren Sie Ihren Nachnamen?", translationVi: "Và bạn đánh vần họ của mình như thế nào?" },
            { speaker: "Nam", text: "N-G-U-Y-E-N. N wie Nordpol, G wie Gustav...", translationVi: "N-G-U-Y-E-N. N như Nordpol, G như Gustav..." },
          ],
        },
      },
      {
        id: "b_de_az_3",
        lessonId: "lesson_de_alphabet_zahlen",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng số đếm & phát âm cốt lõi",
          words: [
            { word: "die Nummer", translation: "số (danh từ giống cái)", example: "Wie ist deine Nummer?" },
            { word: "buchstabieren", translation: "đánh vần", example: "Können Sie das bitte buchstabieren?" },
            { word: "eins, zwei, drei", translation: "một, hai, ba", example: "Eins, zwei, drei, vier, fünf." },
            { word: "zwanzig", translation: "hai mươi", example: "Ich bin zwanzig Jahre alt." },
          ],
        },
      },
      {
        id: "b_de_az_4",
        lessonId: "lesson_de_alphabet_zahlen",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập kiểm tra: Số đếm tiếng Đức",
          prompt: "Trong tiếng Đức, số 21 được đọc theo quy tắc nào sau đây?",
          questionType: "single_choice",
          options: [
            "einundzwanzig (hàng đơn vị 'ein' đọc trước hàng chục 'zwanzig', nối bởi 'und')",
            "zwanzigein (hàng chục đọc trước hàng đơn vị)",
            "einzweizig (ghép số trực tiếp)",
            "zwanzigundeins (đảo ngược vị trí)",
          ],
          correctAnswer: "einundzwanzig (hàng đơn vị 'ein' đọc trước hàng chục 'zwanzig', nối bởi 'und')",
          explanationVi: "Trong tiếng Đức từ 21 đến 99, hàng đơn vị luôn được đọc trước hàng chục, nối bằng liên từ 'und': ein-und-zwanzig = 21, zwei-und-dreißig = 32.",
        },
      },
    ],
  },

  // 2. German A1.1 Unit 2 - Lesson 2: Số nhiều danh từ & Quán từ phủ định Kein
  {
    id: "lesson_de_schulsachen_plural",
    unitId: "unit_de_2",
    titleVi: "Bài 2: Số nhiều của danh từ & Quán từ phủ định kein",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_de_sp_1",
        lessonId: "lesson_de_schulsachen_plural",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Sau bài học này, bạn có thể: 1. Thành thạo các quy tắc tạo số nhiều thông dụng (-e, -er, -en, thêm Umlaut); 2. Sử dụng quán từ phủ định kein/keine để phủ định danh từ có quán từ bất định.",
        },
      },
      {
        id: "b_de_sp_2",
        lessonId: "lesson_de_schulsachen_plural",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Trong cửa hàng văn phòng phẩm",
          lines: [
            { speaker: "Khách", text: "Haben Sie hier Stifte und Bücher?", translationVi: "Bạn có bút và sách ở đây không?" },
            { speaker: "Nhân viên", text: "Ja, wir haben viele Bücher. Aber wir haben leider keine Stifte mehr.", translationVi: "Vâng, chúng tôi có nhiều sách. Nhưng rất tiếc chúng tôi không còn chiếc bút nào." },
            { speaker: "Khách", text: "Schade! Ist das dort ein Computer?", translationVi: "Tiếc quá! Đằng kia có phải là một chiếc máy tính không?" },
            { speaker: "Nhân viên", text: "Nein, das ist kein Computer, das ist ein Drucker.", translationVi: "Không, đó không phải là máy tính, đó là máy in." },
          ],
        },
      },
      {
        id: "b_de_sp_voc",
        lessonId: "lesson_de_schulsachen_plural",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng đồ dùng học tập & văn phòng",
          words: [
            { word: "der Stift", pronunciation: "[ʃtɪft]", translation: "cây bút (số nhiều: die Stifte)", example: "Hast du einen Stift für mich?" },
            { word: "das Heft", pronunciation: "[hɛft]", translation: "quyển vở (số nhiều: die Hefte)", example: "Ich kaufe zwei Hefte." },
            { word: "der Drucker", pronunciation: "[ˈdʁʊkɐ]", translation: "máy in (số nhiều: die Drucker)", example: "Das ist kein Computer, das ist ein Drucker." },
            { word: "die Tasche", pronunciation: "[ˈtaʃə]", translation: "cặp sách, túi xách (số nhiều: die Taschen)", example: "Meine Tasche ist schwer." },
          ],
        },
      },
      {
        id: "b_de_sp_3",
        lessonId: "lesson_de_schulsachen_plural",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Điền dạng phủ định thích hợp",
          prompt: "Chọn từ điền vào chỗ trống: 'Das ist ___ Buch, das ist ein Notizheft.' (Danh từ Buch là giống trung das)",
          questionType: "single_choice",
          options: ["kein", "keine", "nicht", "keinen"],
          correctAnswer: "kein",
          explanationVi: "Danh từ giống trung 'das Buch' khi ở cách Nominativ phủ định với quán từ 'kein'. 'keine' dùng cho giống cái và số nhiều.",
        },
      },
    ],
  },

  // 3. German A1.2 Unit 3 - Lesson 2: Đi siêu thị & Cách 4 Akkusativ
  {
    id: "lesson_de_supermarkt_akkusativ",
    unitId: "unit_de_3",
    titleVi: "Bài 2: Đi siêu thị & Cách 4 Akkusativ với möchten/kaufen",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_de_sa_1",
        lessonId: "lesson_de_supermarkt_akkusativ",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Sau bài học này, bạn có thể: 1. Sử dụng chính xác cách 4 Akkusativ cho danh từ giống đực (der -> den, ein -> einen, kein -> keinen); 2. Hỏi mua thực phẩm và đồ uống trong siêu thị Đức.",
        },
      },
      {
        id: "b_de_sa_2",
        lessonId: "lesson_de_supermarkt_akkusativ",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Mua sắm tại quầy thực phẩm tươi",
          lines: [
            { speaker: "Người bán", text: "Guten Tag! Was möchten Sie bitte?", translationVi: "Xin chào! Bạn muốn mua gì ạ?" },
            { speaker: "Lisa", text: "Ich möchte einen Apfel und einen Käse.", translationVi: "Tôi muốn mua một quả táo và một miếng phô mai." },
            { speaker: "Người bán", text: "Möchten Sie auch den Fisch hier?", translationVi: "Bạn có muốn lấy cả con cá này không?" },
            { speaker: "Lisa", text: "Nein danke, ich brauche keinen Fisch.", translationVi: "Không cảm ơn, tôi không cần cá." },
          ],
        },
      },
      {
        id: "b_de_sa_voc",
        lessonId: "lesson_de_supermarkt_akkusativ",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng thực phẩm tại siêu thị Đức",
          words: [
            { word: "der Käse", pronunciation: "[ˈkɛːzə]", translation: "phô mai (Akk: den/einen Käse)", example: "Ich kaufe einen Käse." },
            { word: "das Brot", pronunciation: "[bʁoːt]", translation: "bánh mì ổ (số nhiều: die Brote)", example: "Wir brauchen frisches Brot." },
            { word: "die Milch", pronunciation: "[mɪlç]", translation: "sữa tươi", example: "Trinkst du gern Milch?" },
            { word: "der Kassenbon", pronunciation: "[ˈkasn̩ˌbɔŋ]", translation: "hóa đơn siêu thị", example: "Brauchen Sie den Kassenbon?" },
          ],
        },
      },
      {
        id: "b_de_sa_3",
        lessonId: "lesson_de_supermarkt_akkusativ",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Quán từ cách Akkusativ",
          prompt: "Điền quán từ đúng: 'Ich kaufe ___ (der) Salat für das Abendessen.'",
          questionType: "single_choice",
          options: ["den", "der", "dem", "die"],
          correctAnswer: "den",
          explanationVi: "Động từ 'kaufen' đòi hỏi tân ngữ trực tiếp ở cách Akkusativ. Quán từ xác định giống đực 'der Salat' đổi thành 'den Salat'.",
        },
      },
    ],
  },

  // 4. German A1.2 Unit 4 - Lesson 2: Hẹn lịch, Giới từ thời gian & Chỉ đường
  {
    id: "lesson_de_termine_vereinbaren",
    unitId: "unit_de_4",
    titleVi: "Bài 2: Hẹn lịch, Giới từ thời gian am/um & Chỉ đường",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_de_tv_1",
        lessonId: "lesson_de_termine_vereinbaren",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Sau bài học này, bạn có thể: 1. Sử dụng giới từ thời gian chuẩn xác: 'am' (thứ, buổi trong ngày), 'um' (giờ cụ thể), 'im' (tháng, mùa); 2. Hỏi và chỉ đường cơ bản: geradeaus, links, rechts.",
        },
      },
      {
        id: "b_de_tv_2",
        lessonId: "lesson_de_termine_vereinbaren",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Hẹn gặp đồng nghiệp tại quán café",
          lines: [
            { speaker: "Felix", text: "Hast du am Freitag Zeit? Treffen wir uns um 15 Uhr?", translationVi: "Thứ Sáu bạn có rảnh không? Chúng mình gặp nhau lúc 15 giờ nhé?" },
            { speaker: "Sarah", text: "Am Freitag um 15 Uhr passt mir sehr gut! Wo treffen wir uns?", translationVi: "Thứ Sáu lúc 15 giờ rất tiện cho mình! Chúng mình gặp ở đâu?" },
            { speaker: "Felix", text: "Im Café am Markt. Gehe am Bahnhof geradeaus und dann nach links.", translationVi: "Ở quán café tại chợ. Đi thẳng ở nhà ga rồi rẽ trái nhé." },
          ],
        },
      },
      {
        id: "b_de_tv_voc",
        lessonId: "lesson_de_termine_vereinbaren",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng hẹn lịch & chỉ hướng",
          words: [
            { word: "der Termin", pronunciation: "[tɛʁˈmiːn]", translation: "cuộc hẹn (số nhiều: die Termine)", example: "Ich habe heute einen wichtigen Termin." },
            { word: "geradeaus", pronunciation: "[ɡəˈʁaːdəˌaʊ̯s]", translation: "đi thẳng", example: "Gehen Sie 200 Meter geradeaus." },
            { word: "nach links", pronunciation: "[nax lɪŋks]", translation: "rẽ trái", example: "Biegen Sie an der Ampel nach links ab." },
            { word: "nach rechts", pronunciation: "[nax ʁɛçt͡s]", translation: "rẽ phải", example: "Die Bank ist rechts neben der Post." },
          ],
        },
      },
      {
        id: "b_de_tv_3",
        lessonId: "lesson_de_termine_vereinbaren",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Giới từ chỉ thời gian",
          prompt: "Chọn giới từ đúng điền vào chỗ trống: 'Der Zug fährt ___ 14:30 Uhr ab.'",
          questionType: "single_choice",
          options: ["um", "am", "im", "an"],
          correctAnswer: "um",
          explanationVi: "Để chỉ mốc thời gian cụ thể (giờ phút), trong tiếng Đức luôn dùng giới từ 'um' (um 14:30 Uhr). 'am' dùng cho ngày và thứ.",
        },
      },
    ],
  },

  // 5. German A2.1 Unit 5 - Lesson 2: Bố trí nội thất: Wohin (Akk) vs. Wo (Dat)
  {
    id: "lesson_de_moebel_einrichten",
    unitId: "unit_de_5",
    titleVi: "Bài 2: Bài trí nội thất: Phân biệt Wohin (Akk) và Wo (Dat)",
    estimatedMinutes: 30,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_de_me_1",
        lessonId: "lesson_de_moebel_einrichten",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Sau bài học này, bạn có thể phân biệt chính xác cặp động từ vị trí (stellen/stehen, legen/liegen, hängen/hängen) kết hợp giới từ Wechselpräpositionen.",
        },
      },
      {
        id: "b_de_me_dlg",
        lessonId: "lesson_de_moebel_einrichten",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Trang trí phòng làm việc",
          lines: [
            { speaker: "Hannah", text: "Ich stelle den Schreibtisch vor das Fenster. Was meinst du?", translationVi: "Mình kê chiếc bàn làm việc ra trước cửa sổ nhé. Bạn thấy sao?" },
            { speaker: "David", text: "Gute Idee! Dann steht der Schreibtisch direkt am Fenster und du hast viel Licht.", translationVi: "Ý kiến hay đấy! Thế thì bàn làm việc nằm ngay sát cửa sổ và bạn có nhiều ánh sáng." },
            { speaker: "Hannah", text: "Und wohin lege ich den Teppich? Ich lege ihn unter den Schreibtisch.", translationVi: "Còn mình trải tấm thảm ở đâu nhỉ? Mình trải nó xuống dưới bàn làm việc nhé." },
          ],
        },
      },
      {
        id: "b_de_me_voc",
        lessonId: "lesson_de_moebel_einrichten",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Các cặp động từ Đặt/Để (Wohin) vs. Nằm/Đứng (Wo)",
          words: [
            { word: "stellen / stehen", pronunciation: "[ˈʃtɛlən / ʃteːən]", translation: "đặt đứng (+ Akk) / đang đứng (+ Dat)", example: "Ich stelle die Vase auf den Tisch. -> Sie steht auf dem Tisch." },
            { word: "legen / liegen", pronunciation: "[ˈleːɡn̩ / ˈliːɡn̩]", translation: "đặt nằm (+ Akk) / đang nằm (+ Dat)", example: "Ich lege das Buch aufs Bett. -> Es liegt auf dem Bett." },
            { word: "setzen / sitzen", pronunciation: "[ˈzɛt͡sn̩ / ˈzɪt͡sn̩]", translation: "ngồi xuống (+ Akk) / đang ngồi (+ Dat)", example: "Er setzt sich aufs Sofa. -> Er sitzt auf dem Sofa." },
            { word: "der Schreibtisch", pronunciation: "[ˈʃʁaɪ̯pˌtɪʃ]", translation: "bàn làm việc", example: "Mein Laptop liegt auf dem Schreibtisch." },
          ],
        },
      },
      {
        id: "b_de_me_2",
        lessonId: "lesson_de_moebel_einrichten",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Chọn trường hợp cách ngữ pháp đúng",
          prompt: "Chọn câu chính xác thể hiện hành động di chuyển (Wohin - Akkusativ):",
          questionType: "single_choice",
          options: [
            "Ich stelle die Lampe auf den Tisch. (Tôi đặt cây đèn lên trên bàn)",
            "Ich stelle die Lampe auf dem Tisch.",
            "Die Lampe steht auf den Tisch.",
            "Die Lampe liegt auf der Tisch.",
          ],
          correctAnswer: "Ich stelle die Lampe auf den Tisch. (Tôi đặt cây đèn lên trên bàn)",
          explanationVi: "Hành động 'stellen' (đặt đứng) trả lời cho câu hỏi 'Wohin?' (Đi đâu?), do đó giới từ 'auf' phải đi với cách Akkusativ: 'auf den Tisch'.",
        },
      },
    ],
  },

  // 6. German A2.1 Unit 6 - Lesson 2: Mua thuốc tại hiệu thuốc & Lời khuyên với sollten
  {
    id: "lesson_de_apotheke_ratschlag",
    unitId: "unit_de_6",
    titleVi: "Bài 2: Mua thuốc tại hiệu thuốc & Lời khuyên sức khỏe với sollten",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_de_ar_1",
        lessonId: "lesson_de_apotheke_ratschlag",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Sau bài học này, bạn có thể: 1. Miêu tả triệu chứng thông thường (đau đầu, sốt, ho); 2. Đưa ra lời khuyên lịch sự với cấu trúc Konjunktiv II của sollen (Du solltest / Sie sollten).",
        },
      },
      {
        id: "b_de_ar_2",
        lessonId: "lesson_de_apotheke_ratschlag",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Tại hiệu thuốc Apotheke",
          lines: [
            { speaker: "Dược sĩ", text: "Guten Tag! Was kann ich für Sie tun?", translationVi: "Xin chào! Tôi có thể giúp gì cho bạn?" },
            { speaker: "Bệnh nhân", text: "Ich habe starke Halsschmerzen und Fieber.", translationVi: "Tôi bị đau họng dữ dội và bị sốt." },
            { speaker: "Dược sĩ", text: "Sie sollten diesen Hustensaft nehmen und viel im Bett bleiben.", translationVi: "Bạn nên uống si-rô ho này và nên nằm nghỉ nhiều trên giường." },
          ],
        },
      },
      {
        id: "b_de_ar_voc",
        lessonId: "lesson_de_apotheke_ratschlag",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng tại hiệu thuốc (Apotheke)",
          words: [
            { word: "die Apotheke", pronunciation: "[apoˈteːkə]", translation: "hiệu thuốc tây", example: "Ich hole die Medikamente in der Apotheke ab." },
            { word: "der Hustensaft", pronunciation: "[ˈhuːstn̩ˌzaft]", translation: "si-rô trị ho", example: "Nehmen Sie dreimal täglich diesen Hustensaft." },
            { word: "die Tablette", pronunciation: "[taˈblɛtə]", translation: "viên thuốc (số nhiều: die Tabletten)", example: "Nimm eine Tablette nach dem Essen." },
            { word: "Gute Besserung!", pronunciation: "[ˈɡuːtə ˈbɛsəʁʊŋ]", translation: "Chúc mau khỏe lại!", example: "Ich wünsche dir gute Besserung!" },
          ],
        },
      },
      {
        id: "b_de_ar_3",
        lessonId: "lesson_de_apotheke_ratschlag",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Lời khuyên với sollten",
          prompt: "Điền dạng đúng của sollten: 'Du siehst müde aus. Du ___ heute früher schlafen gehen.'",
          questionType: "single_choice",
          options: ["solltest", "sollst", "solltet", "sollten"],
          correctAnswer: "solltest",
          explanationVi: "Để đưa ra lời khuyên lịch sự, ngôi 'du' đi với dạng giả định Konjunktiv II là 'solltest'.",
        },
      },
    ],
  },

  // 7. German A2.2 Unit 7 - Lesson 2: Kể về kỳ nghỉ trong quá khứ
  {
    id: "lesson_de_urlaub_erzaehlen",
    unitId: "unit_de_7",
    titleVi: "Bài 2: Kể về kỳ nghỉ và chuyến du lịch đã qua trong quá khứ",
    estimatedMinutes: 30,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_de_ue_1",
        lessonId: "lesson_de_urlaub_erzaehlen",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Kể một câu chuyện hoàn chỉnh về chuyến đi nghỉ với thì quá khứ Perfekt, kết hợp các động từ chuyển động đi với 'sein' (fliegen, fahren, reisen).",
        },
      },
      {
        id: "b_de_ue_dlg",
        lessonId: "lesson_de_urlaub_erzaehlen",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Kể về chuyến du lịch mùa hè tại Hamburg",
          lines: [
            { speaker: "Marie", text: "Wo bist du letzten Sommer im Urlaub gewesen?", translationVi: "Mùa hè năm ngoái bạn đã đi nghỉ ở đâu?" },
            { speaker: "Lukas", text: "Ich bin mit meiner Familie nach Hamburg gefahren. Wir haben im Hotel übernachtet.", translationVi: "Mình đã đi tàu cùng gia đình tới Hamburg. Chúng mình đã nghỉ qua đêm ở khách sạn." },
            { speaker: "Marie", text: "Wie war das Wetter dort? Habt ihr viele Fotos gemacht?", translationVi: "Thời tiết ở đó thế nào? Các bạn có chụp nhiều ảnh không?" },
            { speaker: "Lukas", text: "Das Wetter war herrlich! Wir haben eine Hafenrundfahrt gemacht und viel Fisch gegessen.", translationVi: "Thời tiết tuyệt đẹp! Chúng mình đã đi tàu tham quan cảng và ăn rất nhiều cá." },
          ],
        },
      },
      {
        id: "b_de_ue_voc",
        lessonId: "lesson_de_urlaub_erzaehlen",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng du lịch & kỳ nghỉ ở thì Perfekt",
          words: [
            { word: "übernachten", pronunciation: "[yːbɐˈnaxtn̩]", translation: "nghỉ qua đêm (P.II: hat übernachtet - không có ge-)", example: "Wir haben in einem kleinen Hotel übernachtet." },
            { word: "besichtigen", pronunciation: "[bəˈzɪçtɪɡn̩]", translation: "tham quan (P.II: hat besichtigt - tiền tố be- không thêm ge-)", example: "Ich habe das Museum besichtigt." },
            { word: "geflogen", pronunciation: "[ɡəˈfloːɡn̩]", translation: "đã bay (từ fliegen -> ist geflogen)", example: "Sie ist nach Frankfurt geflogen." },
            { word: "die Sehenswürdigkeit", pronunciation: "[ˈzeːənsˌvʏʁdɪçkaɪ̯t]", translation: "danh lam thắng cảnh", example: "Berlin hat viele bekannte Sehenswürdigkeiten." },
          ],
        },
      },
      {
        id: "b_de_ue_2",
        lessonId: "lesson_de_urlaub_erzaehlen",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Chọn trợ động từ Perfekt thích hợp",
          prompt: "Chọn câu đúng để diễn đạt: 'Mùa hè năm ngoái tôi đã bay đến Berlin.'",
          questionType: "single_choice",
          options: [
            "Letzten Sommer bin ich nach Berlin geflogen. (dùng trợ động từ sein)",
            "Letzten Sommer habe ich nach Berlin geflogen.",
            "Letzten Sommer fliege ich nach Berlin.",
            "Letzten Sommer war ich nach Berlin geflogen.",
          ],
          correctAnswer: "Letzten Sommer bin ich nach Berlin geflogen. (dùng trợ động từ sein)",
          explanationVi: "Động từ 'fliegen' là động từ chỉ sự di chuyển thay đổi vị trí, do đó thì Perfekt bắt buộc đi kèm trợ động từ 'sein' (bin geflogen).",
        },
      },
    ],
  },

  // 8. German A2.2 Unit 8 - Lesson 2: Viết email xin việc & Trình bày lý do chọn nghề
  {
    id: "lesson_de_bewerbung_beruf",
    unitId: "unit_de_8",
    titleVi: "Bài 2: Viết email công sở và trình bày lý do chọn nghề",
    estimatedMinutes: 30,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_de_bb_1",
        lessonId: "lesson_de_bewerbung_beruf",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Soạn thảo một email trang trọng ứng tuyển học nghề hoặc trao đổi công việc, sử dụng câu phụ nguyên nhân 'weil' và liên từ 'deshalb'.",
        },
      },
      {
        id: "b_de_bb_dlg",
        lessonId: "lesson_de_bewerbung_beruf",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Trao đổi qua điện thoại với bộ phận Nhân sự",
          lines: [
            { speaker: "Frau Meyer", text: "Guten Tag! Sie interessieren sich für das Praktikum in unserer Firma?", translationVi: "Xin chào! Bạn đang quan tâm đến vị trí thực tập tại công ty chúng tôi phải không?" },
            { speaker: "Lan", text: "Ja, genau! Ich schreibe Ihnen heute eine E-Mail, weil ich meine Unterlagen schicken möchte.", translationVi: "Dạ đúng vậy! Hôm nay tôi viết email cho bà bởi vì tôi muốn gửi hồ sơ ứng tuyển của mình." },
            { speaker: "Frau Meyer", text: "Sehr gern! Wir melden uns bis Freitag bei Ihnen.", translationVi: "Rất sẵn lòng! Chúng tôi sẽ phản hồi lại bạn trước thứ Sáu." },
          ],
        },
      },
      {
        id: "b_de_bb_voc",
        lessonId: "lesson_de_bewerbung_beruf",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng viết email trang trọng tiếng Đức",
          words: [
            { word: "Sehr geehrte Damen und Herren", pronunciation: "[zeːɐ̯ ɡəˈʔeːɐ̯tə ...]", translation: "Kính gửi Quý ông/bà (mở đầu thư trang trọng)", example: "Sehr geehrte Damen und Herren, hiermit bewerbe ich mich..." },
            { word: "die Unterlagen", pronunciation: "[ˈʊntɐˌlaːɡn̩]", translation: "hồ sơ, giấy tờ đính kèm (số nhiều)", example: "Im Anhang finden Sie meine Bewerbungsunterlagen." },
            { word: "Mit freundlichen Grüßen", pronunciation: "[mɪt ˈfʁɔɪ̯ntlɪçn̩ ˈɡʁyːsn̩]", translation: "Trân trọng kính chào (kết thư trang trọng)", example: "Mit freundlichen Grüßen, Nguyen Thi Lan" },
            { word: "das Praktikum", pronunciation: "[ˈpʁaktɪkʊm]", translation: "kỳ thực tập", example: "Ich suche ein Praktikum im Bereich IT." },
          ],
        },
      },
      {
        id: "b_de_bb_2",
        lessonId: "lesson_de_bewerbung_beruf",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Trật tự từ trong mệnh đề phụ weil",
          prompt: "Chọn câu ghép chính xác: 'Ich bewerbe mich um diese Stelle, weil ...'",
          questionType: "single_choice",
          options: [
            "... ich gerne mit Menschen arbeite.",
            "... ich arbeite gerne mit Menschen.",
            "... arbeite ich gerne mit Menschen.",
            "... gerne ich mit Menschen arbeite.",
          ],
          correctAnswer: "... ich gerne mit Menschen arbeite.",
          explanationVi: "Trong mệnh đề phụ với 'weil', động từ chia 'arbeite' bắt buộc phải đứng ở vị trí cuối cùng của mệnh đề phụ.",
        },
      },
    ],
  },

  // 9. Chinese HSK 1 Unit 1 - Lesson 2: Số đếm 1-100 & Ngày tháng năm
  {
    id: "lesson_zh_numbers_dates",
    unitId: "unit_zh_1",
    titleVi: "Bài 2: Số đếm 1-100, Ngày tháng năm & Thứ trong tuần",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_nd_1",
        lessonId: "lesson_zh_numbers_dates",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Sau bài học này, bạn có thể: 1. Đọc và đếm thành thạo số từ 1 đến 100 bằng tiếng Trung; 2. Hỏi và trả lời ngày tháng theo quy tắc từ lớn đến nhỏ (Năm + Tháng + Ngày + Thứ).",
        },
      },
      {
        id: "b_zh_nd_2",
        lessonId: "lesson_zh_numbers_dates",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Hỏi ngày sinh nhật",
          lines: [
            { speaker: "Vương Phương", text: "你的生日是几月几号？(Nǐ de shēngrì shì jǐ yuè jǐ hào?)", translationVi: "Sinh nhật của bạn là ngày mấy tháng mấy?" },
            { speaker: "David", text: "我的生日是十月八号。(Wǒ de shēngrì shì shí yuè bā hào.)", translationVi: "Sinh nhật của tôi là ngày 8 tháng 10." },
            { speaker: "Vương Phương", text: "今天星期几？(Jīntiān xīngqī jǐ?)", translationVi: "Hôm nay là thứ mấy?" },
            { speaker: "David", text: "今天星期五。(Jīntiān xīngqīwǔ.)", translationVi: "Hôm nay là thứ Sáu." },
          ],
        },
      },
      {
        id: "b_zh_nd_voc",
        lessonId: "lesson_zh_numbers_dates",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng ngày tháng & thứ trong tuần",
          words: [
            { word: "生日", pronunciation: "shēngrì", simplified: "生日", traditional: "生日", translation: "ngày sinh nhật", example: "祝你生日快乐！" },
            { word: "月", pronunciation: "yuè", simplified: "月", traditional: "月", translation: "tháng (1-12 + 月)", example: "十月 (tháng 10)" },
            { word: "号", pronunciation: "hào", simplified: "号", traditional: "號", translation: "ngày (dùng trong văn nói)", example: "今天几号？" },
            { word: "星期", pronunciation: "xīngqī", simplified: "星期", traditional: "星期", translation: "tuần lễ / thứ", example: "星期一 (thứ Hai), 星期天 (Chủ nhật)" },
          ],
        },
      },
      {
        id: "b_zh_nd_3",
        lessonId: "lesson_zh_numbers_dates",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Quy tắc ngày tháng tiếng Trung",
          prompt: "Trong tiếng Trung, ngày 15 tháng 8 được viết theo thứ tự nào?",
          questionType: "single_choice",
          options: [
            "八月十五号 (Bā yuè shíwǔ hào - Tháng trước Ngày sau)",
            "十五号八月 (Shíwǔ hào bā yuè)",
            "八号十五月 (Bā hào shíwǔ yuè)",
            "号十五月八 (Hào shíwǔ yuè bā)",
          ],
          correctAnswer: "八月十五号 (Bā yuè shíwǔ hào - Tháng trước Ngày sau)",
          explanationVi: "Tiếng Trung tuân thủ nguyên tắc tư duy từ lớn đến nhỏ: Năm (年) -> Tháng (月) -> Ngày (日/号). Vì vậy tháng 8 ngày 15 là '八月十五号'.",
        },
      },
    ],
  },

  // 10. Chinese HSK 1 Unit 2 - Lesson 2: Quốc tịch & Cấu trúc 是...吗
  {
    id: "lesson_zh_nationality_jobs",
    unitId: "unit_zh_2",
    titleVi: "Bài 2: Quốc tịch, Nghề nghiệp & Cấu trúc câu chữ 是",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_nj_1",
        lessonId: "lesson_zh_nationality_jobs",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Giới thiệu quốc tịch (Tên nước + 人) và nghề nghiệp với câu khẳng định 是 và câu hỏi đuôi 吗.",
        },
      },
      {
        id: "b_zh_nj_2",
        lessonId: "lesson_zh_nationality_jobs",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Bạn là người nước nào?",
          lines: [
            { speaker: "Trương Vĩ", text: "你是越南人吗？(Nǐ shì Yuènán rén ma?)", translationVi: "Bạn có phải là người Việt Nam không?" },
            { speaker: "Mai", text: "是的，我是越南人。我是学生。(Shì de, wǒ shì Yuènán rén. Wǒ shì xuésheng.)", translationVi: "Vâng đúng vậy, tôi là người Việt Nam. Tôi là học sinh." },
            { speaker: "Trương Vĩ", text: "你的老师是中国人吗？(Nǐ de lǎoshī shì Zhōngguó rén ma?)", translationVi: "Thầy giáo của bạn là người Trung Quốc phải không?" },
            { speaker: "Mai", text: "是的，他是北京人。(Shì de, tā shì Běijīng rén.)", translationVi: "Vâng, thầy ấy là người Bắc Kinh." },
          ],
        },
      },
      {
        id: "b_zh_nj_voc",
        lessonId: "lesson_zh_nationality_jobs",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng quốc tịch & nghề nghiệp cốt lõi",
          words: [
            { word: "越南人", pronunciation: "Yuènán rén", simplified: "越南人", traditional: "越南人", translation: "người Việt Nam", example: "我是越南人。" },
            { word: "老师", pronunciation: "lǎoshī", simplified: "老师", traditional: "老師", translation: "giáo viên, thầy/cô giáo", example: "王老师教我们汉语。" },
            { word: "学生", pronunciation: "xuésheng", simplified: "学生", traditional: "學生", translation: "học sinh, sinh viên", example: "她是大学生。" },
            { word: "医生", pronunciation: "yīshēng", simplified: "医生", traditional: "醫生", translation: "bác sĩ", example: "李先生在医院做医生。" },
          ],
        },
      },
      {
        id: "b_zh_nj_3",
        lessonId: "lesson_zh_nationality_jobs",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Hoàn thành câu",
          prompt: "Chọn câu hỏi chính xác: 'Bạn có phải là bác sĩ không?'",
          questionType: "single_choice",
          options: [
            "你是医生吗？(Nǐ shì yīshēng ma?)",
            "你医生是吗？",
            "你是医生不？",
            "你谁是医生？",
          ],
          correctAnswer: "你是医生吗？(Nǐ shì yīshēng ma?)",
          explanationVi: "Cấu trúc câu hỏi Có/Không căn bản trong tiếng Trung là: Chủ ngữ + 是 + Danh từ + 吗？",
        },
      },
    ],
  },

  // 11. Chinese HSK 2 Unit 3 - Lesson 2: Đi nhà hàng gọi món & Khẩu vị món ăn
  {
    id: "lesson_zh_restaurant_order",
    unitId: "unit_zh_3",
    titleVi: "Bài 2: Đi nhà hàng gọi món & Khẩu vị ẩm thực Trung Hoa",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_ro_1",
        lessonId: "lesson_zh_restaurant_order",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Đọc thực đơn, gọi món tại quán ăn Trung Quốc và diễn đạt khẩu vị (cay 辣, ngọt 甜, mặn 咸).",
        },
      },
      {
        id: "b_zh_ro_dlg",
        lessonId: "lesson_zh_restaurant_order",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Chọn món theo khẩu vị tại nhà hàng Tứ Xuyên",
          lines: [
            { speaker: "Phục vụ", text: "这道麻婆豆腐非常有名，你们想尝尝吗？(Zhè dào mápó dòufu fēicháng yǒumíng, nǐmen xiǎng chángchang ma?)", translationVi: "Món đậu phụ Tứ Xuyên này rất nổi tiếng, quý khách có muốn nếm thử không ạ?" },
            { speaker: "Minh", text: "太好了！不过我不太能吃辣，可以做微辣吗？(Tài hǎo le! Búguò wǒ bú tài néng chī là, kěyǐ zuò wēi là ma?)", translationVi: "Tuyệt quá! Nhưng tôi không ăn cay giỏi lắm, có thể làm cay nhẹ được không?" },
            { speaker: "Phục vụ", text: "没问题！那我再给您推荐一道酸甜鱼。(Méi wèntí! Nà wǒ zài gěi nín tuījiàn yí dào suāntián yú.)", translationVi: "Không vấn đề gì ạ! Vậy tôi xin giới thiệu thêm cho quý khách món cá sốt chua ngọt." },
          ],
        },
      },
      {
        id: "b_zh_ro_voc",
        lessonId: "lesson_zh_restaurant_order",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng khẩu vị ẩm thực Trung Hoa",
          words: [
            { word: "辣", pronunciation: "là", simplified: "辣", traditional: "辣", translation: "cay (微辣: cay nhẹ, 不辣: không cay)", example: "四川菜很辣。" },
            { word: "酸甜", pronunciation: "suāntián", simplified: "酸甜", traditional: "酸甜", translation: "chua ngọt", example: "我喜欢吃酸甜口味的菜。" },
            { word: "尝尝", pronunciation: "chángchang", simplified: "尝尝", traditional: "嚐嚐", translation: "nếm thử (lặp lại động từ)", example: "请尝尝我做的菜！" },
            { word: "有名", pronunciation: "yǒumíng", simplified: "有名", traditional: "有名", translation: "nổi tiếng", example: "这家饭馆的烤鸭很有名。" },
          ],
        },
      },
      {
        id: "b_zh_ro_2",
        lessonId: "lesson_zh_restaurant_order",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Từ vựng khẩu vị",
          prompt: "Từ '不辣' (bù là) trong thực đơn món ăn Trung Quốc có nghĩa là gì?",
          questionType: "single_choice",
          options: ["Không cay", "Rất cay", "Không ngọt", "Ít muối"],
          correctAnswer: "Không cay",
          explanationVi: "'辣' (là) nghĩa là cay. '不辣' (bù là) nghĩa là không cay, thích hợp cho người không ăn được ớt.",
        },
      },
    ],
  },

  // 12. Chinese HSK 2 Unit 4 - Lesson 2: Thời tiết 4 mùa & Trạng từ 太...了
  {
    id: "lesson_zh_weather_seasons",
    unitId: "unit_zh_4",
    titleVi: "Bài 2: Thời tiết 4 mùa & Trạng từ chỉ mức độ 太...了",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_ws_1",
        lessonId: "lesson_zh_weather_seasons",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Miêu tả thời tiết các mùa (nóng 热, lạnh 冷, mưa 下雨, tuyết 下雪) và sử dụng cấu trúc cảm thán 太 + Tính từ + 了.",
        },
      },
      {
        id: "b_zh_ws_dlg",
        lessonId: "lesson_zh_weather_seasons",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Dự báo thời tiết cuối tuần",
          lines: [
            { speaker: "Tiểu Vương", text: "外面太热了！明天会下雨吗？(Wàimiàn tài rè le! Míngtiān huì xià yǔ ma?)", translationVi: "Bên ngoài nóng quá đi mất! Ngày mai trời có mưa không?" },
            { speaker: "Tiểu Lý", text: "天气预报说今天晚上开始下雨，明天会凉快一点儿。(Tiānqì yùbào shuō jīntiān wǎnshang kāishǐ xià yǔ, míngtiān huì liángkuai yìdiǎnr.)", translationVi: "Dự báo thời tiết nói tối nay bắt đầu mưa, ngày mai sẽ mát mẻ hơn một chút." },
            { speaker: "Tiểu Vương", text: "太好了！我最喜欢秋天的天气，不冷也不热。(Tài hǎo le! Wǒ zuì xǐhuan qiūtiān de tiānqì, bù lěng yě bú rè.)", translationVi: "Tuyệt quá! Mình thích nhất là thời tiết mùa thu, không lạnh cũng không nóng." },
          ],
        },
      },
      {
        id: "b_zh_ws_voc",
        lessonId: "lesson_zh_weather_seasons",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng thời tiết & bốn mùa",
          words: [
            { word: "天气", pronunciation: "tiānqì", simplified: "天气", traditional: "天氣", translation: "thời tiết", example: "今天天气怎么样？" },
            { word: "下雨", pronunciation: "xià yǔ", simplified: "下雨", traditional: "下雨", translation: "trời mưa (động từ ly hợp)", example: "外面正在下雨呢。" },
            { word: "太...了", pronunciation: "tài... le", simplified: "太...了", traditional: "太...了", translation: "quá... rồi! (cấu trúc cảm thán)", example: "今天太冷了！" },
            { word: "最", pronunciation: "zuì", simplified: "最", traditional: "最", translation: "nhất (so sánh bậc nhất)", example: "我最喜欢春天。" },
          ],
        },
      },
      {
        id: "b_zh_ws_2",
        lessonId: "lesson_zh_weather_seasons",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Cấu trúc cảm thán",
          prompt: "Hoàn thiện câu: 'Hôm nay trời nóng quá!': '今天天气___热___！'",
          questionType: "single_choice",
          options: ["太 ... 了", "很 ... 吗", "非常 ... 呢", "最 ... 吧"],
          correctAnswer: "太 ... 了",
          explanationVi: "Cấu trúc '太 + Tính từ + 了' biểu thị mức độ cao hoặc mang sắc thái cảm thán: '今天天气太热了！'",
        },
      },
    ],
  },

  // 13. Chinese TOCFL Band A Unit 5 - Lesson 2: Đi xe buýt công cộng Đài Loan
  {
    id: "lesson_zh_tocfl_bus_directions",
    unitId: "unit_zh_5",
    titleVi: "Bài 2: Đi xe buýt công cộng Đài Loan & Hỏi đường",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_bd_1",
        lessonId: "lesson_zh_tocfl_bus_directions",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Học cách đọc bảng chỉ dẫn trạm xe buýt (公車站牌), quẹt thẻ khi lên/xuống xe (上下車刷卡) tại Đài Bắc.",
        },
      },
      {
        id: "b_zh_bd_dlg",
        lessonId: "lesson_zh_tocfl_bus_directions",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Hỏi xe buýt đi Bảo tàng Cố Cung (故宮博物院)",
          lines: [
            { speaker: "Du khách", text: "不好意思，請問去故宮博物院要搭幾號公車？(Bùhǎoyìsi, qǐngwèn qù Gùgōng Bówùyuàn yào dā jǐ hào gōngchē?)", translationVi: "Xin lỗi cho tôi hỏi, đi Bảo tàng Cố Cung thì bắt xe buýt số mấy ạ?" },
            { speaker: "Người dân Đài Bắc", text: "你可以搭紅30號公車。記得上下車都要刷悠遊卡喔！(Nǐ kěyǐ dā Hóng 30 hào gōngchē. Jìde shàngxiàchē dōu yào shuā yōuyóukǎ ō!)", translationVi: "Bạn có thể đi xe buýt tuyến Đỏ số 30. Nhớ là khi lên và xuống xe đều phải quẹt thẻ EasyCard nhé!" },
            { speaker: "Du khách", text: "太感謝您了！請問公車站牌在哪裡？(Tài gǎnxiè nín le! Qǐngwèn gōngchē zhànpái zài nǎlǐ?)", translationVi: "Cảm ơn bạn nhiều lắm! Cho hỏi biển trạm xe buýt ở đâu ạ?" },
            { speaker: "Người dân Đài Bắc", text: "往前走五十公尺，在便利商店門口就是了。(Wǎng qián zǒu wǔshí gōngchǐ, zài biànlì shāngdiàn ménkǒu jiù shì le.)", translationVi: "Đi thẳng về phía trước 50 mét, ngay trước cửa hàng tiện lợi là tới." },
          ],
        },
      },
      {
        id: "b_zh_bd_voc",
        lessonId: "lesson_zh_tocfl_bus_directions",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng đi xe buýt tại Đài Loan (Phồn thể)",
          words: [
            { word: "公車站牌", pronunciation: "gōngchē zhànpái", simplified: "公车站牌", traditional: "公車站牌", translation: "biển báo trạm dừng xe buýt", example: "我們在公車站牌等車。" },
            { word: "上下車刷卡", pronunciation: "shàngxiàchē shuākǎ", simplified: "上下车刷卡", traditional: "上下車刷卡", translation: "quẹt thẻ cả khi lên và xuống xe", example: "搭公車請記得上下車刷卡。" },
            { word: "下車鈴", pronunciation: "xiàchēlíng", simplified: "下车铃", traditional: "下車鈴", translation: "chuông báo xuống xe", example: "快到站時請按下車鈴。" },
            { word: "往前走", pronunciation: "wǎng qián zǒu", simplified: "往前走", traditional: "往前走", translation: "đi thẳng về phía trước", example: "請往前走一百公尺。" },
          ],
        },
      },
      {
        id: "b_zh_bd_2",
        lessonId: "lesson_zh_tocfl_bus_directions",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Từ vựng Phồn thể Đài Loan",
          prompt: "Ở Đài Loan, từ nào sau đây chỉ trạm dừng xe buýt bằng chữ Phồn thể?",
          questionType: "single_choice",
          options: ["公車站牌 (gōngchē zhànpái)", "公共汽車站", "地鐵口", "高鐵站"],
          correctAnswer: "公車站牌 (gōngchē zhànpái)",
          explanationVi: "Tại Đài Loan, trạm dừng xe buýt được gọi phổ biến là '公車站' hoặc bảng chỉ dẫn '公車站牌'.",
        },
      },
    ],
  },

  // 14. Chinese TOCFL Band A Unit 6 - Lesson 2: Cửa hàng tiện lợi 7-Eleven Đài Loan
  {
    id: "lesson_zh_tocfl_convenience_store",
    unitId: "unit_zh_6",
    titleVi: "Bài 2: Cửa hàng tiện lợi 7-Eleven Đài Loan & Mua sắm",
    estimatedMinutes: 25,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_cs_1",
        lessonId: "lesson_zh_tocfl_convenience_store",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Mục tiêu bài học (Can-Do Objectives)",
          body: "Trải nghiệm văn hóa cửa hàng tiện ích Đài Loan: in ấn tài liệu, thanh toán hóa đơn, mua trà trứng và đồ uống.",
        },
      },
      {
        id: "b_zh_cs_dlg",
        lessonId: "lesson_zh_tocfl_convenience_store",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Mua đồ ăn sáng và lấy hàng tại 7-Eleven Đài Loan",
          lines: [
            { speaker: "Nhân viên quầy", text: "早安！這個便當需要幫您微波加熱嗎？(Zǎo'ān! Zhège biàndāng xūyào bāng nín wéibō jiārè ma?)", translationVi: "Chào buổi sáng! Hộp cơm này có cần quay nóng bằng lò vi sóng giúp bạn không?" },
            { speaker: "Sinh viên", text: "要，謝謝！另外我還要領取網購包裹。(Yào, xièxie! Lìngwài wǒ hái yào lǐngqǔ wǎnggòu bāoguǒ.)", translationVi: "Có ạ, cảm ơn! Ngoài ra mình còn muốn nhận bưu kiện mua hàng online." },
            { speaker: "Nhân viên quầy", text: "請看手機末三碼和證件。請問需要袋子嗎？發票存載具嗎？(Qǐng kàn shǒujī mò sān mǎ hé zhèngjiàn. Qǐngwèn xūyào dàizi ma? Fāpiào cún zàijù ma?)", translationVi: "Cho mình xem 3 số cuối điện thoại và giấy tờ tùy thân nhé. Bạn có cần túi không? Hóa đơn lưu vào mã vạch điện tử chứ?" },
            { speaker: "Sinh viên", text: "不用袋子，發票幫我存載具，謝謝！(Búyòng dàizi, fāpiào bāng wǒ cún zàijù, xièxie!)", translationVi: "Không cần túi đâu, hóa đơn lưu vào mã vạch điện tử giúp mình, cảm ơn!" },
          ],
        },
      },
      {
        id: "b_zh_cs_voc",
        lessonId: "lesson_zh_tocfl_convenience_store",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng đặc trưng tại cửa hàng tiện lợi Đài Loan (超商)",
          words: [
            { word: "微波加熱", pronunciation: "wéibō jiārè", simplified: "微波加热", traditional: "微波加熱", translation: "hâm nóng bằng lò vi sóng", example: "請問便當要微波加熱嗎？" },
            { word: "發票", pronunciation: "fāpiào", simplified: "发票", traditional: "發票", translation: "hóa đơn kiêm vé số dự thưởng", example: "這張統一發票中獎了！" },
            { word: "載具", pronunciation: "zàijù", simplified: "载具", traditional: "載具", translation: "mã vạch lưu hóa đơn điện tử trên điện thoại", example: "發票請幫我存手機載具。" },
            { word: "包裹", pronunciation: "bāoguǒ", simplified: "包裹", traditional: "包裹", translation: "bưu kiện, kiện hàng", example: "我去超商領包裹。" },
          ],
        },
      },
      {
        id: "b_zh_cs_2",
        lessonId: "lesson_zh_tocfl_convenience_store",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Bài tập: Thanh toán tại quầy",
          prompt: "Khi thanh toán tại quầy ở Đài Loan, nhân viên thường hỏi '發票需要印出來嗎？'. '發票' (fāpiào) nghĩa là gì?",
          questionType: "single_choice",
          options: ["Hóa đơn / Vé số hóa đơn điện tử", "Túi nilon", "Thẻ thành viên", "Tiền lẻ"],
          correctAnswer: "Hóa đơn / Vé số hóa đơn điện tử",
          explanationVi: "'發票' (fāpiào) là hóa đơn mua hàng. Tại Đài Loan, mỗi hóa đơn đều có mã số dự thưởng xổ số thống nhất quốc gia (統一發票).",
        },
      },
    ],
  },

  // ==========================================
  // 12 BRAND-NEW HIGH-DENSITY LESSONS ACROSS GERMAN & CHINESE TRACKS
  // ==========================================

  // NEW 1: German A1.1 Unit 1 - Lesson 3: Gia đình, Nghề nghiệp & Động từ haben/sein
  {
    id: "lesson_de_familie_berufe",
    unitId: "unit_de_1",
    titleVi: "Bài 3: Gia đình, Nghề nghiệp & Chia động từ haben / sein",
    estimatedMinutes: 25,
    orderIndex: 3,
    isPublished: true,
    blocks: [
      {
        id: "b_de_fb_1",
        lessonId: "lesson_de_familie_berufe",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Giới thiệu gia đình và nghề nghiệp bằng tiếng Đức",
          body: "Hai động từ nền tảng quan trọng nhất trong tiếng Đức là 'sein' (thì, là, ở) và 'haben' (có). Ngoài ra, danh từ chỉ nghề nghiệp trong tiếng Đức phân biệt rõ giới tính nam và nữ (thêm hậu tố -in cho nữ: der Arzt -> die Ärztin, der Lehrer -> die Lehrerin).",
        },
      },
      {
        id: "b_de_fb_2",
        lessonId: "lesson_de_familie_berufe",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Kể về gia đình và công việc",
          lines: [
            { speaker: "Anna", text: "Hast du Geschwister, Nam?", translationVi: "Bạn có anh chị em ruột không, Nam?" },
            { speaker: "Nam", text: "Ja, ich habe eine Schwester und einen Bruder. Meine Schwester ist Ärztin von Beruf.", translationVi: "Có, mình có một chị gái và một em trai. Chị gái mình làm nghề bác sĩ." },
            { speaker: "Anna", text: "Toll! Und was machst du beruflich?", translationVi: "Tuyệt quá! Thế còn bạn làm nghề gì?" },
            { speaker: "Nam", text: "Ich bin Ingenieur bei einer IT-Firma in Berlin.", translationVi: "Mình là kỹ sư tại một công ty CNTT ở Berlin." },
          ],
        },
      },
      {
        id: "b_de_fb_3",
        lessonId: "lesson_de_familie_berufe",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng gia đình & nghề nghiệp cốt lõi",
          words: [
            { word: "die Geschwister", pronunciation: "[ɡəˈʃvɪstɐ]", translation: "anh chị em ruột (luôn dùng số nhiều)", example: "Hast du Geschwister?" },
            { word: "der Ingenieur / die Ingenieurin", pronunciation: "[ɪnʒeˈnjøːɐ̯]", translation: "kỹ sư (nam / nữ)", example: "Mein Bruder arbeitet als Ingenieur." },
            { word: "der Arzt / die Ärztin", pronunciation: "[aːɐ̯t͡st / ˈɛːɐ̯t͡stɪn]", translation: "bác sĩ (nam / nữ)", example: "Meine Mutter ist Ärztin." },
            { word: "von Beruf", pronunciation: "[fɔn bəˈʁuːf]", translation: "về nghề nghiệp", example: "Was sind Sie von Beruf?" },
          ],
        },
      },
      {
        id: "b_de_fb_4",
        lessonId: "lesson_de_familie_berufe",
        blockType: "grammar_breakdown",
        orderIndex: 4,
        content: {
          title: "Bảng chia hai động từ trụ cột: sein (là) và haben (có)",
          explanation: "Khi nói nghề nghiệp sau 'sein', không dùng quán từ 'ein/eine' (Ich bin Lehrer). Chỉ dùng 'ein/eine' khi có tính từ đứng trước (Ich bin ein guter Lehrer).",
          table: [
            { gender: "ich (tôi)", article: "bin / habe", example: "Ich bin Student und habe einen Bruder.", plural: "Ngôi 1 số ít" },
            { gender: "du (bạn)", article: "bist / hast", example: "Du bist sehr freundlich. Hast du Zeit?", plural: "Ngôi 2 số ít" },
            { gender: "er / sie / es", article: "ist / hat", example: "Sie ist Ärztin und hat zwei Kinder.", plural: "Ngôi 3 số ít" },
            { gender: "wir / sie / Sie", article: "sind / haben", example: "Wir sind Kollegen und haben viel Arbeit.", plural: "Số nhiều & Ngài" },
          ],
        },
      },
      {
        id: "b_de_fb_5",
        lessonId: "lesson_de_familie_berufe",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành: Chia động từ haben & hậu tố nghề nghiệp",
          prompt: "Chọn câu đúng ngữ pháp để nói: 'Chị gái của tôi là một nữ bác sĩ và có hai người con':",
          questionType: "single_choice",
          options: [
            "Meine Schwester ist Ärztin und hat zwei Kinder.",
            "Meine Schwester ist Arzt và hast zwei Kinder.",
            "Meine Schwester sind Ärztin und haben zwei Kinder.",
            "Meine Schwester bin Ärztin und habe zwei Kinder.",
          ],
          correctAnswer: "Meine Schwester ist Ärztin und hat zwei Kinder.",
          explanationVi: "Chủ ngữ 'Meine Schwester' là ngôi thứ 3 số ít (sie): động từ sein chia là 'ist', danh từ nghề nghiệp nữ thêm '-in' (Ärztin), và động từ haben chia là 'hat'.",
        },
      },
    ],
  },

  // NEW 2: German A1.1 Unit 2 - Lesson 3: Sở thích & Động từ tách (Trennbare Verben)
  {
    id: "lesson_de_freizeit_trennbare",
    unitId: "unit_de_2",
    titleVi: "Bài 3: Sở thích, Thời gian rảnh & Động từ tách (Trennbare Verben)",
    estimatedMinutes: 30,
    orderIndex: 3,
    isPublished: true,
    blocks: [
      {
        id: "b_de_ft_1",
        lessonId: "lesson_de_freizeit_trennbare",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Khung câu tiếng Đức (Satzklammer) với Động từ tách",
          body: "Trong tiếng Đức, nhiều động từ được ghép bởi một tiền tố nhấn trọng âm (an-, auf-, ein-, mit-, fern-, vor-, zu-) và động từ gốc. Khi chia ở thì hiện tại trong câu đơn, phần động từ gốc đứng ở vị trí số 2, còn tiền tố tách ra bay về CUỐI CÂU!",
        },
      },
      {
        id: "b_de_ft_2",
        lessonId: "lesson_de_freizeit_trennbare",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Kế hoạch ngày cuối tuần",
          lines: [
            { speaker: "Tim", text: "Wann stehst du am Sonntag normalerweise auf?", translationVi: "Chủ nhật bạn thường thức dậy lúc mấy giờ?" },
            { speaker: "Mia", text: "Am Sonntag stehe ich erst um neun Uhr auf. Danach kaufe ich auf dem Markt ein.", translationVi: "Chủ nhật đến 9 giờ mình mới dậy. Sau đó mình đi mua đồ ở chợ." },
            { speaker: "Tim", text: "Ich gehe heute Abend ins Kino. Kommst du mit?", translationVi: "Tối nay mình đi xem phim. Bạn có đi cùng không?" },
            { speaker: "Mia", text: "Ja, gern! Ich rufe dich um 18 Uhr an.", translationVi: "Có, rất sẵn lòng! Mình sẽ gọi điện cho bạn lúc 18 giờ nhé." },
          ],
        },
      },
      {
        id: "b_de_ft_3",
        lessonId: "lesson_de_freizeit_trennbare",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Các động từ tách thông dụng nhất ở trình độ A1",
          words: [
            { word: "aufstehen", pronunciation: "[ˈaʊ̯fˌʃteːən]", translation: "thức dậy (Ich stehe ... auf)", example: "Ich stehe jeden Tag um 6 Uhr auf." },
            { word: "einkaufen", pronunciation: "[ˈaɪ̯nˌkaʊ̯fn̩]", translation: "đi mua sắm (Ich kaufe ... ein)", example: "Am Samstag kaufen wir im Supermarkt ein." },
            { word: "anrufen", pronunciation: "[ˈanˌʁuːfn̩]", translation: "gọi điện thoại (+ Akk: Ich rufe dich an)", example: "Wann rufst du deine Mutter an?" },
            { word: "mitkommen", pronunciation: "[ˈmɪtˌkɔmən]", translation: "đi cùng (Kommst du mit?)", example: "Wir gehen schwimmen. Kommst du mit?" },
          ],
        },
      },
      {
        id: "b_de_ft_4",
        lessonId: "lesson_de_freizeit_trennbare",
        blockType: "grammar_breakdown",
        orderIndex: 4,
        content: {
          title: "Cấu trúc Gọng kìm câu (Satzklammer) của Động từ tách",
          explanation: "Tiền tố mang trọng âm (auf-, ein-, an-, fern-) tách xuống cuối câu trần thuật và câu hỏi. Nhưng khi đi cùng động từ khuyết thiếu (möchten, können, müssen), động từ tách giữ nguyên dạng nguyên thể ở cuối câu!",
          table: [
            { gender: "aufstehen (thức dậy)", article: "stehst ... auf", example: "Um wie viel Uhr stehst du auf?", plural: "Tiền tố auf ở cuối" },
            { gender: "fernsehen (xem TV)", article: "sieht ... fern", example: "Abends sieht er gern fern.", plural: "sehen đổi e -> ie ở ngôi er" },
            { gender: "Đi với Modalverb", article: "möchte ... einkaufen", example: "Ich möchte heute noch einkaufen.", plural: "Giữ nguyên cuối câu" },
          ],
        },
      },
      {
        id: "b_de_ft_5",
        lessonId: "lesson_de_freizeit_trennbare",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành: Chia động từ tách anrufen",
          prompt: "Chọn câu chia động từ tách 'anrufen' (gọi điện) ĐÚNG ngữ pháp:",
          questionType: "single_choice",
          options: [
            "Ich rufe dich heute Abend an.",
            "Ich anrufe dich heute Abend.",
            "Ich rufe an dich heute Abend.",
            "Anrufe ich dich heute Abend.",
          ],
          correctAnswer: "Ich rufe dich heute Abend an.",
          explanationVi: "'anrufen' là động từ tách: phần gốc 'rufe' đứng ở vị trí số 2 sau chủ ngữ 'Ich', còn tiền tố 'an' tách xuống đứng ở cuối câu.",
        },
      },
    ],
  },

  // NEW 3: German A1.2 Unit 3 - Lesson 3: Mua sắm quần áo & Động từ đi với Dativ (passen / gefallen)
  {
    id: "lesson_de_kleidung_einkaufen",
    unitId: "unit_de_3",
    titleVi: "Bài 3: Mua sắm quần áo, Màu sắc & Động từ passen / gefallen (+ Dativ)",
    estimatedMinutes: 25,
    orderIndex: 3,
    isPublished: true,
    blocks: [
      {
        id: "b_de_ke_1",
        lessonId: "lesson_de_kleidung_einkaufen",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Giao tiếp trong cửa hàng thời trang tại Đức",
          body: "Khi thử quần áo ở Đức, bạn dùng động từ 'passen' để nói về kích cỡ vừa vặn và 'gefallen' để nói về kiểu dáng/thẩm mỹ đẹp. Đặc biệt, cả hai động từ này đều đi kèm đại từ nhân xưng ở cách 3 (Dativ): mir (tôi), dir (bạn), Ihnen (Ngài).",
        },
      },
      {
        id: "b_de_ke_2",
        lessonId: "lesson_de_kleidung_einkaufen",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Thử áo khoác trong trung tâm thương mại",
          lines: [
            { speaker: "Kundin (Lan)", text: "Entschuldigung, gefällt dir diese blaue Jacke hier?", translationVi: "Này, bạn có thấy chiếc áo khoác màu xanh này đẹp không?" },
            { speaker: "Freundin (Eva)", text: "Ja, die Farbe steht dir super! Wo ist die Umkleidekabine?", translationVi: "Có, màu này hợp với bạn lắm! Phòng thử đồ ở đâu nhỉ?" },
            { speaker: "Kundin (Lan)", text: "Die Jacke in Größe S ist zu klein. Sie passt mir leider nicht.", translationVi: "Chiếc áo khoác cỡ S hơi chật. Tiếc là nó không vừa với mình." },
            { speaker: "Verkäufer", text: "Hier ist die Jacke in Größe M. Probieren Sie sie gern an!", translationVi: "Đây là chiếc áo cỡ M. Mời bạn mặc thử nhé!" },
          ],
        },
      },
      {
        id: "b_de_ke_3",
        lessonId: "lesson_de_kleidung_einkaufen",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng quần áo & thử đồ",
          words: [
            { word: "die Jacke", pronunciation: "[ˈjakə]", translation: "áo khoác (số nhiều: die Jacken)", example: "Die warme Jacke kostet 59 Euro." },
            { word: "passen (+ Dativ)", pronunciation: "[ˈpasn̩]", translation: "vừa vặn về kích cỡ (Die Hose passt mir)", example: "Die Schuhe passen mir perfekt." },
            { word: "gefallen (+ Dativ)", pronunciation: "[ɡəˈfalən]", translation: "thích / thấy đẹp về mắt (Es gefällt mir)", example: "Wie gefällt Ihnen dieser Mantel?" },
            { word: "anprobieren", pronunciation: "[ˈanpʁoˌbiːʁən]", translation: "mặc thử đồ (động từ tách)", example: "Kann ich das Hemd anprobieren?" },
          ],
        },
      },
      {
        id: "b_de_ke_4",
        lessonId: "lesson_de_kleidung_einkaufen",
        blockType: "grammar_breakdown",
        orderIndex: 4,
        content: {
          title: "Động từ đi với Đại từ cách 3 (Dativ): gefallen, passen, stehen",
          explanation: "Chủ ngữ của câu là món đồ (số ít dùng gefällt/passt, số nhiều dùng gefallen/passen). Người cảm nhận hoặc mặc món đồ đứng ở cách Dativ (ich -> mir, du -> dir, Sie -> Ihnen).",
          table: [
            { gender: "passen (vừa cỡ)", article: "passt / passen + mir/dir", example: "Der Pullover passt mir gut.", plural: "Áo len vừa với tôi" },
            { gender: "gefallen (ưng mắt)", article: "gefällt / gefallen + mir/dir", example: "Die Schuhe gefallen mir sehr.", plural: "Đôi giày làm tôi rất thích" },
            { gender: "stehen (hợp dáng/màu)", article: "steht / stehen + mir/dir", example: "Die Farbe Rot steht dir super.", plural: "Màu đỏ rất hợp với bạn" },
          ],
        },
      },
      {
        id: "b_de_ke_5",
        lessonId: "lesson_de_kleidung_einkaufen",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành: Chọn đại từ Dativ với gefallen",
          prompt: "Điền đại từ đúng: 'Diese Jacke ist sehr schön. Sie gefällt ___ (ich) sehr gut!'",
          questionType: "single_choice",
          options: ["mir", "mich", "ich", "mein"],
          correctAnswer: "mir",
          explanationVi: "Động từ 'gefallen' luôn đi kèm tân ngữ chỉ người ở cách Dativ. Đại từ 'ich' chuyển sang cách Dativ là 'mir'.",
        },
      },
    ],
  },

  // NEW 4: German A1.2 Unit 4 - Lesson 3: Mua vé tàu Deutsche Bahn (DB) & Giới từ mit + Dativ
  {
    id: "lesson_de_reisen_bahnhof",
    unitId: "unit_de_4",
    titleVi: "Bài 3: Mua vé tàu Deutsche Bahn (DB), Nhà ga & Giới từ mit + Dativ",
    estimatedMinutes: 25,
    orderIndex: 3,
    isPublished: true,
    blocks: [
      {
        id: "b_de_rb_1",
        lessonId: "lesson_de_reisen_bahnhof",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Đi lại bằng phương tiện công cộng và tàu hỏa tại Đức",
          body: "Hệ thống đường sắt Đức (Deutsche Bahn - ICE, IC, RE, S-Bahn) là phương tiện di chuyển huyết mạch. Khi nói đi bằng phương tiện gì, tiếng Đức luôn dùng giới từ 'mit' cộng với cách 3 (Dativ): mit dem Zug, mit dem Bus, mit der U-Bahn.",
        },
      },
      {
        id: "b_de_rb_2",
        lessonId: "lesson_de_reisen_bahnhof",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Mua vé tàu tại quầy thông tin nhà ga (Reisezentrum)",
          lines: [
            { speaker: "Reisender (Nam)", text: "Guten Tag! Ich möchte eine Fahrkarte nach Frankfurt, bitte.", translationVi: "Xin chào! Tôi muốn mua một vé tàu đi Frankfurt." },
            { speaker: "Bahn-Mitarbeiter", text: "Einfache Fahrt oder Hin- und Rückfahrt?", translationVi: "Vé một chiều hay vé khứ hồi ạ?" },
            { speaker: "Reisender (Nam)", text: "Hin- und Rückfahrt, zweite Klasse bitte. Auf welchem Gleis fährt der ICE ab?", translationVi: "Vé khứ hồi, hạng hai xin cảm ơn. Tàu cao tốc ICE khởi hành ở đường ray (sân ga) số mấy ạ?" },
            { speaker: "Bahn-Mitarbeiter", text: "Der ICE fährt um 10:15 Uhr auf Gleis 7 ab. Sie müssen in Mannheim einmal umsteigen.", translationVi: "Tàu ICE khởi hành lúc 10:15 tại đường ray số 7. Bạn phải đổi tàu một lần tại Mannheim." },
          ],
        },
      },
      {
        id: "b_de_rb_3",
        lessonId: "lesson_de_reisen_bahnhof",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng nhà ga & tàu hỏa Đức",
          words: [
            { word: "die Fahrkarte", pronunciation: "[ˈfaːɐ̯ˌkaʁtə]", translation: "vé tàu/xe (còn gọi là das Ticket)", example: "Ich kaufe eine Fahrkarte am Automaten." },
            { word: "Hin- und Rückfahrt", pronunciation: "[hɪn ʊnt ˈʁʏkfaːɐ̯t]", translation: "vé khứ hồi (cả đi lẫn về)", example: "Einmal Berlin Hin- und Rückfahrt, bitte." },
            { word: "das Gleis", pronunciation: "[ɡlaɪ̯s]", translation: "đường ray / sân ga (số nhiều: die Gleise)", example: "Der Zug fährt auf Gleis 4 ab." },
            { word: "umsteigen", pronunciation: "[ˈʊmˌʃtaɪ̯ɡn̩]", translation: "chuyển tàu/xe (động từ tách)", example: "In Köln müssen wir umsteigen." },
          ],
        },
      },
      {
        id: "b_de_rb_4",
        lessonId: "lesson_de_reisen_bahnhof",
        blockType: "grammar_breakdown",
        orderIndex: 4,
        content: {
          title: "Giới từ 'mit' + Cách 3 (Dativ) chỉ phương tiện giao thông",
          explanation: "Sau giới từ 'mit', quán từ xác định luôn biến đổi sang Dativ: der/das -> dem, die -> der, die (số nhiều) -> den + -n. Riêng đi bộ dùng cụm cố định 'zu Fuß gehen'.",
          table: [
            { gender: "Giống đực (der Zug / Bus)", article: "mit dem", example: "Ich fahre mit dem Zug nach München.", plural: "der -> dem" },
            { gender: "Giống cái (die U-Bahn / S-Bahn)", article: "mit der", example: "Sie fährt jeden Tag mit der U-Bahn.", plural: "die -> der" },
            { gender: "Giống trung (das Fahrrad / Auto)", article: "mit dem", example: "Er fährt mit dem Fahrrad zur Schule.", plural: "das -> dem" },
          ],
        },
      },
      {
        id: "b_de_rb_5",
        lessonId: "lesson_de_reisen_bahnhof",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành: Giới từ mit + Dativ",
          prompt: "Điền cụm từ đúng cho danh từ 'die Straßenbahn' (tàu điện mặt đất - giống cái): 'Ich fahre ___ zur Arbeit.'",
          questionType: "single_choice",
          options: ["mit der Straßenbahn", "mit dem Straßenbahn", "mit die Straßenbahn", "mit den Straßenbahn"],
          correctAnswer: "mit der Straßenbahn",
          explanationVi: "Danh từ 'die Straßenbahn' mang giống cái. Khi đi sau giới từ 'mit' (+ Dativ), quán từ 'die' biến đổi thành 'der' -> 'mit der Straßenbahn'.",
        },
      },
    ],
  },

  // NEW 5: German A2.1 Unit 5 - Lesson 3: Đời sống chung cư Đức & Động từ phản thân (sich)
  {
    id: "lesson_de_nachbarn_reflexiv",
    unitId: "unit_de_5",
    titleVi: "Bài 3: Đời sống chung cư Đức, Hausordnung & Động từ phản thân (sich)",
    estimatedMinutes: 30,
    orderIndex: 3,
    isPublished: true,
    blocks: [
      {
        id: "b_de_nr_1",
        lessonId: "lesson_de_nachbarn_reflexiv",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Văn hóa chung cư tại Đức (Hausordnung & Mülltrennung)",
          body: "Khi sống tại Đức, người thuê nhà tuân thủ nghiêm ngặt Nội quy tòa nhà (Hausordnung), giờ nghỉ trưa/đêm yên tĩnh (Ruhezeit từ 22:00 đến 6:00) và phân loại rác (Mülltrennung). Trong bài này, bạn cũng sẽ làm chủ các động từ phản thân (Reflexive Verben) với đại từ 'sich'.",
        },
      },
      {
        id: "b_de_nr_2",
        lessonId: "lesson_de_nachbarn_reflexiv",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Chào hỏi hàng xóm mới trong tòa nhà",
          lines: [
            { speaker: "Herr Koch", text: "Guten Tag! Sind Sie der neue Nachbar aus dem zweiten Stock?", translationVi: "Xin chào! Bạn là người hàng xóm mới ở tầng 2 phải không?" },
            { speaker: "Minh", text: "Ja, hallo! Ich bin gestern eingezogen. Ich freue mich sehr auf die neue Nachbarschaft.", translationVi: "Vâng, xin chào! Tôi mới chuyển vào hôm qua. Tôi rất vui mừng về khu phố mới này." },
            { speaker: "Herr Koch", text: "Willkommen im Haus! Wenn Sie Fragen zur Mülltrennung haben, melden Sie sich gern bei mir.", translationVi: "Chào mừng đến với tòa nhà! Nếu bạn có câu hỏi gì về phân loại rác, cứ thoải mái liên hệ với tôi nhé." },
            { speaker: "Minh", text: "Vielen Dank! Ich halte mich natürlich an die Hausordnung.", translationVi: "Cảm ơn ông rất nhiều! Tất nhiên tôi sẽ tuân thủ nội quy tòa nhà." },
          ],
        },
      },
      {
        id: "b_de_nr_3",
        lessonId: "lesson_de_nachbarn_reflexiv",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng đời sống chung cư & động từ phản thân",
          words: [
            { word: "sich freuen (auf / über)", pronunciation: "[zɪç ˈfʁɔɪ̯ən]", translation: "vui mừng, háo hức", example: "Ich freue mich auf das Wochenende." },
            { word: "sich ärgern (über)", pronunciation: "[zɪç ˈɛʁɡɐn]", translation: "bực mình, tức giận về điều gì", example: "Er ärgert sich über den lauten Lärm." },
            { word: "die Hausordnung", pronunciation: "[ˈhaʊ̯sˌʔɔʁdnʊŋ]", translation: "nội quy tòa nhà chung cư", example: "Bitte beachten Sie die Hausordnung." },
            { word: "die Mülltrennung", pronunciation: "[ˈmʏlˌtʁɛnʊŋ]", translation: "việc phân loại rác", example: "In Deutschland ist die Mülltrennung sehr wichtig." },
          ],
        },
      },
      {
        id: "b_de_nr_4",
        lessonId: "lesson_de_nachbarn_reflexiv",
        blockType: "grammar_breakdown",
        orderIndex: 4,
        content: {
          title: "Chia Đại từ phản thân (Reflexivpronomen) theo ngôi chủ ngữ",
          explanation: "Với động từ phản thân (sich freuen, sich ausruhen, sich entschuldigen, sich treffen), đại từ phản thân biến đổi tương ứng với chủ ngữ.",
          table: [
            { gender: "ich", article: "mich", example: "Ich freue mich sehr.", plural: "Ngôi 1 số ít" },
            { gender: "du", article: "dich", example: "Wann ruhst du dich aus?", plural: "Ngôi 2 số ít" },
            { gender: "er / sie / es / Sie", article: "sich", example: "Er entschuldigt sich beim Nachbarn.", plural: "Ngôi 3 & Ngài (viết thường sich)" },
            { gender: "wir / ihr", article: "uns / euch", example: "Wir treffen uns heute Abend.", plural: "Ngôi 1 & 2 số nhiều" },
          ],
        },
      },
      {
        id: "b_de_nr_5",
        lessonId: "lesson_de_nachbarn_reflexiv",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành: Đại từ phản thân tiếng Đức",
          prompt: "Chọn đại từ phản thân đúng điền vào chỗ trống: 'Wir freuen ___ schon sehr auf den Sommerurlaub.'",
          questionType: "single_choice",
          options: ["uns", "sich", "mich", "euch"],
          correctAnswer: "uns",
          explanationVi: "Chủ ngữ là ngôi thứ nhất số nhiều 'Wir' (chúng tôi), do đó đại từ phản thân tương ứng là 'uns' (Wir freuen uns).",
        },
      },
    ],
  },

  // NEW 6: German A2.2 Unit 8 - Lesson 3: Làm việc từ xa (Homeoffice) & Liên từ nhượng bộ obwohl / trotzdem
  {
    id: "lesson_de_medien_obwohl",
    unitId: "unit_de_8",
    titleVi: "Bài 3: Làm việc từ xa (Homeoffice), Công nghệ & Liên từ nhượng bộ obwohl / trotzdem",
    estimatedMinutes: 30,
    orderIndex: 3,
    isPublished: true,
    blocks: [
      {
        id: "b_de_mo_1",
        lessonId: "lesson_de_medien_obwohl",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Diễn đạt sự tương phản, nhượng bộ với 'obwohl' và 'trotzdem'",
          body: "Ở trình độ A2+/B1, để diễn tả ý 'mặc dù... nhưng vẫn...', bạn dùng liên từ phụ thuộc 'obwohl' (động từ chia đứng cuối mệnh đề phụ) hoặc trạng từ liên kết 'trotzdem' (đứng đầu mệnh đề chính thứ hai, ngay sau nó là động từ chia ở vị trí số 2).",
        },
      },
      {
        id: "b_de_mo_2",
        lessonId: "lesson_de_medien_obwohl",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Làm việc trực tuyến (Homeoffice) và họp qua video",
          lines: [
            { speaker: "Stefan", text: "Arbeitest du heute im Homeoffice, obwohl wir um 14 Uhr das Team-Meeting haben?", translationVi: "Hôm nay bạn làm việc ở nhà mặc dù lúc 14 giờ chúng ta có cuộc họp nhóm à?" },
            { speaker: "Mai", text: "Ja, meine Internetverbindung ist sehr stabil, deshalb nehme ich online an der Konferenz teil.", translationVi: "Đúng vậy, kết nối Internet của mình rất ổn định, vì thế mình tham gia hội nghị trực tuyến." },
            { speaker: "Stefan", text: "Gestern war ich erkältet. Trotzdem habe ich meine Präsentation pünktlich fertiggestellt.", translationVi: "Hôm qua mình bị cảm lạnh. Tuy nhiên mình vẫn hoàn thành bài thuyết trình đúng hạn." },
          ],
        },
      },
      {
        id: "b_de_mo_3",
        lessonId: "lesson_de_medien_obwohl",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng công nghệ văn phòng & liên từ nhượng bộ",
          words: [
            { word: "obwohl", pronunciation: "[ɔpˈvoːl]", translation: "mặc dù (liên từ phụ thuộc -> động từ cuối câu)", example: "Er geht zur Arbeit, obwohl er müde ist." },
            { word: "trotzdem", pronunciation: "[ˈtʁɔt͡sdeːm]", translation: "mặc dù vậy, tuy nhiên (động từ đứng ngay sau)", example: "Es regnet stark, trotzdem gehen wir spazieren." },
            { word: "die Videokonferenz", pronunciation: "[ˈviːdeoˌkɔnfəʁɛnt͡s]", translation: "cuộc họp trực tuyến qua video", example: "Um 10 Uhr beginnt unsere Videokonferenz." },
            { word: "teilnehmen (an + Dat)", pronunciation: "[ˈtaɪ̯lˌneːmən]", translation: "tham gia vào", example: "Ich nehme an der Schulung teil." },
          ],
        },
      },
      {
        id: "b_de_mo_4",
        lessonId: "lesson_de_medien_obwohl",
        blockType: "grammar_breakdown",
        orderIndex: 4,
        content: {
          title: "So sánh cấu trúc câu với obwohl (Nebensatz) và trotzdem (Hauptsatz)",
          explanation: "'obwohl' mở đầu mệnh đề phụ chỉ sự nhượng bộ (động từ chia ở cuối). 'trotzdem' đứng ở đầu mệnh đề chính nêu hệ quả ngược dự đoán (động từ chia đứng ngay vị trí 2).",
          table: [
            { gender: "Mệnh đề phụ obwohl", article: "..., obwohl + S + ... + V(cuối)", example: "Ich arbeite weiter, obwohl es schon spät ist.", plural: "Động từ 'ist' ở cuối" },
            { gender: "Mệnh đề nối trotzdem", article: "..., trotzdem + V(vị trí 2) + S", example: "Es ist schon spät, trotzdem arbeite ich weiter.", plural: "Động từ 'arbeite' ngay sau trotzdem" },
          ],
        },
      },
      {
        id: "b_de_mo_5",
        lessonId: "lesson_de_medien_obwohl",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành: Phân biệt obwohl và trotzdem",
          prompt: "Chọn câu đúng ngữ pháp với liên từ 'obwohl':",
          questionType: "single_choice",
          options: [
            "Er kommt pünktlich ins Büro, obwohl der Zug Verspätung hatte.",
            "Er kommt pünktlich ins Büro, obwohl hatte der Zug Verspätung.",
            "Er kommt pünktlich ins Büro, obwohl der Zug hatte Verspätung.",
            "Obwohl der Zug Verspätung hatte, er kommt pünktlich ins Büro.",
          ],
          correctAnswer: "Er kommt pünktlich ins Büro, obwohl der Zug Verspätung hatte.",
          explanationVi: "Mệnh đề phụ bắt đầu bằng 'obwohl' yêu cầu động từ đã chia ('hatte') phải nằm ở vị trí cuối cùng của mệnh đề.",
        },
      },
    ],
  },

  // NEW 7: German B1 (Pro) Unit 2 - Lesson 2: Konjunktiv II — Giao tiếp lịch sự & Mong ước
  {
    id: "lesson_de_b1_konjunktiv2",
    unitId: "unit_de_b1_2",
    titleVi: "Bài 2: Giả định thức Konjunktiv II — Giao tiếp lịch sự, Lời khuyên & Mong ước",
    estimatedMinutes: 30,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_de_k2_1",
        lessonId: "lesson_de_b1_konjunktiv2",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Ứng dụng Konjunktiv II trong môi trường chuyên nghiệp tại Đức",
          body: "Ở trình độ B1, Konjunktiv II là công cụ ngữ pháp không thể thiếu để: (1) Đưa ra yêu cầu lịch sự trong công việc (Könnten Sie... / Würden Sie...); (2) Diễn tả mong ước chưa có thật ở hiện tại (Ich hätte gern... / Ich wäre gern...); (3) Đưa ra lời khuyên hoặc câu điều kiện giả định (Wenn ich mehr Zeit hätte, würde ich...).",
        },
      },
      {
        id: "b_de_k2_2",
        lessonId: "lesson_de_b1_konjunktiv2",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Nhờ đồng nghiệp hỗ trợ trong ca làm việc",
          lines: [
            { speaker: "Hà", text: "Entschuldigung, Frau Weber, hätten Sie kurz einen Moment Zeit für mich?", translationVi: "Xin lỗi bà Weber, bà có thể dành cho tôi một chút thời gian được không ạ?" },
            { speaker: "Frau Weber", text: "Natürlich, Hà! Worum geht es denn?", translationVi: "Tất nhiên rồi, Hà! Có chuyện gì thế?" },
            { speaker: "Hà", text: "Könnten Sie mir bitte zeigen, wie man dieses digitale Formular im System ausfüllt?", translationVi: "Bà có thể vui lòng chỉ cho tôi cách điền biểu mẫu điện tử này trên hệ thống được không ạ?" },
            { speaker: "Frau Weber", text: "Sehr gern! An Ihrer Stelle würde ich zuerst die Patientendaten speichern.", translationVi: "Rất sẵn lòng! Nếu ở vị trí của bạn, tôi sẽ lưu dữ liệu bệnh nhân trước tiên." },
          ],
        },
      },
      {
        id: "b_de_k2_3",
        lessonId: "lesson_de_b1_konjunktiv2",
        blockType: "grammar_breakdown",
        orderIndex: 3,
        content: {
          title: "Các dạng Konjunktiv II cốt lõi cần thuộc lòng",
          explanation: "Với haben (hätte), sein (wäre) và các động từ khuyết thiếu (könnte, sollte, müsste), ta dùng trực tiếp dạng Konjunktiv II gốc có Umlaut. Với đa số các động từ thường khác, ta dùng cấu trúc: würde (chia theo ngôi) + Động từ nguyên thể ở cuối câu.",
          table: [
            { gender: "haben -> hätte", article: "ich hätte / Sie hätten", example: "Hätten Sie kurz Zeit?", plural: "Mong muốn / Lịch sự" },
            { gender: "sein -> wäre", article: "ich wäre / es wäre", example: "Es wäre schön, wenn du kommst.", plural: "Giả định trạng thái" },
            { gender: "können -> könnte", article: "Könnten Sie ...?", example: "Könnten Sie das bitte wiederholen?", plural: "Yêu cầu lịch sự" },
            { gender: "würde + Infinitiv", article: "ich würde ... machen", example: "An deiner Stelle würde ich mit dem Chef sprechen.", plural: "Động từ thường" },
          ],
        },
      },
      {
        id: "b_de_k2_4",
        lessonId: "lesson_de_b1_konjunktiv2",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Câu yêu cầu lịch sự ở Konjunktiv II",
          prompt: "Chọn câu hỏi lịch sự nhất khi nhờ khách hàng hoặc đồng nghiệp mở cửa sổ:",
          questionType: "single_choice",
          options: [
            "Könnten Sie bitte das Fenster öffnen?",
            "Öffnen Sie sofort das Fenster!",
            "Können du das Fenster öffnen?",
            "Würden Sie das Fenster geöffnet?",
          ],
          correctAnswer: "Könnten Sie bitte das Fenster öffnen?",
          explanationVi: "'Könnten Sie bitte + Infinitiv' là cấu trúc Konjunktiv II chuẩn mực để đưa ra lời đề nghị lịch sự trong tiếng Đức.",
        },
      },
    ],
  },

  // NEW 8: German B2 (Pro) Unit 2 - Lesson 1: Đàm phán thương mại & Liên từ kép hai vế
  {
    id: "lesson_de_b2_verhandlungen",
    unitId: "unit_de_b2_2",
    titleVi: "Bài 1: Đàm phán thương mại & Liên từ kép hai vế (Zweiteilige Konnektoren)",
    estimatedMinutes: 35,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_de_b2v_1",
        lessonId: "lesson_de_b2_verhandlungen",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Làm chủ Liên từ kép hai thành phần (Zweiteilige Konnektoren) ở trình độ B2",
          body: "Trong các kỳ thi Goethe-Zertifikat B2 / telc B2 và đàm phán công việc, việc sử dụng thành thạo liên từ kép hai vế như 'sowohl ... als auch' (vừa ... vừa), 'nicht nur ... sondern auch' (không những ... mà còn), 'weder ... noch' (không ... cũng không), và 'je ... desto/umso' (càng ... càng) giúp câu văn đạt điểm cấu trúc cao nhất.",
        },
      },
      {
        id: "b_de_b2v_2",
        lessonId: "lesson_de_b2_verhandlungen",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Đàm phán hợp đồng cung ứng thiết bị",
          lines: [
            { speaker: "Herr Richter", text: "Unser neues Angebot bietet Ihnen sowohl eine höhere Qualität als auch kürzere Lieferzeiten.", translationVi: "Bản chào giá mới của chúng tôi mang lại cho quý vị vừa chất lượng cao hơn vừa thời gian giao hàng ngắn hơn." },
            { speaker: "Frau Vũ", text: "Das klingt vielversprechend. Je größer unsere Bestellmenge ist, desto mehr Rabatt erwarten wir allerdings.", translationVi: "Nghe rất hứa hẹn. Tuy nhiên số lượng đặt hàng của chúng tôi càng lớn thì chúng tôi càng kỳ vọng mức chiết khấu cao hơn." },
            { speaker: "Herr Richter", text: "Selbstverständlich! Wir kommen Ihnen preislich um 8 Prozent entgegen, sofern wir einen Zweijahresvertrag abschließen.", translationVi: "Tất nhiên rồi! Chúng tôi sẵn sàng nhượng bộ giảm 8% về giá với điều kiện chúng ta ký hợp đồng 2 năm." },
          ],
        },
      },
      {
        id: "b_de_b2v_3",
        lessonId: "lesson_de_b2_verhandlungen",
        blockType: "grammar_breakdown",
        orderIndex: 3,
        content: {
          title: "Hệ thống Liên từ kép hai vế (Zweiteilige Konnektoren) B2",
          explanation: "Lưu ý đặc biệt với cấu trúc 'je + So sánh hơn (động từ cuối vế 1), desto/umso + So sánh hơn + Động từ chia ngay sau đó ở vế 2'!",
          table: [
            { gender: "sowohl ... als auch", article: "vừa ... vừa", example: "Er spricht sowohl Deutsch als auch Chinesisch.", plural: "Song hành khẳng định" },
            { gender: "weder ... noch", article: "không ... cũng không", example: "Das Modell ist weder teuer noch kompliziert.", plural: "Song hành phủ định" },
            { gender: "entweder ... oder", article: "hoặc là ... hoặc là", example: "Wir liefern entweder am Montag oder am Dienstag.", plural: "Lựa chọn loại trừ" },
            { gender: "je ... desto/umso", article: "càng ... càng", example: "Je mehr man übt, desto sicherer spricht man.", plural: "So sánh tỷ lệ thuận" },
          ],
        },
      },
      {
        id: "b_de_b2v_4",
        lessonId: "lesson_de_b2_verhandlungen",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Cấu trúc tỷ lệ thuận je ... desto",
          prompt: "Chọn vế thứ hai ĐÚNG ngữ pháp cho câu: 'Je früher wir das Projekt planen, ...'",
          questionType: "single_choice",
          options: [
            "... desto schneller erreichen wir unser Ziel.",
            "... desto wir erreichen schneller unser Ziel.",
            "... als auch erreichen wir schneller unser Ziel.",
            "... desto schnell erreichen wir unser Ziel.",
          ],
          correctAnswer: "... desto schneller erreichen wir unser Ziel.",
          explanationVi: "Theo quy tắc 'je + Komparativ ..., desto + Komparativ + Verb + Subjekt', ngay sau 'desto schneller' phải là động từ chia 'erreichen' rồi mới đến chủ ngữ 'wir'.",
        },
      },
    ],
  },

  // NEW 9: Chinese HSK 1 Unit 1 - Lesson 3: Thời gian biểu, Giờ giấc & Động từ năng nguyện 会 / 能
  {
    id: "lesson_zh_daily_schedule_hui",
    unitId: "unit_zh_1",
    titleVi: "Bài 3: Thời gian biểu hàng ngày, Giờ giấc (点/分) & Động từ năng nguyện 会 / 能",
    estimatedMinutes: 25,
    orderIndex: 3,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_dsh_1",
        lessonId: "lesson_zh_daily_schedule_hui",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Cách nói giờ giấc và kỹ năng thông qua học tập với 会 (huì)",
          body: "Trong tiếng Trung, giờ được nói bằng '点' (diǎn - giờ), phút là '分' (fēn - phút), 30 phút là '半' (bàn). Trạng từ chỉ thời gian luôn đứng TRƯỚC động từ (Chủ ngữ + Thời gian + Động từ). Đồng thời, động từ năng nguyện '会' (huì) dùng để chỉ một kỹ năng có được thông qua việc học (biết nói tiếng Trung, biết lái xe, biết bơi) hoặc dự đoán tương lai (sẽ).",
        },
      },
      {
        id: "b_zh_dsh_2",
        lessonId: "lesson_zh_daily_schedule_hui",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Lịch học tiếng Trung và kỹ năng nấu ăn",
          lines: [
            { speaker: "Lý Lôi", text: "现在几点了？你今天上午有汉语课吗？(Xiànzài jǐ diǎn le? Nǐ jīntiān shàngwǔ yǒu Hànyǔ kè ma?)", translationVi: "Bây giờ là mấy giờ rồi? Sáng nay bạn có tiết học tiếng Trung không?" },
            { speaker: "Mai", text: "现在八点半。我九点去学校上课。(Xiànzài bā diǎn bàn. Wǒ jiǔ diǎn qù xuéxiào shàngkè.)", translationVi: "Bây giờ là 8 giờ rưỡi. 9 giờ mình đến trường vào lớp." },
            { speaker: "Lý Lôi", text: "你会写汉字吗？(Nǐ huì xiě Hànzì ma?)", translationVi: "Bạn có biết viết chữ Hán không?" },
            { speaker: "Mai", text: "我会写一点儿汉字，我还会做越南菜呢！(Wǒ huì xiě yìdiǎnr Hànzì, wǒ hái huì zuò Yuènán cài ne!)", translationVi: "Mình biết viết một chút chữ Hán, mình còn biết nấu món ăn Việt Nam nữa đấy!" },
          ],
        },
      },
      {
        id: "b_zh_dsh_3",
        lessonId: "lesson_zh_daily_schedule_hui",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng giờ giấc & động từ năng nguyện HSK 1",
          words: [
            { word: "点 / 半", pronunciation: "diǎn / bàn", simplified: "点 / 半", traditional: "點 / 半", translation: "giờ / rưỡi (30 phút)", example: "现在七点半。(Bây giờ là 7 giờ rưỡi.)" },
            { word: "上午 / 下午", pronunciation: "shàngwǔ / xiàwǔ", simplified: "上午 / 下午", traditional: "上午 / 下午", translation: "buổi sáng / buổi chiều", example: "我下午三点回家。" },
            { word: "会", pronunciation: "huì", simplified: "会", traditional: "會", translation: "biết (kỹ năng do học tập mà có) / sẽ", example: "我会说汉语。(Tôi biết nói tiếng Trung.)" },
            { word: "写汉字", pronunciation: "xiě Hànzì", simplified: "写汉字", traditional: "寫漢字", translation: "viết chữ Hán", example: "他不会写这个汉字。" },
          ],
        },
      },
      {
        id: "b_zh_dsh_4",
        lessonId: "lesson_zh_daily_schedule_hui",
        blockType: "grammar_breakdown",
        orderIndex: 4,
        content: {
          title: "Trật tự Trạng ngữ chỉ thời gian và cách dùng 会 (huì) vs. 能 (néng)",
          explanation: "Trong tiếng Trung, trạng ngữ chỉ thời gian tuyệt đối KHÔNG đứng cuối câu như tiếng Việt hay tiếng Anh, mà đứng ngay trước động từ (hoặc trước chủ ngữ).",
          table: [
            { gender: "Trật tự thời gian", article: "S + Thời gian + Địa điểm + V", example: "我明天上午在学校学习。", plural: "Thời gian trước Địa điểm trước V" },
            { gender: "会 (huì)", article: "Biết làm (nhờ học tập)", example: "我会开车。(Tôi biết lái xe.)", plural: "Phủ định: 不会 (bú huì)" },
            { gender: "能 (néng)", article: "Có thể (điều kiện cho phép)", example: "今天我不能去上班。", plural: "Phủ định: 不能 (bù néng)" },
          ],
        },
      },
      {
        id: "b_zh_dsh_5",
        lessonId: "lesson_zh_daily_schedule_hui",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành: Trật tự từ chỉ thời gian và động từ 会",
          prompt: "Chọn câu tiếng Trung ĐÚNG ngữ pháp để nói: 'Chiều mai tôi đi Bắc Kinh':",
          questionType: "single_choice",
          options: [
            "我明天下午去北京。(Wǒ míngtiān xiàwǔ qù Běijīng.)",
            "我去北京明天下午。",
            "我下午明天去北京。",
            "去北京我下午明天。",
          ],
          correctAnswer: "我明天下午去北京。(Wǒ míngtiān xiàwǔ qù Běijīng.)",
          explanationVi: "Trạng ngữ chỉ thời gian '明天下午' (chiều mai - đơn vị lớn 'ngày mai' đứng trước 'buổi chiều') phải đứng trước động từ '去' (đi).",
        },
      },
    ],
  },

  // NEW 10: Chinese HSK 2 Unit 4 - Lesson 3: Khám bệnh, Sức khỏe & Liên từ 因为...所以...
  {
    id: "lesson_zh_doctor_yinwei",
    unitId: "unit_zh_4",
    titleVi: "Bài 3: Khám bệnh, Triệu chứng sức khỏe & Liên từ nguyên nhân 因为...所以...",
    estimatedMinutes: 25,
    orderIndex: 3,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_dy_1",
        lessonId: "lesson_zh_doctor_yinwei",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Cấu trúc Nhân - Quả 因为...所以... (yīnwèi... suǒyǐ...)",
          body: "Trong tiếng Trung HSK 2, cặp liên từ '因为...，所以...' (Bởi vì..., cho nên...) được dùng đồng thời cả hai vế để nối nguyên nhân và kết quả một cách chặt chẽ, rõ ràng.",
        },
      },
      {
        id: "b_zh_dy_2",
        lessonId: "lesson_zh_doctor_yinwei",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Hỏi thăm bạn bị ốm và đi bệnh viện",
          lines: [
            { speaker: "Trương Vĩ", text: "大卫，今天你怎么没来上课？身体不舒服吗？(Dàwèi, jīntiān nǐ zěnme méi lái shàngkè? Shēntǐ bù shūfu ma?)", translationVi: "David, sao hôm nay bạn không đến lớp? Trong người không khỏe à?" },
            { speaker: "David", text: "因为昨天淋雨感冒了，所以我今天去医院看病了。(Yīnwèi zuótiān lín yǔ gǎnmào le, suǒyǐ wǒ jīntiān qù yīyuàn kànbìng le.)", translationVi: "Bởi vì hôm qua dầm mưa bị cảm cúm, cho nên hôm nay mình đã đi bệnh viện khám bệnh." },
            { speaker: "Trương Vĩ", text: "医生怎么说？吃药了吗？(Yīshēng zěnme shuō? Chī yào le ma?)", translationVi: "Bác sĩ nói thế nào? Bạn đã uống thuốc chưa?" },
            { speaker: "David", text: "已经吃药了。医生让我多喝热水，多休息。(Yǐjīng chī yào le. Yīshēng ràng wǒ duō hē rèshuǐ, duō xiūxi.)", translationVi: "Mình uống thuốc rồi. Bác sĩ bảo mình uống nhiều nước ấm và nghỉ ngơi nhiều." },
          ],
        },
      },
      {
        id: "b_zh_dy_3",
        lessonId: "lesson_zh_doctor_yinwei",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng sức khỏe & liên từ nhân quả HSK 2",
          words: [
            { word: "因为...所以...", pronunciation: "yīnwèi... suǒyǐ...", simplified: "因为...所以...", traditional: "因為...所以...", translation: "bởi vì... cho nên...", example: "因为下雨，所以我们不去公园了。" },
            { word: "生病 / 感冒", pronunciation: "shēngbìng / gǎnmào", simplified: "生病 / 感冒", traditional: "生病 / 感冒", translation: "bị ốm / bị cảm cúm", example: "天气太冷，他感冒了。" },
            { word: "吃药", pronunciation: "chī yào", simplified: "吃药", traditional: "吃藥", translation: "uống thuốc (tiếng Trung dùng động từ 吃)", example: "请饭后吃药。" },
            { word: "休息", pronunciation: "xiūxi", simplified: "休息", traditional: "休息", translation: "nghỉ ngơi", example: "你太累了，应该好好休息。" },
          ],
        },
      },
      {
        id: "b_zh_dy_4",
        lessonId: "lesson_zh_doctor_yinwei",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Liên từ 因为...所以...",
          prompt: "Chọn cặp liên từ thích hợp điền vào câu: '___ 他生病了，___ 今天没有去上班。'",
          questionType: "single_choice",
          options: ["因为 ... 所以", "虽然 ... 但是", "不但 ... 而且", "如果 ... 就"],
          correctAnswer: "因为 ... 所以",
          explanationVi: "Vế đầu '他生病了' (anh ấy bị ốm) là nguyên nhân, vế sau '今天没有去上班' (hôm nay không đi làm) là kết quả, nên dùng cặp liên từ '因为...所以...'.",
        },
      },
    ],
  },

  // NEW 11: Chinese HSK 3 (Pro) Unit 2 - Lesson 1: Kinh nghiệm du lịch & Trợ từ động thái 过 / 着
  {
    id: "lesson_zh_hsk3_travel_guo",
    unitId: "unit_zh_hsk3_2",
    titleVi: "Bài 1: Kinh nghiệm du lịch, Đặt phòng khách sạn & Trợ từ động thái 过 / 着",
    estimatedMinutes: 30,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_h3g_1",
        lessonId: "lesson_zh_hsk3_travel_guo",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Phân biệt 3 trợ từ động thái cốt lõi trong tiếng Trung: 了 (le), 过 (guo), 着 (zhe)",
          body: "Ở trình độ HSK 3, bạn cần phân biệt rõ: '动词 + 过' (đã từng trải qua một kinh nghiệm nào đó trong quá khứ), '动词 + 着' (trạng thái của hành động đang duy trì tiếp diễn, như 门开着 - cửa đang mở), và '动词 + 了' (hành động đã hoàn thành).",
        },
      },
      {
        id: "b_zh_h3g_2",
        lessonId: "lesson_zh_hsk3_travel_guo",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Kể về trải nghiệm du lịch Vạn Lý Trường Thành",
          lines: [
            { speaker: "Lan", text: "你以前去过北京吗？(Nǐ yǐqián qù guo Běijīng ma?)", translationVi: "Trước đây bạn đã từng đi Bắc Kinh bao giờ chưa?" },
            { speaker: "Minh", text: "我去过两次北京，爬过万里长城，还吃过正宗的北京烤鸭。(Wǒ qù guo liǎng cì Běijīng, pá guo Wànlǐ Chángchéng, hái chī guo zhèngzōng de Běijīng kǎoyā.)", translationVi: "Mình đã từng đi Bắc Kinh hai lần, từng leo Vạn Lý Trường Thành và từng thưởng thức vịt quay Bắc Kinh chính gốc." },
            { speaker: "Lan", text: "太棒了！那家酒店的墙上还挂着很多老北京的照片呢。(Tài bàng le! Nà jiā jiǔdiàn de qiáng shàng hái guà zhe hěn duō lǎo Běijīng de zhàopiàn ne.)", translationVi: "Tuyệt quá! Trên tường của khách sạn đó vẫn còn đang treo rất nhiều bức ảnh Bắc Kinh xưa đấy." },
          ],
        },
      },
      {
        id: "b_zh_h3g_3",
        lessonId: "lesson_zh_hsk3_travel_guo",
        blockType: "grammar_breakdown",
        orderIndex: 3,
        content: {
          title: "So sánh cấu trúc Trải nghiệm (V + 过) và Duy trì trạng thái (V + 着)",
          explanation: "Chú ý: Dạng phủ định của 'V + 过' là '没(有) + V + 过' (vẫn giữ nguyên chữ 过!), khác với phủ định của 'V + 了' là '没 + V' (bỏ 了).",
          table: [
            { gender: "Khẳng định trải nghiệm", article: "V + 过 + O", example: "我看过这部中国电影。", plural: "Tôi đã từng xem bộ phim này" },
            { gender: "Phủ định trải nghiệm", article: "没(有) + V + 过 + O", example: "我没去过上海。", plural: "Tôi chưa từng đi Thượng Hải" },
            { gender: "Trạng thái tiếp diễn", article: "V + 着", example: "窗户开着，桌子上放着一本书。", plural: "Cửa sổ đang mở, trên bàn đang để cuốn sách" },
          ],
        },
      },
      {
        id: "b_zh_h3g_4",
        lessonId: "lesson_zh_hsk3_travel_guo",
        blockType: "exercise_embed",
        orderIndex: 4,
        content: {
          title: "Thực hành: Phủ định của trợ từ động thái 过",
          prompt: "Chọn câu phủ định ĐÚNG ngữ pháp để nói: 'Tôi chưa từng ăn món ăn này bao giờ':",
          questionType: "single_choice",
          options: [
            "我没有吃过这道菜。(Wǒ méiyǒu chī guo zhè dào cài.)",
            "我不吃过这道菜。",
            "我没有吃这道菜过。",
            "我没过吃这道菜。",
          ],
          correctAnswer: "我没有吃过这道菜。(Wǒ méiyǒu chī guo zhè dào cài.)",
          explanationVi: "Để phủ định một trải nghiệm trong quá khứ, tiếng Trung dùng công thức: 没(有) + Động từ + 过 + Tân ngữ.",
        },
      },
    ],
  },

  // NEW 12: Chinese TOCFL Band A Unit 6 - Lesson 3: Thuê nhà tại Đài Loan (租房子)
  {
    id: "lesson_zh_tocfl_renting_house",
    unitId: "unit_zh_6",
    titleVi: "Bài 3: Thuê nhà tại Đài Loan (租房子), Hợp đồng & Tiện ích sinh hoạt",
    estimatedMinutes: 30,
    orderIndex: 3,
    isPublished: true,
    blocks: [
      {
        id: "b_zh_trh_1",
        lessonId: "lesson_zh_tocfl_renting_house",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Kinh nghiệm tìm và thuê phòng trọ (套房 / 雅房) khi du học Đài Loan",
          body: "Tại Đài Loan, phòng trọ có nhà vệ sinh khép kín riêng gọi là '套房' (tàofáng), còn phòng dùng chung nhà vệ sinh gọi là '雅房' (yǎfáng). Khi ký hợp đồng thuê nhà với chủ nhà (房東 - fángdōng), bạn cần hỏi rõ tiền thuê hàng tháng (房租), tiền đặt cọc (押金 - thường là 2 tháng) và chi phí điện nước, rác sinh hoạt.",
        },
      },
      {
        id: "b_zh_trh_2",
        lessonId: "lesson_zh_tocfl_renting_house",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Xem phòng trọ gần ga MRT và hỏi giá thuê",
          lines: [
            { speaker: "Du học sinh (An)", text: "房東太太您好！請問這間套房一個月房租多少錢？(Fángdōng tàitai nín hǎo! Qǐngwèn zhè jiān tàofáng yí gè yuè fángzū duōshǎo qián?)", translationVi: "Chào bà chủ nhà ạ! Xin hỏi căn phòng khép kín này tiền thuê một tháng là bao nhiêu?" },
            { speaker: "Bà chủ nhà (房東)", text: "一個月一萬兩千塊台幣，包含網路和水費，電費一度五塊錢。(Yí gè yuè yíwàn liǎngqiān kuài Táibì, bāohán wǎnglù hé shuǐfèi, diànfèi yí dù wǔ kuài qián.)", translationVi: "Một tháng là 12.000 Đài tệ, đã bao gồm Internet và tiền nước, còn tiền điện tính 5 Đài tệ một số (kWh)." },
            { speaker: "Du học sinh (An)", text: "離捷運站近嗎？房間裡有冷氣和洗衣機嗎？(Lí jiéyùn zhàn jìn ma? Fángjiān lǐ yǒu lěngqì hé xǐyījī ma?)", translationVi: "Có gần ga tàu điện ngầm MRT không ạ? Trong phòng có máy điều hòa và máy giặt không?" },
            { speaker: "Bà chủ nhà (房東)", text: "走路到捷運站只要五分鐘，家具、冷氣和洗衣機都有，押金是兩個月。(Zǒulù dào jiéyùn zhàn zhǐyào wǔ fēnzhōng, jiājù, lěngqì hé xǐyījī dōu yǒu, yājīn shì liǎng gè yuè.)", translationVi: "Đi bộ ra ga MRT chỉ mất 5 phút, nội thất, điều hòa và máy giặt đều có đủ, tiền cọc là 2 tháng nhé." },
          ],
        },
      },
      {
        id: "b_zh_trh_3",
        lessonId: "lesson_zh_tocfl_renting_house",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng thuê nhà tại Đài Loan (Phồn thể)",
          words: [
            { word: "套房", pronunciation: "tàofáng", simplified: "套房", traditional: "套房", translation: "phòng trọ khép kín (có phòng tắm riêng)", example: "我想在學校附近租一間套房。" },
            { word: "房東 / 房租", pronunciation: "fángdōng / fángzū", simplified: "房东 / 房租", traditional: "房東 / 房租", translation: "chủ nhà / tiền thuê nhà", example: "房東人很好，房租也不貴。" },
            { word: "押金", pronunciation: "yājīn", simplified: "押金", traditional: "押金", translation: "tiền đặt cọc thuê nhà", example: "簽約時需要付兩個月的押金。" },
            { word: "冷氣", pronunciation: "lěngqì", simplified: "冷气 (空调)", traditional: "冷氣", translation: "máy điều hòa nhiệt độ (từ thông dụng ở Đài Loan)", example: "夏天太熱了，我要開冷氣。" },
          ],
        },
      },
      {
        id: "b_zh_trh_4",
        lessonId: "lesson_zh_tocfl_renting_house",
        blockType: "grammar_breakdown",
        orderIndex: 4,
        content: {
          title: "Cấu trúc khoảng cách với giới từ 離 (lí): A + 離 + B + 很近 / 很遠",
          explanation: "Để nói địa điểm A cách địa điểm B bao xa hoặc gần/xa, tiếng Trung dùng: A + 離 (lí) + B + 很近 (rất gần) / 很遠 (rất xa) / Thời gian di chuyển.",
          table: [
            { gender: "Gần / Xa", article: "A + 離 + B + 很近 / 很遠", example: "這間套房離捷運站很近。", plural: "Phòng trọ này rất gần ga MRT" },
            { gender: "Khoảng cách thời gian", article: "走路只要 + Thời gian", example: "從我家走路到學校只要十分鐘。", plural: "Đi bộ tới trường chỉ mất 10 phút" },
          ],
        },
      },
      {
        id: "b_zh_trh_5",
        lessonId: "lesson_zh_tocfl_renting_house",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Thực hành TOCFL: Thuật ngữ thuê nhà Đài Loan",
          prompt: "Khi thuê nhà tại Đài Loan, từ '套房' (tàofáng) dùng để chỉ loại phòng nào?",
          questionType: "single_choice",
          options: [
            "Phòng trọ khép kín có nhà vệ sinh riêng",
            "Phòng trọ dùng chung nhà vệ sinh ở ngoài hành lang (雅房)",
            "Ký túc xá 6 người trong trường đại học",
            "Phòng học tự习 tại thư viện",
          ],
          correctAnswer: "Phòng trọ khép kín có nhà vệ sinh riêng",
          explanationVi: "Tại Đài Loan, '套房' (tàofáng) là phòng trọ khép kín có phòng tắm/vệ sinh riêng bên trong phòng, còn '雅房' (yǎfáng) là phòng ngủ dùng chung nhà vệ sinh bên ngoài.",
        },
      },
    ],
  },
];
