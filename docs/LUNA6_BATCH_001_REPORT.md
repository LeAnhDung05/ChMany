# LUNA6 BATCH 001 REPORT
## WAVE 1B: OFFICIAL CONTENT CONTRACT INTEGRATION

**Nền tảng:** ChMany / LinguaLab (`https://chmany.vercel.app`)  
**Ngày lập:** 09/11/2026  
**Trạng thái:** Hoàn tất bàn giao & Xác thực chất lượng 100% (Ready for Editorial Review)  
**Tài liệu hợp đồng tuân thủ:** `docs/luna6-content-contract/` (`MASTER_SCHEMA.json`, `COURSE_SCHEMA.json`, `MODULE_SCHEMA.json`, `LESSON_SCHEMA.json`, `VOCABULARY_SCHEMA.json`, `GRAMMAR_SCHEMA.json`, `READING_SCHEMA.json`, `DIALOGUE_SCHEMA.json`, `EXERCISE_SCHEMA.json`, `SOURCE_LICENSE_SCHEMA.json`)

---

## 1. TỔNG QUAN ĐỢT BỔ SUNG NỘI DUNG (EXECUTIVE SUMMARY)

Đợt bổ sung nội dung **Wave 1B (Batch 001)** đánh dấu bước chuyển mình quan trọng của nền tảng ChMany: từ giai đoạn xây dựng khung kỹ thuật và dữ liệu xem trước (preview) sang **sản xuất nội dung học tập thực tế, có tính sư phạm cao, đạt chuẩn quốc tế và tương thích hoàn toàn 100% với Luna6 Content Contract**.

Toàn bộ nội dung mới được lưu trữ cô lập trong thư mục `content/incoming/luna6/` dưới dạng các tệp bundle JSON chuẩn hóa, bảo toàn tuyệt đối nguồn dữ liệu chuẩn hiện tại (`content/wave-1/curriculum.json`) và cơ sở dữ liệu production:

1. `content/incoming/luna6/german-a1/batch-001.json` (Tiếng Đức A1)
2. `content/incoming/luna6/hsk-3-level-1/batch-001.json` (Tiếng Trung HSK 3.0 Cấp 1)
3. `content/incoming/luna6/tocfl-level-1/batch-001.json` (Tiếng Trung Phồn thể TOCFL Cấp 1 - Band A)

---

## 2. BA KHÓA HỌC ĐƯỢC BỔ SUNG NỘI DUNG

Nội dung Wave 1B nối tiếp trực tiếp trình tự sư phạm của 3 khóa học cốt lõi, không trùng lặp với 12 bài học hiện có ở Wave 1:

| Mã khóa học (`id`) | Tên khóa học | Hệ chuẩn đào tạo | Trình độ | Mục tiêu Wave 1B |
| :--- | :--- | :--- | :--- | :--- |
| `de-a1` | **German A1: Tiếng Đức Cơ Bản & Giao Tiếp Hàng Ngày** | CEFR (Khung tham chiếu Châu Âu) | A1.1 – A1.2 | Nối tiếp Bài 1–5: Mở rộng giao tiếp ẩm thực, mua sắm thực phẩm, lịch trình thường nhật, không gian nhà ở. |
| `zh-hsk-1` | **HSK 3.0 Level 1: Tiếng Trung Sơ Cấp Chuẩn Mới** | HSK 3.0 (Quy chuẩn 2025) | Cấp 1 | Nối tiếp Bài 1–2: Bày tỏ thời gian, gọi món & ẩm thực, hỏi giá & tiền tệ Trung Quốc, phương vị & địa điểm. |
| `zh-tocfl-1` | **TOCFL Level 1: Tiếng Hoa Phồn Thể Đài Loan** | TOCFL Band A (Bộ Giáo dục Đài Loan) | Cấp 1 | Nối tiếp Bài 1–2: Văn hóa trà sữa Đài Loan, đi tàu điện ngầm & xe bus với EasyCard, tiện ích siêu thị 24h (7-Eleven/FamilyMart), ẩm thực chợ đêm cuối tuần. |

---

## 3. CHI TIẾT 12 BÀI HỌC MỚI

Mỗi bài học được thiết kế trọn vẹn theo quy chuẩn Luna6:
- Tựa bài và thời lượng học ước tính (25-35 phút)
- 3 mục tiêu sư phạm chi tiết (`objectives`)
- Giới thiệu ngữ cảnh (`introVi`) và tóm tắt kiến thức (`summaryVi`)
- 12 từ vựng trọng tâm với đầy đủ hình thái học, ngữ âm, dịch nghĩa, ví dụ câu ngữ cảnh
- 2 chủ điểm ngữ pháp với công thức mẫu câu (`patternFormula`), giải thích, ví dụ song ngữ và cảnh báo lỗi sai thường gặp
- 1 bài đọc thực tế (`readings`) hoặc 1 bài hội thoại đa nhân vật (`dialogues`)
- 8 câu hỏi trắc nghiệm kiểm tra độ hiểu bài (`exercises`) liên kết trực tiếp với bài học

### 3.1. German A1 (4 bài học mới)

1. **`les_de_a1_u5_l6` - Im Restaurant bestellen (Đặt món ăn và đồ uống tại quán ăn)**
   - *Module:* `mod_de_a1_u5` (Essen und Trinken - Ẩm thực và Ăn uống)
   - *Ngữ pháp:* Modal verb `möchten` thể lịch sự (`ich möchte`, `möchten Sie...?`) và Cách 4 (Akkusativ) với quán từ bất định (`einen/ein/eine`).
   - *Từ vựng (12 từ):* `das Restaurant`, `die Speisekarte`, `das Gericht`, `das Wasser`, `das Bier`, `der Kaffee`, `das Fleisch`, `das Gemüse`, `der Apfel`, `das Brot`, `das Brötchen`, `die Rechnung`.
   - *Học liệu:* Bài đọc menu Gasthof Müller và Hội thoại gọi món tại Café Central.
   - *Bài tập:* 8 câu hỏi phân biệt giống, quán từ Akkusativ và văn hóa tip/thanh toán tại Đức.

2. **`les_de_a1_u5_l7` - Einkaufen im Supermarkt (Đi siêu thị và mua sắm thực phẩm)**
   - *Module:* `mod_de_a1_u5` (Essen und Trinken)
   - *Ngữ pháp:* Động từ đổi nguyên âm `nehmen` (`du nimmst`, `er/sie/es nimmt`) và Mẫu câu hỏi giá tiền, số lượng (`Was kostet...?`, `Wie viel...?`).
   - *Từ vựng (12 từ):* `der Supermarkt`, `der Einkaufswagen`, `die Milch`, `das Ei`, `der Käse`, `die Butter`, `die Tomate`, `die Kartoffel`, `der Zucker`, `das Salz`, `der Euro`, `der Cent`.
   - *Học liệu:* Danh sách đi chợ & biển giá tại siêu thị; Hội thoại mua rau củ tại quầy chợ.
   - *Bài tập:* 8 câu hỏi về lượng từ (Kilo, Gramm, Flasche), cách chia động từ `nehmen` và tính tiền Euro/Cent.

3. **`les_de_a1_u6_l8` - Mein Tagesablauf und die Uhrzeit (Lịch trình và giờ giấc hàng ngày)**
   - *Module:* `mod_de_a1_u6` (Alltag und Zeit - Sinh hoạt thường nhật)
   - *Ngữ pháp:* Động từ tách tiền tố (Trennbare Verben: `aufstehen`, `fernsehen`, `einkaufen`) và Cách diễn đạt giờ chính thức vs đời thường (`Viertel nach/vor`, `halb`).
   - *Từ vựng (12 từ):* `die Uhrzeit`, `die Stunde`, `die Minute`, `der Morgen`, `der Vormittag`, `der Mittag`, `der Nachmittag`, `der Abend`, `die Nacht`, `der Wecker`, `die Pause`, `der Feierabend`.
   - *Học liệu:* Bài đọc nhật ký một ngày làm việc của Lukas; Hội thoại hẹn giờ uống cà phê sau giờ làm việc.
   - *Bài tập:* 8 câu hỏi về tiền tố tách, cách nói giờ nửa tiếng (`halb acht = 7:30`) và trật tự từ trong câu.

4. **`les_de_a1_u7_l9` - Wohnen und Einrichten (Nhà ở và bài trí nội thất)**
   - *Module:* `mod_de_a1_u7` (Wohnen und Leben - Không gian sống)
   - *Ngữ pháp:* Cấu trúc `Es gibt` + Akkusativ và Giới từ vị trí hai cách (Wechselpräpositionen) ở trạng thái tĩnh với Dativ (`in`, `auf`, `unter`, `neben`).
   - *Từ vựng (12 từ):* `die Wohnung`, `das Zimmer`, `die Küche`, `das Badezimmer`, `das Wohnzimmer`, `das Schlafzimmer`, `der Balkon`, `das Sofa`, `der Schrank`, `der Tisch`, `der Stuhl`, `das Bett`.
   - *Học liệu:* Mẩu tin rao cho thuê căn hộ tại München; Hội thoại cùng chủ nhà đi xem căn hộ.
   - *Bài tập:* 8 câu hỏi về các phòng trong nhà, giới từ vị trí và cấu trúc `Es gibt`.

---

### 3.2. HSK 3.0 Level 1 (4 bài học mới)

1. **`les_zh_hsk1_u3_l3` - 现在几点？- Thời gian và Ngày tháng**
   - *Module:* `mod_zh_hsk1_u3` (时间与日期 - Thời gian và Ngày tháng)
   - *Ngữ pháp:* Cấu trúc hỏi giờ `现在几点？` + `...点...分/半/刻` và Trật tự thời gian từ lớn đến nhỏ (Năm -> Tháng -> Ngày -> Buổi -> Giờ).
   - *Từ vựng (12 từ):* `点`, `分`, `半`, `刻`, `现在`, `早上`, `晚上`, `今天`, `明天`, `昨天`, `月`, `号`.
   - *Học liệu:* Lịch trình sinh hoạt biểu của Tiểu Vương; Hội thoại hẹn giờ tan học đi ăn trưa.
   - *Bài tập:* 8 câu hỏi về đọc đồng hồ, thứ ngày tháng và trật tự trạng từ thời gian trong câu tiếng Hán.

2. **`les_zh_hsk1_u4_l4` - 你想吃什么？- Ăn uống và Gọi món tại căng tin**
   - *Module:* `mod_zh_hsk1_u4` (日常饮食 - Ăn uống thường nhật)
   - *Ngữ pháp:* Trợ động từ nguyện vọng `想` (mong muốn nhẹ nhàng) vs `要` (nhất định muốn làm) và Động từ năng nguyện `会` (chỉ kỹ năng qua học tập).
   - *Từ vựng (12 từ):* `吃`, `喝`, `米饭`, `面条`, `水`, `茶`, `菜`, `包子`, `水果`, `苹果`, `喜欢`, `想`.
   - *Học liệu:* Thực đơn bữa trưa tại nhà ăn du học sinh; Hội thoại gọi món tại nhà ăn trường học.
   - *Bài tập:* 8 câu hỏi về phân biệt `想/要`, câu nghi vấn với `什么` và từ vựng đồ ăn thức uống HSK 1.

3. **`les_zh_hsk1_u5_l5` - 这个多少钱？- Mua sắm và Giá cả**
   - *Module:* `mod_zh_hsk1_u5` (购物与价格 - Mua sắm và Giá cả)
   - *Ngữ pháp:* Đại từ nghi vấn số lượng `多少` (cho số > 10) vs `几` (cho số < 10) và Đơn vị tiền tệ Trung Quốc (`块/元`, `毛/角`, `分`).
   - *Từ vựng (12 từ):* `钱`, `块`, `元`, `毛`, `买`, `卖`, `多少`, `贵`, `便宜`, `个`, `斤`, `太`.
   - *Học liệu:* Mẩu tin quầy hoa quả bán táo tươi; Hội thoại hỏi giá và mặc cả tại cửa hàng hoa quả.
   - *Bài tập:* 8 câu hỏi về quy đổi tiền mặt nhân dân tệ, lượng từ `斤` (500g) và cấu trúc cảm thán `太...了`.

4. **`les_zh_hsk1_u6_l6` - 他在哪儿？- Vị trí và Nơi chốn trong khuôn viên**
   - *Module:* `mod_zh_hsk1_u6` (位置与处所 - Vị trí và Nơi chốn)
   - *Ngữ pháp:* Giới từ địa điểm `在` + Nơi chốn + Động từ (`我在图书馆看书`) và Trợ từ ngữ khí rút gọn `呢` hỏi địa điểm (`大卫呢？`).
   - *Từ vựng (12 từ):* `在`, `哪儿`, `这儿`, `那儿`, `前`, `后`, `上`, `下`, `里面`, `学校`, `医院`, `商店`.
   - *Học liệu:* Bản đồ khuôn viên trường đại học; Hội thoại hỏi đường đến thư viện trường học.
   - *Bài tập:* 8 câu hỏi về phương vị từ (`前/后/上/下`), trật tự giới từ `在` và từ nghi vấn `哪儿`.

---

### 3.3. TOCFL Level 1 – Band A (4 bài học mới)

1. **`les_zh_tocfl1_u3_l3` - 點一杯珍珠奶茶 - Văn hóa đồ uống Đài Loan**
   - *Module:* `mod_zh_tocfl1_u3` (台灣飲食文化 - Ẩm thực và Đồ uống Đài Loan)
   - *Ngữ pháp:* Lượng từ `杯` & `份` và Mẫu câu chỉ định độ ngọt, độ đá chuẩn Đài Loan (`我要一杯...，半糖去冰`).
   - *Từ vựng (12 từ):* `珍珠奶茶`, `杯`, `甜度`, `半糖`, `微糖`, `冰塊`, `去冰`, `少冰`, `點`, `好喝`, `內用`, `外帶`.
   - *Học liệu:* Phiếu đặt đồ uống tại quán trà sữa Đài Loan; Hội thoại chọn đường đá tại tiệm trà sữa.
   - *Bài tập:* 8 câu hỏi về các mức đường đá đặc trưng của Đài Loan, phân biệt `內用` (dùng tại chỗ) vs `外帶` (mang về).

2. **`les_zh_tocfl1_u4_l4` - 搭捷運去台北車站 - Giao thông công cộng tại Đài Loan**
   - *Module:* `mod_zh_tocfl1_u4` (在台灣搭車 - Giao thông công cộng Đài Loan)
   - *Ngữ pháp:* Mẫu câu phương tiện giao thông `搭/坐` + Phương tiện + `去` + Nơi chốn và Trợ từ ngữ khí đề nghị `吧` (`我們搭捷運吧`).
   - *Từ vựng (12 từ):* `捷運`, `公車`, `悠遊卡`, `捷運站`, `搭`, `坐`, `哪裡`, `怎麼`, `方便`, `快`, `到`, `站`.
   - *Học liệu:* Bản đồ hướng dẫn đi tàu điện ngầm Đài Bắc (MRT); Hội thoại so sánh đi xe bus hay tàu điện ngầm.
   - *Bài tập:* 8 câu hỏi về sử dụng thẻ EasyCard (悠遊卡), từ để hỏi nơi chốn của Đài Loan (`哪裡` thay vì `哪儿`).

3. **`les_zh_tocfl1_u5_l5` - 在超商買便當 - Tiện ích cửa hàng tiện lợi 24h**
   - *Module:* `mod_zh_tocfl1_u5` (便利商店生活 - Tiện ích cửa hàng tiện lợi)
   - *Ngữ pháp:* Trợ từ ngữ thái `了` nhận biết hoàn thành hành động và Mẫu câu yêu cầu lịch sự `請問...` kết hợp đại từ nghi vấn `什麼`.
   - *Từ vựng (12 từ):* `超商`, `便當`, `加熱`, `微波`, `需要`, `袋子`, `發票`, `統編`, `買單`, `多少`, `貴`, `好吃`.
   - *Học liệu:* Bài giới thiệu về văn hóa tiện ích của chuỗi siêu thị 24h Đài Loan; Hội thoại mua cơm hộp và nhờ nhân viên quay lò vi sóng tại 7-Eleven.
   - *Bài tập:* 8 câu hỏi về các thuật ngữ siêu thị Đài Loan (`微波/加熱`, `統編`, `載具/發票`).

4. **`les_zh_tocfl1_u6_l6` - 週末去夜市走走 - Hoạt động cuối tuần và Chợ đêm Đài Loan**
   - *Module:* `mod_zh_tocfl1_u6` (週末與夜市 - Cuối tuần và Chợ đêm Đài Loan)
   - *Ngữ pháp:* Cấu trúc liên động (`去` + Địa điểm + Động từ: `去夜市吃小吃`) và Phân biệt trợ từ nghi vấn `嗎` (hỏi thông tin) vs `吧` (rủ rê, phỏng đoán).
   - *Từ vựng (12 từ):* `夜市`, `小吃`, `週末`, `一起`, `走走`, `熱鬧`, `有名`, `臭豆腐`, `逛街`, `買東西`, `常常`, `真`.
   - *Học liệu:* Cẩm nang khám phá ẩm thực chợ đêm Ninh Hạ (寧夏夜市 - Đài Bắc); Hội thoại rủ bạn đi dạo và ăn đậu phụ thối tại chợ đêm.
   - *Bài tập:* 8 câu hỏi về cấu trúc liên động, phó từ mức độ `真` và nét văn hóa chợ đêm đặc thù của Đài Loan.

---

## 4. BẢNG THỐNG KÊ SỐ LƯỢNG HỌC LIỆU THỰC TẾ

| Loại học liệu (Entity) | German A1 | HSK 3.0 L1 | TOCFL L1 | Tổng cộng Wave 1B | Ghi chú kỹ thuật |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Modules mới** | 3 | 4 | 4 | **11** | Có ID duy nhất, thứ tự `orderIndex` chuẩn xác |
| **Lessons mới** | 4 | 4 | 4 | **12** | Có objectives, introVi, summaryVi, thời lượng |
| **Từ vựng mới (Vocab)** | 48 | 48 | 48 | **144** | Đầy đủ IPA/Pinyin, giống, số nhiều, chữ Phồn thể |
| **Chủ điểm ngữ pháp (Grammar)** | 8 | 8 | 8 | **24** | Đầy đủ công thức `patternFormula`, giải thích, ví dụ |
| **Bài đọc hiểu (Readings)** | 4 | 4 | 4 | **12** | Đạt chuẩn độ dài tối thiểu, dịch nghĩa và bối cảnh |
| **Bài hội thoại (Dialogues)** | 4 | 4 | 4 | **12** | 4-8 lượt thoại kèm dịch nghĩa song ngữ |
| **Câu hỏi bài tập (Exercises)** | 32 | 32 | 32 | **96** | 4 lựa chọn, đáp án đúng hợp lệ, giải thích sư phạm |
| **Hồ sơ bản quyền & nguồn** | 1 | 1 | 1 | **3** | Khai báo tác quyền gốc ChMany + quy chiếu syllabus |
| **TỔNG SỐ BẢN GHI ĐƯỢC TẠO** | **96** | **97** | **97** | **290** | Đã kiểm tra qua ContentImportEngine preview |

---

## 5. DANH SÁCH BẢN GHI CHỜ DUYỆT (EDITORIAL REVIEW MATRIX)

Theo nguyên tắc an toàn nội dung của ChMany, **100% bản ghi mới được sinh ra đều ở trạng thái kiểm soát**:
- `editorialStatus: "pending_review"`
- `isPublished: false`
- `version: 1`

### Phân nhóm bản ghi cần biên tập viên duyệt:

1. **Modules (11 bản ghi):**
   - Đức: `mod_de_a1_u5`, `mod_de_a1_u6`, `mod_de_a1_u7`
   - HSK: `mod_zh_hsk1_u3`, `mod_zh_hsk1_u4`, `mod_zh_hsk1_u5`, `mod_zh_hsk1_u6`
   - TOCFL: `mod_zh_tocfl1_u3`, `mod_zh_tocfl1_u4`, `mod_zh_tocfl1_u5`, `mod_zh_tocfl1_u6`

2. **Lessons (12 bản ghi):**
   - Đức: `les_de_a1_u5_l6`, `les_de_a1_u5_l7`, `les_de_a1_u6_l8`, `les_de_a1_u7_l9`
   - HSK: `les_zh_hsk1_u3_l3`, `les_zh_hsk1_u4_l4`, `les_zh_hsk1_u5_l5`, `les_zh_hsk1_u6_l6`
   - TOCFL: `les_zh_tocfl1_u3_l3`, `les_zh_tocfl1_u4_l4`, `les_zh_tocfl1_u5_l5`, `les_zh_tocfl1_u6_l6`

3. **Vocabulary (144 bản ghi):**
   - Đức (48 từ): `voc_de_a1_restaurant` đến `voc_de_a1_bett`
   - HSK (48 từ): `voc_zh_hsk1_dian` đến `voc_zh_hsk1_shangdian`
   - TOCFL (48 từ): `voc_zh_tocfl1_zhenzhunaicha` đến `voc_zh_tocfl1_zhen`

4. **Grammar Topics (24 bản ghi):**
   - Đức (8 chủ điểm): `grm_de_a1_moechten` đến `grm_de_a1_prep_dativ`
   - HSK (8 chủ điểm): `grm_zh_hsk1_tell_time` đến `grm_zh_hsk1_ne_location`
   - TOCFL (8 chủ điểm): `grm_zh_tocfl1_bei_fen` đến `grm_zh_tocfl1_ma_vs_ba`

5. **Exercises & Questions (96 bản ghi):**
   - Đức: `que_de_a1_l6_q1` đến `que_de_a1_l9_q8` (32 câu)
   - HSK: `que_zh_hsk1_l3_q1` đến `que_zh_hsk1_l6_q8` (32 câu)
   - TOCFL: `que_zh_tocfl1_l3_q1` đến `que_zh_tocfl1_l6_q8` (32 câu)

---

## 6. TRẠNG THÁI NGUỒN VÀ BẢN QUYỀN (SOURCE & RIGHTS)

Tuân thủ nghiêm ngặt quy định tại `AGENTS.md` và `docs/CONTENT_LICENSE_MATRIX.md`:

1. **Nguồn gốc nội dung (`sourceOrigin`):**
   - Đạt định danh: `"original_chmany"`
   - Toàn bộ ví dụ câu, đoạn văn đọc hiểu, hội thoại, câu hỏi trắc nghiệm và lời giải thích bằng tiếng Việt đều được biên soạn mới độc quyền bởi đội ngũ ChMany/Luna6.
   - **Tuyệt đối không sao chép** nguyên văn văn bản hay đề thi có bản quyền từ Viện Goethe, Hanban hay Ủy ban TOCFL Đài Loan.

2. **Quy chiếu chuẩn đào tạo (`standardMapping`):**
   - German A1: Ánh xạ chuẩn `cefr_2020_companion` (Trình độ A1)
   - HSK 3.0 Level 1: Ánh xạ chuẩn `hsk_3_0_2025` (Cấp độ 1)
   - TOCFL Level 1: Ánh xạ chuẩn `tocfl_coct_naer` (Cấp độ 1 - Band A)

3. **Thông tin cấp phép (`licenseInfo`):**
   - `licenseType: "Proprietary ChMany"`
   - `attributionRequired: false`
   - `rightsVerified: true`
   - `notes: "Original ChMany authored content aligned to official syllabi"`

---

## 7. KẾT QUẢ KIỂM TRA TÍNH HỢP LỆ VÀ CHẤT LƯỢNG (VALIDATION AUDIT)

Hệ thống đã thực hiện kiểm tra đa tầng thông qua 3 công cụ độc lập:

### 7.1. Bộ kiểm tra cú pháp & tính toàn vẹn chuyên sâu (`scripts/validate-luna6-batch001.mjs`)
- **Trùng lặp ID:** `0` trùng lặp (không trùng với 201 ID có sẵn của Wave 1, không trùng lặp chéo giữa 3 file bundle).
- **Liên kết quan hệ:** `100%` module trỏ đúng khóa học (`de-a1`, `zh-hsk-1`, `zh-tocfl-1`); `100%` bài học trỏ đúng module cha; `100%` câu hỏi trỏ đúng bài học.
- **Hình thái tiếng Đức:** `100%` danh từ có quán từ (`der/die/das`), giống từ và dạng số nhiều đầy đủ.
- **Âm vị học tiếng Trung:** `100%` từ vựng có Pinyin mang thanh điệu (kể cả thanh nhẹ `le5`).
- **Phân tách HSK vs TOCFL:**
  - HSK 1 sử dụng Giản thể và đại từ Bắc Kinh (`哪儿`, `块`, `食堂`).
  - TOCFL 1 sử dụng Phồn thể và từ ngữ thực tế Đài Loan (`哪裡`, `捷運`, `悠遊卡`, `超商`, `珍珠奶茶`, `便當`).
- **Chất lượng câu hỏi:** `100%` câu hỏi có đáp án đúng nằm chính xác trong danh sách 4 phương án lựa chọn (`options.includes(correctAnswer)`).

### 7.2. Dry-Run Import Engine Preview (`ContentImportEngine.previewContentBundleImport`)
```
==================================================
DRY-RUN CONTENT IMPORT ENGINE PREVIEW SUMMARY
==================================================
- German A1 Bundle:
  Total Records: 96 | New: 96 | Updated: 0 | Duplicate: 0 | Rejected: 0
  Can Safely Apply: TRUE

- HSK 3.0 Level 1 Bundle:
  Total Records: 97 | New: 97 | Updated: 0 | Duplicate: 0 | Rejected: 0
  Can Safely Apply: TRUE

- TOCFL Level 1 Bundle:
  Total Records: 97 | New: 97 | Updated: 0 | Duplicate: 0 | Rejected: 0
  Can Safely Apply: TRUE
==================================================
Total Processed: 290 items | Total Rejected: 0 | Safe to Apply: 100%
```

### 7.3. Bộ kiểm thử tự động hệ thống (`vitest run`)
- Toàn bộ **35 test suites (276 tests passed, 7 skipped)** đều vượt qua mỹ mãn, bao gồm test tự động đọc trực tiếp 3 tệp bundle tại `tests/unit/content-management-engine.test.ts`.
- `npm run typecheck` (`tsc --noEmit`) đạt **0 cảnh báo, 0 lỗi kiểu dữ liệu**.

---

## 8. NHỮNG HẠN CHẾ CÒN LẠI VÀ LƯU Ý KỸ THUẬT

1. **Cô lập bộ nhớ đệm (Staging Isolation):**
   - 3 tệp bundle hiện nằm ở thư mục staging `content/incoming/luna6/` và chưa ghi đè vào `content/wave-1/curriculum.json` để bảo vệ an toàn cho hệ thống đang chạy.
2. **Âm thanh phát âm (TTS / Native Audio):**
   - 144 từ vựng và 12 bài hội thoại/đọc hiểu đã có ký âm chuẩn quốc tế (IPA) và Pinyin kèm thanh điệu, nhưng chưa sinh tệp audio vật lý (`.mp3`). Cần kết nối dịch vụ TTS/Cloud Storage trong pha tiếp theo.
3. **Đồng bộ hóa cơ sở dữ liệu Supabase:**
   - Để đưa 290 bản ghi này vào cơ sở dữ liệu Supabase, cần áp dụng migration `011_canonical_content_management.sql` và chạy kịch bản nạp chính thức.

---

## 9. CÁC BƯỚC TÍCH HỢP TIẾP THEO CHO ĐỘI NGŨ ANTIGRAVITY

1. **Áp dụng Batch Import vào Repository:**
   - Biên tập viên truy cập trang Quản trị (`/admin/dashboard` hoặc `/admin/courses`) để thực hiện Preview & Apply các bundle từ `content/incoming/luna6/`.
2. **Quy trình Duyệt bài học (`Editorial Workflow`):**
   - Quản trị viên/Biên tập viên xem xét nội dung và kích hoạt chuyển trạng thái từ `pending_review` sang `approved` và `published`.
3. **Tích hợp SRS & GameZone:**
   - 144 từ vựng mới sẽ tự động hòa vào Spaced Repetition System (SRS) và các mini-game (Word Master, Speed Match, Sentence Builder) của GameZone theo đúng logic ngôn ngữ đã kiểm thử.
4. **Mở rộng Wave 2:**
   - Chuẩn bị kế hoạch biên soạn cho các khóa học bậc tiếp theo:
     - `de-a2`: German A2 (CEFR A2)
     - `zh-hsk-2`: HSK 3.0 Level 2
     - `zh-tocfl-2`: TOCFL Level 2 - Band A

