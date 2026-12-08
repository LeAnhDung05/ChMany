# ChMany 2.0 Open Vocabulary Pipeline

**Status:** ingestion and staging pipeline  
**Languages:** German (top 10,000 by frequency) + Chinese (HearMandarin HSK dataset)  
**Vietnamese:** machine-assisted draft; human review required  
**Supabase:** staging only; no automatic publishing

## 1. Sources and licensing

The source registry is committed at content/data/open-vocabulary/source-manifest.json.

| Language | Source | Data | License | Required treatment |
|---|---|---|---|---|
| German | https://shiberu.app/german-frequency-list | Top 10,000 ranked lemmas from an 80,000-word TSV | CC BY-SA 4.0 | Attribute Shiberu; keep adapted German word-list data under CC BY-SA 4.0 or a compatible license |
| Chinese | https://hearmandarin.com/datasets/ | JSON dataset, 11,147 word records; HSK 3.0 band/sequence plus HSK 2.0-only entries | CC BY 4.0 | Attribute HearMandarin with a link |

The HSK dataset page currently lists version date 2026-12-07. The downloaded JSON also supplies metadata; the pipeline preserves its version and SHA-256 in the source lock file.

### Rights rules

- Keep the German CC BY-SA-derived vocabulary as a separately attributed dataset layer. Do not combine it into a proprietary closed-data export without legal review of ShareAlike implications.
- Chinese HSK data is CC BY 4.0; preserve the attribution text with the dataset.
- A public syllabus or frequency ranking is not permission to copy commercial textbooks, exam papers, example banks, audio, or scanned learning books.
- Existing PDF/OCR staging rows with unknown or unverified rights are not automatically used by this pipeline.
- Technical validation is not legal approval. Source metadata and licenses must be reviewed before release.

## 2. Pipeline layout

Raw downloads, machine translations, generated JSON and SQL are local build artifacts and are intentionally ignored by Git.

- content/data/open-vocabulary/source-manifest.json — source definitions and rights rules (committed)
- content/data/open-vocabulary/raw/ — downloaded TSV/JSON
- content/data/open-vocabulary/.generated/de.normalized.json — normalized German rows
- content/data/open-vocabulary/.generated/zh.normalized.json — normalized Chinese rows
- content/data/open-vocabulary/.generated/translation-queue.json — work queue for translation/editing
- content/data/open-vocabulary/source-lock.json — source version and SHA-256 lock
- content/data/open-vocabulary/translations/de.jsonl — German-to-Vietnamese translation checkpoints
- content/data/open-vocabulary/translations/zh.jsonl — Chinese-to-Vietnamese translation checkpoints
- content/data/open-vocabulary/reports/validation-report.json — final validation report
- content/data/open-vocabulary/reports/import-manifest.json — batch manifest
- content/data/open-vocabulary/.generated/supabase-open-vocabulary-staging.sql — SQL for staging import

## 3. Requirements

- Node.js 20 or later.
- Network access to the two source download URLs.
- A compatible Chat Completions translation endpoint for Vietnamese enrichment.
- Supabase CLI or a SQL client only when applying the migration and generated staging SQL.

No API key is required to download, normalize, or validate source structure. Translation is a separate, resumable step.

## 4. Run locally

Install project dependencies:

    pnpm install --frozen-lockfile

Download the upstream datasets:

    pnpm vocab:open:download

Normalize data, preserve source IDs, levels, Pinyin and ranking, and create the translation queue:

    pnpm vocab:open:normalize -- --limit-de=10000

Configure translation credentials in the shell. Never commit them:

    export VOCAB_TRANSLATION_API_KEY="..."
    export VOCAB_TRANSLATION_MODEL="your-approved-model"
    # Optional for a compatible non-default endpoint:
    # export VOCAB_TRANSLATION_ENDPOINT="https://your-endpoint/v1/chat/completions"

Translate German and Chinese records in resumable batches:

    pnpm vocab:open:translate -- --language=both --batch-size=15

Optional small test run before full translation:

    pnpm vocab:open:translate -- --language=de --max=50 --batch-size=10
    pnpm vocab:open:translate -- --language=zh --max=50 --batch-size=10

Validate the normalized source structure, then export final SQL and an import manifest:

    pnpm vocab:open:validate
    pnpm vocab:open:export

The translator appends checkpoints to JSONL files. Re-running it skips IDs that already have a Vietnamese translation, so interrupted runs can resume. To retry a bad translation, remove only that ID's JSONL line after editorial review.

## 5. Normalization and level policy

### German

- Import the first 10,000 ranks from Shiberu, deduplicating exact Unicode-normalized lemmas.
- Preserve German capitalization because Essen and essen are different dictionary entries.
- Store frequency rank and occurrences per million.
- The source does not provide CEFR levels, article, plural, IPA or part of speech. Therefore level_code=UNASSIGNED and those fields must be enriched and reviewed. Frequency rank must never be mapped directly to A1-C2.

### Chinese

- Read stable source IDs, simplified/traditional characters, tone-marked Pinyin, numeric Pinyin, HSK 3.0 band/sequence and HSK 2.0 level.
- HSK 3.0 band 7 remains 7-9 because the cited syllabus list does not split bands 7, 8 and 9.
- When HSK 3.0 band is absent but HSK 2.0 level exists, preserve the record as framework_id=hsk_legacy; do not silently remap it into HSK 3.0.
- The source dataset does not include an example sentence for each entry. The translation stage creates original Mandarin examples and tone-marked Pinyin, then provides Vietnamese translations.

## 6. Vietnamese translation and review

Machine translations are drafts only. Each output row is marked:

- translation_status=machine_translated
- verification_status=needs_review
- editorial_status=pending_review

The editor must review meanings, multiple senses, part of speech, German gender/plural, Chinese Pinyin, examples, translations and level mappings. Low-confidence entries should remain in review. No command in this pipeline sets is_published=true or inserts directly into public.vocabulary_items.

## 7. Duplicate detection and validation

- IDs are deterministic from source identity and canonical key.
- German case-sensitive lemmas are preserved; Chinese keys include framework, level, simplified form and Pinyin.
- The exporter checks duplicate IDs/keys, source attribution, commercial-use rights and essential script/pronunciation fields. The generated SQL also skips matching entries already present in public.vocabulary_items or another source's staging rows, using the German headword or the Chinese headword plus Pinyin (and part of speech when available).
- Export is blocked until every row has a non-placeholder Vietnamese meaning and a translated example; German nouns also require article and plural, while Chinese entries require script variants, tone-marked/numeric Pinyin, an HSK membership and example Pinyin.
- German CEFR-unassigned entries, incomplete POS enrichment and machine translations produce review warnings.
- A successful technical check means only that the row can be staged. It does not certify linguistic accuracy or copyright clearance.

## 8. Supabase import

Migration 032_open_vocabulary_rights_and_enrichment.sql adds source-license, source-key, translation-review, frequency, HSK mapping and example-Pinyin fields. It is additive and idempotent; it does not alter vocabulary publication status or learner SRS records.

Review the migration against the target Supabase project before applying:

    npx supabase migration list
    npx supabase db push

After the migration is applied, inspect the generated SQL and run it against the intended database:

    psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 \
      -f content/data/open-vocabulary/.generated/supabase-open-vocabulary-staging.sql

The SQL inserts into public.vocabulary_source_documents, public.vocabulary_import_batches and public.vocabulary_staging_items. It does not insert into public.vocabulary_items, overwrite rows already reviewed, or publish records. The import is idempotent through the unique source/external-key index. The staging CMS review flow remains the publication gate.

Do not run supabase db push on production until the migration list, backup/restore path and target project ref have been checked. The database connection and service-role credentials are not stored in this repository.

## 9. Expected output

The source page currently advertises 11,147 HSK word records; exact normalized counts are recorded after download. The German input is capped at rank 10,000, but its unique output count can be slightly lower if the source has duplicate lemmas. The final import report records exact counts, source hashes, translation coverage and warnings.

The intended initial corpus is approximately 10,000 German entries plus 11,147 Chinese entries. It is not considered release-ready until Vietnamese translation, field validation, source-license review and educator/native-speaker approval are complete.
