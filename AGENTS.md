# Agent guidelines

## Before finishing any change

Run `npm run check` (TypeScript, ESLint, and Vitest) and `npm run build`. Keep all three green.

## Project layout

- `src/data/levels/level-*.ts` — one auditable file per word level. Loaded automatically by
  `src/data/words.ts` in natural filename order. Add a new level by adding a new file;
  never hardcode level ids/lists elsewhere.
- `src/data/words.ts` — word loader plus sentence/distractor helpers.
- `src/data/wordTypes.ts` — shared word and level types (`Word`, `WordLevelDefinition`, ...).
- `src/data/progressTypes.ts` — progress, round, and level progression types/constants.
- `src/data/progressStorage.ts` — localStorage load/save and progress normalization.
- `src/data/stickerCatalog.ts` — sticker definitions and unlock conditions.
- `src/data/saveCodes.ts` — portable 3-to-5-word CVCC and legacy save codes.
- `src/data/roundFlow.ts` — pure full-round/free-play transitions, scoring, SRS updates, stickers.
- `src/data/srs.ts` — spaced-repetition scheduling, word selection, and level unlocking.
- `src/data/stickers.ts` — public facade re-exporting progress, stickers, SRS, and save codes.
- `src/components/` — shared UI such as `AppHeader`, `ActivityHeader`, and `RoundSummaryView`.
- `src/views/` — page-level views (`HomeView`, `FullRoundView`, `FreePlayView`, `TestTransitionView`).
- `src/hooks/useRoundEngine.ts` — React hook wiring round state and `roundFlow` into the app.
- `src/gameConfig.ts` — mini-game metadata and round stage/word-count constants.
- `src/data/__tests__/`, `src/components/__tests__/`, and `src/__tests__/` — Vitest unit,
  component, and app smoke tests. `npm run test:coverage` enforces global coverage thresholds.

## Conventions

- Do not reintroduce brand-specific curriculum names (e.g. "UFLI") in code, filenames, comments,
  or UI text.
- Keep the 3-to-5-word save-code formats backward compatible; existing 3-word and HWT1 codes
  must keep decoding.
- Use the `Word` type and `HEART_WORDS` (not ad-hoc word shapes/lists).
- No `any`; fix lint findings rather than disabling rules unless clearly justified with a comment.
- Add or update tests when changing level data validation, progression, selection, or save codes.
- Keep `metadata.json`, the `DISABLE_HMR` server option, and the `copy-unbundled-src-assets` Vite
  plugin intact: the author works in Google AI Studio, which relies on them.
