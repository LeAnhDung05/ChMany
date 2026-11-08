# ChMany UI/UX report

## Implemented locally

- Language-specific learning route is now the source of truth on German/Chinese learning path pages.
- Correct course ID displays a terminal course page; invalid ID displays not found.
- Analytics no longer shows fixed 85/90/78/80 values or invented learner mistakes; it shows actual graded section aggregates or an empty state.
- Pricing distinguishes short feedback activities from unavailable mock exam sessions/results. Several Pro CTAs now state unavailable or are disabled.

## Browser observations

- Local desktop browser confirmed TOCFL selection, German route switch, HSK1 exact exam filter, HSK1 course details, pricing status, and no-data analytics state.
- The main page identity/layout remains unchanged; no redesign was performed.
- Full mobile breakpoints, keyboard navigation, screen reader, contrast, cross-browser and long-content tests are **Not tested**.
- Production still serves old copy and routing until a release is deployed.
