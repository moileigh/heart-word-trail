// Shared word/level types. Level data lives in src/data/levels/level-*.ts.

export type WordSetId = string;

export interface WordPart {
  text: string;
  isHeart: boolean;
  note?: string;
}

export interface UfliWord {
  id: string;
  word: string;
  setId: WordSetId;
  lesson: string;
  parts: WordPart[];
  sentence: string;
  sentences?: string[]; // Multiple varied sentences so Sentence Bridge & clues stay fresh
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
  words: Omit<UfliWord, 'setId'>[];
}
