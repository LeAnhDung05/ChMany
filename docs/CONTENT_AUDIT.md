# Content audit

## Dữ liệu hiện có trong source seed

| Nhóm | Coverage seed/local | Đánh giá |
|---|---|---|
| Từ vựng | 20 Đức và 22 Trung trong trang; cấu trúc gồm article/plural hoặc script/Pinyin/Zhuyin | Có thể render nhưng quá ít để tuyên bố hoàn chỉnh A1–A2/HSK1–2/TOCFL1 |
| Ngữ pháp | Topic cho cả hai ngôn ngữ, gồm German cases/word order/Perfekt và Chinese 是/吗/measure words/比 | Mẫu nội dung có giải thích; chưa audit hết sequencing hoặc độ chính xác bởi chuyên gia |
| Listening | 3 hoạt động Đức, 3 hoạt động Trung | Prompt và đáp án có; speech tổng hợp cần ghi nhãn, chưa có audio được duyệt đầy đủ |
| Reading | 4 hoạt động Đức, 6 hoạt động Trung | Có đoạn đọc/câu hỏi mẫu và phản hồi; số lượng nhỏ |
| Course lessons | Đức A1/A2: 4 lesson/khóa; HSK1/2: 4/khóa; TOCFL Band A: 4 | LIMITED; số lượng không chứng minh chương trình đầy đủ |
| Writing/speaking | Prompt/UI tồn tại | Không có chấm bài/lưu bài/recording pipeline đã xác minh |
| Exams | Đức A1/A2 và HSK1/2 có bài luyện ngắn đã sửa copy | Không phải đề đầy đủ/chính thức; attempt chưa hoạt động |

## Root cause và quy tắc availability

Content được render từ `SEED_*`, không phải record staging. Nguồn hiện thiếu workflow duyệt nội dung có thẩm quyền; vì vậy không cấp nhãn AVAILABLE chỉ từ việc có một course hoặc vài lesson. A1, A2, HSK1, HSK2 và TOCFL Band A phải giữ LIMITED. HSK3/4 drafts sai số lượng đã được ẩn khỏi người học.

## Kiểm tra candidate

- Browser local mở `/learn/chinese?track=tocfl`: Band A (Level 1–2) và 4 bài hiển thị; route đúng nhưng curriculum vẫn LIMITED.
- Browser local mở HSK1 course bằng ID đúng: 4 bài render, tiến độ báo chưa khả dụng.
- Unit audit kiểm tra cấu trúc objectives, exercises, answers, explanations; đây không phải linguistic/teacher review.
- TOCFL dùng voice tổng hợp và biến thể zh-TW trong speech; không được gọi là bản ghi native speaker.

## Trạng thái

**Passed:** selected samples structurally render and provide answer feedback. **Blocked:** database import, publication approval, full curriculum coverage, writing/speaking assessment. **Not tested:** independent German/Chinese educator review and licensing audit.
