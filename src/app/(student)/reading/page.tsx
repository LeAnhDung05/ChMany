"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BookOpen,
  ZoomIn,
  ZoomOut,
  CheckCircle2,
  XCircle,
  Volume2,
  ArrowRight,
  RotateCcw,
  ListChecks,
} from "lucide-react";
import { playSpeech, stopSpeech } from "@/lib/speech";
import { SkillBankPracticeWidget } from "@/components/skills/SkillBankPracticeWidget";

interface SubReadingQuestion {
  id: string;
  categoryVi: string;
  promptVi: string;
  options: string[];
  correctAnswer: string;
  explanationVi: string;
}

interface ReadingSet {
  id: string;
  titleVi: string;
  levelCode: string;
  passageText: string;
  questions: SubReadingQuestion[];
}

const GERMAN_READING_SETS: ReadingSet[] = [
  {
    id: "de_rd_anna",
    titleVi: "Giới thiệu bản thân & công việc (Anna in Berlin)",
    levelCode: "A1",
    passageText:
      "Guten Tag! Ich bin Anna Becker. Ich wohne in Berlin und arbeite als Lehrerin an einer Sprachschule. Am Wochenende trinke ich gerne Kaffee im Café am Alexanderplatz und lese deutsche Zeitungen. Manchmal gehe ich auch mit meinen Freundinnen ins Theater.",
    questions: [
      {
        id: "de_rd_anna_q1",
        categoryVi: "Câu 1: Nơi cư trú",
        promptVi: "Nhận định sau đây Đúng (Richtig) hay Sai (Falsch): 'Anna wohnt in Frankfurt.'",
        options: ["Richtig (Đúng)", "Falsch (Sai)"],
        correctAnswer: "Falsch (Sai)",
        explanationVi: "Đoạn văn ghi rõ: 'Ich wohne in Berlin', do đó nhận định Anna sống ở Frankfurt là Sai (Falsch).",
      },
      {
        id: "de_rd_anna_q2",
        categoryVi: "Câu 2: Nghề nghiệp",
        promptVi: "Nghề nghiệp hiện tại của Anna là gì?",
        options: [
          "Giáo viên tại trường ngôn ngữ (Lehrerin an einer Sprachschule)",
          "Bác sĩ tại bệnh viện",
          "Kỹ sư công nghệ thông tin",
          "Nhân viên bán hàng",
        ],
        correctAnswer: "Giáo viên tại trường ngôn ngữ (Lehrerin an einer Sprachschule)",
        explanationVi: "Bài đọc nêu: 'arbeite als Lehrerin an einer Sprachschule' (làm giáo viên tại trường ngôn ngữ).",
      },
      {
        id: "de_rd_anna_q3",
        categoryVi: "Câu 3: Sở thích cuối tuần",
        promptVi: "Vào những ngày cuối tuần, Anna thường làm gì?",
        options: [
          "Uống cà phê ở Alexanderplatz và đọc báo",
          "Về quê thăm bố mẹ",
          "Đi du lịch nước ngoài",
          "Ở nhà xem phim suốt ngày",
        ],
        correctAnswer: "Uống cà phê ở Alexanderplatz và đọc báo",
        explanationVi: "Anna chia sẻ: 'Am Wochenende trinke ich gerne Kaffee im Café am Alexanderplatz und lese deutsche Zeitungen'.",
      },
    ],
  },
  {
    id: "de_rd_clinic",
    titleVi: "Email xác nhận lịch hẹn khám bệnh (Arzttermin)",
    levelCode: "A2",
    passageText:
      "E-Mail von der Arztpraxis Dr. Weber:\nSehr geehrter Herr Müller,\nhiermit bestätigen wir Ihren Termin am kommenden Donnerstag um 15:30 Uhr. Bitte bringen Sie Ihre Versichertenkarte mit. Bei Verhinderung sagen Sie bitte mindestens 24 Stunden vorher telefonisch ab.\nMit freundlichen Grüßen,\nPraxisteam Dr. Weber",
    questions: [
      {
        id: "de_rd_clinic_q1",
        categoryVi: "Câu 1: Mục đích bức thư",
        promptVi: "Mục đích chính của bức thư điện tử này là gì?",
        options: [
          "Xác nhận lịch hẹn khám bệnh (Terminbestätigung)",
          "Gửi hóa đơn tiền viện phí",
          "Thông báo phòng khám nghỉ lễ",
          "Yêu cầu đổi bác sĩ khám",
        ],
        correctAnswer: "Xác nhận lịch hẹn khám bệnh (Terminbestätigung)",
        explanationVi: "Thư mở đầu bằng: 'hiermit bestätigen wir Ihren Termin' (chúng tôi xin xác nhận lịch hẹn của ông).",
      },
      {
        id: "de_rd_clinic_q2",
        categoryVi: "Câu 2: Thời gian hẹn",
        promptVi: "Cuộc hẹn khám bệnh diễn ra vào thời gian nào?",
        options: [
          "Thứ Năm lúc 15:30 (Donnerstag um 15:30 Uhr)",
          "Thứ Ba lúc 14:00",
          "Thứ Sáu lúc 10:00 sáng",
          "Thứ Bảy lúc 15:30",
        ],
        correctAnswer: "Thứ Năm lúc 15:30 (Donnerstag um 15:30 Uhr)",
        explanationVi: "Thư ghi rõ: 'am kommenden Donnerstag um 15:30 Uhr'.",
      },
      {
        id: "de_rd_clinic_q3",
        categoryVi: "Câu 3: Quy định hủy hẹn",
        promptVi: "Nếu có việc bận không thể đến khám, bệnh nhân cần làm gì?",
        options: [
          "Gọi điện báo hủy trước ít nhất 24 giờ",
          "Không cần báo gì cả",
          "Đến phòng khám sau 1 tuần",
          "Gửi thư tay trước 3 ngày",
        ],
        correctAnswer: "Gọi điện báo hủy trước ít nhất 24 giờ",
        explanationVi: "Thư lưu ý: 'Bei Verhinderung sagen Sie bitte mindestens 24 Stunden vorher telefonisch ab'.",
      },
    ],
  },
  {
    id: "de_rd_party",
    titleVi: "Thư mời tham dự tiệc sinh nhật (Geburtstagseinladung)",
    levelCode: "A1",
    passageText:
      "Einladung:\nLiebe Freunde, am Samstag feiere ich meinen 25. Geburtstag. Die Feier beginnt um 19:00 Uhr in meinem Garten. Es gibt Grillwürstchen, Salate und kühle Getränke. Bitte gebt mir bis Mittwoch Bescheid, ob ihr kommen könnt!\nEuer Thomas",
    questions: [
      {
        id: "de_rd_party_q1",
        categoryVi: "Câu 1: Chủ nhân bữa tiệc",
        promptVi: "Thomas tổ chức tiệc mừng sự kiện gì và ở đâu?",
        options: [
          "Tiệc sinh nhật lần thứ 25 trong vườn nhà",
          "Tiệc tân gia tại căn hộ mới",
          "Tiệc chia tay ở nhà hàng",
          "Tiệc mừng đỗ kỳ thi đại học",
        ],
        correctAnswer: "Tiệc sinh nhật lần thứ 25 trong vườn nhà",
        explanationVi: "Thomas viết: 'feiere ich meinen 25. Geburtstag... in meinem Garten'.",
      },
      {
        id: "de_rd_party_q2",
        categoryVi: "Câu 2: Giờ bắt đầu",
        promptVi: "Bữa tiệc sẽ bắt đầu vào lúc mấy giờ?",
        options: ["19:00 Uhr (7 giờ tối)", "18:00 Uhr", "20:00 Uhr", "12:00 Uhr trưa"],
        correctAnswer: "19:00 Uhr (7 giờ tối)",
        explanationVi: "Bức thư ghi: 'Die Feier beginnt um 19:00 Uhr'.",
      },
      {
        id: "de_rd_party_q3",
        categoryVi: "Câu 3: Thời hạn phản hồi",
        promptVi: "Khách mời cần xác nhận có tham dự hay không trước thời hạn nào?",
        options: [
          "Trước Thứ Tư (bis Mittwoch)",
          "Trước Thứ Sáu",
          "Vào đúng ngày Thứ Bảy",
          "Không cần phản hồi trước",
        ],
        correctAnswer: "Trước Thứ Tư (bis Mittwoch)",
        explanationVi: "Thomas dặn: 'Bitte gebt mir bis Mittwoch Bescheid'.",
      },
    ],
  },
  {
    id: "de_rd_job",
    titleVi: "Thông báo tuyển sinh du học & việc làm (Stellenanzeige)",
    levelCode: "B1",
    passageText:
      "Anzeige: Für unsere modernen Kliniken in Frankfurt und München suchen wir motivierte Pflegekräfte und Auszubildende. Wir bieten einen unbefristeten Arbeitsvertrag, faire Bezahlung nach Tarif und kostenlose Deutsch-Sprachkurse (B1 bis B2). Bewerbungen bitte online über unser Jobportal einreichen.",
    questions: [
      {
        id: "de_rd_job_q1",
        categoryVi: "Câu 1: Lĩnh vực tuyển dụng",
        promptVi: "Thông báo tuyển dụng này tìm kiếm nhân lực cho ngành nghề nào?",
        options: [
          "Điều dưỡng và học viên điều dưỡng (Pflegekräfte & Auszubildende)",
          "Đầu bếp và phụ bếp nhà hàng",
          "Kỹ sư xây dựng công trình",
          "Lái xe taxi sân bay",
        ],
        correctAnswer: "Điều dưỡng và học viên điều dưỡng (Pflegekräfte & Auszubildende)",
        explanationVi: "Đoạn thông tin ghi rõ: 'suchen wir motivierte Pflegekräfte und Auszubildende'.",
      },
      {
        id: "de_rd_job_q2",
        categoryVi: "Câu 2: Địa điểm làm việc",
        promptVi: "Các cơ sở y tế tuyển dụng đặt tại những thành phố nào?",
        options: [
          "Frankfurt và München",
          "Berlin và Hamburg",
          "Köln và Stuttgart",
          "Dresden và Leipzig",
        ],
        correctAnswer: "Frankfurt và München",
        explanationVi: "Bài đọc ghi: 'Für unsere modernen Kliniken in Frankfurt und München'.",
      },
      {
        id: "de_rd_job_q3",
        categoryVi: "Câu 3: Đãi ngộ đặc biệt",
        promptVi: "Quyền lợi học tập nào được đơn vị tài trợ miễn phí cho ứng viên?",
        options: [
          "Khóa học tiếng Đức miễn phí từ B1 lên B2",
          "Vé máy bay khứ hồi mỗi tháng",
          "Khóa học lái xe ô tô",
          "Một năm nghỉ phép có lương",
        ],
        correctAnswer: "Khóa học tiếng Đức miễn phí từ B1 lên B2",
        explanationVi: "Thông báo liệt kê: 'kostenlose Deutsch-Sprachkurse (B1 bis B2)'.",
      },
    ],
  },
];

const CHINESE_READING_SETS: ReadingSet[] = [
  {
    id: "zh_rd_birthday",
    titleVi: "Món quà sinh nhật & bữa tối (生日礼物)",
    levelCode: "HSK 1",
    passageText:
      "今天是我朋友的生日，他送给我一件漂亮的礼物。我非常高兴。晚上我们一起去学校附近的中国饭馆吃北京烤鸭，然后去电影院看了一部新上映的电影。今天过得真开心！",
    questions: [
      {
        id: "zh_rd_bday_q1",
        categoryVi: "Câu 1: Tâm trạng người viết",
        promptVi: "Trong đoạn văn trên, người viết cảm thấy thế nào sau khi nhận quà?",
        options: ["非常高兴 (Rất vui mừng)", "很累 (Rất mệt)", "很忙 (Rất bận)", "有一点难过 (Hơi buồn)"],
        correctAnswer: "非常高兴 (Rất vui mừng)",
        explanationVi: "Đoạn văn viết: '我非常高兴' (Tôi vô cùng vui mừng).",
      },
      {
        id: "zh_rd_bday_q2",
        categoryVi: "Câu 2: Bữa ăn tối",
        promptVi: "Buổi tối hai người đã ăn món gì ở nhà hàng?",
        options: ["北京烤鸭 (Vịt quay Bắc Kinh)", "水饺 (Sủi cảo)", "牛肉面 (Mì bò)", "炒饭 (Cơm rang)"],
        correctAnswer: "北京烤鸭 (Vịt quay Bắc Kinh)",
        explanationVi: "Đoạn văn nêu: '去学校附近的中国饭馆吃北京烤鸭'.",
      },
      {
        id: "zh_rd_bday_q3",
        categoryVi: "Câu 3: Hoạt động giải trí",
        promptVi: "Sau khi ăn tối, họ đã cùng nhau đi đâu?",
        options: [
          "Đi rạp chiếu phim xem phim mới (去电影院看新电影)",
          "Về phòng trọ học bài",
          "Đi siêu thị mua sắm",
          "Ra công viên đi dạo",
        ],
        correctAnswer: "Đi rạp chiếu phim xem phim mới (去电影院看新电影)",
        explanationVi: "Câu văn kết: '然后去电影院看了一部新上映的电影'.",
      },
    ],
  },
  {
    id: "zh_rd_study_abroad",
    titleVi: "Kỷ niệm du học Bắc Kinh của Tiểu Vương (留学北京)",
    levelCode: "HSK 2",
    passageText:
      "小王以前在中国北京留学了两年，他去过长城、故宫，也吃过很多正宗的中国菜。今年夏天他打算坐高铁回中国旅游，顺便拜访北京大学的老师和老同学。他现在的汉语说得非常好。",
    questions: [
      {
        id: "zh_rd_wang_q1",
        categoryVi: "Câu 1: Thời gian du học",
        promptVi: "Tiểu Vương đã từng du học tại Bắc Kinh trong bao lâu?",
        options: ["Hai năm (两年)", "Một năm", "Sáu tháng", "Bốn năm"],
        correctAnswer: "Hai năm (两年)",
        explanationVi: "Bài đọc mở đầu: '小王以前在中国北京留学了两年'.",
      },
      {
        id: "zh_rd_wang_q2",
        categoryVi: "Câu 2: Kế hoạch mùa hè",
        promptVi: "Mùa hè năm nay Tiểu Vương dự định dùng phương tiện gì để đi du lịch Trung Quốc?",
        options: ["Tàu cao tốc (高铁)", "Máy bay", "Tàu thủy", "Xe buýt đường dài"],
        correctAnswer: "Tàu cao tốc (高铁)",
        explanationVi: "Đoạn văn viết: '今年夏天他打算坐高铁回中国旅游'.",
      },
      {
        id: "zh_rd_wang_q3",
        categoryVi: "Câu 3: Nhận định đúng",
        promptVi: "Theo bài đọc, nhận định nào sau đây là ĐÚNG về Tiểu Vương?",
        options: [
          "Tiểu Vương đã từng tham quan Trường Thành và Cố Cung",
          "Tiểu Vương không thích ăn món ăn Trung Quốc",
          "Tiểu Vương chưa từng học tiếng Hán",
          "Tiểu Vương hiện đang dạy học ở Bắc Kinh",
        ],
        correctAnswer: "Tiểu Vương đã từng tham quan Trường Thành và Cố Cung",
        explanationVi: "Đoạn văn nêu rõ: '他去过长城、故宫，也吃过很多正宗的中国菜'.",
      },
    ],
  },
  {
    id: "zh_rd_mrt_rules",
    titleVi: "Quy định trên tàu điện ngầm Đài Bắc (台北捷運公告)",
    levelCode: "Band A (Level 1-2)",
    passageText:
      "台北大眾捷運公告：搭乘捷運時請主動感應悠遊卡進出閘門。車廂與站台內全面禁止飲食、嚼食口香糖或吸菸，違者最高可處新臺幣7500元罰鍰。乘車時請禮讓博愛座給長者、孕婦及行動不便之旅客。",
    questions: [
      {
        id: "zh_rd_mrt_q1",
        categoryVi: "Câu 1: Loại thẻ vé",
        promptVi: "Ở Đài Loan, hành khách sử dụng loại thẻ thông dụng nào để đi tàu điện ngầm MRT?",
        options: ["悠遊卡 (Thẻ EasyCard / Du Du Thẻ)", "信用卡", "學生證", "紙本車票"],
        correctAnswer: "悠遊卡 (Thẻ EasyCard / Du Du Thẻ)",
        explanationVi: "Thông báo ghi rõ: '搭乘捷運時請主動感應悠遊卡進出閘門'.",
      },
      {
        id: "zh_rd_mrt_q2",
        categoryVi: "Câu 2: Hành vi bị cấm",
        promptVi: "Hành vi nào bị nghiêm cấm hoàn toàn trong ga và toa tàu điện ngầm?",
        options: [
          "Ăn uống, nhai kẹo cao su hoặc hút thuốc (禁止飲食、嚼食口香糖或吸菸)",
          "Mang ba lô trên lưng",
          "Đọc sách báo",
          "Nghe nhạc có đeo tai nghe",
        ],
        correctAnswer: "Ăn uống, nhai kẹo cao su hoặc hút thuốc (禁止飲食、嚼食口香糖或吸菸)",
        explanationVi: "Thông báo nghiêm cấm: '全面禁止飲食、嚼食口香糖或吸菸'.",
      },
      {
        id: "zh_rd_mrt_q3",
        categoryVi: "Câu 3: Mức phạt tối đa",
        promptVi: "Mức phạt tiền tối đa áp dụng cho hành vi vi phạm cấm ăn uống là bao nhiêu?",
        options: ["新臺幣7500元 (7.500 Đài tệ)", "新臺幣1500元", "新臺幣3000元", "新臺幣10000元"],
        correctAnswer: "新臺幣7500元 (7.500 Đài tệ)",
        explanationVi: "Thông báo chỉ rõ: '違者最高可處新臺幣7500元罰鍰'.",
      },
    ],
  },
  {
    id: "zh_rd_milktea",
    titleVi: "Hướng dẫn gọi trà sữa Đài Loan (手搖杯點餐指南)",
    levelCode: "Band A (Level 1-2)",
    passageText:
      "手搖飲料店公告：歡迎光臨！點購珍珠奶茶時，請選擇甜度與冰塊。甜度有全糖、半糖、微糖或無糖；冰塊有正常冰、少冰、微冰或去冰。為響應環保，外帶請自備環保提袋，店內不再免費提供塑膠袋。",
    questions: [
      {
        id: "zh_rd_tea_q1",
        categoryVi: "Câu 1: Hai lựa chọn chính",
        promptVi: "Khi gọi trà sữa tại quầy, khách hàng cần thông báo 2 thông số cơ bản nào?",
        options: [
          "Độ ngọt và lượng đá (甜度與冰塊)",
          "Cỡ cốc và màu sắc ống hút",
          "Giá tiền và hình thức thanh toán",
          "Tên khách và số điện thoại",
        ],
        correctAnswer: "Độ ngọt và lượng đá (甜度與冰塊)",
        explanationVi: "Quán thông báo: '點購珍珠奶茶時，請選擇甜度與冰塊'.",
      },
      {
        id: "zh_rd_tea_q2",
        categoryVi: "Câu 2: Không uống ngọt",
        promptVi: "Nếu một người không muốn uống ngọt chút nào, họ sẽ nói mức độ đường nào?",
        options: ["無糖 (Wútáng - Không đường)", "半糖 (Bàntáng)", "全糖 (Quántáng)", "微糖 (Wēitáng)"],
        correctAnswer: "無糖 (Wútáng - Không đường)",
        explanationVi: "'無糖' nghĩa là không có đường, phù hợp cho người ăn kiêng hoặc thích vị thanh tự nhiên.",
      },
      {
        id: "zh_rd_tea_q3",
        categoryVi: "Câu 3: Bảo vệ môi trường",
        promptVi: "Cửa hàng có chính sách môi trường gì đối với khách mang đi (外帶)?",
        options: [
          "Khách tự mang túi vải/túi môi trường, quán không phát túi nilon miễn phí",
          "Giảm giá 50% nếu uống tại quán",
          "Tặng kèm cốc thủy tinh cho mọi đơn hàng",
          "Bắt buộc dùng ống hút sắt",
        ],
        correctAnswer: "Khách tự mang túi vải/túi môi trường, quán không phát túi nilon miễn phí",
        explanationVi: "Thông báo kết: '外帶請自備環保提袋，店內不再免費提供塑膠袋'.",
      },
    ],
  },
];

export default function ReadingPage() {
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [currentSetIndex, setCurrentSetIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [fontSize, setFontSize] = useState<"sm" | "base" | "lg">("base");
  const [isReadingAudio, setIsReadingAudio] = useState(false);

  const readingSets = activeLanguage === "de" ? GERMAN_READING_SETS : CHINESE_READING_SETS;
  const currentSet = readingSets[currentSetIndex] || readingSets[0];

  useEffect(() => {
    stopSpeech();
    setIsReadingAudio(false);
    setCurrentSetIndex(0);
    setSelectedAnswers({});
    setIsSubmitted(false);
  }, [activeLanguage]);

  const handleSelect = (questionId: string, opt: string) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: opt }));
  };

  const handleCheckAll = () => {
    setIsSubmitted(true);
  };

  const handleResetCurrentSet = () => {
    setIsSubmitted(false);
    const updated = { ...selectedAnswers };
    currentSet.questions.forEach((q) => delete updated[q.id]);
    setSelectedAnswers(updated);
  };

  const handleNextSet = () => {
    stopSpeech();
    setIsReadingAudio(false);
    setIsSubmitted(false);
    if (currentSetIndex + 1 < readingSets.length) {
      setCurrentSetIndex(currentSetIndex + 1);
    } else {
      setCurrentSetIndex(0);
    }
  };

  const toggleReadAloud = () => {
    if (isReadingAudio) {
      stopSpeech();
      setIsReadingAudio(false);
    } else {
      setIsReadingAudio(true);
      playSpeech(currentSet.passageText, activeLanguage, 1.0, () => {
        setIsReadingAudio(false);
      });
    }
  };

  const correctCount = useMemo(() => {
    if (!isSubmitted || !currentSet) return 0;
    return currentSet.questions.filter((q) => selectedAnswers[q.id] === q.correctAnswer).length;
  }, [isSubmitted, currentSet, selectedAnswers]);

  const allAnswered = currentSet.questions.every((q) => Boolean(selectedAnswers[q.id]));

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {activeLanguage === "de" ? "Luyện Đọc Hiểu Tiếng Đức Toàn Diện (Lesen)" : "Luyện Đọc Hiểu Tiếng Trung Toàn Diện (阅读)"}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Luyện đọc văn bản đời sống, thông báo công cộng, email và hợp đồng kèm bộ câu hỏi kiểm tra chi tiết.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Text Zoom */}
          <div className="flex items-center rounded-lg border border-slate-200 bg-white p-1 text-xs">
            <button
              onClick={() => setFontSize("sm")}
              className={`p-1.5 rounded ${fontSize === "sm" ? "bg-slate-200" : "hover:bg-slate-100"}`}
              title="Cỡ chữ nhỏ"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              onClick={() => setFontSize("base")}
              className={`p-1.5 rounded ${fontSize === "base" ? "bg-slate-200" : "hover:bg-slate-100"}`}
              title="Cỡ chữ vừa"
            >
              A
            </button>
            <button
              onClick={() => setFontSize("lg")}
              className={`p-1.5 rounded ${fontSize === "lg" ? "bg-slate-200" : "hover:bg-slate-100"}`}
              title="Cỡ chữ to"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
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
      </div>

      {/* Lesson / Set Selector Bar */}
      <div className="space-y-2 border-b border-slate-200 pb-4">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <span>Bài đọc {currentSetIndex + 1} / {readingSets.length}:</span>
            <span className="text-primary font-bold">{currentSet.titleVi}</span>
            <Badge variant="outline" className="text-[10px] ml-1">
              {currentSet.levelCode}
            </Badge>
          </div>
          <span className="text-[11px] text-slate-500">
            {currentSet.questions.length} câu hỏi / bài
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto py-1">
          {readingSets.map((s, idx) => {
            const isCurrent = currentSetIndex === idx;
            const setAnswered = s.questions.every((q) => Boolean(selectedAnswers[q.id]));
            return (
              <button
                key={s.id}
                onClick={() => {
                  setCurrentSetIndex(idx);
                  setIsSubmitted(false);
                  stopSpeech();
                  setIsReadingAudio(false);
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

      {/* Main Reading & Multi-Question Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* LEFT: PASSAGE PANEL */}
        <Card className="border-slate-200 shadow-sm sticky top-20">
          <CardHeader className="bg-slate-50/70 py-3.5 px-6 border-b border-slate-100 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" />
              <CardTitle className="text-sm font-bold text-slate-800">
                Đoạn văn bản đọc hiểu
              </CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleReadAloud}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  isReadingAudio
                    ? "bg-primary text-white animate-pulse"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
                title="Nghe máy đọc mẫu đoạn văn bản này"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>{isReadingAudio ? "Đang đọc..." : "Đọc mẫu"}</span>
              </button>
              <Badge variant="outline" className="text-[10px] font-bold">
                {currentSet.levelCode}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <h3 className="text-sm font-bold text-slate-900 mb-3">{currentSet.titleVi}</h3>
            <p
              className={`leading-relaxed text-slate-800 font-sans whitespace-pre-line ${
                fontSize === "sm" ? "text-xs" : fontSize === "base" ? "text-sm" : "text-base leading-loose"
              }`}
            >
              {currentSet.passageText}
            </p>
          </CardContent>
        </Card>

        {/* RIGHT: MULTI-QUESTION PANEL */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-1">
            <div className="flex items-center gap-2">
              <ListChecks className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Câu hỏi đọc hiểu ({currentSet.questions.length} câu)
              </h2>
            </div>
            {isSubmitted && (
              <Badge className={correctCount === currentSet.questions.length ? "bg-emerald-600 text-white" : "bg-amber-600 text-white"}>
                Đúng {correctCount} / {currentSet.questions.length} câu
              </Badge>
            )}
          </div>

          {currentSet.questions.map((q) => {
            const selected = selectedAnswers[q.id];
            const isCorrect = isSubmitted && selected === q.correctAnswer;

            return (
              <Card key={q.id} className="border-slate-200 shadow-sm">
                <CardHeader className="p-4 pb-2 border-b border-slate-100 bg-slate-50/50">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-[10px] font-bold text-slate-700">
                      {q.categoryVi}
                    </Badge>
                    {isSubmitted && (
                      <span className="text-xs font-bold flex items-center gap-1">
                        {isCorrect ? (
                          <span className="text-emerald-700 flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Đúng
                          </span>
                        ) : (
                          <span className="text-rose-600 flex items-center gap-1">
                            <XCircle className="h-3.5 w-3.5" /> Sai
                          </span>
                        )}
                      </span>
                    )}
                  </div>
                  <CardTitle className="text-xs sm:text-sm font-bold text-slate-900 mt-1">
                    {q.promptVi}
                  </CardTitle>
                </CardHeader>

                <CardContent className="p-4 space-y-2">
                  <div className="space-y-1.5">
                    {q.options.map((opt) => {
                      const isOptSelected = selected === opt;
                      const isOptCorrect = isSubmitted && opt === q.correctAnswer;
                      const isOptWrong = isSubmitted && isOptSelected && !isOptCorrect;

                      return (
                        <button
                          key={opt}
                          onClick={() => handleSelect(q.id, opt)}
                          disabled={isSubmitted}
                          className={`w-full rounded-xl border p-3 text-left text-xs font-medium transition-all flex items-center justify-between ${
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
                    <div className="mt-2.5 rounded-xl bg-slate-50 p-3 border border-slate-200 text-xs text-slate-700 space-y-1 animate-in fade-in">
                      <span className="font-bold text-slate-900 block text-[10px] uppercase tracking-wider">
                        💡 Giải thích:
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
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-200">
            <div className="text-xs text-slate-500">
              {isSubmitted ? (
                <span className="font-semibold text-slate-700">
                  Đã hoàn thành kiểm tra {currentSet.questions.length} câu đọc hiểu.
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
                  <span>Kiểm tra đáp án</span>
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
                    <span>Bài đọc tiếp theo</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Expanded 10-Question Reading Bank with Persistent Progress */}
      <SkillBankPracticeWidget
        language={activeLanguage}
        skill="reading"
        titleVi={
          activeLanguage === "de"
            ? "Ngân hàng Luyện Đọc hiểu mở rộng (Lesen A1–C2)"
            : "Ngân hàng Luyện Đọc hiểu mở rộng (阅读 HSK 1–9 & TOCFL)"
        }
      />
    </div>
  );
}
