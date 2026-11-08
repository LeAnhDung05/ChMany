-- ==============================================================================
-- ChMany Seed Data (Real Curriculum & Educational Records)
-- Nền tảng học thông minh tiếng Đức (CEFR A1-C2) & tiếng Trung (HSK 1-9, TOCFL 1-6)
-- ==============================================================================

-- 1. Languages
INSERT INTO languages (code, name_vi, name_en, name_native, is_active, icon_url)
VALUES 
  ('de', 'Tiếng Đức', 'German', 'Deutsch', true, '/icons/de.svg'),
  ('zh', 'Tiếng Trung', 'Chinese', '中文', true, '/icons/zh.svg')
ON CONFLICT (code) DO UPDATE SET 
  name_vi = EXCLUDED.name_vi,
  name_native = EXCLUDED.name_native;

-- 2. Learning Frameworks
INSERT INTO learning_frameworks (id, language_code, title, description_vi)
VALUES
  ('cefr', 'de', 'Khung tham chiếu Châu Âu (CEFR)', 'Chuẩn quốc tế đánh giá năng lực ngôn ngữ từ A1 đến C2'),
  ('goethe', 'de', 'Kỳ thi Goethe-Zertifikat', 'Hệ thống chứng chỉ tiếng Đức chính thức của Viện Goethe'),
  ('telc', 'de', 'Kỳ thi telc Deutsch', 'Chứng chỉ tiêu chuẩn châu Âu cho du học nghề và định cư'),
  ('hsk', 'zh', 'Kỳ thi Hán ngữ (HSK 3.0)', 'Hệ thống đánh giá năng lực tiếng Hán tiêu chuẩn của Trung Quốc'),
  ('tocfl', 'zh', 'Kỳ thi Hoa ngữ (TOCFL)', 'Hệ thống đánh giá năng lực tiếng Hoa của Đài Loan')
ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, description_vi = EXCLUDED.description_vi;

-- 3. Proficiency Levels
INSERT INTO proficiency_levels (id, framework_id, level_code, title_vi, description_vi, order_index, estimated_study_hours)
VALUES
  -- German CEFR
  ('de_a1', 'cefr', 'A1', 'Cấp độ A1 - Nhập môn', 'Giao tiếp hàng ngày, chào hỏi, tự giới thiệu và mua sắm cơ bản', 1, 80),
  ('de_a2', 'cefr', 'A2', 'Cấp độ A2 - Sơ cấp', 'Mô tả công việc, nhà cửa, sức khỏe, quá khứ Perfekt', 2, 120),
  ('de_b1', 'cefr', 'B1', 'Cấp độ B1 - Trung cấp', 'Diễn đạt mục tiêu cá nhân, phỏng vấn du học nghề (Ausbildung)', 3, 180),
  ('de_b2', 'cefr', 'B2', 'Cấp độ B2 - Trung cao cấp', 'Thảo luận học thuật, công việc chuyên môn tại Đức', 4, 240),
  ('de_c1', 'cefr', 'C1', 'Cấp độ C1 - Cao cấp', 'Sử dụng linh hoạt cho nghiên cứu và đại học', 5, 300),
  ('de_c2', 'cefr', 'C2', 'Cấp độ C2 - Thành thạo', 'Thành thạo như người bản xứ', 6, 350),
  -- Chinese HSK & TOCFL
  ('zh_hsk1', 'hsk', 'HSK 1', 'Cấp độ HSK 1 - Nhập môn', 'Hệ thống Pinyin, 150 chữ Hán cốt lõi, chào hỏi cơ bản', 1, 60),
  ('zh_hsk2', 'hsk', 'HSK 2', 'Cấp độ HSK 2 - Sơ cấp', 'Nắm vững 300 từ vựng, câu chữ 比, liên từ đời sống', 2, 100),
  ('zh_hsk3', 'hsk', 'HSK 3', 'Cấp độ HSK 3 - Trung cấp', 'Giao tiếp tự tin trong học tập, công việc và du lịch', 3, 150),
  ('zh_hsk4', 'hsk', 'HSK 4', 'Cấp độ HSK 4 - Trung cao cấp', 'Thuyết trình các chủ đề văn hóa, xã hội và công việc', 4, 200),
  ('zh_tocfl_band_a', 'tocfl', 'Band A', 'TOCFL Band A (Cấp 1-2)', 'Hoa ngữ thực hành, sinh hoạt và du lịch Đài Loan', 1, 120),
  ('zh_tocfl_band_b', 'tocfl', 'Band B', 'TOCFL Band B (Cấp 3-4)', 'Hoa ngữ học thuật và làm việc tại các trường đại học Đài Loan', 2, 220)
ON CONFLICT (id) DO UPDATE SET title_vi = EXCLUDED.title_vi, estimated_study_hours = EXCLUDED.estimated_study_hours;

-- 4. Initial Profiles
INSERT INTO profiles (id, email, full_name, preferred_locale, preferred_chinese_script, timezone)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'admin@chmany.edu.vn', 'Tổng Quản Trị Viên ChMany', 'vi-VN', 'simplified', 'Asia/Ho_Chi_Minh'),
  ('00000000-0000-0000-0000-000000000002', 'student@chmany.edu.vn', 'Nguyễn Văn Đức (Học Viên Demo)', 'vi-VN', 'simplified', 'Asia/Ho_Chi_Minh')
ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name;

-- 5. User Roles
INSERT INTO user_roles (user_id, role)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'super_admin'),
  ('00000000-0000-0000-0000-000000000001', 'admin'),
  ('00000000-0000-0000-0000-000000000002', 'student')
ON CONFLICT (user_id, role) DO NOTHING;

-- 6. Initial User Enrollments
INSERT INTO user_language_enrollments (user_id, language_code, target_framework, target_level, learning_goal)
VALUES
  ('00000000-0000-0000-0000-000000000002', 'de', 'cefr', 'A1', 'Du học nghề điều dưỡng CHLB Đức'),
  ('00000000-0000-0000-0000-000000000002', 'zh', 'hsk', 'HSK 1', 'Thi chứng chỉ HSK phục vụ công việc xuất nhập khẩu')
ON CONFLICT (user_id, language_code) DO NOTHING;

-- 7. Courses
INSERT INTO courses (id, level_id, title_vi, description_vi, order_index, is_published)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'de_a1', 'Tiếng Đức A1.1 Toàn Diện: Khởi Đầu Vững Chắc', 'Khóa học nhập môn từ phát âm bảng chữ cái, mạo từ der/die/das đến hội thoại giao tiếp', 1, true),
  ('11111111-1111-1111-1111-111111111112', 'de_a2', 'Tiếng Đức A2: Đời Sống, Nhà Cửa & Thì Quá Khứ', 'Luyện phản xạ giao tiếp tự tin trong cuộc sống hàng ngày tại Đức', 2, true),
  ('11111111-1111-1111-1111-111111111113', 'zh_hsk1', 'Tiếng Trung HSK 1: Pinyin & 150 Chữ Hán Cốt Lõi', 'Học bảng chữ cái Pinyin chuẩn Bắc Kinh, thanh điệu 1-4 và 150 từ vựng then chốt', 1, true),
  ('11111111-1111-1111-1111-111111111114', 'zh_hsk2', 'Tiếng Trung HSK 2: Giao Tiếp Sơ Cấp & Ngữ Pháp Thực Hành', 'Chinh phục 300 từ vựng và cấu trúc ngữ pháp câu chữ 比, liên từ vì...nên', 2, true),
  ('11111111-1111-1111-1111-111111111115', 'zh_tocfl_band_a', 'Tiếng Trung Phồn Thể TOCFL Band A: Du Học Đài Loan', 'Giáo trình chuẩn Hoa ngữ thực hành, phát âm chuẩn Đài Loan kèm chữ Phồn thể', 1, true)
ON CONFLICT (id) DO UPDATE SET title_vi = EXCLUDED.title_vi;

-- 8. Course Units
INSERT INTO course_units (id, course_id, title_vi, order_index)
VALUES
  ('22222222-2222-2222-2222-222222222221', '11111111-1111-1111-1111-111111111111', 'Chương 1: Chào hỏi & Làm quen (Begrüßung und Kennenlernen)', 1),
  ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'Chương 2: Mua sắm & Ăn uống (Essen und Trinken)', 2),
  ('22222222-2222-2222-2222-222222222223', '11111111-1111-1111-1111-111111111113', 'Chương 1: Pinyin, Thanh điệu & Chào hỏi cơ bản (你好)', 1),
  ('22222222-2222-2222-2222-222222222224', '11111111-1111-1111-1111-111111111113', 'Chương 2: Gia đình & Con số (家庭与数字)', 2)
ON CONFLICT (id) DO UPDATE SET title_vi = EXCLUDED.title_vi;

-- 9. Lessons
INSERT INTO lessons (id, unit_id, title_vi, estimated_minutes, order_index, is_published)
VALUES
  ('33333333-3333-3333-3333-333333333331', '22222222-2222-2222-2222-222222222221', 'Bài 1: Hallo! Wie geht''s? (Chào hỏi & Hỏi thăm sức khỏe)', 25, 1, true),
  ('33333333-3333-3333-3333-333333333332', '22222222-2222-2222-2222-222222222221', 'Bài 2: Woher kommst du? (Quê quán & Quốc tịch)', 25, 2, true),
  ('33333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222223', 'Bài 1: Bảng Chữ Cái Pinyin & 4 Thanh Điệu Chuẩn Bắc Kinh', 30, 1, true),
  ('33333333-3333-3333-3333-333333333334', '22222222-2222-2222-2222-222222222223', 'Bài 2: Bạn Là Người Nước Nào? (你是哪国人？)', 30, 2, true)
ON CONFLICT (id) DO UPDATE SET title_vi = EXCLUDED.title_vi;

-- 10. Sample Core Vocabulary Items
INSERT INTO vocabulary_items (id, language_code, level_code, word, translation_vi, translation_en, part_of_speech, topic, de_article, de_plural, zh_simplified, zh_traditional, zh_pinyin, example_sentence, example_translation_vi)
VALUES
  ('44444444-4444-4444-4444-444444444441', 'de', 'A1', 'Tisch', 'cái bàn', 'table', 'noun', 'Đồ vật gia đình', 'der', 'die Tische', null, null, null, 'Der Tisch ist sehr groß und modern.', 'Chiếc bàn rất lớn và hiện đại.'),
  ('44444444-4444-4444-4444-444444444442', 'de', 'A1', 'Lampe', 'cây đèn', 'lamp', 'noun', 'Đồ vật gia đình', 'die', 'die Lampen', null, null, null, 'Die Lampe steht auf dem Tisch.', 'Cây đèn nằm ở trên bàn.'),
  ('44444444-4444-4444-4444-444444444443', 'de', 'A1', 'Buch', 'cuốn sách', 'book', 'noun', 'Học tập', 'das', 'die Bücher', null, null, null, 'Das Buch ist sehr interessant.', 'Cuốn sách rất thú vị.'),
  ('44444444-4444-4444-4444-444444444444', 'zh', 'HSK 1', '苹果', 'quả táo', 'apple', 'noun', 'Hoa quả & Mua sắm', null, null, '苹果', '蘋果', 'píngguǒ', '我想买三斤苹果。(Wǒ xiǎng mǎi sān jīn píngguǒ.)', 'Tôi muốn mua 3 cân táo.'),
  ('44444444-4444-4444-4444-444444444445', 'zh', 'HSK 1', '医生', 'bác sĩ', 'doctor', 'noun', 'Nghề nghiệp', null, null, '医生', '醫生', 'yīshēng', '我爸爸是医院的医生。(Wǒ bàba shì yīyuàn de yīshēng.)', 'Bố tôi là bác sĩ của bệnh viện.')
ON CONFLICT (id) DO UPDATE SET word = EXCLUDED.word, translation_vi = EXCLUDED.translation_vi;

-- 11. Core Grammar Topics
INSERT INTO grammar_topics (id, language_code, level_code, title_vi, summary_vi, rule_explanation_vi, examples, exceptions_vi, order_index)
VALUES
  (
    '55555555-5555-5555-5555-555555555551',
    'de',
    'A1',
    'Quán từ xác định, bất định & phủ định (Artikel im Nominativ)',
    'Cách phân biệt der, die, das và dạng phủ định kein/keine trong tiếng Đức.',
    'Trong tiếng Đức, mọi danh từ đều có giống ngữ pháp: Đực (maskulin: der), Cái (feminin: die), Trung (neutral: das). Ở dạng bất định dùng ein/eine/ein. Phủ định danh từ dùng kein/keine/kein.',
    '[{"source": "Das ist ein Tisch. Der Tisch ist alt.", "translationVi": "Đây là một cái bàn. Chiếc bàn này cũ."}, {"source": "Das ist kein Buch.", "translationVi": "Đây không phải là một cuốn sách."}]'::jsonb,
    'Chú ý: Danh từ số nhiều không có quán từ bất định (ein), chỉ dùng quán từ xác định die hoặc số lượng.',
    1
  ),
  (
    '55555555-5555-5555-5555-555555555552',
    'zh',
    'HSK 1',
    'Cấu trúc câu chữ 是 (Câu phán đoán A 是 B)',
    'Cách dùng động từ 是 để liên kết chủ ngữ và bổ ngữ biểu thị quan hệ đồng nhất.',
    'Cấu trúc khẳng định: [Chủ ngữ] + 是 + [Danh từ/Cụm danh từ]. Cấu trúc phủ định dùng 不是 (bù shì). Câu hỏi đuôi dùng 吗 (ma).',
    '[{"source": "我是越南人。(Wǒ shì Yuènán rén.)", "translationVi": "Tôi là người Việt Nam."}, {"source": "他不是老师，他是学生。(Tā bù shì lǎoshī, tā shì xuésheng.)", "translationVi": "Anh ấy không phải là giáo viên, anh ấy là học sinh."}]'::jsonb,
    'Phó từ 也 (yě - cũng) và 都 (dōu - đều) luôn phải đứng TRƯỚC 是, không bao giờ đứng sau 是.',
    1
  )
ON CONFLICT (id) DO UPDATE SET title_vi = EXCLUDED.title_vi;

-- 12. Mock Examinations
INSERT INTO examinations (id, language_code, exam_framework, level_code, title, description_vi, duration_minutes, passing_score, total_score, is_published)
VALUES
  (
    '66666666-6666-6666-6666-666666666661',
    'de',
    'goethe',
    'A1',
    'Đề Thi Thử Goethe-Zertifikat A1 (Start Deutsch 1)',
    'Đề thi mô phỏng chuẩn định dạng Viện Goethe gồm 2 kỹ năng: Nghe hiểu (Hören) và Đọc hiểu (Lesen)',
    45,
    60.00,
    100.00,
    true
  ),
  (
    '66666666-6666-6666-6666-666666666662',
    'zh',
    'hsk',
    'HSK 1',
    'Đề Thi Thử Chuẩn HSK 1 (Hán Ngữ Nhập Môn)',
    'Bài thi mô phỏng định dạng Hanban/CLEC gồm phần Nghe hiểu (听力) và Đọc hiểu (阅读)',
    40,
    120.00,
    200.00,
    true
  )
ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, duration_minutes = EXCLUDED.duration_minutes;

-- 13. Examination Sections
INSERT INTO examination_sections (id, examination_id, title_vi, skill, duration_minutes, section_order, weight_percentage)
VALUES
  ('77777777-7777-7777-7777-777777777771', '66666666-6666-6666-6666-666666666661', 'Phần 1: Nghe hiểu (Hören)', 'listening', 20, 1, 50.0),
  ('77777777-7777-7777-7777-777777777772', '66666666-6666-6666-6666-666666666661', 'Phần 2: Đọc hiểu (Lesen)', 'reading', 25, 2, 50.0),
  ('77777777-7777-7777-7777-777777777773', '66666666-6666-6666-6666-666666666662', 'Phần 1: Nghe hiểu (听力)', 'listening', 15, 1, 50.0),
  ('77777777-7777-7777-7777-777777777774', '66666666-6666-6666-6666-666666666662', 'Phần 2: Đọc hiểu (阅读)', 'reading', 25, 2, 50.0)
ON CONFLICT (id) DO UPDATE SET title_vi = EXCLUDED.title_vi;

-- 14. Question Bank Items
INSERT INTO question_bank (id, language_code, level_code, skill, question_type, difficulty, prompt_vi, options, correct_answer, explanation_vi, default_points)
VALUES
  (
    '88888888-8888-8888-8888-888888888881',
    'de',
    'A1',
    'grammar',
    'single_choice',
    'easy',
    'Chọn mạo từ xác định đúng ở cách Danh cách (Nominativ): "___ Tisch ist sehr groß."',
    '["Der", "Die", "Das", "Den"]'::jsonb,
    '"Der"'::jsonb,
    'Danh từ Tisch (cái bàn) có giống đực (maskulin), trong cách Danh cách Nominativ mạo từ xác định là "Der".',
    10.0
  ),
  (
    '88888888-8888-8888-8888-888888888882',
    'de',
    'A1',
    'grammar',
    'single_choice',
    'easy',
    'Điền dạng động từ chia ở ngôi "er": "Er ___ aus Vietnam."',
    '["komme", "kommst", "kommt", "kommen"]'::jsonb,
    '"kommt"'::jsonb,
    'Động từ kommen ở ngôi thứ 3 số ít "er" chia đuôi "-t" -> "er kommt".',
    10.0
  ),
  (
    '88888888-8888-8888-8888-888888888883',
    'zh',
    'HSK 1',
    'grammar',
    'single_choice',
    'easy',
    'Chọn từ thích hợp điền vào chỗ trống: "我是越南人，他 ___ 是越南人。"',
    '["也", "都", "很", "不"]'::jsonb,
    '"也"'::jsonb,
    'Phó từ "也" (yě) có nghĩa là "cũng", đặt trước động từ 是 để diễn đạt "anh ấy CŨNG là người Việt Nam".',
    10.0
  ),
  (
    '88888888-8888-8888-8888-888888888884',
    'zh',
    'HSK 1',
    'reading',
    'single_choice',
    'easy',
    'Chọn Pinyin đúng cho chữ Hán: "学校"',
    '["xuéxiào", "xuéxí", "tóngxué", "lǎoshī"]'::jsonb,
    '"xuéxiào"'::jsonb,
    'Chữ "学校" có phiên âm Pinyin chuẩn là "xuéxiào" (trường học).',
    10.0
  )
ON CONFLICT (id) DO UPDATE SET prompt_vi = EXCLUDED.prompt_vi, explanation_vi = EXCLUDED.explanation_vi;

-- 15. Link Questions to Examination Sections
INSERT INTO examination_questions (id, section_id, question_id, order_index, points)
VALUES
  ('99999999-9999-9999-9999-999999999991', '77777777-7777-7777-7777-777777777772', '88888888-8888-8888-8888-888888888881', 1, 10.0),
  ('99999999-9999-9999-9999-999999999992', '77777777-7777-7777-7777-777777777772', '88888888-8888-8888-8888-888888888882', 2, 10.0),
  ('99999999-9999-9999-9999-999999999993', '77777777-7777-7777-7777-777777777774', '88888888-8888-8888-8888-888888888883', 1, 10.0),
  ('99999999-9999-9999-9999-999999999994', '77777777-7777-7777-7777-777777777774', '88888888-8888-8888-8888-888888888884', 2, 10.0)
ON CONFLICT (id) DO UPDATE SET points = EXCLUDED.points;

