# ChMany – Content Provenance, Copyright Boundaries & Commercial Release Governance

**Last Updated:** 2026-12-15
**Audit Reference:** CM-004, CM-006  
**Scope:** German (CEFR A1–B2) and Chinese (HSK 3.0, HSK Legacy, TOCFL) vocabulary, lessons, readings, and exams.

---

## 1. Reconciled Vocabulary Inventory (100% Exact Accounting)

| Stream | Staging Total | Mapped to Published | Needs Editorial Review | Rejected (OCR Noise) | Published Unique Entries | Live Catalog (incl. 42 Baseline Seed) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **German CEFR (A1–B1 + B2 baseline)** | 1,378 | 861 | 480 | 37 | **791** | **811** (`+20` baseline) |
| **Chinese HSK 3.0 (L1–L2 published; L3–L9 staged)** | 9,115 | 552 | 8,515 | 48 | **509** | **525** (`+16` HSK legacy baseline) |
| **Chinese TOCFL Band A (Original Authored)** | — *(independent)* | — | 0 | 0 | **100** | **106** (`+6` TOCFL baseline) |
| **GRAND TOTAL** | **10,493** | **1,413** | **8,995** | **85** | **1,400** | **1,442** |

- **Staging Accounting Proof:**
  - German: `861 + 480 + 37 = 1,378`
  - Chinese HSK: `552 + 8,515 + 48 = 9,115`
  - Combined Staging: `1,413 + 8,995 + 85 = 10,493`
- **Quarantine Guarantee:** All `8,995` `needs_review` / `extracted` rows and `85` `rejected` rows are strictly quarantined inside `content/data/staging_vocabulary_records.json` and blocked at the API layer (`/api/admin/vocabulary/staging`) from auto-publishing without explicit human editorial verification.

---

### Bilingual enrichment, 15 December 2026

The [internal drafts and credits](../content/data/legacy-enrichment/SOURCES.md) cover every pending ID. The 8,954 complete proposals comprise 7,819 draft reviews, 937 proposed OCR corrections requiring a source check and 198 rows matching 115 existing German catalog entries. The stricter comparison includes level and the final proposed meaning. It narrows the initial 199 potential duplicates to 198. Another 41 rows still need the original page to identify the headword. No approval, publication or rights metadata is granted by these files.

Run `python3 scripts/data-engine/audit_enrichment.py` to verify the snapshot against the original records and the published catalog. The admin staging view joins proposals by ID, language and original word. Saving a draft keeps its translation pending.

### Initial review snapshot, 15 December 2026

The non-publishing queue in `content/data/vocabulary_review_queue.jsonl` covers all 8,995 pending IDs. Each ID has one primary action. There are 199 catalog matches, 84 repeated rows, 218 same-form comparisons, 3 rewrites, 1,753 source checks, 3,188 reading or script checks, 1,612 level checks and 1,938 draft reviews. All 8,995 original rows lack examples. All 8,515 pending Chinese rows contain placeholder meanings.

The 6,699 unique-reference matches link to [HearMandarin HSK 3.0](https://hearmandarin.com/datasets/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). OCR matching ignores tone marks. The suggested Vietnamese glosses in `zh-gloss-suggestions.json` are AI drafts keyed by headword and reference reading. They cover 1,888 distinct headwords across 2,027 rows, including some whose levels or readings still require review. Never infer tone accuracy, human confirmation or a change to source rights from a match.

A separate comparison covers 500 HearMandarin drafts and 200 [Shiberu German Word Frequency List 2026](https://shiberu.app/german-frequency-list) drafts under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The overlay retains the original gloss and proposes edits to 52. It does not certify examples or assign CEFR levels from word frequency. The two inventories can share headwords.

Run `python3 scripts/data-engine/review_queue.py` with both normalized datasets and translation checkpoints present. It generates the internal queue, two UTF-8 CSVs, counts and source notices in `output/vocabulary/`. The committed queue is sufficient to show suggestions for legacy records. Review the source notices before sharing any extracts. No publication or database mutation is part of this command.

---

## 2. Intellectual Property & Licensing Classification

| Asset Layer | Classification | Editorial Provenance | Commercial Readiness |
| :--- | :--- | :--- | :--- |
| **CEFR / HSK / TOCFL Headword Lists** | Standard linguistic syllabus inventory (facts / standard lexical headwords) | Aligned to public CEFR A1–B1, HSK 3.0 Level 1–2, and TOCFL Band A proficiency frameworks. | Safe when definitions, examples, and pedagogical notes are independently authored. |
| **Published German Entries (`791` central + `20` baseline)** | `original_curated_lexicon` | Grammatical gender/articles (`der/die/das`), standard plurals, IPA transcriptions, Vietnamese glosses, and German–Vietnamese example sentences were freshly standardized and authored for ChMany. | Ready after final editorial spot-check; zero copied textbook prose. |
| **Published Chinese HSK 3.0 Entries (`509` central + `16` legacy)** | `original_curated_lexicon` | Simplified/Traditional mappings, tone-marked Pinyin, Taiwanese Bopomofo (`zh_zhuyin`), polyphonic (`多音字`) disambiguation notes, Vietnamese glosses, and original example sentences authored for ChMany. | Ready after final editorial spot-check; zero copied third-party textbook paragraphs. |
| **Published TOCFL Band A Entries (`100` central + `6` baseline)** | `original_authored` | 100% independently authored Taiwanese Mandarin curriculum entries for ChMany. | Commercial-ready. |
| **Quarantined Staging Records (`8,995` pending + `85` rejected)** | `internal_staging_only` | Raw OCR candidate wordlists retained solely for internal editorial queue; **never served to students or sold**. | Strictly blocked from public catalog until independently rewritten & approved. |

---

## 3. Pre-Commercial Legal Sign-Off Checklist (CM-006)

Before turning on paid subscriptions / commercial promotion:

1. **No Third-Party Raw Files Bundled:** Confirmed no PDF scans, image books, or third-party watermarked files exist in the Git repository or Vercel deployment bundle.
2. **Metadata Sanitization:** Third-party download filenames (`[studocu.com]`, raw scan folder names) have been removed from `content/data/vocabulary_audit_summary.json` and `src/lib/db/central-vocabulary-data.ts`.
3. **Editorial Verification Gate:** Keep the staging gate in `src/app/api/admin/vocabulary/staging/route.ts` enforced so only items with verified Vietnamese meaning, pronunciation (IPA or Pinyin+Zhuyin), POS, and original bilingual example sentences can transition to `is_published = true`.
4. **Terms & Attribution Review:** Ensure `/terms` and `/privacy` reflect ChMany's original curriculum authorship and do not imply official endorsement by Goethe-Institut, Hanban/CTI, or SC-TOP (TOCFL).
