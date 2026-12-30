import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

function csvCell(value) {
  const text = String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

const root = fileURLToPath(new URL('..', import.meta.url));
const outPath = fileURLToPath(new URL('../word-list.csv', import.meta.url));

const server = await createServer({
  configFile: false,
  root,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
});

try {
  const { WORD_LEVELS } = await server.ssrLoadModule('/src/data/words.ts');
  const rows = ['level,level_title,word,heart_parts,heart_notes,sentences,tip'];

  WORD_LEVELS.forEach((level, index) => {
    for (const word of level.words) {
      const heartParts = word.parts
        .map((part) => (part.isHeart ? `[${part.text}]` : part.text))
        .join('');
      const heartNotes = word.parts
        .filter((part) => part.isHeart)
        .map((part) => `${part.text}: ${part.note ?? ''}`)
        .join(' | ');
      rows.push(
        [
          index + 1,
          level.title,
          word.word,
          heartParts,
          heartNotes,
          word.sentences.join(' | '),
          word.tip,
        ]
          .map(csvCell)
          .join(','),
      );
    }
  });

  await writeFile(outPath, `${rows.join('\n')}\n`);
  console.log(`Exported ${rows.length - 1} words to word-list.csv`);
} finally {
  await server.close();
}
