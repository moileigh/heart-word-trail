import type {
  Word,
  WordLevelDefinition,
  WordPart,
  WordSetId,
  WordSetMeta,
} from './wordTypes';

export type {
  DistractorGroup,
  Word,
  WordLevelDefinition,
  WordPart,
  WordSetId,
  WordSetMeta,
} from './wordTypes';

// Auto-discovers every src/data/levels/level-*.ts file, ordered naturally by filename
// (level-1, level-2, ..., level-9, level-10). To add a level, drop in a new file.
const levelModules = import.meta.glob<{ default: WordLevelDefinition }>(
  './levels/level-*.ts',
  { eager: true }
);

const naturalCompare = (a: string, b: string) =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });

export const WORD_LEVELS: WordLevelDefinition[] = Object.entries(levelModules)
  .sort(([pathA], [pathB]) => naturalCompare(pathA, pathB))
  .map(([, mod]) => mod.default);

export const WORD_SETS: WordSetMeta[] = WORD_LEVELS.map(({ id, title, lessons, summary }) => ({
  id,
  title,
  lessons,
  summary,
}));

// First level id (Level 1). Used as the safe default when a set id is unknown.
export const FIRST_LEVEL_ID: WordSetId = WORD_SETS[0]?.id ?? 'set-1';

export const HEART_WORDS: Word[] = WORD_LEVELS.flatMap((level) =>
  level.words.map((word) => ({ ...word, setId: level.id }))
);

// Remembers the last sentence index used per word during the session so sentences don't repeat back-to-back
const lastSentenceIdxByWord = new Map<string, number>();

export function pickFreshSentence(wordObj: Word): string {
  const list = wordObj.sentences;
  if (list.length === 0) return `Let us read the word ${wordObj.word}.`;
  if (list.length === 1) return list[0];
  const prevIdx = lastSentenceIdxByWord.get(wordObj.id);
  const candidates = list
    .map((_, idx) => idx)
    .filter((idx) => idx !== prevIdx);
  const chosenIdx = candidates[Math.floor(Math.random() * candidates.length)];
  lastSentenceIdxByWord.set(wordObj.id, chosenIdx);
  return list[chosenIdx];
}

export function blankSentence(wordObj: Word, sentenceOverride?: string): { before: string; after: string; sentence: string } {
  const active = sentenceOverride || wordObj.sentences[0] || wordObj.word;
  const regex = new RegExp(`\\b${wordObj.word}\\b`, 'i');
  const match = regex.exec(active);
  if (!match) {
    return { before: active + ' ', after: '', sentence: active };
  }
  return {
    before: active.slice(0, match.index),
    after: active.slice(match.index + match[0].length),
    sentence: active,
  };
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Groups of English homophones (and near-identical spoken forms) to keep off the same game screen
const HOMOPHONE_GROUPS: string[][] = [
  ['to', 'two', 'too'],
  ['there', 'their', 'theyre'],
  ['where', 'wear'],
  ['one', 'won'],
  ['some', 'sum'],
  ['would', 'wood'],
  ['your', 'youre'],
  ['are', 'our', 'hour'],
  ['be', 'bee'],
  ['see', 'sea'],
  ['by', 'buy', 'bye'],
  ['no', 'know'],
  ['new', 'knew'],
  ['right', 'write'],
  ['for', 'four', 'fore'],
  ['hear', 'here'],
  ['ate', 'eight'],
  ['whose', 'whos'],
  ['do', 'due', 'dew'],
  ['you', 'ewe'],
  ['son', 'sun'],
  ['pair', 'pear'],
  ['blue', 'blew'],
  ['made', 'maid'],
  ['road', 'rode'],
  ['read', 'red'],
  ['week', 'weak'],
  ['meet', 'meat'],
  ['peace', 'piece'],
  ['sail', 'sale'],
  ['tale', 'tail'],
  ['wait', 'weight'],
  ['which', 'witch'],
  ['knight', 'night'],
  ['not', 'knot'],
];

const normalizeWordKey = (text: string) =>
  text.trim().toLowerCase().replace(/[^a-z]/g, '');

export function areHomophones(a: string, b: string): boolean {
  const ka = normalizeWordKey(a);
  const kb = normalizeWordKey(b);
  if (!ka || !kb) return false;
  if (ka === kb) return true;
  return HOMOPHONE_GROUPS.some((group) => group.includes(ka) && group.includes(kb));
}

export function sharesDistractorGroup(a: Word, b: Word): boolean {
  const aGroups = Array.isArray(a.distractorGroups) ? a.distractorGroups : [];
  const bGroups = Array.isArray(b.distractorGroups) ? b.distractorGroups : [];
  return aGroups.some((group) => bGroups.includes(group));
}

function pickDistractors(
  target: Word,
  pool: Word[],
  count: number,
  isUnsafe: (candidate: Word) => boolean
): Word[] {
  const chosen: Word[] = [];
  const tryAdd = (candidates: Word[]) => {
    for (const candidate of shuffle(candidates)) {
      if (chosen.length >= count) break;
      if (candidate.id === target.id) continue;
      if (areHomophones(candidate.word, target.word)) continue;
      if (isUnsafe(candidate)) continue;
      if (chosen.some((c) => c.id === candidate.id || areHomophones(c.word, candidate.word))) {
        continue;
      }
      chosen.push(candidate);
    }
  };

  tryAdd(pool);
  if (chosen.length < count) {
    tryAdd(HEART_WORDS);
  }
  return chosen;
}

/**
 * Picks up to `count` distractors from `pool` (falling back to HEART_WORDS if needed),
 * ensuring no distractor is the target word or a homophone of the target or another distractor.
 */
export function pickSafeDistractors(
  target: Word,
  pool: Word[],
  count: number
): Word[] {
  return pickDistractors(target, pool, count, () => false);
}

/**
 * Picks distractors for fill-in-the-blank sentences. In addition to the audio-safety
 * checks, words sharing a distractor group with the target are excluded so every
 * wrong choice is clearly wrong in that sentence slot.
 */
export function pickSentenceDistractors(
  target: Word,
  pool: Word[],
  count: number
): Word[] {
  return pickDistractors(target, pool, count, (candidate) =>
    sharesDistractorGroup(target, candidate)
  );
}

export function buildCustomWord(word: string, sentence: string, heartIndexes: number[]): Word {
  const cleanWord = word.trim().toLowerCase();
  const heartSet = new Set(heartIndexes);
  const parts: WordPart[] = [];
  for (let i = 0; i < cleanWord.length; i++) {
    const ch = cleanWord[i];
    const isHeart = heartSet.has(i);
    if (parts.length > 0 && parts[parts.length - 1].isHeart === isHeart) {
      parts[parts.length - 1].text += ch;
    } else {
      parts.push({
        text: ch,
        isHeart,
        note: isHeart ? 'tricky part' : undefined,
      });
    }
  }
  const safeSentence =
    sentence.trim().length > 0
      ? sentence.trim()
      : `Let us read the word ${cleanWord} together.`;
  return {
    id: `custom-${cleanWord}-${Date.now()}`,
    word: cleanWord,
    setId: 'custom',
    parts,
    sentences: [safeSentence],
    tip: 'Practice this tricky part by heart!',
    distractorGroups: [],
  };
}

