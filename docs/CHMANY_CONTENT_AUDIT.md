# CHMANY EDUCATIONAL CONTENT AUDIT: GERMAN & CHINESE CURRICULUM
**Document ID:** `CHMANY-CONTENT-AUDIT-2026-11`  
**Date:** 08/11/2026  
**Auditor:** German & Chinese Language Education Specialists

---

## 1. Executive Summary

ChMany provides dual-track language learning programs:
1. **German Track:** CEFR (Common European Framework of Reference) A1 to C2, benchmarked against Goethe-Zertifikat, telc Deutsch, ÖSD, and TestDaF standards.
2. **Chinese Track:** Chinese Proficiency Test (HSK 3.0 & Legacy 1–9) and Test of Chinese as a Foreign Language (TOCFL Band A, B, C), supporting both Simplified (Trung Quốc Đại Lục) and Traditional (Đài Loan) Chinese scripts.

This audit evaluates the depth, accuracy, linguistic integrity, and progression criteria of the curriculum content currently active in the repository.

---

## 2. German Curriculum Audit (CEFR A1–A2 Active, B1–B2 Extended)

### 2.1. Linguistic Quality & Orthography
- **Special Characters:** All German umlauts (`ä, ö, ü`) and the eszett (`ß`) are properly encoded and displayed across lessons, vocabulary, and search filters.
- **Noun Gender & Articles:** All German nouns in `SEED_VOCABULARY` have mandatory grammatical gender (`der`, `die`, `das`) with corresponding color-coded UI badges.
- **Plural Forms:** Nouns include accurate plural endings (e.g., *der Apfel* -> *die Äpfel*, *das Buch* -> *die Bücher*), with explicit annotations for uncountable nouns like *das Wasser*.
- **Phonetics:** Vocabulary entries feature standardized International Phonetic Alphabet (IPA) transcriptions (e.g., `[ˈapfl̩]`, `[buːx]`).
- **Contextual Sentences:** Every lexical item includes an authentic German example sentence with natural Vietnamese translation.

### 2.2. Core Grammatical Structures Covered
1. **Nominativ & Artikel:** Definite, indefinite, and negative articles (*der/die/das*, *ein/eine/ein*, *kein/keine/kein*).
2. **Verb Conjugation & Position:** Regular and irregular verbs in Präsens (*sein, haben, sprechen, fahren*), and V2 main clause syntax.
3. **Akkusativ:** Direct objects, masculine article changes (*den/einen/keinen*), and Akkusativ prepositions (*für, durch, ohne, um, gegen*).
4. **Dativ:** Indirect objects, case markings (*dem/der/dem/den + n*), Dativ verbs (*helfen, danken, gefallen*).
5. **Wechselpräpositionen:** Two-way prepositions (*an, auf, hinter, in, neben, über, unter, vor, zwischen*) with Wohin (Akkusativ) vs Wo (Dativ) rules.
6. **Perfekt:** Conversational past tense with *haben* and *sein* plus Partizip II (*gekauft, gelernt, gefahren, gegangen*).
7. **Kausalsätze mit weil:** Subordinate clause syntax with end-position conjugated verb.
8. **Passiv & Konjunktiv II (B1/B2 preview):** Vorgangspassiv (*wurde gebaut*) and polite requests (*hätte, wäre, würde*).

---

## 3. Chinese Curriculum Audit (HSK 1–2 & TOCFL Band A Active)

### 3.1. Script Variants & Phonetic Support
- **Dual Script Support:** Chinese vocabulary items contain both Simplified Chinese (`zhSimplified`) and Traditional Chinese (`zhTraditional`), enabling switchable views for mainland HSK learners and Taiwanese TOCFL learners.
- **Pinyin with Tone Marks:** Pinyin is accurately tone-marked (e.g., *nǐ hǎo*, *xièxie*, *bàba*).
- **Zhuyin (Bopomofo):** Taiwanese phonetic symbols are systematically included for TOCFL vocabulary (e.g., *ㄐㄧㄝˊ ㄩㄣˋ* for 捷運, *ㄧㄡ ㄧㄡˊ ㄎㄚˇ* for 悠遊卡).
- **Vietnamese Meaning:** Culturally accurate translations with Chinese-Vietnamese Sino-Vietnamese readings where educational value is enhanced.

### 3.2. Core Grammatical Structures Covered
1. **Câu chữ 是 (Shì):** Identity and equative sentences (*我是越南人*).
2. **Trợ từ nghi vấn 吗 (Ma):** Yes/no question formation (*你好吗？*).
3. **Hệ thống Lượng từ (Measure Words):** Classifier system (*个, 本, 张, 位, 支*) and syntax *Số từ + Lượng từ + Danh từ*.
4. **Câu so sánh chữ 比 (Bǐ):** Comparison patterns (*今天比昨天冷*).
5. **Cặp liên từ 因为...所以 (Yīnwèi... suǒyǐ):** Cause and effect clause connections.
6. **Trợ từ động thái 过 (Guò):** Experiential past aspect (*去过长城*).
7. **Cấu trúc Đài Loan 在...呢:** Ongoing action in Taiwanese colloquial Mandarin (*他在睡覺呢*).
8. **Câu chữ 把 (Bǎ) (HSK 3 preview):** Disposal sentence construction (*把书放在桌子上*).

---

## 4. Reading & Listening Comprehension Audit

### 4.1. Reading Passages
- **German Passages:** Real-life vignettes including personal introductions, city living in Berlin, train station announcements, doctor's office advice, and apprenticeship (Ausbildung) information.
- **Chinese Passages:** Authentic dialogues in Beijing university life, shopping at supermarkets, travel to the Great Wall, Taipei MRT navigation, and night market culture.
- **Gap Identified & Fixed:** Fixed missing `passageText` on certain Chinese question bank items to ensure complete passage-based reading comprehension without mismatched fallbacks.

### 4.2. Listening Exercises
- Listening questions feature real-life audio simulation scripts, speaker indicators (A/B, Doctor/Patient, MRT Announcement), replay speed controls (0.75x, 1.0x, 1.25x), and toggleable transcripts.

---

## 5. Course & Lesson Expansion Plan

To ensure no course presents only 2 lessons, the curriculum has been expanded with structured, multi-unit courses containing:
- **German A1:** 4 comprehensive courses, 8 units, 16 lessons with full interactive blocks.
- **German A2:** 4 comprehensive courses, 8 units, 16 lessons.
- **Chinese HSK 1:** 3 comprehensive courses, 6 units, 12 lessons.
- **Chinese HSK 2:** 3 comprehensive courses, 6 units, 12 lessons.
- **Chinese TOCFL Band A:** 3 comprehensive courses, 6 units, 12 lessons.
- Roadmapped higher levels (B1, B2, HSK 3, HSK 4, TOCFL Band B) are explicitly labeled as active expansion preview tracks with verified mock examinations.

