# Heart Word Trail

Practice irregular sight words ("Heart Words") with games, spaced repetition, and mystery stickers.

**[Open Heart Word Trail](https://<your-username>.github.io/heart-word-trail/)** *(replace `<your-username>` with your GitHub username)*

Works on computers, tablets, and phones—tap **Install App** (or **Share → Add to Home Screen** on iPad/iPhone) to add it to your home screen and play offline.

## Development checks

```bash
npm install --legacy-peer-deps --no-audit --no-fund
npm run check   # typecheck + ESLint + Vitest
npm run build
```

Word levels live in `src/data/levels/level-*.ts` and are auto-discovered; see
`src/data/levels/README.md` before editing or adding a level.
