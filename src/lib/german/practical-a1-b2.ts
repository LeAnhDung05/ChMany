import {
  tokenizeSentenceForBuilder,
  type ActiveDrillItem,
} from "@/lib/learning/active-drills";

export interface GermanVerbPrepPattern {
  id: string;
  levelCode: "A2" | "B1" | "B2";
  category: "verb_prep" | "nomen_verb";
  expression: string;
  preposition: string;
  grammaticalCase: "Akkusativ" | "Dativ" | "Fest";
  questionCue: string;
  meaningVi: string;
  usageTipVi: string;
  exampleDe: string;
  exampleVi: string;
  distractorOptions: string[];
}

export const GERMAN_VERB_PREPOSITIONS: GermanVerbPrepPattern[] = [
  // ======================== A2 ========================
  {
    id: "de_vp_warten_auf",
    levelCode: "A2",
    category: "verb_prep",
    expression: "warten auf + Akk.",
    preposition: "auf",
    grammaticalCase: "Akkusativ",
    questionCue: "Worauf? / Auf wen?",
    meaningVi: "Chờ đợi ai / cái gì",
    usageTipVi: "Luôn đi với 'auf + Akkusativ' (đừng dịch từng chữ từ tiếng Anh 'wait for' thành 'für').",
    exampleDe: "Ich warte am Hauptbahnhof auf den nächsten Zug.",
    exampleVi: "Tôi đang đợi chuyến tàu tiếp theo ở nhà ga trung tâm.",
    distractorOptions: ["warten für + Akk.", "warten an + Dat.", "warten über + Akk."],
  },
  {
    id: "de_vp_freuen_auf",
    levelCode: "A2",
    category: "verb_prep",
    expression: "sich freuen auf + Akk.",
    preposition: "auf",
    grammaticalCase: "Akkusativ",
    questionCue: "Worauf?",
    meaningVi: "Háo hức mong chờ điều sắp xảy ra (tương lai)",
    usageTipVi: "Phân biệt: 'sich freuen auf' (chưa xảy ra) vs 'sich freuen über' (đã/đang xảy ra).",
    exampleDe: "Wir freuen uns sehr auf unseren Urlaub am Meer.",
    exampleVi: "Chúng tôi rất mong chờ kỳ nghỉ ở biển.",
    distractorOptions: ["sich freuen über + Dat.", "sich freuen für + Akk.", "sich freuen an + Dat."],
  },
  {
    id: "de_vp_freuen_ueber",
    levelCode: "A2",
    category: "verb_prep",
    expression: "sich freuen über + Akk.",
    preposition: "über",
    grammaticalCase: "Akkusativ",
    questionCue: "Worüber?",
    meaningVi: "Vui mừng về điều đã/đang nhận được (hiện tại/quá khứ)",
    usageTipVi: "Rất hay xuất hiện trong viết thư cảm ơn A2/B1 khi nhận quà hoặc nhận tin vui.",
    exampleDe: "Sie freut sich sehr über das nette Geburtstagsgeschenk.",
    exampleVi: "Cô ấy rất vui vì món quà sinh nhật dễ thương.",
    distractorOptions: ["sich freuen auf + Dat.", "sich freuen mit + Dat.", "sich freuen von + Dat."],
  },
  {
    id: "de_vp_interessieren_fuer",
    levelCode: "A2",
    category: "verb_prep",
    expression: "sich interessieren für + Akk.",
    preposition: "für",
    grammaticalCase: "Akkusativ",
    questionCue: "Wofür? / Für wen?",
    meaningVi: "Quan tâm, hứng thú với điều gì",
    usageTipVi: "Cụm bắt buộc biết khi giới thiệu sở thích và khi viết thư xin việc/thuê nhà.",
    exampleDe: "Ich interessiere mich besonders für moderne Architektur.",
    exampleVi: "Tôi đặc biệt hứng thú với kiến trúc hiện đại.",
    distractorOptions: ["sich interessieren über + Akk.", "sich interessieren an + Dat.", "sich interessieren mit + Dat."],
  },
  {
    id: "de_vp_danken_fuer",
    levelCode: "A2",
    category: "verb_prep",
    expression: "danken (Dat.) für + Akk.",
    preposition: "für",
    grammaticalCase: "Akkusativ",
    questionCue: "Wofür?",
    meaningVi: "Cảm ơn ai (Dat.) vì điều gì (für + Akk.)",
    usageTipVi: "Người được cảm ơn ở Dativ (dir / Ihnen), điều cảm ơn đi sau 'für + Akkusativ'.",
    exampleDe: "Ich danke Ihnen herzlich für Ihre schnelle Hilfe.",
    exampleVi: "Tôi chân thành cảm ơn sự giúp đỡ nhanh chóng của anh/chị.",
    distractorOptions: ["danken über + Akk.", "danken auf + Akk.", "danken von + Dat."],
  },
  {
    id: "de_vp_denken_an",
    levelCode: "A2",
    category: "verb_prep",
    expression: "denken an + Akk.",
    preposition: "an",
    grammaticalCase: "Akkusativ",
    questionCue: "Woran? / An wen?",
    meaningVi: "Nghĩ tới, nhớ tới ai / việc gì",
    usageTipVi: "Tuyệt đối dùng 'an + Akkusativ' (không dùng 'über' như tiếng Anh 'think about').",
    exampleDe: "Bitte denk morgen früh an deinen Reisepass.",
    exampleVi: "Sáng mai nhớ mang hộ chiếu nhé.",
    distractorOptions: ["denken über + Akk.", "denken auf + Dat.", "denken für + Akk."],
  },
  {
    id: "de_vp_sprechen_ueber",
    levelCode: "A2",
    category: "verb_prep",
    expression: "sprechen mit (Dat.) über + Akk.",
    preposition: "über",
    grammaticalCase: "Akkusativ",
    questionCue: "Worüber? / Mit wem?",
    meaningVi: "Nói chuyện với ai (mit + Dat.) về chủ đề gì (über + Akk.)",
    usageTipVi: "Công thức vàng cho phần thi Nói Goethe A2–B1 khi thảo luận kế hoạch cùng bạn thi.",
    exampleDe: "Wir sprechen heute mit dem Team über das neue Projekt.",
    exampleVi: "Hôm nay chúng tôi trao đổi với cả nhóm về dự án mới.",
    distractorOptions: ["sprechen von + Akk.", "sprechen an + Dat.", "sprechen auf + Akk."],
  },
  {
    id: "de_vp_zufrieden_mit",
    levelCode: "A2",
    category: "verb_prep",
    expression: "zufrieden sein mit + Dat.",
    preposition: "mit",
    grammaticalCase: "Dativ",
    questionCue: "Womit?",
    meaningVi: "Hài lòng với điều gì",
    usageTipVi: "'mit' 100% đi với Dativ (mit dem Service, mit meiner Wohnung).",
    exampleDe: "Ich bin mit meinem neuen Arbeitsplatz sehr zufrieden.",
    exampleVi: "Tôi rất hài lòng với nơi làm việc mới của mình.",
    distractorOptions: ["zufrieden sein über + Akk.", "zufrieden sein für + Akk.", "zufrieden sein auf + Akk."],
  },

  // ======================== B1 ========================
  {
    id: "de_vp_teilnehmen_an",
    levelCode: "B1",
    category: "verb_prep",
    expression: "teilnehmen an + Dat.",
    preposition: "an",
    grammaticalCase: "Dativ",
    questionCue: "Woran?",
    meaningVi: "Tham gia vào (khóa học, kỳ thi, cuộc họp)",
    usageTipVi: "Động từ tách (nehme ... teil) và LUÔN dùng Dativ: 'an dem (am) Kurs / an der Prüfung'.",
    exampleDe: "Nächsten Monat nehme ich an einem Deutschkurs teil.",
    exampleVi: "Tháng tới tôi sẽ tham gia một khóa học tiếng Đức.",
    distractorOptions: ["teilnehmen in + Dat.", "teilnehmen auf + Akk.", "teilnehmen für + Akk."],
  },
  {
    id: "de_vp_bewerben_um",
    levelCode: "B1",
    category: "verb_prep",
    expression: "sich bewerben um + Akk.",
    preposition: "um",
    grammaticalCase: "Akkusativ",
    questionCue: "Worum?",
    meaningVi: "Ứng tuyển vào vị trí / học bổng / chỗ thực tập",
    usageTipVi: "Ứng tuyển vào công ty nào dùng 'bei + Dat.', ứng tuyển vị trí nào dùng 'um + Akk.'",
    exampleDe: "Er bewirbt sich um eine Stelle als Pflegefachkraft.",
    exampleVi: "Anh ấy ứng tuyển vào vị trí điều dưỡng viên.",
    distractorOptions: ["sich bewerben für + Dat.", "sich bewerben auf + Dat.", "sich bewerben an + Akk."],
  },
  {
    id: "de_vp_kuemmern_um",
    levelCode: "B1",
    category: "verb_prep",
    expression: "sich kümmern um + Akk.",
    preposition: "um",
    grammaticalCase: "Akkusativ",
    questionCue: "Worum? / Um wen?",
    meaningVi: "Chăm sóc ai / lo liệu giải quyết việc gì",
    usageTipVi: "Dùng cực nhiều trong đời sống (chăm con, lo giấy tờ, xử lý đặt phòng).",
    exampleDe: "Ich kümmere mich heute Nachmittag um die Hotelbuchung.",
    exampleVi: "Chiều nay tôi sẽ lo việc đặt phòng khách sạn.",
    distractorOptions: ["sich kümmern über + Akk.", "sich kümmern für + Akk.", "sich kümmern an + Dat."],
  },
  {
    id: "de_vp_beschweren_ueber",
    levelCode: "B1",
    category: "verb_prep",
    expression: "sich beschweren (bei Dat.) über + Akk.",
    preposition: "über",
    grammaticalCase: "Akkusativ",
    questionCue: "Worüber?",
    meaningVi: "Phàn nàn, khiếu nại (với ai) về vấn đề gì",
    usageTipVi: "Mẫu thư khiếu nại kinh điển của đề viết Goethe B1/B2 (phàn nàn hàng xóm, dịch vụ, sản phẩm).",
    exampleDe: "Die Mieter beschweren sich über den lauten Lärm am Abend.",
    exampleVi: "Người thuê nhà phàn nàn về tiếng ồn lớn vào buổi tối.",
    distractorOptions: ["sich beschweren für + Akk.", "sich beschweren von + Dat.", "sich beschweren auf + Dat."],
  },
  {
    id: "de_vp_entscheiden_fuer",
    levelCode: "B1",
    category: "verb_prep",
    expression: "sich entscheiden für / gegen + Akk.",
    preposition: "für",
    grammaticalCase: "Akkusativ",
    questionCue: "Wofür? / Wogegen?",
    meaningVi: "Quyết định chọn (für) / phản đối (gegen) phương án nào",
    usageTipVi: "Động từ bất quy tắc ở quá khứ: entschied · hat sich entschieden.",
    exampleDe: "Nach langem Überlegen habe ich mich für ein duales Studium entschieden.",
    exampleVi: "Sau khi cân nhắc kỹ, tôi đã quyết định chọn chương trình đại học kép.",
    distractorOptions: ["sich entscheiden über + Akk.", "sich entscheiden mit + Dat.", "sich entscheiden an + Dat."],
  },
  {
    id: "de_vp_bitten_um",
    levelCode: "B1",
    category: "verb_prep",
    expression: "bitten (Akk.) um + Akk.",
    preposition: "um",
    grammaticalCase: "Akkusativ",
    questionCue: "Worum?",
    meaningVi: "Nhờ vả, đề nghị ai điều gì (lịch sự)",
    usageTipVi: "Cực lịch sự trong email công việc: 'Ich bitte Sie um eine kurze Rückmeldung.'",
    exampleDe: "Ich bitte Sie um Verständnis für die kleine Verzögerung.",
    exampleVi: "Xin anh/chị thông cảm cho sự chậm trễ nhỏ này.",
    distractorOptions: ["bitten für + Akk.", "bitten über + Akk.", "bitten auf + Dat."],
  },
  {
    id: "de_vp_achten_auf",
    levelCode: "B1",
    category: "verb_prep",
    expression: "achten auf + Akk.",
    preposition: "auf",
    grammaticalCase: "Akkusativ",
    questionCue: "Worauf?",
    meaningVi: "Chú ý tới, giữ gìn (sức khỏe, thời gian, chất lượng)",
    usageTipVi: "Cụm hay ghi điểm ở chủ đề Sức khỏe & Môi trường B1/B2.",
    exampleDe: "Im Alltag achte ich sehr auf eine gesunde Ernährung.",
    exampleVi: "Trong cuộc sống hằng ngày tôi rất chú ý đến chế độ ăn lành mạnh.",
    distractorOptions: ["achten über + Akk.", "achten an + Dat.", "achten für + Akk."],
  },
  {
    id: "de_vp_angst_vor",
    levelCode: "B1",
    category: "verb_prep",
    expression: "Angst haben vor + Dat.",
    preposition: "vor",
    grammaticalCase: "Dativ",
    questionCue: "Wovor? / Vor wem?",
    meaningVi: "Sợ hãi điều gì / ai đó",
    usageTipVi: "'vor' khi chỉ cảm xúc sợ hãi luôn đi với Dativ (vor der Prüfung, vor Fehlern).",
    exampleDe: "Viele Lernende haben am Anfang Angst vor dem Sprechen.",
    exampleVi: "Nhiều người học ban đầu rất sợ khi phải mở miệng nói.",
    distractorOptions: ["Angst haben über + Akk.", "Angst haben von + Dat.", "Angst haben auf + Akk."],
  },

  // ======================== B2 ========================
  {
    id: "de_vp_abhaengen_von",
    levelCode: "B2",
    category: "verb_prep",
    expression: "abhängen von + Dat.",
    preposition: "von",
    grammaticalCase: "Dativ",
    questionCue: "Wovon?",
    meaningVi: "Phụ thuộc vào yếu tố nào",
    usageTipVi: "Câu trả lời siêu tự nhiên cho bài nói B2: 'Das hängt ganz von der Situation ab.'",
    exampleDe: "Der Erfolg einer Bewerbung hängt oft von guter Vorbereitung ab.",
    exampleVi: "Thành công của bộ hồ sơ xin việc thường phụ thuộc vào sự chuẩn bị kỹ.",
    distractorOptions: ["abhängen auf + Akk.", "abhängen an + Dat.", "abhängen über + Akk."],
  },
  {
    id: "de_vp_beitragen_zu",
    levelCode: "B2",
    category: "verb_prep",
    expression: "beitragen zu + Dat.",
    preposition: "zu",
    grammaticalCase: "Dativ",
    questionCue: "Wozu?",
    meaningVi: "Đóng góp, góp phần vào điều gì",
    usageTipVi: "Cụm đắt giá cho bài luận & thuyết trình B2 về Môi trường, Xã hội và Giáo dục.",
    exampleDe: "Öffentliche Verkehrsmittel tragen aktiv zum Klimaschutz bei.",
    exampleVi: "Phương tiện công cộng góp phần tích cực vào việc bảo vệ khí hậu.",
    distractorOptions: ["beitragen für + Akk.", "beitragen auf + Akk.", "beitragen mit + Dat."],
  },
  {
    id: "de_vp_besorgt_ueber",
    levelCode: "B2",
    category: "verb_prep",
    expression: "besorgt sein über + Akk.",
    preposition: "über",
    grammaticalCase: "Akkusativ",
    questionCue: "Worüber?",
    meaningVi: "Lo ngại, quan ngại sâu sắc về vấn đề gì",
    usageTipVi: "Mức độ trang trọng hơn 'Angst haben' — cực chuẩn văn phong B2.",
    exampleDe: "Viele Bürger sind über die steigenden Mietpreise besorgt.",
    exampleVi: "Nhiều người dân lo ngại về giá thuê nhà ngày càng tăng.",
    distractorOptions: ["besorgt sein von + Dat.", "besorgt sein auf + Dat.", "besorgt sein an + Akk."],
  },
  {
    id: "de_nv_ruecksicht_nehmen",
    levelCode: "B2",
    category: "nomen_verb",
    expression: "Rücksicht nehmen auf + Akk.",
    preposition: "auf",
    grammaticalCase: "Akkusativ",
    questionCue: "Auf wen? / Worauf?",
    meaningVi: "Tôn trọng, để ý cảm nhận/hoàn cảnh của người khác",
    usageTipVi: "Nomen-Verb-Verbindung kinh điển B2 khi bàn về sống chung cư (Mietshaus) hoặc làm việc nhóm.",
    exampleDe: "In einem Mietshaus sollten alle Bewohner Rücksicht aufeinander nehmen.",
    exampleVi: "Trong khu chung cư, mọi cư dân nên tôn trọng không gian của nhau.",
    distractorOptions: ["Rücksicht nehmen für + Akk.", "Rücksicht nehmen an + Dat.", "Rücksicht nehmen mit + Dat."],
  },
  {
    id: "de_nv_in_kauf_nehmen",
    levelCode: "B2",
    category: "nomen_verb",
    expression: "etwas in Kauf nehmen",
    preposition: "in",
    grammaticalCase: "Fest",
    questionCue: "Was nimmt man in Kauf?",
    meaningVi: "Chấp nhận đánh đổi (một bất tiện nào đó để đạt mục tiêu)",
    usageTipVi: "Cực sắc nét khi tranh luận Ưu & Nhược điểm (Pro & Kontra) ở B2.",
    exampleDe: "Für diesen Traumjob nehme ich einen längeren Arbeitsweg in Kauf.",
    exampleVi: "Vì công việc mơ ước này tôi chấp nhận quãng đường đi làm xa hơn.",
    distractorOptions: ["etwas auf Kauf nehmen", "etwas zum Kauf machen", "etwas im Kauf stellen"],
  },
  {
    id: "de_nv_massnahmen_ergreifen",
    levelCode: "B2",
    category: "nomen_verb",
    expression: "Maßnahmen ergreifen",
    preposition: "—",
    grammaticalCase: "Fest",
    questionCue: "Welche Maßnahmen?",
    meaningVi: "Áp dụng / triển khai các biện pháp (giải quyết vấn đề)",
    usageTipVi: "Động từ đi kèm cố định là 'ergreifen' (không dùng 'machen Maßnahmen').",
    exampleDe: "Die Stadt muss dringend Maßnahmen gegen die Luftverschmutzung ergreifen.",
    exampleVi: "Thành phố cần khẩn trương triển khai biện pháp chống ô nhiễm không khí.",
    distractorOptions: ["Maßnahmen machen", "Maßnahmen stellen", "Maßnahmen geben"],
  },
  {
    id: "de_nv_antrag_stellen",
    levelCode: "B2",
    category: "nomen_verb",
    expression: "einen Antrag stellen auf + Akk.",
    preposition: "auf",
    grammaticalCase: "Akkusativ",
    questionCue: "Worauf?",
    meaningVi: "Nộp đơn xin (visa, học bổng, trợ cấp, gia hạn)",
    usageTipVi: "Nomen-Verb bắt buộc khi làm thủ tục hành chính tại Đức (Ausländerbehörde / Jobcenter).",
    exampleDe: "Sie können online einen Antrag auf Verlängerung des Visums stellen.",
    exampleVi: "Bạn có thể nộp đơn trực tuyến xin gia hạn thị thực.",
    distractorOptions: ["einen Antrag machen für + Akk.", "einen Antrag geben an + Dat.", "einen Antrag nehmen über + Akk."],
  },
  {
    id: "de_nv_zur_verfuegung",
    levelCode: "B2",
    category: "nomen_verb",
    expression: "zur Verfügung stehen",
    preposition: "zu",
    grammaticalCase: "Dativ",
    questionCue: "Wem steht etwas zur Verfügung?",
    meaningVi: "Sẵn sàng phục vụ / có sẵn để sử dụng",
    usageTipVi: "Câu kết email chuyên nghiệp số 1 tại Đức: 'Bei Rückfragen stehe ich Ihnen gerne zur Verfügung.'",
    exampleDe: "Für weitere Fragen stehe ich Ihnen jederzeit gerne zur Verfügung.",
    exampleVi: "Nếu cần trao đổi thêm, tôi luôn sẵn sàng hỗ trợ anh/chị bất cứ lúc nào.",
    distractorOptions: ["auf Verfügung stehen", "in Verfügung sein", "mit Verfügung bleiben"],
  },
];

/**
 * Converts German Verb+Preposition & Nomen-Verb patterns into interactive Active Drills
 * (alternating Sentence Builder and Spot & Fix preposition/case traps).
 */
export function buildGermanVerbPrepActiveDrills(
  levelFilter: "all" | "A2" | "B1" | "B2" = "all",
  maxDrills = 6
): ActiveDrillItem[] {
  const pool =
    levelFilter === "all"
      ? GERMAN_VERB_PREPOSITIONS
      : GERMAN_VERB_PREPOSITIONS.filter((p) => p.levelCode === levelFilter);

  const drills: ActiveDrillItem[] = [];
  pool.slice(0, maxDrills).forEach((item, index) => {
    if (index % 2 === 0) {
      const expectedTokens = tokenizeSentenceForBuilder(item.exampleDe, "de");
      const shuffledTokens = [...expectedTokens].sort((a, b) =>
        `${item.id}_${a}`.localeCompare(`${item.id}_${b}`)
      );
      if (
        shuffledTokens.length >= 2 &&
        shuffledTokens.every((t, i) => t === expectedTokens[i])
      ) {
        [shuffledTokens[0], shuffledTokens[1]] = [shuffledTokens[1], shuffledTokens[0]];
      }

      drills.push({
        id: `de_vp_sb_${item.id}`,
        type: "sentence_builder",
        languageCode: "de",
        badgeVi: `Ghép câu · ${item.levelCode}`,
        instructionVi: `Ghép câu hoàn chỉnh dùng cụm "${item.expression}" (${item.meaningVi}):`,
        targetNative: item.exampleDe,
        translationVi: item.exampleVi,
        expectedTokens,
        shuffledTokens,
        correctAnswer: item.exampleDe,
        explanationVi: `${item.exampleDe} — ${item.usageTipVi}`,
      });
    } else {
      const options = [item.expression, ...item.distractorOptions].sort((a, b) =>
        `${item.id}_${a}`.localeCompare(`${item.id}_${b}`)
      );
      drills.push({
        id: `de_vp_fix_${item.id}`,
        type: "spot_fix",
        languageCode: "de",
        badgeVi: `Chọn giới từ & Cách · ${item.levelCode}`,
        instructionVi: `Chọn đúng cụm động từ / Nomen-Verb mang nghĩa "${item.meaningVi}":`,
        targetNative: item.expression,
        translationVi: item.exampleVi,
        promptNative: item.exampleDe.replace(item.preposition, "___"),
        options,
        correctAnswer: item.expression,
        explanationVi: `Đáp án chuẩn: ${item.expression} (${item.questionCue}). ${item.usageTipVi}`,
      });
    }
  });

  return drills;
}

// ============================================================================
// GOETHE A1-B2 EXAM INSTRUCTION VOCABULARY (ANWEISUNGSSPRACHE)
// ============================================================================
export interface GermanExamInstruction {
  id: string;
  levelCode: "A1" | "A2" | "B1" | "B2";
  term: string;
  meaningVi: string;
  examContextVi: string;
  trapWarningVi?: string;
}

export const GERMAN_EXAM_INSTRUCTIONS: GermanExamInstruction[] = [
  { id: "ex_ankreuzen", levelCode: "A1", term: "ankreuzen", meaningVi: "Đánh dấu X (chọn đáp án đúng)", examContextVi: "Xuất hiện ở hầu hết bài Nghe & Đọc trắc nghiệm trên phiếu Antwortbogen.", trapWarningVi: "Trái ngược hoàn toàn với 'streichen' (gạch bỏ)." },
  { id: "ex_ergaenzen", levelCode: "A1", term: "ergänzen", meaningVi: "Điền bổ sung vào chỗ trống", examContextVi: "Điền thông tin còn thiếu vào mẫu đơn, bảng biểu hoặc câu khuyết." },
  { id: "ex_zuordnen", levelCode: "A1", term: "zuordnen", meaningVi: "Nối / ghép tương ứng", examContextVi: "Ghép quảng cáo, tiêu đề hoặc người nói với đúng mô tả (a, b, c...)." },
  { id: "ex_antwortbogen", levelCode: "A1", term: "der Antwortbogen", meaningVi: "Phiếu trả lời chính thức", examContextVi: "Chú ý cuối giờ phải chép (übertragen) đáp án từ đề sang phiếu này mới được tính điểm!" },
  { id: "ex_loesung", levelCode: "A1", term: "die Lösung, -en", meaningVi: "Đáp án / lời giải", examContextVi: "Mọi mục tiêu đề phần đáp án hoặc hướng dẫn tô đáp án đều dùng từ này." },
  { id: "ex_beispiel", levelCode: "A1", term: "das Beispiel, -e", meaningVi: "Câu ví dụ mẫu (không tính điểm)", examContextVi: "Đề Goethe luôn có câu số 0 làm mẫu để bạn hiểu quy cách làm bài." },
  { id: "ex_zweimal", levelCode: "A1", term: "einmal / zweimal hören", meaningVi: "Nghe 1 lần / Nghe 2 lần", examContextVi: "Nhìn kỹ lệnh đầu mỗi phần Nghe để căn nhịp ghi chú (một số phần chỉ phát 1 lần!).", trapWarningVi: "Đọc lướt bỏ qua 'einmal' dễ bị hụt thông tin vì tưởng được nghe lại." },
  { id: "ex_buchstabieren", levelCode: "A1", term: "buchstabieren", meaningVi: "Đánh vần từng chữ cái", examContextVi: "Bắt buộc gặp ở phần thi Nói A1 (đánh vần tên họ/email) và bài Nghe số điện thoại/tên đường." },
  { id: "ex_richtig_falsch", levelCode: "A1", term: "richtig oder falsch", meaningVi: "Đúng hay Sai", examContextVi: "Bài Đọc/Nghe xác định mệnh đề khớp hay sai lệch so với nội dung bài." },
  { id: "ex_notieren", levelCode: "A2", term: "notieren / Stichpunkte machen", meaningVi: "Ghi chú nhanh theo gạch đầu dòng", examContextVi: "Dùng trong thời gian chuẩn bị (Vorbereitungszeit) bài Nói và bài Nghe chép ý." },
  { id: "ex_uebertragen", levelCode: "A2", term: "übertragen", meaningVi: "Chép đáp án sang phiếu trả lời", examContextVi: "Lệnh quen thuộc: 'Übertragen Sie am Ende Ihre Lösungen auf den Antwortbogen.'" },
  { id: "ex_markieren", levelCode: "A2", term: "markieren / unterstreichen", meaningVi: "Đánh dấu / gạch chân từ khóa", examContextVi: "Giúp xác định từ khóa (Schlüsselwörter) trong câu hỏi trước khi bật băng nghe." },
  { id: "ex_vorbereitungszeit", levelCode: "A2", term: "die Vorbereitungszeit", meaningVi: "Thời gian chuẩn bị trước khi nói", examContextVi: "B1 có 15 phút chuẩn bị phần thuyết trình & lập kế hoạch cùng bạn thi." },
  { id: "ex_mitteilung", levelCode: "A2", term: "die Mitteilung / Anzeige", meaningVi: "Tin nhắn ngắn / mẩu quảng cáo, thông báo", examContextVi: "Dạng văn bản chủ lực trong Đọc hiểu A2 & B1." },
  { id: "ex_streichen", levelCode: "B1", term: "streichen (Was passt nicht?)", meaningVi: "Gạch bỏ phương án KHÔNG phù hợp", examContextVi: "Cực phổ biến trong luyện từ vựng B1/B2 và khi sửa đáp án tô nhầm trên phiếu thi.", trapWarningVi: "Rất nhiều thí sinh quen tay chọn từ đúng thay vì gạch bỏ từ sai!" },
  { id: "ex_aussage", levelCode: "B1", term: "die Aussage, -n", meaningVi: "Phát biểu / nhận định", examContextVi: "Đề yêu cầu ghép ai là người đưa ra nhận định nào trong đoạn thảo luận." },
  { id: "ex_zutreffend", levelCode: "B1", term: "zutreffend / nicht zutreffend", meaningVi: "Phù hợp / không phù hợp với bài đọc", examContextVi: "Cách hỏi nâng cao thay cho 'richtig / falsch' ở trình độ B1–B2." },
  { id: "ex_begruenden", levelCode: "B1", term: "begründen", meaningVi: "Nêu lý do, giải thích vì sao", examContextVi: "Bắt buộc trong bài Viết & Nói B1–B2: thiếu ý giải thích lý do sẽ bị trừ điểm tiêu chí nội dung." },
  { id: "ex_stellung_nehmen", levelCode: "B1", term: "Stellung nehmen (zu + Dat.)", meaningVi: "Nêu quan điểm cá nhân về một vấn đề", examContextVi: "Đề Viết phần 2 (Diskussionsforum) B1 và B2 luôn yêu cầu bạn bày tỏ quan điểm rõ ràng." },
  { id: "ex_vergleichen", levelCode: "B1", term: "vergleichen / Vor- und Nachteile", meaningVi: "So sánh / nêu ưu và nhược điểm", examContextVi: "Khung xương bắt buộc cho bài Thuyết trình (Präsentation) B1–B2." },
  { id: "ex_zusammenfassen", levelCode: "B2", term: "zusammenfassen", meaningVi: "Tóm tắt ý chính", examContextVi: "Thường xuất hiện ở kết bài thuyết trình hoặc đọc hiểu văn bản học thuật B2." },
  { id: "ex_ueberschrift", levelCode: "B2", term: "die Überschrift, -en", meaningVi: "Tiêu đề đoạn văn / bài báo", examContextVi: "Bài Đọc B2 hay có dạng ghép đúng tiêu đề phù hợp nhất cho từng đoạn văn." },
  { id: "ex_lueckentext", levelCode: "B2", term: "der Lückentext / Sprachbausteine", meaningVi: "Bài điền từ vào đoạn văn khuyết", examContextVi: "Kiểm tra ngữ pháp liên từ, giới từ và collocation trong ngữ cảnh thực tế." },
  { id: "ex_hoerverstehen", levelCode: "B2", term: "der Hörtext / das Gespräch", meaningVi: "Bài nghe / cuộc hội thoại phỏng vấn", examContextVi: "Phân biệt 'Monolog' (độc thoại/thuyết trình) và 'Diskussion' (tranh luận 2–3 người)." },
];

// ============================================================================
// D-A-CH REGIONAL VOCABULARY VARIANTS (DEUTSCHLAND · ÖSTERREICH · SCHWEIZ)
// ============================================================================
export interface GermanDachVariant {
  id: string;
  category: "Ẩm thực" | "Đời sống" | "Di chuyển & Y tế" | "Thời gian & Giao tiếp";
  deTerm: string;
  atTerm: string;
  chTerm: string;
  meaningVi: string;
  usageNoteVi: string;
}

export const GERMAN_DACH_VARIANTS: GermanDachVariant[] = [
  { id: "dach_broetchen", category: "Ẩm thực", deTerm: "das Brötchen", atTerm: "die Semmel", chTerm: "das Brötli", meaningVi: "Bánh mì ổ nhỏ ăn sáng", usageNoteVi: "Từ khóa xuất hiện ngay trong bảng đối chiếu Goethe/ÖSD B1." },
  { id: "dach_kartoffel", category: "Ẩm thực", deTerm: "die Kartoffel", atTerm: "der Erdapfel", chTerm: "die Kartoffel", meaningVi: "Khoai tây", usageNoteVi: "Đi siêu thị hoặc xem thực đơn ở Vienna sẽ thấy 'Erdäpfelsalat'." },
  { id: "dach_tomate", category: "Ẩm thực", deTerm: "die Tomate", atTerm: "der Paradeiser", chTerm: "die Tomate", meaningVi: "Quả cà chua", usageNoteVi: "Rất hay gặp trên menu nhà hàng Áo." },
  { id: "dach_sahne", category: "Ẩm thực", deTerm: "die Sahne", atTerm: "das Obers", chTerm: "der Rahm", meaningVi: "Kem tươi (dùng cho cà phê/bánh)", usageNoteVi: "Ở Vienna, 'Melange mit Schlagobers' là cà phê sữa kèm kem đánh bông." },
  { id: "dach_pilz", category: "Ẩm thực", deTerm: "der Pilz", atTerm: "das Schwammerl", chTerm: "der Pilz", meaningVi: "Nấm ăn", usageNoteVi: "Xuất hiện trong bài đọc chủ đề Rừng & Ẩm thực B2." },
  { id: "dach_metzger", category: "Ẩm thực", deTerm: "der Metzger", atTerm: "der Fleischhauer", chTerm: "der Metzger", meaningVi: "Người bán thịt / tiệm thịt", usageNoteVi: "Miền Bắc Đức còn gọi là 'der Fleischer'." },
  { id: "dach_krankenhaus", category: "Di chuyển & Y tế", deTerm: "das Krankenhaus", atTerm: "das Spital", chTerm: "das Spital", meaningVi: "Bệnh viện", usageNoteVi: "Cực quan trọng với học viên điều dưỡng làm việc tại Áo hoặc Thụy Sĩ." },
  { id: "dach_fahrrad", category: "Di chuyển & Y tế", deTerm: "das Fahrrad", atTerm: "das Fahrrad / Radl", chTerm: "das Velo", meaningVi: "Xe đạp", usageNoteVi: "Ở Thụy Sĩ biển báo làn xe đạp luôn ghi 'Velo'." },
  { id: "dach_fahrkarte", category: "Di chuyển & Y tế", deTerm: "die Fahrkarte", atTerm: "der Fahrschein", chTerm: "das Billett", meaningVi: "Vé tàu / vé xe buýt", usageNoteVi: "Kiểm soát vé ở Zurich sẽ hỏi 'Ihr Billett, bitte!'." },
  { id: "dach_stuhl", category: "Đời sống", deTerm: "der Stuhl", atTerm: "der Sessel", chTerm: "der Stuhl", meaningVi: "Cái ghế tựa", usageNoteVi: "Cẩn thận: ở Đức 'Sessel' là ghế bành êm, còn ở Áo 'Sessel' là ghế ngồi bình thường!" },
  { id: "dach_treppe", category: "Đời sống", deTerm: "die Treppe", atTerm: "die Stiege", chTerm: "die Treppe", meaningVi: "Cầu thang", usageNoteVi: "Địa chỉ chung cư ở Áo thường ghi 'Stiege 2, Tür 5'." },
  { id: "dach_tuete", category: "Đời sống", deTerm: "die Tüte", atTerm: "das Sackerl", chTerm: "der Sack", meaningVi: "Túi đựng đồ siêu thị", usageNoteVi: "Thu ngân siêu thị Áo sẽ hỏi: 'Brauchen Sie ein Sackerl?'" },
  { id: "dach_flur", category: "Đời sống", deTerm: "der Flur", atTerm: "das Vorzimmer", chTerm: "der Korridor", meaningVi: "Hành lang / tiền sảnh căn hộ", usageNoteVi: "Gặp dày đặc khi xem tin rao thuê nhà (Wohnungsanzeige)." },
  { id: "dach_januar", category: "Thời gian & Giao tiếp", deTerm: "der Januar", atTerm: "der Jänner", chTerm: "der Januar", meaningVi: "Tháng Một", usageNoteVi: "Hợp đồng và lịch hẹn tại Áo đều ghi 'Jänner'." },
  { id: "dach_gucken", category: "Thời gian & Giao tiếp", deTerm: "gucken / schauen", atTerm: "schauen", chTerm: "luegen / schauen", meaningVi: "Nhìn, xem", usageNoteVi: "'Schauen' an toàn và hiểu rộng rãi cả 3 nước D-A-CH." },
  { id: "dach_kellner", category: "Thời gian & Giao tiếp", deTerm: "der Kellner / Ober", atTerm: "der Kellner / Ober", chTerm: "der Serviceangestellte", meaningVi: "Nhân viên phục vụ nhà hàng", usageNoteVi: "Khi tuyển dụng ngành nhà hàng khách sạn ở Thụy Sĩ gọi là 'Serviceangestellte(r)'." },
];

// ============================================================================
// B2 PRACTICAL IDIOMS (REDEWENDUNGEN) & MEDICAL SPECIALISTS (FACHÄRZTE)
// ============================================================================
export interface GermanIdiomEntry {
  id: string;
  idiom: string;
  literalVi: string;
  meaningVi: string;
  exampleDe: string;
  exampleVi: string;
}

export const GERMAN_B2_IDIOMS: GermanIdiomEntry[] = [
  { id: "id_daumen", idiom: "jemandem die Daumen drücken", literalVi: "Bóp ngón tay cái cho ai", meaningVi: "Chúc ai đó may mắn (trước kỳ thi, phỏng vấn)", exampleDe: "Viel Erfolg bei deiner B2-Prüfung — ich drücke dir die Daumen!", exampleVi: "Chúc bạn thi B2 thật tốt — mình chúc bạn thật nhiều may mắn!" },
  { id: "id_kopf_verlieren", idiom: "den Kopf nicht verlieren", literalVi: "Không đánh mất cái đầu", meaningVi: "Giữ bình tĩnh, không hoảng loạn khi gặp sự cố", exampleDe: "Auch bei Zeitdruck im Job darf man den Kopf nicht verlieren.", exampleVi: "Kể cả khi áp lực thời gian trong công việc cũng không được mất bình tĩnh." },
  { id: "id_kaltes_wasser", idiom: "ins kalte Wasser springen", literalVi: "Nhảy xuống nước lạnh", meaningVi: "Mạnh dạn thử thách bản thân vào việc hoàn toàn mới", exampleDe: "Bei meinem ersten Praktikum in München bin ich einfach ins kalte Wasser gesprungen.", exampleVi: "Ở kỳ thực tập đầu tiên tại Munich tôi đã mạnh dạn nhảy vào thử sức ngay." },
  { id: "id_hut_bringen", idiom: "alles unter einen Hut bringen", literalVi: "Gom mọi thứ dưới một chiếc mũ", meaningVi: "Cân bằng ổn thỏa nhiều công việc/vai trò cùng lúc", exampleDe: "Studium, Nebenjob und Sprachkurs unter einen Hut zu bringen ist nicht leicht.", exampleVi: "Cân bằng giữa học đại học, việc làm thêm và học tiếng không hề dễ." },
  { id: "id_schwein", idiom: "Schwein haben", literalVi: "Có con lợn", meaningVi: "Gặp may bất ngờ (may mắn thoát hiểm/đạt được)", exampleDe: "Der Zug hatte Verspätung — da haben wir echt Schwein gehabt und ihn noch erreicht!", exampleVi: "Tàu bị trễ nên bọn mình thật sự gặp may và vẫn kịp lên tàu!" },
  { id: "id_nerven", idiom: "jemandem auf die Nerven gehen", literalVi: "Đi lên dây thần kinh của ai", meaningVi: "Làm ai đó bực mình, khó chịu", exampleDe: "Die ständige Baustelle vor dem Fenster geht mir langsam auf die Nerven.", exampleVi: "Công trường ồn ào liên tục trước cửa sổ dần làm tôi phát bực." },
  { id: "id_laufenden", idiom: "auf dem Laufenden bleiben", literalVi: "Ở trên mạch đang chạy", meaningVi: "Luôn cập nhật tin tức, nắm bắt tình hình mới nhất", exampleDe: "Durch Fachzeitschriften bleibe ich in meinem Beruf immer auf dem Laufenden.", exampleVi: "Nhờ đọc tạp chí chuyên ngành, tôi luôn cập nhật kiến thức mới nhất trong nghề." },
  { id: "id_bahnhof", idiom: "nur Bahnhof verstehen", literalVi: "Chỉ hiểu mỗi chữ 'nhà ga'", meaningVi: "Chẳng hiểu mô tê gì cả (khi nghe quá nhanh/chuyên môn sâu)", exampleDe: "Als der Techniker so schnell sprach, habe ich leider nur Bahnhof verstanden.", exampleVi: "Khi anh kỹ thuật viên nói nhanh quá, tôi thật sự chẳng hiểu gì cả." },
  { id: "id_hand_fuss", idiom: "Hand und Fuß haben", literalVi: "Có cả tay lẫn chân", meaningVi: "Chắc chắn, logic, có cơ sở thuyết phục", exampleDe: "Dein Vorschlag für das neue Arbeitszeitmodell hat wirklich Hand und Fuß.", exampleVi: "Đề xuất của bạn về mô hình giờ làm mới thật sự rất chặt chẽ và có cơ sở." },
  { id: "id_tomaten", idiom: "Tomaten auf den Augen haben", literalVi: "Có cà chua che trên mắt", meaningVi: "Không nhìn thấy thứ rành rành ngay trước mặt", exampleDe: "Der Schlüssel liegt direkt auf dem Tisch — hast du Tomaten auf den Augen?", exampleVi: "Chìa khóa nằm ngay trên bàn kìa — cậu không nhìn thấy à?" },
];

export interface GermanSpecialistEntry {
  id: string;
  article: "der";
  titleDe: string;
  femaleTitleDe: string;
  meaningVi: string;
  whenToVisitVi: string;
}

export const GERMAN_MEDICAL_SPECIALISTS: GermanSpecialistEntry[] = [
  { id: "doc_hausarzt", article: "der", titleDe: "Hausarzt", femaleTitleDe: "die Hausärztin", meaningVi: "Bác sĩ gia đình / Đa khoa", whenToVisitVi: "Cảm sốt, xin giấy nghỉ ốm (Krankschreibung) hoặc giấy chuyển tuyến (Überweisung)." },
  { id: "doc_zahnarzt", article: "der", titleDe: "Zahnarzt", femaleTitleDe: "die Zahnärztin", meaningVi: "Bác sĩ nha khoa (Răng)", whenToVisitVi: "Đau răng, kiểm tra định kỳ (Vorsorge) 1–2 lần/năm để giữ ưu đãi bảo hiểm." },
  { id: "doc_augenarzt", article: "der", titleDe: "Augenarzt", femaleTitleDe: "die Augenärztin", meaningVi: "Bác sĩ nhãn khoa (Mắt)", whenToVisitVi: "Khám thị lực, khô mắt, viêm kết mạc hoặc kê đơn kính." },
  { id: "doc_hautarzt", article: "der", titleDe: "Hautarzt", femaleTitleDe: "die Hautärztin", meaningVi: "Bác sĩ da liễu", whenToVisitVi: "Dị ứng da, phát ban, khám nốt ruồi (Hautkrebsscreening)." },
  { id: "doc_hno", article: "der", titleDe: "HNO-Arzt", femaleTitleDe: "die HNO-Ärztin", meaningVi: "Bác sĩ Tai – Mũi – Họng", whenToVisitVi: "Viêm tai giữa, viêm xoang, đau họng kéo dài (Hals-Nasen-Ohren)." },
  { id: "doc_orthopaede", article: "der", titleDe: "Orthopäde", femaleTitleDe: "die Orthopädin", meaningVi: "Bác sĩ Chấn thương chỉnh hình", whenToVisitVi: "Đau lưng, bong gân, đau khớp gối hoặc chấn thương thể thao." },
  { id: "doc_kinderarzt", article: "der", titleDe: "Kinderarzt", femaleTitleDe: "die Kinderärztin", meaningVi: "Bác sĩ Nhi khoa", whenToVisitVi: "Khám tổng quát định kỳ (U-Untersuchungen) và tiêm chủng cho trẻ em." },
  { id: "doc_internist", article: "der", titleDe: "Internist", femaleTitleDe: "die Internistin", meaningVi: "Bác sĩ Nội khoa", whenToVisitVi: "Các vấn đề tim mạch, dạ dày, xét nghiệm máu và cơ quan nội tạng." },
];
