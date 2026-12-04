"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { playSpeech, stopSpeech } from "@/lib/speech";
import { SkillBankPracticeWidget } from "@/components/skills/SkillBankPracticeWidget";
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  ArrowRight,
  ListChecks,
} from "lucide-react";

interface SubQuestion {
  id: string;
  categoryVi: string;
  promptVi: string;
  options: string[];
  correctAnswer: string;
  explanationVi: string;
}

interface ListeningSet {
  id: string;
  titleVi: string;
  levelCode: string;
  passageText: string;
  questions: SubQuestion[];
}

// Supplementary multi-question companion data for German listening
const GERMAN_LISTENING_SETS: ListeningSet[] = [
  {
    id: "de_set_train",
    titleVi: "Thông báo nhà ga xe lửa (Bahnhof-Durchsage)",
    levelCode: "A1",
    passageText:
      "Achtung an Gleis 4: Der ICE nach München fährt um 10:15 Uhr ab. Bitte Vorsicht bei der Einfahrt des Zuges und zurückbleiben von der Bahnsteigkante.",
    questions: [
      {
        id: "de_train_q1",
        categoryVi: "Câu 1: Vị trí đường ray",
        promptVi: "Nghe thông báo nhà ga và cho biết: Tàu đi München xuất phát tại đường ray số mấy?",
        options: ["Gleis 2 (Đường ray 2)", "Gleis 4 (Đường ray 4)", "Gleis 6 (Đường ray 6)", "Gleis 8 (Đường ray 8)"],
        correctAnswer: "Gleis 4 (Đường ray 4)",
        explanationVi: "Thông báo nêu rõ: 'Achtung an Gleis 4: Der ICE nach München...' nên đáp án chính xác là đường ray số 4.",
      },
      {
        id: "de_train_q2",
        categoryVi: "Câu 2: Giờ khởi hành",
        promptVi: "Chuyến tàu ICE đi München sẽ khởi hành vào lúc mấy giờ?",
        options: ["10:15 Uhr (10 giờ 15 phút)", "10:45 Uhr (10 giờ 45 phút)", "11:15 Uhr (11 giờ 15 phút)", "09:50 Uhr (9 giờ 50 phút)"],
        correctAnswer: "10:15 Uhr (10 giờ 15 phút)",
        explanationVi: "Câu thoại nói rõ: 'fährt um 10:15 Uhr ab' (khởi hành lúc 10 giờ 15 phút).",
      },
      {
        id: "de_train_q3",
        categoryVi: "Câu 3: Lưu ý an toàn",
        promptVi: "Loa phát thanh nhắc nhở hành khách chú ý điều gì khi tàu vào ga?",
        options: [
          "Cẩn thận khi tàu tiến vào và lùi lại mép sân ga",
          "Chuẩn bị sẵn vé tàu để nhân viên kiểm tra ngay",
          "Lên tàu thật nhanh để tránh tắc nghẽn",
          "Mua đồ uống trước khi lên tàu",
        ],
        correctAnswer: "Cẩn thận khi tàu tiến vào và lùi lại mép sân ga",
        explanationVi: "Thông báo có câu: 'Bitte Vorsicht bei der Einfahrt des Zuges und zurückbleiben von der Bahnsteigkante'.",
      },
    ],
  },
  {
    id: "de_set_clinic",
    titleVi: "Đối thoại tại phòng khám bác sĩ (Beim Arzt)",
    levelCode: "A2",
    passageText:
      "Arzt: 'Nehmen Sie diese Tabletten dreimal täglich nach dem Essen mit viel Wasser. Trinken Sie außerdem viel warmen Tee und ruhen Sie sich mindestens drei Tage lang aus.'",
    questions: [
      {
        id: "de_clinic_q1",
        categoryVi: "Câu 1: Liều lượng dùng thuốc",
        promptVi: "Bác sĩ hướng dẫn bệnh nhân uống thuốc như thế nào?",
        options: [
          "Uống thuốc 3 lần mỗi ngày sau bữa ăn với nhiều nước",
          "Uống thuốc trước khi đi ngủ một lần duy nhất",
          "Chỉ uống khi cảm thấy đau đầu nhiều",
          "Uống trước bữa ăn 30 phút",
        ],
        correctAnswer: "Uống thuốc 3 lần mỗi ngày sau bữa ăn với nhiều nước",
        explanationVi: "Bác sĩ dặn: 'Nehmen Sie diese Tabletten dreimal täglich nach dem Essen mit viel Wasser'.",
      },
      {
        id: "de_clinic_q2",
        categoryVi: "Câu 2: Đồ uống khuyên dùng",
        promptVi: "Ngoài thuốc, bác sĩ khuyên bệnh nhân nên bổ sung thức uống gì?",
        options: ["Nhiều trà ấm (warmen Tee)", "Nước cam ép lạnh", "Cà phê đen không đường", "Sữa tươi nguyên chất"],
        correctAnswer: "Nhiều trà ấm (warmen Tee)",
        explanationVi: "Bác sĩ nói: 'Trinken Sie außerdem viel warmen Tee' (Ngoài ra hãy uống nhiều trà ấm).",
      },
      {
        id: "de_clinic_q3",
        categoryVi: "Câu 3: Thời gian nghỉ ngơi",
        promptVi: "Bệnh nhân cần nghỉ ngơi tĩnh dưỡng trong thời gian tối thiểu bao lâu?",
        options: ["Ít nhất 3 ngày (mindestens drei Tage)", "Một tuần trọn vẹn", "Chỉ cần nghỉ 1 ngày", "Không cần nghỉ ngơi"],
        correctAnswer: "Ít nhất 3 ngày (mindestens drei Tage)",
        explanationVi: "Bác sĩ yêu cầu: 'ruhen Sie sich mindestens drei Tage lang aus' (nghỉ ngơi ít nhất 3 ngày).",
      },
    ],
  },
  {
    id: "de_set_supermarket",
    titleVi: "Thông báo siêu thị đóng cửa (Im Supermarkt)",
    levelCode: "A1",
    passageText:
      "Supermarkt-Durchsage: 'Verehrte Kundinnen und Kunden, unser Supermarkt schließt in 15 Minuten um 20:00 Uhr. Bitte begeben Sie sich nun zu den Kassen. Wir öffnen morgen wieder um 8:00 Uhr morgens.'",
    questions: [
      {
        id: "de_supermarket_q1",
        categoryVi: "Câu 1: Thời gian đóng cửa",
        promptVi: "Siêu thị sẽ đóng cửa sau bao nhiêu phút nữa?",
        options: ["15 phút nữa", "30 phút nữa", "5 phút nữa", "Siêu thị đóng cửa ngay lập tức"],
        correctAnswer: "15 phút nữa",
        explanationVi: "Thông báo có câu: 'unser Supermarkt schließt in 15 Minuten' (siêu thị đóng cửa trong 15 phút nữa).",
      },
      {
        id: "de_supermarket_q2",
        categoryVi: "Câu 2: Yêu cầu khách hàng",
        promptVi: "Khách hàng được yêu cầu làm gì ngay lúc này?",
        options: [
          "Di chuyển đến các quầy thanh toán (zu den Kassen)",
          "Để lại xe đẩy và rời khỏi siêu thị ngay",
          "Tiếp tục chọn thêm hàng hóa",
          "Đổi trả hàng tại quầy dịch vụ",
        ],
        correctAnswer: "Di chuyển đến các quầy thanh toán (zu den Kassen)",
        explanationVi: "Thông báo nói: 'Bitte begeben Sie sich nun zu den Kassen' (Xin quý khách di chuyển đến quầy thu ngân).",
      },
      {
        id: "de_supermarket_q3",
        categoryVi: "Câu 3: Giờ mở cửa hôm sau",
        promptVi: "Vào ngày mai, siêu thị sẽ mở cửa trở lại vào lúc mấy giờ?",
        options: ["8:00 Uhr morgens (8 giờ sáng)", "9:00 Uhr sáng", "7:30 Uhr sáng", "10:00 Uhr trưa"],
        correctAnswer: "8:00 Uhr morgens (8 giờ sáng)",
        explanationVi: "Thông báo kết thúc: 'Wir öffnen morgen wieder um 8:00 Uhr morgens'.",
      },
    ],
  },
  {
    id: "de_set_greeting",
    titleVi: "Chào hỏi và giới thiệu tên (Kennenlernen)",
    levelCode: "A1",
    passageText:
      "Guten Tag! Ich heiße Linh. Wie heißen Sie? Ich heiße Jonas. Woher kommen Sie? Ich komme aus Vietnam und lebe seit einem Jahr in Berlin.",
    questions: [
      {
        id: "de_greeting_q1",
        categoryVi: "Câu 1: Quê quán",
        promptVi: "Linh đến từ quốc gia nào theo đoạn đối thoại?",
        options: ["Vietnam", "Deutschland", "Österreich", "Schweiz"],
        correctAnswer: "Vietnam",
        explanationVi: "Linh nói: 'Ich komme aus Vietnam' (Tôi đến từ Việt Nam).",
      },
      {
        id: "de_greeting_q2",
        categoryVi: "Câu 2: Tên người đối thoại",
        promptVi: "Người nói chuyện cùng với Linh tên là gì?",
        options: ["Jonas", "Thomas", "Lukas", "Paul"],
        correctAnswer: "Jonas",
        explanationVi: "Người đối thoại trả lời: 'Ich heiße Jonas' (Tôi tên là Jonas).",
      },
      {
        id: "de_greeting_q3",
        categoryVi: "Câu 3: Nơi ở hiện tại",
        promptVi: "Linh đã sống ở thành phố Berlin được bao lâu?",
        options: ["Một năm (seit einem Jahr)", "Hai năm", "Sáu tháng", "Mới đến hôm qua"],
        correctAnswer: "Một năm (seit einem Jahr)",
        explanationVi: "Linh chia sẻ: 'und lebe seit einem Jahr in Berlin'.",
      },
    ],
  },
  {
    id: "de_set_address",
    titleVi: "Hỏi địa chỉ và thông tin liên lạc (Adresse & Kontakt)",
    levelCode: "A1",
    passageText:
      "Wie ist Ihre Adresse? Ich wohne in Hanoi. Meine E-Mail-Adresse ist mai.nguyen@example.com und meine Telefonnummer ist 0912345678.",
    questions: [
      {
        id: "de_address_q1",
        categoryVi: "Câu 1: Từ để hỏi",
        promptVi: "Trong câu hỏi về địa chỉ 'Wie ist Ihre Adresse?', người hỏi dùng từ để hỏi nào?",
        options: ["Wie", "Wo", "Welche", "Woher"],
        correctAnswer: "Wie",
        explanationVi: "Trong tiếng Đức, khi hỏi địa chỉ hoặc số điện thoại, ta dùng mẫu câu 'Wie ist Ihre Adresse / Telefonnummer?'.",
      },
      {
        id: "de_address_q2",
        categoryVi: "Câu 2: Nơi sinh sống",
        promptVi: "Mai đang sinh sống ở thành phố nào?",
        options: ["Hanoi", "Berlin", "Wien", "Hamburg"],
        correctAnswer: "Hanoi",
        explanationVi: "Mai trả lời: 'Ich wohne in Hanoi' (Tôi sống ở Hà Nội).",
      },
      {
        id: "de_address_q3",
        categoryVi: "Câu 3: Thông tin liên lạc",
        promptVi: "Người nghe được cung cấp những phương thức liên lạc nào?",
        options: [
          "Cả địa chỉ email và số điện thoại",
          "Chỉ số điện thoại bàn",
          "Chỉ địa chỉ nhà riêng",
          "Chỉ tài khoản mạng xã hội",
        ],
        correctAnswer: "Cả địa chỉ email và số điện thoại",
        explanationVi: "Mai cung cấp cả 'Meine E-Mail-Adresse...' và 'meine Telefonnummer...'.",
      },
    ],
  },
  {
    id: "de_set_course_time",
    titleVi: "Thời gian khóa học tiếng Đức (Kursbeginn)",
    levelCode: "A1",
    passageText:
      "Wann beginnt unser Deutschkurs? Der Kurs beginnt um Viertel nach neun am Montag. Wir treffen uns im Raum 302.",
    questions: [
      {
        id: "de_course_q1",
        categoryVi: "Câu 1: Giờ học",
        promptVi: "Khóa học tiếng Đức bắt đầu vào lúc mấy giờ?",
        options: ["Viertel nach neun (9 giờ 15)", "halb neun (8 giờ 30)", "um zehn (10 giờ đúng)", "Viertel vor neun (8 giờ 45)"],
        correctAnswer: "Viertel nach neun (9 giờ 15)",
        explanationVi: "'Viertel nach neun' trong tiếng Đức có nghĩa là 9 giờ 15 phút.",
      },
      {
        id: "de_course_q2",
        categoryVi: "Câu 2: Thứ trong tuần",
        promptVi: "Khóa học diễn ra vào thứ mấy trong tuần?",
        options: ["Montag (Thứ Hai)", "Dienstag (Thứ Ba)", "Mittwoch (Thứ Tư)", "Freitag (Thứ Sáu)"],
        correctAnswer: "Montag (Thứ Hai)",
        explanationVi: "Người nói nêu: 'am Montag' (vào Thứ Hai).",
      },
      {
        id: "de_course_q3",
        categoryVi: "Câu 3: Phòng học",
        promptVi: "Lớp học sẽ gặp nhau tại phòng số mấy?",
        options: ["Raum 302 (Phòng 302)", "Raum 203", "Raum 102", "Raum 320"],
        correctAnswer: "Raum 302 (Phòng 302)",
        explanationVi: "Người nói chỉ dẫn: 'Wir treffen uns im Raum 302'.",
      },
    ],
  },
  {
    id: "de_set_family",
    titleVi: "Gia đình và anh chị em (Geschwister)",
    levelCode: "A1",
    passageText:
      "Hast du Geschwister? Ja. Meine Schwester heißt Anna und mein Bruder heißt Tom. Anna ist zwanzig Jahre alt und studiert Medizin.",
    questions: [
      {
        id: "de_family_q1",
        categoryVi: "Câu 1: Chị/em gái",
        promptVi: "Paul cho biết chị/em gái của mình tên là gì?",
        options: ["Anna", "Lan", "Sarah", "Lisa"],
        correctAnswer: "Anna",
        explanationVi: "Paul trả lời: 'Meine Schwester heißt Anna'.",
      },
      {
        id: "de_family_q2",
        categoryVi: "Câu 2: Anh/em trai",
        promptVi: "Anh/em trai của Paul tên là gì?",
        options: ["Tom", "Jonas", "Max", "Lukas"],
        correctAnswer: "Tom",
        explanationVi: "Paul nói: 'und mein Bruder heißt Tom'.",
      },
      {
        id: "de_family_q3",
        categoryVi: "Câu 3: Tuổi và ngành học",
        promptVi: "Anna bao nhiêu tuổi và đang học ngành gì?",
        options: ["20 tuổi, học Y khoa (Medizin)", "18 tuổi, học Kinh tế", "22 tuổi, học Ngôn ngữ", "25 tuổi, đi làm bác sĩ"],
        correctAnswer: "20 tuổi, học Y khoa (Medizin)",
        explanationVi: "'Anna ist zwanzig Jahre alt und studiert Medizin'.",
      },
    ],
  },
  {
    id: "de_set_apartment",
    titleVi: "Căn hộ mới thuê (Neue Wohnung)",
    levelCode: "A1",
    passageText:
      "Wie ist deine neue Wohnung? Sie ist klein, aber hell. Es gibt zwei Zimmer, eine moderne Küche und einen sonnigen Balkon.",
    questions: [
      {
        id: "de_apt_q1",
        categoryVi: "Câu 1: Số phòng",
        promptVi: "Căn hộ mới của An có tổng cộng mấy phòng?",
        options: ["Hai phòng (Zwei Zimmer)", "Một phòng", "Ba phòng", "Bốn phòng"],
        correctAnswer: "Hai phòng (Zwei Zimmer)",
        explanationVi: "An miêu tả: 'Es gibt zwei Zimmer' (Có hai phòng).",
      },
      {
        id: "de_apt_q2",
        categoryVi: "Câu 2: Đặc điểm",
        promptVi: "Đặc điểm tổng quan của căn hộ là gì?",
        options: ["Nhỏ nhưng nhiều ánh sáng (klein, aber hell)", "Rất rộng và tối", "Cũ kỹ và ồn ào", "Đắt đỏ nhưng rộng rãi"],
        correctAnswer: "Nhỏ nhưng nhiều ánh sáng (klein, aber hell)",
        explanationVi: "An nói: 'Sie ist klein, aber hell' (Căn hộ nhỏ, nhưng nhiều ánh sáng).",
      },
      {
        id: "de_apt_q3",
        categoryVi: "Câu 3: Tiện ích",
        promptVi: "Ngoài 2 phòng, căn hộ còn có tiện ích nào sau đây?",
        options: ["Bếp hiện đại và ban công ngập nắng", "Gara để xe ô tô", "Hồ bơi riêng", "Sân vườn rộng"],
        correctAnswer: "Bếp hiện đại và ban công ngập nắng",
        explanationVi: "An liệt kê: 'eine moderne Küche und einen sonnigen Balkon'.",
      },
    ],
  },
  {
    id: "de_set_heating",
    titleVi: "Báo hỏng lò sưởi tòa nhà (Heizung defekt)",
    levelCode: "A2",
    passageText:
      "Guten Tag. Die Heizung ist kaputt. Seit wann funktioniert sie nicht mehr? Seit gestern Abend ist es sehr kalt. Der Hausmeister kommt heute Nachmittag um 14 Uhr vorbei.",
    questions: [
      {
        id: "de_heat_q1",
        categoryVi: "Câu 1: Thiết bị hỏng",
        promptVi: "Thiết bị nào trong phòng đang gặp sự cố hư hỏng?",
        options: ["Hệ thống sưởi (Die Heizung)", "Máy giặt", "Tủ lạnh", "Bếp gas"],
        correctAnswer: "Hệ thống sưởi (Die Heizung)",
        explanationVi: "Người thuê thông báo ngay câu đầu: 'Die Heizung ist kaputt'.",
      },
      {
        id: "de_heat_q2",
        categoryVi: "Câu 2: Thời điểm bắt đầu hỏng",
        promptVi: "Lò sưởi bắt đầu hỏng từ khi nào?",
        options: ["Từ tối hôm qua (Seit gestern Abend)", "Từ sáng nay", "Từ 3 ngày trước", "Vừa mới hỏng 1 tiếng"],
        correctAnswer: "Từ tối hôm qua (Seit gestern Abend)",
        explanationVi: "Người thuê nói: 'Seit gestern Abend ist es sehr kalt'.",
      },
      {
        id: "de_heat_q3",
        categoryVi: "Câu 3: Lịch sửa chữa",
        promptVi: "Người quản lý tòa nhà (Hausmeister) sẽ đến kiểm tra vào thời gian nào?",
        options: ["Chiều hôm nay lúc 14 giờ (Heute Nachmittag um 14 Uhr)", "Sáng mai lúc 8 giờ", "Tuần sau", "Cuối tuần này"],
        correctAnswer: "Chiều hôm nay lúc 14 giờ (Heute Nachmittag um 14 Uhr)",
        explanationVi: "Đoạn thoại khẳng định: 'Der Hausmeister kommt heute Nachmittag um 14 Uhr vorbei'.",
      },
    ],
  },
];

// Supplementary multi-question companion data for Chinese listening
const CHINESE_LISTENING_SETS: ListeningSet[] = [
  {
    id: "zh_set_tea",
    titleVi: "Hỏi uống nước & gọi món (你想喝什么)",
    levelCode: "HSK 1",
    passageText:
      "A: '你想喝什么？' B: '我想喝茶。' A: '太好了，这里有中国绿茶和红茶，你要哪一种？' B: '绿茶吧，谢谢！'",
    questions: [
      {
        id: "zh_tea_q1",
        categoryVi: "Câu 1: Lựa chọn đồ uống",
        promptVi: "Người nói B muốn uống loại đồ uống nào?",
        options: ["Uống trà (喝茶)", "Uống nước lọc (喝水)", "Ăn cơm (吃饭)", "Uống cà phê (喝咖啡)"],
        correctAnswer: "Uống trà (喝茶)",
        explanationVi: "Người B trả lời rõ: '我想喝茶' (Tôi muốn uống trà).",
      },
      {
        id: "zh_tea_q2",
        categoryVi: "Câu 2: Loại trà cụ thể",
        promptVi: "Người B chọn loại trà nào trong số trà xanh và hồng trà?",
        options: ["Trà xanh (绿茶)", "Hồng trà (红茶)", "Trà sữa (奶茶)", "Trà ô long (乌龙茶)"],
        correctAnswer: "Trà xanh (绿茶)",
        explanationVi: "Người B chốt lựa chọn: '绿茶吧，谢谢！' (Trà xanh nhé, cảm ơn!).",
      },
      {
        id: "zh_tea_q3",
        categoryVi: "Câu 3: Phép lịch sự",
        promptVi: "Cuối đoạn đối thoại, người B đã dùng từ ngữ lịch sự nào?",
        options: ["Cảm ơn (谢谢)", "Xin lỗi (对不起)", "Tạm biệt (再见)", "Không sao (没关系)"],
        correctAnswer: "Cảm ơn (谢谢)",
        explanationVi: "Người B nói: '绿茶吧，谢谢！'.",
      },
    ],
  },
  {
    id: "zh_set_mrt",
    titleVi: "Thông báo trên tàu điện ngầm MRT Đài Bắc (捷運廣播)",
    levelCode: "Band A (Level 1-2)",
    passageText:
      "捷運廣播：'下一站，台北車站。往淡水信義線的旅客，請在此站換車。下車時請注意月台間隙，並攜帶您的隨身物品。'",
    questions: [
      {
        id: "zh_mrt_q1",
        categoryVi: "Câu 1: Ga sắp tới",
        promptVi: "Nghe đoạn thông báo trên tàu điện ngầm và cho biết ga sắp tới là ga nào?",
        options: ["台北車站 (Ga Đài Bắc)", "大安站 (Ga Đại An)", "西門站 (Ga Tây Môn)", "市政府站 (Ga Tòa thị chính)"],
        correctAnswer: "台北車站 (Ga Đài Bắc)",
        explanationVi: "Loa phát thanh mở đầu: '下一站，台北車站' (Ga tiếp theo, ga Đài Bắc).",
      },
      {
        id: "zh_mrt_q2",
        categoryVi: "Câu 2: Đổi tuyến tàu",
        promptVi: "Hành khách muốn chuyển sang tuyến nào cần đổi tàu tại ga này?",
        options: [
          "Tuyến Đạm Thủy - Tín Nghĩa (淡水信義線)",
          "Tuyến Bản Nam (板南線)",
          "Tuyến Văn Hồ (文湖線)",
          "Tuyến Trung Hòa - Tân Lô (中和新蘆線)",
        ],
        correctAnswer: "Tuyến Đạm Thủy - Tín Nghĩa (淡水信義線)",
        explanationVi: "Thông báo phát: '往淡水信義線的旅客，請在此站換車' (Hành khách đi tuyến Đạm Thủy Tín Nghĩa xin đổi tàu tại ga này).",
      },
      {
        id: "zh_mrt_q3",
        categoryVi: "Câu 3: Nhắc nhở an toàn",
        promptVi: "Khi xuống tàu, hành khách được nhắc nhở chú ý điều gì?",
        options: [
          "Chú ý khe hở giữa tàu và sân ga cùng đồ đạc cá nhân",
          "Chuẩn bị thẻ vé để quẹt ra khỏi cửa ngay",
          "Không được nói chuyện điện thoại trên tàu",
          "Nhường ghế cho người già và phụ nữ có thai",
        ],
        correctAnswer: "Chú ý khe hở giữa tàu và sân ga cùng đồ đạc cá nhân",
        explanationVi: "Thông báo nêu: '下車時請注意月台間隙，並攜帶您的隨身物品'.",
      },
    ],
  },
  {
    id: "zh_set_time",
    titleVi: "Hẹn giờ gặp nhau trước cổng trường (约时间见面)",
    levelCode: "HSK 1",
    passageText:
      "A: '请问，我们今天下午几点在学校门口见面？' B: '下午三点，好吗？' A: '好的，下午三点见！不要迟到哦。'",
    questions: [
      {
        id: "zh_time_q1",
        categoryVi: "Câu 1: Thời gian hẹn",
        promptVi: "Hai người đã thống nhất hẹn gặp nhau vào lúc mấy giờ?",
        options: ["3 giờ chiều (下午三点)", "10 giờ sáng (上午十点)", "5 giờ chiều (下午五点)", "12 giờ trưa (中午十二点)"],
        correctAnswer: "3 giờ chiều (下午三点)",
        explanationVi: "Người B đề xuất '下午三点，好吗？' và người A đồng ý '好的，下午三点见！'.",
      },
      {
        id: "zh_time_q2",
        categoryVi: "Câu 2: Địa điểm hẹn",
        promptVi: "Địa điểm hai người hẹn gặp nhau là ở đâu?",
        options: ["Cổng trường học (学校门口)", "Thư viện (图书馆)", "Phòng học (教室)", "Trạm xe buýt (车站)"],
        correctAnswer: "Cổng trường học (学校门口)",
        explanationVi: "Người A hỏi: '在学校门口见面？' (gặp nhau ở cổng trường).",
      },
      {
        id: "zh_time_q3",
        categoryVi: "Câu 3: Lời dặn dò",
        promptVi: "Người A dặn người B điều gì trước khi kết thúc cuộc gọi?",
        options: ["Đừng đến muộn nhé (不要迟到)", "Nhớ mang theo sách", "Hãy gọi lại cho tôi", "Mua giúp tôi một cốc trà"],
        correctAnswer: "Đừng đến muộn nhé (不要迟到)",
        explanationVi: "Người A dặn thêm: '不要迟到哦' (Đừng đến muộn nhé).",
      },
    ],
  },
  {
    id: "zh_set_beijing",
    titleVi: "Hỏi về chuyến du lịch Bắc Kinh (去过北京吗)",
    levelCode: "HSK 2",
    passageText:
      "A: '你去过北京吗？' B: '去过，我去年秋天和家人一起去的。' A: '北京好玩吗？' B: '非常好玩，我们去了长城和故宫，还吃了正宗的北京烤鸭。'",
    questions: [
      {
        id: "zh_bj_q1",
        categoryVi: "Câu 1: Điểm đến",
        promptVi: "Người trả lời B đã từng đi du lịch đến thành phố nào?",
        options: ["Bắc Kinh (北京)", "Thượng Hải (上海)", "Quảng Châu (广州)", "Đài Bắc (台北)"],
        correctAnswer: "Bắc Kinh (北京)",
        explanationVi: "Đoạn thoại mở đầu: '你去过北京吗？' - '去过'.",
      },
      {
        id: "zh_bj_q2",
        categoryVi: "Câu 2: Người đi cùng & Thời gian",
        promptVi: "Người B đã đi cùng với ai và vào mùa nào?",
        options: ["Mùa thu năm ngoái cùng gia đình", "Mùa hè năm nay một mình", "Tuần trước cùng bạn học", "Năm năm trước cùng đồng nghiệp"],
        correctAnswer: "Mùa thu năm ngoái cùng gia đình",
        explanationVi: "Người B nói: '我去年秋天和家人一起去的' (Tôi đi vào mùa thu năm ngoái cùng gia đình).",
      },
      {
        id: "zh_bj_q3",
        categoryVi: "Câu 3: Món ăn và danh lam",
        promptVi: "Những địa danh và món ăn nào được người B nhắc đến?",
        options: [
          "Trường Thành, Cố Cung và vịt quay Bắc Kinh",
          "Tây Hồ và bánh bao",
          "Bến Thượng Hải và lẩu cay",
          "Tháp truyền hình và mì kéo sợi",
        ],
        correctAnswer: "Trường Thành, Cố Cung và vịt quay Bắc Kinh",
        explanationVi: "Người B liệt kê: '长城和故宫，还吃了正宗的北京烤鸭'.",
      },
    ],
  },
  {
    id: "zh_set_airport_transport",
    titleVi: "Phương tiện di chuyển ra sân bay (去机场坐什么车)",
    levelCode: "HSK 2",
    passageText:
      "A: '去机场坐什么车？' B: '可以坐地铁，也可以打车。' A: '机场远吗？' B: '不太远，坐地铁很快，半个小时就到了，而且不会堵车。'",
    questions: [
      {
        id: "zh_airport_q1",
        categoryVi: "Câu 1: Phương tiện gợi ý",
        promptVi: "Có những phương tiện nào được đề xuất để đi ra sân bay?",
        options: ["Tàu điện ngầm hoặc taxi (地铁或打车)", "Chỉ có thể đi xe buýt", "Đi xe đạp", "Đi tàu hỏa liên tỉnh"],
        correctAnswer: "Tàu điện ngầm hoặc taxi (地铁或打车)",
        explanationVi: "Người B trả lời: '可以坐地铁，也可以打车' (Có thể đi tàu điện ngầm hoặc gọi xe taxi).",
      },
      {
        id: "zh_airport_q2",
        categoryVi: "Câu 2: Thời gian di chuyển",
        promptVi: "Đi tàu điện ngầm ra sân bay mất khoảng bao lâu?",
        options: ["Khoảng nửa tiếng (半个小时)", "Khoảng một tiếng rưỡi", "Mười phút", "Hai tiếng"],
        correctAnswer: "Khoảng nửa tiếng (半个小时)",
        explanationVi: "Người B nói: '半个小时就到了' (chỉ nửa tiếng là tới nơi).",
      },
      {
        id: "zh_airport_q3",
        categoryVi: "Câu 3: Ưu điểm của tàu điện ngầm",
        promptVi: "Tàu điện ngầm có ưu điểm gì nổi bật so với đi ô tô theo lời người B?",
        options: ["Nhanh và không bị kẹt xe (不会堵车)", "Miễn phí vé đi", "Có chỗ ngủ rộng rãi", "Được mang nhiều hành lý hơn"],
        correctAnswer: "Nhanh và không bị kẹt xe (不会堵车)",
        explanationVi: "Người B nhấn mạnh: '坐地铁很快... 而且不会堵车' (không bị tắc đường).",
      },
    ],
  },
  {
    id: "zh_set_phone_address",
    titleVi: "Hỏi số điện thoại và địa chỉ tại Đài Bắc (電話與地址)",
    levelCode: "Band A (Level 1-2)",
    passageText:
      "A: '請問，您的電話號碼是多少？' B: '我的號碼是二五八零一二三四。' A: '地址呢？' B: '我住在臺北市信義區忠孝東路。'",
    questions: [
      {
        id: "zh_phone_q1",
        categoryVi: "Câu 1: Số điện thoại",
        promptVi: "Số điện thoại mà người nói B đọc là số nào?",
        options: ["25801234", "25801243", "25802134", "25810234"],
        correctAnswer: "25801234",
        explanationVi: "Người B đọc: '二五八零一二三四' (2-5-8-0-1-2-3-4).",
      },
      {
        id: "zh_phone_q2",
        categoryVi: "Câu 2: Thành phố cư trú",
        promptVi: "Người B đang sinh sống tại thành phố nào?",
        options: ["臺北市 (Đài Bắc)", "臺中市 (Đài Trung)", "高雄市 (Cao Hùng)", "台南市 (Đài Nam)"],
        correctAnswer: "臺北市 (Đài Bắc)",
        explanationVi: "Người B nói: '我住在臺北市...' (Tôi sống ở thành phố Đài Bắc).",
      },
      {
        id: "zh_phone_q3",
        categoryVi: "Câu 3: Ngữ cảnh giao tiếp",
        promptVi: "Người A hỏi các thông tin này với thái độ như thế nào?",
        options: [
          "Lịch sự, dùng kính ngữ '請問' (xin hỏi) và '您' (ông/bà)",
          "Thân mật bạn bè ngang hàng",
          "Tức giận yêu cầu",
          "Đùa cợt",
        ],
        correctAnswer: "Lịch sự, dùng kính ngữ '請問' (xin hỏi) và '您' (ông/bà)",
        explanationVi: "Người A bắt đầu bằng '請問，您的電話號碼是多少？' thể hiện sự tôn trọng, chuẩn phong cách Đài Loan.",
      },
    ],
  },
];

export default function ListeningPage() {
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [currentSetIndex, setCurrentSetIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [showTranscript, setShowTranscript] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playCount, setPlayCount] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const listeningSets = activeLanguage === "de" ? GERMAN_LISTENING_SETS : CHINESE_LISTENING_SETS;
  const currentSet = listeningSets[currentSetIndex] || listeningSets[0];

  // Stop speech when switching language or active set
  useEffect(() => {
    stopSpeech();
    setIsPlaying(false);
    setCurrentSetIndex(0);
    setSelectedAnswers({});
    setIsSubmitted(false);
    setShowTranscript(false);
    setPlayCount(0);
  }, [activeLanguage]);

  const handleTogglePlay = () => {
    if (!currentSet?.passageText) return;

    if (isPlaying) {
      stopSpeech();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      setPlayCount((prev) => prev + 1);
      playSpeech(currentSet.passageText, activeLanguage, playbackSpeed, () => {
        setIsPlaying(false);
      });
    }
  };

  const handleChangeSpeed = (newSpeed: number) => {
    setPlaybackSpeed(newSpeed);
    if (isPlaying && currentSet?.passageText) {
      playSpeech(currentSet.passageText, activeLanguage, newSpeed, () => {
        setIsPlaying(false);
      });
    }
  };

  const handleSelectOption = (questionId: string, opt: string) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: opt }));
  };

  const handleCheckAll = () => {
    setIsSubmitted(true);
  };

  const handleResetCurrentSet = () => {
    stopSpeech();
    setIsPlaying(false);
    setIsSubmitted(false);
    setShowTranscript(false);
    const updated = { ...selectedAnswers };
    currentSet.questions.forEach((q) => delete updated[q.id]);
    setSelectedAnswers(updated);
  };

  const handleNextSet = () => {
    stopSpeech();
    setIsPlaying(false);
    setIsSubmitted(false);
    setShowTranscript(false);
    setPlayCount(0);
    if (currentSetIndex + 1 < listeningSets.length) {
      setCurrentSetIndex(currentSetIndex + 1);
    } else {
      setCurrentSetIndex(0);
    }
  };

  // Calculate score for current set
  const correctCount = useMemo(() => {
    if (!isSubmitted || !currentSet) return 0;
    return currentSet.questions.filter((q) => selectedAnswers[q.id] === q.correctAnswer).length;
  }, [isSubmitted, currentSet, selectedAnswers]);

  const allAnswered = currentSet.questions.every((q) => Boolean(selectedAnswers[q.id]));

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {activeLanguage === "de" ? "Luyện Nghe Tiếng Đức Toàn Diện (Hören)" : "Luyện Nghe Tiếng Trung Toàn Diện (听力)"}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Mỗi bài nghe dùng giọng đọc tổng hợp Web Speech API của trình duyệt kèm bộ câu hỏi kiểm tra ý chính, chi tiết và suy luận.
          </p>
        </div>

        {/* Language switch */}
        <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
          <button
            onClick={() => setActiveLanguage("de")}
            className={`px-3 py-1 rounded-md font-semibold transition-all ${
              activeLanguage === "de" ? "bg-amber-500 text-white" : "text-slate-600"
            }`}
          >
            🇩🇪 Tiếng Đức
          </button>
          <button
            onClick={() => setActiveLanguage("zh")}
            className={`px-3 py-1 rounded-md font-semibold transition-all ${
              activeLanguage === "zh" ? "bg-red-600 text-white" : "text-slate-600"
            }`}
          >
            🇨🇳 Tiếng Trung
          </button>
        </div>
      </div>

      {/* Lesson / Set Selector Bar */}
      <div className="space-y-2 border-b border-slate-200 pb-4">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <span>Bài luyện nghe {currentSetIndex + 1} / {listeningSets.length}:</span>
            <span className="text-primary font-bold">{currentSet.titleVi}</span>
            <Badge variant="outline" className="text-[10px] ml-1">
              {currentSet.levelCode}
            </Badge>
          </div>
          <span className="text-[11px] text-slate-500">
            {currentSet.questions.length} câu hỏi / bài
          </span>
        </div>

        {/* Horizontal scrollable buttons */}
        <div className="flex items-center gap-2 overflow-x-auto py-1">
          {listeningSets.map((s, idx) => {
            const isCurrent = currentSetIndex === idx;
            const setAnswered = s.questions.every((q) => Boolean(selectedAnswers[q.id]));
            return (
              <button
                key={s.id}
                onClick={() => {
                  setCurrentSetIndex(idx);
                  setIsSubmitted(false);
                  setShowTranscript(false);
                  setPlayCount(0);
                  stopSpeech();
                  setIsPlaying(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  isCurrent
                    ? "bg-primary text-white shadow-sm ring-1 ring-primary"
                    : setAnswered
                    ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <span>Bài {idx + 1}</span>
                <span className="text-[10px] opacity-80">({s.levelCode})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Audio Console Card */}
      <Card className="border-indigo-100 bg-gradient-to-r from-indigo-50/60 via-white to-blue-50/40 shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={handleTogglePlay}
                className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white shadow-md hover:bg-primary/90 transition-all shrink-0"
                title={isPlaying ? "Dừng phát âm thanh" : "Bấm để nghe đoạn ghi âm"}
              >
                {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 ml-0.5" />}
              </button>

              <div>
                <h3 className="font-bold text-sm text-slate-900">
                  {currentSet.titleVi}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Đã nghe: <span className="font-bold text-primary">{playCount}</span> lần • Phát âm: Web Speech API trình duyệt
                </p>
              </div>
            </div>

            {/* Playback speed controls (0.75x, 1.0x, 1.25x, 1.5x) */}
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold self-start sm:self-auto">
              <span className="text-[11px] text-slate-400 px-1">Tốc độ:</span>
              {[0.75, 1.0, 1.25, 1.5].map((speed) => (
                <button
                  key={speed}
                  onClick={() => handleChangeSpeed(speed)}
                  className={`px-2 py-1 rounded-lg transition-all ${
                    playbackSpeed === speed
                      ? "bg-white text-primary shadow-sm font-bold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          {/* Progress visualizer */}
          <div className="mt-4 flex items-center gap-2">
            <div className="h-2 flex-1 rounded-full bg-slate-200 overflow-hidden">
              <div
                className={`h-full bg-primary transition-all duration-300 ${isPlaying ? "w-2/3 animate-pulse" : "w-1/4"}`}
              />
            </div>
            <span className="text-[11px] font-mono text-slate-400">{isPlaying ? "Đang phát..." : "Sẵn sàng"}</span>
          </div>

          {/* Transcript Toggle */}
          <div className="mt-4 flex items-center justify-between border-t border-indigo-100/60 pt-3">
            <button
              onClick={() => setShowTranscript(!showTranscript)}
              className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-primary font-medium"
            >
              {showTranscript ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span>{showTranscript ? "Ẩn lời thoại (Transcript)" : "Xem lời thoại (Transcript)"}</span>
            </button>

            <span className="text-[11px] text-slate-400">
              💡 Khuyên dùng: Nghe 2 lần trước khi mở lời thoại để tăng phản xạ.
            </span>
          </div>

          {showTranscript && (
            <div className="mt-3 rounded-xl bg-white p-4 border border-indigo-100 text-xs text-slate-700 leading-relaxed font-sans animate-in fade-in">
              <span className="font-bold text-primary block mb-1">Lời thoại chi tiết (Transcript):</span>
              <p className="whitespace-pre-line text-sm">{currentSet.passageText}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* MULTI-QUESTION LIST FOR THIS PASSAGE */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Bộ câu hỏi kiểm tra nghe hiểu ({currentSet.questions.length} câu)
            </h2>
          </div>
          {isSubmitted && (
            <Badge className={correctCount === currentSet.questions.length ? "bg-emerald-600 text-white" : "bg-amber-600 text-white"}>
              Kết quả: Đúng {correctCount} / {currentSet.questions.length} câu
            </Badge>
          )}
        </div>

        {currentSet.questions.map((q) => {
          const selected = selectedAnswers[q.id];
          const isCorrect = isSubmitted && selected === q.correctAnswer;

          return (
            <Card key={q.id} className="border-slate-200 shadow-sm">
              <CardHeader className="p-5 pb-2 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-[10px] font-bold text-slate-700">
                    {q.categoryVi}
                  </Badge>
                  {isSubmitted && (
                    <span className="text-xs font-bold flex items-center gap-1">
                      {isCorrect ? (
                        <span className="text-emerald-700 flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Chính xác
                        </span>
                      ) : (
                        <span className="text-rose-600 flex items-center gap-1">
                          <XCircle className="h-3.5 w-3.5" /> Chưa chính xác
                        </span>
                      )}
                    </span>
                  )}
                </div>
                <CardTitle className="text-sm font-bold text-slate-900 mt-1">
                  {q.promptVi}
                </CardTitle>
              </CardHeader>

              <CardContent className="p-5 space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt) => {
                    const isOptSelected = selected === opt;
                    const isOptCorrect = isSubmitted && opt === q.correctAnswer;
                    const isOptWrong = isSubmitted && isOptSelected && !isOptCorrect;

                    return (
                      <button
                        key={opt}
                        onClick={() => handleSelectOption(q.id, opt)}
                        disabled={isSubmitted}
                        className={`w-full rounded-xl border p-3.5 text-left text-xs font-medium transition-all flex items-center justify-between ${
                          isOptCorrect
                            ? "border-emerald-500 bg-emerald-50 text-emerald-900 font-bold ring-1 ring-emerald-500"
                            : isOptWrong
                            ? "border-rose-400 bg-rose-50 text-rose-900"
                            : isOptSelected
                            ? "border-primary bg-primary text-white font-semibold shadow-sm"
                            : "border-slate-200 bg-white hover:bg-slate-50 text-slate-800"
                        }`}
                      >
                        <span>{opt}</span>
                        {isOptCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation Box */}
                {isSubmitted && (
                  <div className="mt-3 rounded-xl bg-slate-50 p-3.5 border border-slate-200 text-xs text-slate-700 space-y-1 animate-in fade-in">
                    <span className="font-bold text-slate-900 block text-[11px] uppercase tracking-wider">
                      💡 Giải thích chi tiết:
                    </span>
                    <p>{q.explanationVi}</p>
                    <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-200 mt-1">
                      Đáp án đúng: <strong className="text-emerald-700">{q.correctAnswer}</strong>
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}

        {/* Action Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="text-xs text-slate-500">
            {isSubmitted ? (
              <span className="font-semibold text-slate-700">
                Đã hoàn thành kiểm tra {currentSet.questions.length} câu hỏi của bài này.
              </span>
            ) : (
              <span>
                Đã chọn:{" "}
                <strong className="text-slate-800">
                  {currentSet.questions.filter((q) => Boolean(selectedAnswers[q.id])).length}
                </strong>{" "}
                / {currentSet.questions.length} câu
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!isSubmitted ? (
              <Button
                onClick={handleCheckAll}
                disabled={!allAnswered}
                className="gap-1.5 text-xs font-semibold"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Kiểm tra đáp án cả bài</span>
              </Button>
            ) : (
              <>
                <Button
                  onClick={handleResetCurrentSet}
                  variant="outline"
                  className="gap-1.5 text-xs font-semibold"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Làm lại bài này</span>
                </Button>
                <Button
                  onClick={handleNextSet}
                  className="gap-1.5 text-xs font-semibold"
                >
                  <span>Chuyển sang bài tiếp theo</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Expanded 10-Question Listening Bank with Speed/Transcript Practice Mode */}
      <SkillBankPracticeWidget
        language={activeLanguage}
        skill="listening"
        titleVi={
          activeLanguage === "de"
            ? "Ngân hàng Luyện Nghe hiểu mở rộng (Hören A1–C2)"
            : "Ngân hàng Luyện Nghe hiểu mở rộng (听力 HSK 1–9 & TOCFL)"
        }
      />
    </div>
  );
}
