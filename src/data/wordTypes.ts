// Shared word/level types. Level data lives in src/data/levels/level-*.ts.

export type WordSetId = string;

// Words in the same distractor group can fit the same grammatical/semantic slot
// (for example, days of the week or is/was), so Sentence Bridge never offers
// one as a wrong choice for another.
export type DistractorGroup = 'nominal' | 'verbal' | 'preposition' | 'conjunction';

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
  distractorGroups: DistractorGroup[];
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
