# Vocabulary data dictionary

This dictionary extends the current `VocabularyItem` concept. It is a target contract for safe Wave 1 import, not a claim that every field already exists in SQL.

| Field | Required | Meaning / validation |
|---|---|---|
| `id` | Yes | Stable content ID; retain across revisions |
| `languageCode` | Yes | `de` or `zh` |
| `frameworkId` | Yes for new content | `cefr`, `hsk_legacy`, `hsk_3_0`, or `tocfl`; never infer from `zh` alone |
| `levelCode` | Yes | Canonical level within the selected framework |
| `word` | Yes | Headword or fixed expression in the learner-facing script |
| `translationVi` | Yes | Reviewed Vietnamese meaning; preserve sense/context |
| `partOfSpeech` | Yes | Normalized part of speech |
| `topic` | Yes | Controlled topic label |
| `pronunciation` | Conditional | German IPA or verified pronunciation form; do not use it as an untyped substitute for Pinyin |
| `deArticle`, `dePlural` | German nouns | Gender and plural form; checked against a reliable lexicon |
| `zhSimplified`, `zhTraditional` | Chinese, as available | Script forms must be verified; do not imply one framework from script alone |
| `zhPinyin` | Chinese | Tone marks required for learner display |
| `zhPinyinNumeric` | Recommended | Numeric-tone lookup/search representation, e.g. `ma1` |
| `zhZhuyin` | TOCFL / when useful | Taiwan pronunciation aid, checked for the given sense |
| `exampleSentence`, `exampleTranslationVi` | Yes | Original or rights-cleared natural example with reviewed translation |
| `sourceId`, `licenseId`, `attribution` | Yes | Explicit source/rights lineage; ChMany originals use an original-work record |
| `version`, `reviewStatus`, `publicationStatus` | Yes | Revision and editorial lifecycle; only reviewed content is published |

Existing SQL content tables do not have `framework_id`; see [DATABASE_CHANGE_REPORT.md](DATABASE_CHANGE_REPORT.md). Existing seed HSK levels are Legacy and must be tagged accordingly during any migration.
