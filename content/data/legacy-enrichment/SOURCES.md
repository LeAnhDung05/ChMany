# Nguồn bản nháp tiếng Đức và tiếng Trung

Ngày đối chiếu 15/12/2026. Phạm vi là 8.995 dòng đang chờ trong `staging_vocabulary_records.json`. Hai tệp `de.jsonl` và `zh.jsonl` chỉ lưu đề xuất để biên tập. Trạng thái học viên, bản gốc, quyền khai thác và quyết định của biên tập viên được giữ riêng.

## Cách đọc

- `word` giữ chữ nhận dạng từ bản quét. `proposal` là từ đề xuất. Xem trang và dòng theo `id` trong kho gốc.
- `draft` có nghĩa tiếng Việt, phiên âm và ví dụ song ngữ để soát. `check_source` cũng đủ các trường này nhưng phải xác minh từ đề xuất với bản chụp. `unresolved` thiếu căn cứ xác định từ, nên chỉ lưu dấu vết bản gốc.
- `catalog_linked` có cùng từ, nghĩa, từ loại, cấp và mạo từ với mục tiếng Đức đã phát hành. 198 dòng liên kết đến 115 mã kho khác nhau. Chỉ dùng `catalogId` để đối chiếu, không tạo mục trùng. Nếu có mã kho nhưng trạng thái khác thì chưa đủ tiêu chí khớp.
- `flags` có thể gồm nhiều cảnh báo cùng lúc. Nhãn tiếng Việt nằm trong `src/lib/vocabulary/enrichment.ts`. Cờ `semantic` ưu tiên soát câu dịch có độ tương đồng thấp hoặc có phương án khác chênh lệch đáng kể. Điểm tương đồng không chứng minh một câu đúng hoặc sai.

## Ghi công và thay đổi

| Dữ liệu | Nguồn và điều khoản | Phần sử dụng |
| --- | --- | --- |
| Mã và bản quét | Kho gốc của dự án, tài liệu `src_doc_german_5555_a1_b1` và `src_doc_chinese_ctihsk_1_9` | Đối chiếu nội bộ. Chưa xác nhận quyền phát hành thương mại. |
| `catalog` | `published_vocabulary_seed.json` của dự án | Đối chiếu nghĩa, mạo từ, số nhiều, IPA và cặp câu theo mã kho. |
| `cvdict` | [CVDICT của Phong Phan](https://github.com/ph0ngp/CVDICT), dựa trên [CC-CEDICT](https://www.mdbg.net/chinese/dictionary?page=cc-cedict) và CEDICT © 1997, 1998 Paul Andrew Denisowski | Đã chọn nghĩa, rút gọn, sắp lại và đối chiếu cách đọc hoặc chữ phồn thể. Phần chuyển thể từ CVDICT tiếp tục theo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). |
| `referenceId` | [HSK University](https://hskuniversity.com), [HSK 3.0 word list](https://github.com/ayman-ezz/hsk-3.0-word-list), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Đối chiếu chữ, Pinyin và cấp theo GF 0025-2021. Danh sách có sử dụng [ivankra/hsk30](https://github.com/ivankra/hsk30). Giữ [thông báo MIT](NOTICE). |
| `exampleId` và dữ liệu HanziDrill | [hsk3-vocabulary của Yujay](https://hanzidrill.com/open-data), bản 2026.11.7, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Chọn câu tiếng Trung, chuẩn hóa Pinyin, tham khảo phồn thể và từ loại. Bản dịch tiếng Việt được bổ sung. Cấp trong đề cương thi 2025 có thể khác với chuẩn năm 2021. |
| Đối chiếu ban đầu | [HearMandarin HSK 3.0](https://hearmandarin.com/datasets/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Từ và phiên âm tham khảo ở hàng đợi trước. Bản nháp nghĩa tiếng Việt theo từ và cách đọc được dùng lại khi phù hợp. |

## Phương pháp và giới hạn

Các trường `meaningSource` và `exampleSource` chỉ nguồn riêng cho từng phần. `authored` là nội dung do AI soạn hoặc viết lại. Với ví dụ từ HanziDrill, `hanzidrill_t5` dùng EnViT5 để dịch từ câu tiếng Anh, `hanzidrill_m2m` dùng M2M100 để dịch trực tiếp từ tiếng Trung. `hanzidrill_edit` là bản dịch đã được AI hiệu đính. Đã dùng OpenCC và pypinyin hỗ trợ đối chiếu chữ và cách đọc, MiniLM đa ngữ hỗ trợ tìm câu cần soát. Tất cả bản dịch và điều chỉnh chữ vẫn cần người biên tập kiểm tra.

Chạy `python3 scripts/data-engine/audit_enrichment.py` từ thư mục dự án để đối chiếu mã, trường bắt buộc, ví dụ, ngôn ngữ, mục đã phát hành và xuất báo cáo vào `output/vocabulary`. Bộ kiểm tra không sửa bản gốc và không cấp trạng thái duyệt. Xem quy trình ở [tài liệu quản trị nguồn](../../../docs/CHMANY_CONTENT_PROVENANCE_AND_LICENSING.md).
