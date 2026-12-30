# Word levels

Each `level-*.ts` file in this folder is one level. Files are loaded automatically
and ordered naturally by filename (`level-1`, `level-2`, ..., `level-10`), so:

- **Audit / edit words**: open the level file and change its `words` array.
- **Move words between levels**: cut and paste word entries between files. Do not
  add a `setId` to individual words — the loader fills it in from the level's `id`.
- **Add a new level**: copy an existing file to the next number (e.g. `level-5.ts`),
  give it a unique `id`, `title`, `lessons`, `summary`, and words. It appears in the
  app and unlock progression automatically.

Every word needs: `id` (unique), `word`, `lesson`, `parts`, `sentence`, optional
`sentences`, and `tip`.

Note: the portable 3-word save code stores the unlocked level in 2 bits, so that
format caps at the first 4 levels. Local profiles keep full per-level progress.
