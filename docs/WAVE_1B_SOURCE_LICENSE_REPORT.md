# Wave 1B source and license report

**Checked:** 2026-11-09  
**Scope:** source registry, current source links, source-version metadata, generated vocabulary provenance, and publication gates.  
**Legal conclusion:** none. This is a technical provenance audit, not legal clearance.

## Source status

| Source | Use in ChMany | Current status | Permitted handling in this batch |
|---|---|---|---|
| [Council of Europe CEFR descriptors](https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors) and Companion Volume | High-level German A1/A2 Can-Do alignment | Official page identifies the 2020 Companion Volume. Descriptor reuse rights were not cleared in this audit. | Reference only. The A1 examples, dialogues, explanations, and questions are original drafts. Do not copy or publish adapted descriptor text without rights review. |
| [CTI HSK 3.0 syllabus portal](https://www.chinesetest.cn/syllabus) | HSK framework and vocabulary reference | Official portal has HSK 3.0 Levels 1–9. CTI announced the first worldwide official HSK 3.0 test for **2026-12-13**, which is in the future relative to this report. | Use current official material as a versioned reference; do not redistribute syllabus/list tables or exam questions. Recheck level membership/version during expert review. |
| [CTI HSK 3.0 rollout notice](https://old.chinesetest.cn/gonewcontent.do?flag=kdnew&id=51336883) | Rollout status | Announcement confirms the date above. | Status and link only. It does not grant content reuse rights. |
| [SC-TOP teaching/reference resources](https://tocfl.edu.tw/tocfl/index.php/teach/download) and [NAER COCT](https://coct.naer.edu.tw/) | Taiwan Mandarin vocabulary, grammar, and Traditional Chinese reference | SC-TOP states the legacy 8,000-word list stopped being distributed on 2021-06-30 and points to NAER materials. The present 20 TOCFL preview entries have not been revalidated against a documented current TOCFL-to-COCT level mapping. | Reference only. Revalidate TOCFL level membership; preserve original ChMany examples and explanations; do not redistribute source lists. |
| [SC-TOP legacy-list withdrawal notice](https://tocfl.edu.tw/assets/files/8000zhuyin_recall.pdf) | Historical source transition | The notice says TOCFL standards use NAER standards and points users to COCT. | Status and link only. No reuse of the withdrawn list. |
| [NAER COCT downloads](https://coct.naer.edu.tw/page.jsp?ID=41) | Current graded words, characters, and grammar references | Official download page provides graded word, character, and grammar resources. COCT levels must not be assumed to equal TOCFL test levels without a documented mapping. | Reference only; no list/database import or redistribution in this batch. |

## Authored content and rights inventory

| Content | Count | Provenance | Rights/review state |
|---|---:|---|---|
| German A1 vocabulary | 50 entries | Original ChMany draft; vocabulary supports authored lessons | Human language review pending; no third-party dataset imported |
| Chinese HSK 3.0 vocabulary | 21 entries | Previously mapped to official HSK list references | `rights_review_required_official_syllabus_mapping`; rights to redistribute list-derived content are not cleared |
| Chinese TOCFL vocabulary | 20 entries | Prior preview mapped against older TOCFL reference material; current standard mapping is unresolved | `reference_mapping_pending_review` and `rights_review_required_current_standard_mapping`; revalidate against current SC-TOP/NAER references |
| Chinese vocabulary, total | 41 entries | HSK + TOCFL | All held from publication pending rights and human review |
| Dialogues, readings, grammar explanations, examples, exercises | 15 lesson bundles | Original ChMany draft composition; AI-assisted text requires review | No source passage or textbook/exam item intentionally reproduced; human originality and accuracy review still pending |
| Audio assets | 0 recordings | No external audio imported | All 15 lesson interactions lack licensed/original audio recordings. Five new A1 lessons explicitly identify transcript + `audio_pending`; browser speech is synthetic and not a source recording. The unofficial remote Google Translate TTS proxy was removed from the app path. |
| Open-licensed external assets imported | 0 | None | No CC BY/CC BY-SA or other external-licensed item was imported in this batch |

All 386 authored content rows (courses, units, lessons, vocabulary, grammar, questions, and lesson blocks) remain `needs_human_review` and unpublished. No item is cleared for commercial redistribution merely because it references an official standard. Four proficiency-level rows are metadata, not lesson content. Source links and bibliographic facts are not content licenses.

## Corrections made during this audit

- Removed an unsupported `public_domain`/`rightsVerified: true` classification from the CEFR Companion Volume metadata. The source is now treated as a reference with reuse rights not cleared.
- Replaced the stale TOCFL 2024 workbook entry in the canonical source registry with the current NAER COCT reference and explicit warning that the legacy 8,000-word list was withdrawn from SC-TOP distribution.
- Updated TOCFL vocabulary provenance from `official_syllabus_mapping` to `reference_mapping_pending_review`; its right-status is `rights_review_required_current_standard_mapping`.
- Kept HSK syllabus mappings separately marked `official_syllabus_mapping`, while retaining a rights-review gate. The rollout notice means the exam implementation status must be checked against current official updates before syllabus-specific claims.
- Updated the source-standard identifier from `tocfl_2024_band_a` to `tocfl_coct_naer` in the canonical registry, schema example, and test.
- Removed the unofficial Google Translate TTS fetch route; pronunciation now uses device/browser speech synthesis and is labeled as such.

## Evidence and limits

- Official CEFR source page: [CEFR descriptors](https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors). It describes the Companion Volume and descriptor scales; it does not establish a ChMany reuse license.
- Official HSK source: [syllabus portal](https://www.chinesetest.cn/syllabus) and [rollout notice](https://old.chinesetest.cn/gonewcontent.do?flag=kdnew&id=51336883). The portal is used for syllabus reference; redistribution permission was not established.
- Official TOCFL transition: [SC-TOP withdrawal notice](https://tocfl.edu.tw/assets/files/8000zhuyin_recall.pdf), [current NAER COCT](https://coct.naer.edu.tw/), and [COCT downloadable reference tables](https://coct.naer.edu.tw/page.jsp?ID=41). The old TOCFL level assignments have not been recalculated in this batch.
- Database source metadata is not proof that an item was actually checked against each source. Current Supabase read-only requests returned authorization/not-found responses; no database source record was read or written.

## Required release gate

Before publishing any Chinese content, a reviewer must verify the exact HSK syllabus version or TOCFL/COCT level mapping, document the item-level source and reuse rationale, review linguistic/script quality (including Traditional Chinese and Taiwanese usage for TOCFL), and record a named human decision. Do not treat this report or an official reference link as a license grant.
