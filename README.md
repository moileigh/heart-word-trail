# Heart Word Trail

Practice irregular sight words ("Heart Words") with games, spaced repetition, and mystery stickers.

Works on computers, tablets, and phones—tap **Install App** (or **Share → Add to Home Screen** on iPad/iPhone) to add it to your home screen and play offline.

## Development checks

```bash
npm install --legacy-peer-deps --no-audit --no-fund
npm run check   # typecheck + ESLint + Vitest
npm run build
npm run test:e2e   # mobile Playwright layout checks (run `npx playwright install chromium` once)
```

Word levels live in `src/data/levels/level-*.ts` and are auto-discovered; see
`src/data/levels/README.md` before editing or adding a level. Run `npm run export:words`
to refresh `word-list.csv` with the current word list.
