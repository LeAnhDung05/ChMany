# Testing Strategy & Quality Assurance - ChMany

## 1. Testing Hierarchy

ChMany enforces a three-tiered testing methodology (Vitest unit/integration + Playwright E2E + CI workflow gates):

```
          / \
         / E2E \       Playwright: Full Critical Paths (User journeys)
        /-------\
       /  Integ  \     API Route Handlers, Database transactions, RBAC
      /-----------\
     /    Unit     \   Vitest: Deterministic Scoring, SM-2, Data parsers
    +---------------+
```

---

## 2. Unit Testing Scope (Vitest)

1. **Deterministic Scoring Engine (`tests/unit/scoring.test.ts`)**:
   - Single choice, Multiple choice (all-or-nothing and partial credit).
   - Text input case-insensitivity, trim, German umlaut normalization (`ä`/`ae` tolerance if configured), Chinese character strictness.
   - Cloze and matching pair question scoring.
   - Aggregate section weighting and passing score validation.
2. **SM-2 Spaced Repetition (`tests/unit/srs.test.ts`)**:
   - Repetition 1, 2, and 3+ interval progression.
   - Ease factor adjustment on `again` (penalty), `hard`, `good`, and `easy` (bonus).
   - Ease factor floor constraint (never drop below 1.3).
3. **Curriculum & Time Utilities (`tests/unit/utils.test.ts`)**:
   - Exam countdown calculators and expiry checks.
   - Progress percentage calculators.

---

## 3. Integration Testing Scope

1. **Exam Lifecycle Simulation**:
   - Start attempt -> verify no correct answers leaked -> submit answers -> verify accurate calculation and result immutability.
2. **Role-Based Access Control (RBAC)**:
   - Verify students cannot access `/api/admin/*` or modify other learners' records.
   - Verify teachers can evaluate writing/speaking submissions but cannot alter system settings.

---

## 4. Test Commands

```bash
# Run unit & integration tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run coverage report
pnpm test:coverage

# Run E2E tests
pnpm test:e2e
```

