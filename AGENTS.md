# Agent guidelines

## Before finishing any change

Run `npm run check` (TypeScript, ESLint, and Vitest) and `npm run build`. Keep all three green.

## Project layout

- `src/data/levels/level-*.ts` — one auditable file per word level. Loaded automatically by
  `src/data/words.ts` in natural filename order. Add a new level by adding a new file;
  never hardcode level ids/lists elsewhere.
- `src/data/words.ts` — word loader plus sentence/distractor helpers.
- `src/data/wordTypes.ts` — shared word and level types (`Word`, `WordLevelDefinition`, ...).
- `src/data/stickers.ts` — progress, unlocking, SRS, sticker catalog, and save codes.
- `src/data/__tests__/` — Vitest tests for data integrity and core logic.

## Conventions

- Do not reintroduce brand-specific curriculum names (e.g. "UFLI") in code, filenames, comments,
  or UI text.
- Keep the 3-word save-code format backward compatible; existing codes must keep decoding.
- Use the `Word` type and `HEART_WORDS` (not ad-hoc word shapes/lists).
- No `any`; fix lint findings rather than disabling rules unless clearly justified with a comment.
- Add or update tests when changing level data validation, progression, selection, or save codes.
- Keep `metadata.json`, the `DISABLE_HMR` server option, and the `copy-unbundled-src-assets` Vite
  plugin intact: the author works in Google AI Studio, which relies on them.
