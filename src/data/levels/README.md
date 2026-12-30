# Word levels

Each `level-*.ts` file in this folder is one level. Files are loaded automatically
and ordered naturally by filename (`level-1`, `level-2`, ..., `level-10`), so:

- **Audit / edit words**: open the level file and change its `words` array.
- **Move words between levels**: cut and paste word entries between files. Do not
  add a `setId` to individual words — the loader fills it in from the level's `id`.
- **Add a new level**: copy an existing file to the next number (e.g. `level-5.ts`),
  give it a unique `id`, `title`, `lessons`, `summary`, and words. It appears in the
  app and unlock progression automatically.

Every word needs: `id` (unique), `word`, `parts`, `sentences` (first is the
primary; add extra entries for variety), and `tip`.

Note: the portable CVCC save code uses 3 words for the first 4 levels, then switches
to 4 words (up to 8 levels) or 5 words (up to 16 levels) automatically. Local profiles
keep full per-level progress.
