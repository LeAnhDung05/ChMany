# ChMany Content Import Guide & Operations Manual

**Author:** Antigravity Engineering Team  
**Scope:** Ingestion of Curriculum, Vocabulary, Lessons, and Assessments  
**Engine Implementation:** `src/services/content/content-import-engine.ts`  

---

## 1. Overview of the Import Engine

The ChMany Content Import Engine provides a safe, idempotent, and auditable pipeline to ingest large-scale educational content from either structured **JSON** or **CSV** formats into the platform repository.

### Key Operational Guarantees:
1. **Strict Idempotency**: Re-running the import with the exact same data produces **0 duplicate records**; existing identical items are recognized and marked as `unchanged`.
2. **No Unconfirmed Overwrites**: If an incoming record modifies an already existing entry, the import rejects the overwrite unless the editor explicitly enables `allowOverwrite: true`.
3. **No Auto-Publishing**: All imported curriculum rows default strictly to `pending_review` (or `draft`). Publication to student-facing courses requires explicit human SME approval.
4. **Pre-Import Quality Gate**: Payloads are evaluated by `ContentQualityValidator` before any database mutations are applied.

---

## 2. Supported Formats & File Specifications

### 2.1 Standardized Vocabulary CSV Format
CSV files must be UTF-8 encoded with a header line matching the following column schema:

```csv
Language,Level,Word,TranslationVi,Article,Plural,Pinyin,Traditional,Example,ExampleVi
de,A1,der Tisch,cái bàn,der,die Tische,,,Das ist ein Tisch.,Đó là một cái bàn.
de,A1,die Sprache,ngôn ngữ,die,die Sprachen,,,Ich spreche Deutsch.,Tôi nói tiếng Đức.
zh,1,朋友,bạn bè,,,,péngyou,朋友,我们是好朋友。,Chúng tôi là bạn tốt.
zh,1,爸爸,bố; ba,,,,bàba,爸爸,我爸爸是医生。,Bố tôi là bác sĩ.
```

#### Column Guidelines:
- `Language`: Either `de` (German) or `zh` (Chinese).
- `Level`: Level code (`A1`, `A2` for German; `1`, `2` for HSK; `1`, `2`, `Band A` for TOCFL).
- `Word`: The target word or phrase.
- `TranslationVi`: Accurate Vietnamese definition.
- `Article`: Mandatory for German nouns (`der`, `die`, `das`).
- `Plural`: Plural form for German nouns (or `-` if uncountable).
- `Pinyin`: Mandatory for Chinese words; must include tone marks (`ā, á, ǎ, à` or tone numbers `1–5`).
- `Traditional`: Traditional Chinese Hanzi variant (mandatory for TOCFL content).
- `Example`: Contextual sentence. If provided, `ExampleVi` must also be provided.

---

### 2.2 Canonical Curriculum JSON Format
For integrated courses, units, lessons, readings, dialogues, and exercises:

```json
{
  "version": "curriculum-v1.0",
  "courses": [
    {
      "id": "22000000-0000-4000-8000-000000000001",
      "languageCode": "de",
      "program": "cefr",
      "levelCode": "A1",
      "titleVi": "Tiếng Đức A1 · Giao tiếp đầu tiên",
      "descriptionVi": "Khóa học nền tảng...",
      "learningObjectivesVi": [
        "Chào hỏi và giới thiệu tên.",
        "Nhận biết trật tự động từ V2."
      ],
      "units": [
        {
          "id": "33000000-0000-4000-8000-000000000001",
          "titleVi": "Làm quen và trao đổi thông tin cá nhân",
          "lessons": [
            {
              "id": "44000000-0000-4000-8000-000000000001",
              "titleVi": "Tên, quê quán và ngôn ngữ",
              "estimatedMinutes": 25,
              "objectives": ["Giới thiệu tên.", "Hỏi quê quán."],
              "vocabulary": [...],
              "grammar": {...},
              "dialogue": {...},
              "reading": {...},
              "exercises": [...]
            }
          ]
        }
      ]
    }
  ]
}
```

---

## 3. Step-by-Step Import Workflow via Admin CMS

1. **Access the Import Modal**: Navigate to `/admin/vocabulary` and click **"Nhập Học Liệu"**.
2. **Supply Content Payload**:
   - Option A: Drag & drop a `.csv` or `.json` file.
   - Option B: Paste raw CSV/JSON directly into the payload text area.
   - Option C: Click *"Nạp mẫu thử nghiệm"* to test validation rules with sample German and Chinese records.
3. **Run Validation & Preview (`dryRun: true`)**:
   - Click **"Kiểm tra & Xem trước báo cáo"**.
   - The engine processes all rows without writing to the database.
   - Generates an `ImportReport` displaying:
     * **Total Processed**
     * **New**: Unique records ready for insertion.
     * **Updated**: Existing records with changes (requires overwrite flag).
     * **Unchanged**: Identical records already in database (safely ignored).
     * **Duplicates**: Multiple identical records in the uploaded file itself.
     * **Rejected**: Records violating technical validation (missing article, no Pinyin tones, missing translation).
4. **Review Issues & Set Overwrite Policy**:
   - Examine the itemized issue list.
   - If updates are intended, check the box **"Cho phép cập nhật đè lên các bản ghi từ vựng đã tồn tại"** (`allowOverwrite: true`).
5. **Execute Ingestion**:
   - Click **"Xác nhận nạp học liệu"**.
   - Records are committed to the repository with status `pending_review`.
   - An audit notification confirms the total imported rows.

---

## 4. Duplicate Detection & Remediation

The engine uses composite keys to detect duplicates:
- **Vocabulary**: `${languageCode}_${levelCode}_${word.toLowerCase().trim()}`
- **Course**: `${languageCode}_${program}_${levelCode}`
- **Lesson**: `${unitId}_${orderIndex}`

To scan existing repository assets for duplicates:
1. Navigate to `/admin/vocabulary`.
2. Click **"Phát hiện trùng"** in the top action bar.
3. A modal lists all duplicate groupings with their IDs and definitions, allowing one-click deletion of redundant records.

