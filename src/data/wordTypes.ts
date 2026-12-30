// Shared word/level types. Level data lives in src/data/levels/level-*.ts.

export type WordSetId = string;

export interface WordPart {
  text: string;
  isHeart: boolean;
  note?: string;
}

export interface Word {
  id: string;
  word: string;
  setId: WordSetId;
  parts: WordPart[];
  sentences: string[]; // First is the primary sentence; extra entries keep games and clues fresh
  tip: string;
}

export interface WordSetMeta {
  id: WordSetId;
  title: string;
  lessons: string;
  summary: string;
}

// One file per level under src/data/levels/level-*.ts exports a WordLevelDefinition.
// Each word omits `setId`; the loader fills it in from the level's `id`.
export interface WordLevelDefinition {
  id: WordSetId;
  title: string;
  lessons: string;
  summary: string;
  words: Omit<Word, 'setId'>[];
}
