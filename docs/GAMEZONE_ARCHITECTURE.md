# CHMANY GAMEZONE ARCHITECTURE & UNIVERSAL GAME ENGINE
**Document ID:** `GAMEZONE-ARCH-2026-11`  
**Brand Concept:** "Learn. Play. Improve."  
**Architecture Version:** 2.0  
**Status:** Implemented & Verified in Production Build

---

## 1. Architectural Philosophy

ChMany GameZone is not an isolated minigame app. It is a deeply integrated **interactive learning enforcement system** built directly on top of the ChMany educational repository and spaced repetition (SRS) algorithms.

### 9 Core Principles:
1. **Measurable Learning Objectives:** Every game session tests specific Can-Do skills from CEFR (A1–C2) or HSK (1–9) / TOCFL (1–6).
2. **Real Educational Content:** Questions are selected and synthesized from the official ChMany question bank, vocabulary dictionary, and grammar rule matrix.
3. **Multi-Skill Reinforcement:** Vocabulary recognition, noun gender (der/die/das), plurals with Umlaut, verb position (V2), case government (Akkusativ/Dativ), tone discrimination, and audio comprehension.
4. **Adaptive Difficulty:** Automatically tunes questions according to the student's real-time accuracy and past mistakes.
5. **Constructive Pedagogical Feedback:** When a mistake occurs, the system displays the student's answer, the corrected answer, and a full explanation in Vietnamese.
6. **Cross-Engine Learning Analytics:** Incorrect answers are automatically registered into the student's Spaced Repetition (SRS) queue.
7. **Server-Authoritative Anti-Cheat:** All scoring, streak multipliers, and XP awards are computed and validated on the server. Clients cannot inject arbitrary scores or XP.
8. **Multi-Answer Flexibility:** For sentence ordering and grammar constructions, acceptable alternative word orders are recognized and credited.
9. **Responsive & Accessible Design:** Fully optimized for desktop keyboard shortcuts and mobile touch interactions.

---

## 2. Universal Game Engine Architecture

```mermaid
flowchart TD
    subgraph Client["Presentation Layer (Next.js 14 Client Components)"]
        UI_Lobby["/gamezone (Lobby)"]
        UI_Launcher["/gamezone/games/[gameId]"]
        UI_Runner["/gamezone/session/[sessionId]"]
        UI_Daily["/gamezone/daily-challenges"]
        UI_Leaderboard["/gamezone/leaderboard"]
        UI_CMS["/admin/gamezone"]
    end

    subgraph Engine["Universal Game Engine (src/services/gamezone/)"]
        GR["GameRegistry"]
        GQS["GameQuestionService"]
        GSS["GameSessionService"]
        GSC["GameScoringService"]
        GRW["GameRewardService"]
        GREC["GameRecommendationService"]
    end

    subgraph Data["Repository & Persistence Layer"]
        DB_Seed["Repository / Postgres DB"]
        SRS["Spaced Repetition (SM-2) Queue"]
        XP["XP & Streaks Ledger"]
        CI["Curriculum Intelligence"]
    end

    UI_Lobby --> GR
    UI_Launcher --> GQS
    UI_Runner --> GSS
    GSS --> GSC
    GSS --> GRW
    GSS --> SRS
    GRW --> XP
    GSC --> CI
    DB_Seed --> GQS
```

---

## 3. Core Engine Components

### 3.1. `GameRegistry` (`game-registry.ts`)
- Manages all registered game definitions, supported languages, skill tags, level ranges, and active flags.
- Separates Wave 1 MVP games (`word-master`, `sentence-builder`, `listening-detective`) from Wave 2 Beta games (`grammar-boss`, `hanzi-tone-master`).

### 3.2. `GameQuestionService` (`game-question-service.ts`)
- Authoritatively selects educational items based on the player's target language, level, and selected mode.
- Sanitizes questions during active play: future questions in the session have their solutions and grammar explanations stripped from client payloads.

### 3.3. `GameScoringService` (`game-scoring-service.ts`)
- Server-side evaluator.
- For Sentence Builder: normalizes whitespace and punctuation, checks against `expectedAnswer` and an array of `acceptableAnswers` (e.g. German inverted sentences, Chinese time-first sentences).
- Computes streak multipliers (1.2x at streak 3, 1.5x at streak 5, 1.8x at streak 8).
- Applies hint penalties (max 50% deduction).
- Anti-cheat XP capping per question (5 to 25 XP).

### 3.4. `GameRewardService` (`game-reward-service.ts`)
- Anti-cheat idempotency guard: prevents duplicate XP awards on the same session ID.
- Session XP ceiling: maximum 300 XP per completed session.
- Automatically checks conditions for 7 achievements: `first_game`, `word_master_50`, `sentence_architect`, `golden_ear`, `streak_10`, `german_article_expert`, `daily_hero`.

### 3.5. `GameSessionService` (`game-session-service.ts`)
- Stateful lifecycle: `active` -> `completed` / `abandoned`.
- Real-time auto-save after every question answer.
- Automatically hooks incorrect items into `repository.recordSrsReview(userId, vocabId, "again")`.

---

## 4. Database Schema (Migration `005_gamezone_universal_engine.sql`)

1. `game_definitions`: Master game catalog and wave flags.
2. `game_configurations`: Difficulty tiers, hint limits, time limits, and base XP.
3. `game_sessions`: Live game session states, scores, streaks, and timestamps.
4. `game_session_questions`: Authoritative question queue per session.
5. `game_answers`: Audit trail of all student submissions and response times.
6. `game_results`: Final completion summaries and accuracy rates.
7. `game_skill_signals`: Learning telemetry feeding AI Curriculum Intelligence.
8. `game_daily_challenges`: Daily task specifications.
9. `game_challenge_assignments`: Learner daily completion states.
10. `game_achievements`: Badge definitions and criteria.
11. `game_user_achievements`: Learner unlocked achievements.

All tables are secured with Row Level Security (RLS) policies.

