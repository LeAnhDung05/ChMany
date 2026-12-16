import type { Lesson } from "@/types";
import { SEED_LESSONS_CORE } from "./lessons-core";
import { SEED_LESSONS_EXTENDED } from "./lessons-extended";

const SEED_LESSONS_BASE: Lesson[] = [
  ...SEED_LESSONS_CORE,
  ...SEED_LESSONS_EXTENDED,
];

const LESSON_OBJECTIVES: Record<string, string[]> = {
  lesson_de_hello: [
    "Tự giới thiệu tên, quê quán và ngôn ngữ bằng mẫu Ich heiße… / Ich komme aus… / Ich spreche…",
    "Dùng đúng lời chào theo khung giờ và đại từ lịch sự Sie khi gặp người Đức lần đầu.",
    "Áp dụng quy tắc động từ ở vị trí thứ hai (V2) khi đảo trạng ngữ lên đầu câu (Heute lerne ich Deutsch).",
    "Gọi được một ly cà phê đúng cách Akkusativ (einen Kaffee), hỏi giá và xin hóa đơn tại quán cà phê Đức.",
  ],
  lesson_de_articles: ["Chọn đúng der, die hoặc das cho ba danh từ mẫu Tisch, Lampe và Buch.", "Nhớ danh từ cùng giống và dạng số nhiều của các từ mẫu trong bài."],
  lesson_de_essen: ["Gọi một món ăn và một đồ uống bằng mẫu Ich möchte… bitte.", "Chọn đúng mạo từ Akkusativ trong câu gọi món có danh từ giống trung."],
  lesson_de_uhrzeit: ["Nói giờ 14:30 theo cách trang trọng và cách nói thân mật halb drei.", "Hỏi giờ và đề nghị một thời điểm hẹn bằng câu hỏi đơn giản."],
  lesson_de_wohnen: ["Phân biệt câu hỏi Wo? với Wohin? trong tình huống đặt và để đồ vật.", "Chọn Dativ cho vị trí tĩnh và Akkusativ cho hướng chuyển động với giới từ hai cách."],
  lesson_de_gesundheit: ["Nêu ít nhất một triệu chứng và thời gian triệu chứng kéo dài.", "Hiểu lời khuyên sức khỏe có sollten trong hội thoại tại phòng khám."],
  lesson_de_perfekt: ["Tạo câu Perfekt về hoạt động đã hoàn tất bằng trợ động từ phù hợp.", "Nhận diện vị trí của Partizip II ở cuối câu chính."],
  lesson_de_weil: ["Nối một lý do với kết quả bằng mệnh đề phụ bắt đầu bằng weil.", "Đặt động từ đã chia ở cuối mệnh đề weil."],
  lesson_zh_pinyin: [
    "Phân biệt chuẩn 4 thanh điệu chính cùng quy tắc biến điệu Thanh 3 (nǐ hǎo → ní hǎo) và 不 (bú kèqi).",
    "Chào hỏi, hỏi tên và giới thiệu quốc tịch tự nhiên bằng mẫu 你叫什么名字？ / 我是越南人。",
    "Đọc hiểu song song chữ Giản thể (HSK) và Phồn thể (TOCFL) kèm phân tích bộ thủ của 10 từ cốt lõi.",
    "Vận dụng mẫu câu 请问 / 我要一杯奶茶 / 谢谢 để gọi đồ uống thực tế tại Thượng Hải hoặc Đài Bắc.",
  ],
  lesson_zh_family: ["Dùng 的 để chỉ quan hệ sở hữu trong cụm danh từ đơn giản.", "Giới thiệu một thành viên gia đình bằng câu có đại từ nhân xưng và 是."],
  lesson_zh_restaurant: ["Gọi món bằng 想 hoặc 要 trong hội thoại nhà hàng.", "Hiểu lượt hỏi và đáp cơ bản về món ăn và đồ uống."],
  lesson_zh_comparison: ["Tạo câu so sánh hơn với mẫu A 比 B + tính từ.", "Nhận diện vị trí của 比 và tính từ trong câu so sánh."],
  lesson_zh_tocfl_mrt: ["Hỏi tuyến và điểm chuyển tàu trong bối cảnh MRT Đài Bắc.", "Nhận diện từ vựng Đài Loan 捷運 và 悠遊卡 bằng chữ Phồn thể."],
  lesson_zh_tocfl_market: ["Gọi một món ăn hoặc thức uống tại chợ đêm bằng mẫu câu trong hội thoại.", "Hiểu thông tin món và phản hồi của người bán trong hội thoại ngắn."],
  lesson_de_b1_bewerbung: ["Tìm thông tin về kinh nghiệm và vị trí trong hội thoại phỏng vấn mẫu.", "Dùng các cụm từ Bewerbung và Vorstellungsgespräch trong phần tự giới thiệu nghề nghiệp."],
  lesson_de_b1_passiv: ["Nhận diện cấu trúc werden + Partizip II trong câu bị động hiện tại.", "Chuyển một câu chủ động đơn giản sang câu bị động theo ví dụ bài học."],
  lesson_de_b2_praesentation: ["Tổ chức phần mở đầu, luận điểm và kết luận cho bài thuyết trình ngắn.", "Dùng các cụm liên kết trong bài để nêu và làm rõ quan điểm."],
  lesson_zh_hsk3_ba: ["Nhận diện trật tự Chủ ngữ + 把 + tân ngữ + động từ trong ví dụ.", "Giải thích vai trò của 把 khi nhấn mạnh cách xử lý một vật."],
  lesson_zh_hsk4_environment: ["Tìm thông tin chính trong hội thoại về hành động bảo vệ môi trường.", "Nhận diện 被 trong câu bị động mẫu và xác định bên chịu tác động."],
  lesson_zh_tocfl_campus: ["Hỏi và xác nhận thông tin đăng ký môn học trong hội thoại đại học.", "Nhận diện các từ Phồn thể 選課 và 學分 trong ngữ cảnh."],
  lesson_de_alphabet_zahlen: ["Đọc tên chữ cái và đánh vần một tên riêng ngắn bằng tiếng Đức.", "Đọc và hiểu số đếm từ 0 đến 100 trong ví dụ bài học."],
  lesson_de_schulsachen_plural: ["Tạo dạng số nhiều của các danh từ đồ dùng học tập mẫu.", "Dùng kein / keine để phủ định danh từ trong câu đơn giản."],
  lesson_de_supermarkt_akkusativ: ["Yêu cầu hoặc mua một món hàng bằng möchten và kaufen.", "Chọn dạng Akkusativ đúng cho danh từ giống đực sau động từ mua."],
  lesson_de_termine_vereinbaren: ["Đề nghị hoặc xác nhận lịch hẹn bằng ngày và giờ.", "Chọn am cho ngày và um cho giờ trong các câu mẫu."],
  lesson_de_moebel_einrichten: ["Mô tả vị trí đồ nội thất bằng câu trả lời cho Wo?.", "Phân biệt đặt đồ vật (Wohin? + Akkusativ) với vị trí (Wo? + Dativ)."],
  lesson_de_apotheke_ratschlag: ["Mô tả triệu chứng và hỏi mua thuốc tại hiệu thuốc.", "Đưa ra một lời khuyên đơn giản bằng sollten."],
  lesson_de_urlaub_erzaehlen: ["Kể hai hoạt động đã làm trong kỳ nghỉ bằng Perfekt.", "Chọn haben hoặc sein theo động từ trong ví dụ của bài."],
  lesson_de_bewerbung_beruf: ["Viết email ngắn nêu lý do liên hệ về một công việc.", "Dùng weil để giải thích lý do chọn nghề với động từ ở cuối mệnh đề."],
  lesson_zh_numbers_dates: ["Đọc số, ngày tháng và thứ trong tuần trong ví dụ tiếng Trung.", "Hỏi hoặc trả lời ngày diễn ra một hoạt động bằng mẫu câu trong bài."],
  lesson_zh_nationality_jobs: ["Nói quốc tịch và nghề nghiệp bằng câu khẳng định có 是.", "Hỏi và trả lời thông tin cá nhân trong hội thoại ngắn."],
  lesson_zh_restaurant_order: ["Gọi món và nêu sở thích ăn uống bằng cấu trúc trong bài.", "Hiểu câu hỏi đơn giản về món ăn, vị và lựa chọn của thực khách."],
  lesson_zh_weather_seasons: ["Nêu thời tiết hoặc mùa trong một câu tiếng Trung đơn giản.", "Dùng 太…了 để diễn đạt mức độ cao trong ví dụ bài học."],
  lesson_zh_tocfl_bus_directions: ["Đọc bảng chỉ dẫn xe buýt và tìm thông tin tuyến trong bối cảnh Đài Bắc.", "Dùng từ Phồn thể 公車站牌 và các từ chỉ lên hoặc xuống xe trong ngữ cảnh."],
  lesson_zh_tocfl_convenience_store: ["Hiểu từ 發票 khi thanh toán tại cửa hàng tiện lợi Đài Loan.", "Nhận biết yêu cầu cơ bản của nhân viên quầy trong tình huống mua hàng."],
  lesson_de_familie_berufe: ["Chia đúng động từ sein và haben ở các ngôi trong câu giới thiệu gia đình.", "Phân biệt danh từ nghề nghiệp nam và nữ với hậu tố -in."],
  lesson_de_freizeit_trennbare: ["Nhận diện và chia đúng các động từ tách thông dụng (aufstehen, einkaufen, anrufen, mitkommen).", "Đặt tiền tố tách ở vị trí cuối câu theo cấu trúc Satzklammer."],
  lesson_de_kleidung_einkaufen: ["Giao tiếp khi thử và mua quần áo trong cửa hàng thời trang tại Đức.", "Sử dụng đúng các động từ passen, gefallen và stehen đi kèm đại từ cách Dativ (mir, dir, Ihnen)."],
  lesson_de_reisen_bahnhof: ["Mua vé tàu một chiều hoặc khứ hồi và hỏi thông tin sân ga (Gleis) tại nhà ga Đức.", "Dùng chính xác giới từ mit cộng cách Dativ cho các phương tiện giao thông."],
  lesson_de_nachbarn_reflexiv: ["Hiểu các quy tắc cơ bản trong chung cư Đức như Hausordnung và Mülltrennung.", "Chia đúng đại từ phản thân (mich, dich, sich, uns, euch) với động từ phản thân."],
  lesson_de_medien_obwohl: ["Diễn đạt câu nhượng bộ tương phản bằng liên từ phụ thuộc obwohl và trạng từ trotzdem.", "Phân biệt vị trí động từ cuối câu sau obwohl với vị trí số 2 sau trotzdem."],
  lesson_de_b1_konjunktiv2: ["Đặt câu yêu cầu lịch sự trong công việc bằng Könnten Sie... và Hätten Sie...", "Đưa ra lời khuyên và giả định ở trình độ B1 với Konjunktiv II (wäre, hätte, würde + Infinitiv)."],
  lesson_de_b2_verhandlungen: ["Sử dụng các liên từ kép hai vế (sowohl... als auch, weder... noch, je... desto) trong đàm phán.", "Áp dụng đúng trật tự từ đảo ngữ ở mệnh đề thứ hai của cấu trúc je... desto."],
  lesson_zh_daily_schedule_hui: ["Nói giờ giấc (点, 分, 半) và sắp xếp trạng ngữ thời gian đứng trước động từ.", "Sử dụng động từ năng nguyện 会 (huì) để diễn tả kỹ năng học được và dự đoán."],
  lesson_zh_doctor_yinwei: ["Miêu tả triệu chứng cảm cúm, khám bệnh và lời khuyên nghỉ ngơi bằng tiếng Trung.", "Liên kết nguyên nhân và kết quả mạch lạc bằng cặp liên từ 因为...所以..."],
  lesson_zh_hsk3_travel_guo: ["Kể về trải nghiệm du lịch trong quá khứ bằng trợ từ động thái 过 (V + 过) và dạng phủ định 没 + V + 过.", "Phân biệt trợ từ chỉ trải nghiệm 过 với trợ từ duy trì trạng thái 着."],
  lesson_zh_tocfl_renting_house: ["Giao tiếp khi hỏi thuê phòng trọ (套房/雅房), tiền thuê, tiền cọc và điện nước tại Đài Loan.", "Dùng cấu trúc A 離 B 很近/很遠 để mô tả khoảng cách từ nhà trọ tới ga MRT hoặc trường học."],
};

export const SEED_LESSONS: Lesson[] = SEED_LESSONS_BASE.map((lesson) => {
  const objectives = LESSON_OBJECTIVES[lesson.id];
  if (lesson.isPublished && !objectives) {
    throw new Error(`Published lesson ${lesson.id} is missing learning objectives.`);
  }
  return { ...lesson, objectives };
});
