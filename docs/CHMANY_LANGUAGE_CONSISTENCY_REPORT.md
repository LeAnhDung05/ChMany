# ChMany language consistency report

| Scenario | Production | Local candidate | Evidence |
|---|---|---|---|
| `/learn/chinese?track=tocfl` | Live page briefly renders TOCFL, then hydration selects HSK 3.0 while URL remains TOCFL | Selects TOCFL; shows Band A–C | Real browser on each environment; production still old deployment |
| Switch Chinese learning to German | Production not re-tested after code change | Navigates to `/learn/german?lang=de`; CEFR content appears | Local browser and route unit tests |
| HSK1 exam filter | Live exact level was not applied correctly | `/exams?lang=zh&track=hsk_legacy&level=HSK 1` displays HSK1 only | Local browser and filter unit tests |
| Course language context | Production pages previously rendered seed content; no Supabase records verified | Correct HSK1 course shows Chinese title and four lesson links | Browser route `/courses/course_zh_hsk1_basics` |
| Shared vocabulary/grammar | Production direct routes previously showed separate German/Chinese content | No complete re-run of all shared routes after current edits | Prior production evidence; targeted local work not a full matrix |

Language/framework route bugs are **fixed and locally verified**, not production-resolved. The deployed page labels its framework HSK 3.0, while current local content explicitly supports HSK legacy 2.0 and TOCFL; deployment/source divergence must be reconciled before release. Rendered content originates from source seeds; database language isolation remains unverified because staging has no content records and repository is memory-backed.
