# GameZone Functional Test

**Production target:** [https://chmany.vercel.app/gamezone](https://chmany.vercel.app/gamezone)  
**Run:** 2026-11-09. No login session was available. No session creation request or production write was made.

## Test results

| Test | Result | Evidence |
|---|---|---|
| Game listing | **Passed** | Live page listed Word Master, Sentence Builder, and Listening Detective. Description states the latter uses browser speech synthesis, not a native-speaker recording. |
| Game catalogue API | **Passed** | `GET /api/gamezone/games?lang=de` and `?lang=zh` returned 200 with the same 3 active game definitions. |
| Word Master configuration | **Passed: configuration only** | Setup page rendered modes, level/difficulty choices, and 8 questions for Chinese HSK 1. `availability` API returned 10 German A1 questions and 8 Chinese HSK 1 questions. Start button was disabled. |
| Sentence Builder configuration | **Passed: configuration only** | Setup page rendered German/Chinese sentence modes and 5 Chinese HSK 1 questions. Start button was disabled. |
| Listening Detective configuration | **Passed: configuration only** | Setup page rendered 3 listening modes and 3 Chinese HSK 1 questions. Start button was disabled. |
| Session creation | **Blocked** | All three setup pages say sessions are unavailable until durable persistence exists. The UI start button is disabled; it was not bypassed. |
| Question selection/answer validation/feedback | **Blocked** | A session could not be started. Question-level gameplay was not reachable. |
| Score and XP calculation | **Blocked** | No session could be completed; no score or XP result was produced. |
| Result storage and game history | **Blocked** | History page says sessions are only temporary in the request-processing server. No durable result was available to verify. |
| Daily challenges | **Blocked** | UI says task progress and XP rewards are not stored. `GET /api/gamezone/daily-challenge?language=zh` returned 503 `DAILY_CHALLENGES_UNAVAILABLE`. |
| Achievements | **Blocked** | UI says badges will only show after real learner data can be stored and restored. API returned 503 `ACHIEVEMENTS_UNAVAILABLE`. |
| Leaderboard | **Blocked** | UI says XP and history data are unavailable. API returned 503 `LEADERBOARD_UNAVAILABLE`. |
| Analytics | **Blocked** | No session, result, XP, or learning analytics record could be generated or read. |

## Available question inventory from production APIs

| Game | Language/level | Available questions | API result |
|---|---|---:|---|
| Word Master | German A1 | 10 | 200 |
| Word Master | Chinese HSK 1 | 8 | 200 |
| Sentence Builder | Chinese HSK 1 | 5 | 200 |
| Listening Detective | Chinese HSK 1 | 3 | 200 |

These counts confirm available question inventory, not a playable or saved game. The UI does not pad the configured questions to reach a requested count; it warns when fewer items exist.

## Conclusion

The catalogue and question inventory render. Game completion, answer feedback inside a session, scoring, XP, results, analytics, and daily/leaderboard state are not verifiable because production disables session start and the backing persistence service is unavailable. Do not advertise GameZone as a saved-progress game workflow until those paths pass against staging data.

## Candidate and staging status

- The local candidate still has no durable GameZone repository. Its start control remains intentionally disabled; no local or staging session was completed, so there is no evidence for a saved score, XP transaction, analytics record, or result after refresh.
- The staging Supabase project exists, but its learner/game tables had no records in the prior database audit. No authenticated game workflow or RLS check was run against it in this turn.
- Vercel Preview `dpl_2i9VGhredavNF42uvYcjUBCtjXs8` and production `dpl_bv64RRXvZcnVo1Uav2vdyUbthcna` are Ready. No post-deploy gameplay session was completed; production auth and durable storage remain unavailable, so the existing blocked-gameplay result is still applicable.
- `tests/unit/gamezone-engine.test.ts` passes as part of the local suite (17 game-engine tests); this validates scoring/question-selection code paths, not browser gameplay or persistence.

