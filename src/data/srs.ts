import { FIRST_LEVEL_ID, shuffle, Word, WordSetId } from './words';
import {
  MASTERY_STARS,
  ORDERED_LEVEL_IDS,
  PlayerProgress,
  SPELLING_REVIEW_STARS,
  UNLOCK_LEVEL_RATIO,
  UNLOCK_NEXT_STARS,
  WordProgress,
} from './progressTypes';

// --- Spaced Repetition System (Leitner Boxes 0..5, round-based intervals) ---
const SRS_INTERVALS = [0, 1, 2, 3, 5, 8] as const;

function getWordStars(
  wordsMastered: Record<string, WordProgress>,
  wordId: string
): number {
  return wordsMastered[wordId]?.stars || 0;
}

function getWordBox(wp: WordProgress | undefined): number {
  if (!wp) return 0;
  if (typeof wp.box === 'number') return Math.max(0, Math.min(MASTERY_STARS, wp.box));
  return Math.max(0, Math.min(MASTERY_STARS, wp.stars));
}

export function applyWordSrs(
  prev: WordProgress | undefined,
  correct: boolean,
  currentRound: number
): WordProgress {
  if (!correct) {
    return markWordMissedSrs(prev, currentRound);
  }
  const cur: WordProgress = prev || {
    attempts: 0,
    correct: 0,
    stars: 0,
    box: 0,
    lastSeenRound: 0,
    dueAfterRound: 0,
  };
  const curBox = getWordBox(cur);
  const nextBox = Math.min(MASTERY_STARS, curBox + 1);
  const nextStars = Math.min(MASTERY_STARS, cur.stars + 1);
  return {
    attempts: cur.attempts + 1,
    correct: cur.correct + 1,
    stars: nextStars,
    box: nextBox,
    lastSeenRound: currentRound,
    dueAfterRound: currentRound + SRS_INTERVALS[nextBox],
  };
}

export function markWordMissedSrs(
  prev: WordProgress | undefined,
  currentRound: number
): WordProgress {
  const cur: WordProgress = prev || {
    attempts: 0,
    correct: 0,
    stars: 0,
    box: 0,
    lastSeenRound: 0,
    dueAfterRound: 0,
  };
  return {
    attempts: cur.attempts + 1,
    correct: cur.correct,
    stars: cur.stars,
    box: 0,
    lastSeenRound: currentRound,
    dueAfterRound: currentRound + 1,
  };
}

export interface SelectSrsOptions {
  /** Slots reserved for under-2★ words (prioritizing earlier-level stragglers first). */
  reservedStragglers?: number;
  /** Due 4★/5★ words guaranteed for no-Peek spelling check-ins whenever due. */
  minDueSpelling?: number;
  /** Optional minimum count of 0★ words (legacy alias; unused when reservedStragglers is set). */
  minUnstarred?: number;
  /** Maximum number of due 4★/5★ review words reserved in Step 3. */
  maxMastered?: number;
  excludeIds?: string[];
  anchorIds?: string[];
  /** Optional larger list (e.g. unlocked pool) to top up when `pool` is smaller than `count`. */
  overflowPool?: Word[];
  /** Probability (0..1) of reserving due 4★/5★ spelling checks. Defaults to 1 (always when due). */
  masteredChance?: number;
}

export interface LevelUnlockProgress {
  ready: number;
  required: number;
  total: number;
  unlocked: boolean;
}

/**
 * Words required at `UNLOCK_NEXT_STARS` (2★) to unlock the next level:
 * 80% rounded down, with a minimum of 1 so tiny levels cannot auto-unlock.
 */
export function getLevelUnlockRequirement(levelWordCount: number): number {
  if (levelWordCount <= 0) return 0;
  return Math.max(1, Math.floor(levelWordCount * UNLOCK_LEVEL_RATIO));
}

export function getLevelUnlockProgress(
  levelId: Exclude<WordSetId, 'custom'>,
  words: Word[],
  wordsMastered: Record<string, WordProgress>
): LevelUnlockProgress {
  const levelWords = words.filter((w) => w.setId === levelId);
  const total = levelWords.length;
  const required = getLevelUnlockRequirement(total);
  const ready = levelWords.filter(
    (w) => getWordStars(wordsMastered, w.id) >= UNLOCK_NEXT_STARS
  ).length;
  return {
    ready,
    required,
    total,
    unlocked: total === 0 || ready >= required,
  };
}

/**
 * Returns the highest unlocked level index (0 = Level 1 only, 1 = Levels 1-2, ...).
 * Level N+1 unlocks once 80% (rounded down, min 1) of Level N reaches `UNLOCK_NEXT_STARS` (2★).
 */
export function getUnlockedLevelIndex(
  words: Word[],
  wordsMastered: Record<string, WordProgress>
): number {
  let unlockedIdx = 0;
  for (let i = 0; i < ORDERED_LEVEL_IDS.length - 1; i++) {
    const levelId = ORDERED_LEVEL_IDS[i];
    if (levelId === 'custom') continue;
    if (getLevelUnlockProgress(levelId, words, wordsMastered).unlocked) {
      unlockedIdx = i + 1;
    } else {
      break;
    }
  }
  return unlockedIdx;
}

export function isLevelUnlocked(
  setId: Word['setId'] | 'mixed',
  words: Word[],
  wordsMastered: Record<string, WordProgress>
): boolean {
  if (setId === 'custom') return true;
  const maxIdx = getUnlockedLevelIndex(words, wordsMastered);
  if (setId === 'mixed') return maxIdx >= 1;
  const idx = ORDERED_LEVEL_IDS.indexOf(setId);
  return idx !== -1 && idx <= maxIdx;
}

/**
 * Returns ONLY words from currently unlocked levels (plus custom words).
 * Harder levels join the shared pool once 80% (rounded down) of the previous level reaches 2★.
 */
export function getUnlockedWords(
  allWords: Word[],
  wordsMastered: Record<string, WordProgress>
): Word[] {
  const maxIdx = getUnlockedLevelIndex(allWords, wordsMastered);
  const allowedSets = new Set<string>(ORDERED_LEVEL_IDS.slice(0, maxIdx + 1));
  return allWords.filter((w) => w.setId === 'custom' || allowedSets.has(w.setId));
}

/**
 * Returns the default round target set: the unified unlocked pool ('mixed') once
 * 2+ levels are unlocked, or the first level when only Level 1 is unlocked.
 */
export function findNextActiveSet(
  words: Word[],
  wordsMastered: Record<string, WordProgress>
): WordSetId | 'mixed' {
  const maxIdx = getUnlockedLevelIndex(words, wordsMastered);
  return maxIdx >= 1 ? 'mixed' : FIRST_LEVEL_ID;
}

/**
 * Selects a varied batch from the unlocked pool using spaced repetition:
 * 1. Reserves up to `reservedStragglers` (default 2) slots for under-2★ words,
 *    prioritizing due earlier-level stragglers so left-behind words never slip away.
 * 2. Reserves up to `minDueSpelling` (default 1) slot for a due 4★/5★ word so
 *    independent spelling checks stay regular.
 * 3. Fills remaining slots across the pool by: due now → lowest stars →
 *    oldest due round → least recently seen (random tie-break).
 * 4. Tops up from `overflowPool` only if `pool` is smaller than `count`.
 */
export function selectSrsWords(
  pool: Word[],
  progress: Pick<PlayerProgress, 'wordsMastered' | 'srsRoundCounter'>,
  count: number,
  opts: SelectSrsOptions = {}
): Word[] {
  const {
    reservedStragglers = 2,
    minDueSpelling,
    maxMastered = 1,
    excludeIds = [],
    anchorIds = [],
    overflowPool = [],
    masteredChance = 1,
  } = opts;
  const dueSpellingTarget =
    minDueSpelling !== undefined ? minDueSpelling : Math.max(0, maxMastered);
  if (pool.length === 0 && overflowPool.length === 0) return [];
  if (count <= 0) return [];

  const primaryPool: Word[] = [];
  const primaryIds = new Set<string>();
  for (const w of pool) {
    if (!primaryIds.has(w.id)) {
      primaryIds.add(w.id);
      primaryPool.push(w);
    }
  }
  const extraOverflow: Word[] = [];
  const combinedIds = new Set(primaryIds);
  for (const w of overflowPool) {
    if (!combinedIds.has(w.id)) {
      combinedIds.add(w.id);
      extraOverflow.push(w);
    }
  }
  const combinedPool = [...primaryPool, ...extraOverflow];
  const targetCount = Math.min(count, combinedPool.length);
  const currentRound = progress.srsRoundCounter || 0;
  const excludeSet = new Set(excludeIds);
  const anchorSet = new Set(anchorIds);
  const picked: Word[] = [];
  const pickedIds = new Set<string>();

  const levelIndexMap = new Map<string, number>();
  ORDERED_LEVEL_IDS.forEach((id, idx) => levelIndexMap.set(id, idx));

  const starsOf = (w: Word) => getWordStars(progress.wordsMastered, w.id);
  const dueOf = (w: Word) => progress.wordsMastered[w.id]?.dueAfterRound ?? 0;
  const seenOf = (w: Word) => progress.wordsMastered[w.id]?.lastSeenRound ?? -1;
  const isDue = (w: Word) => dueOf(w) <= currentRound;
  const levelRank = (w: Word) => levelIndexMap.get(w.setId) ?? ORDERED_LEVEL_IDS.length;
  const excludedRank = (w: Word) => (excludeSet.has(w.id) ? 1 : 0);

  const sortStragglers = (items: Word[]) =>
    shuffle(items).sort((a, b) => {
      const exDiff = excludedRank(a) - excludedRank(b);
      if (exDiff !== 0) return exDiff;
      const dueFlagDiff = (isDue(a) ? 0 : 1) - (isDue(b) ? 0 : 1);
      if (dueFlagDiff !== 0) return dueFlagDiff;
      const lvlDiff = levelRank(a) - levelRank(b);
      if (lvlDiff !== 0) return lvlDiff;
      const starDiff = starsOf(a) - starsOf(b);
      if (starDiff !== 0) return starDiff;
      const dueDiff = dueOf(a) - dueOf(b);
      if (dueDiff !== 0) return dueDiff;
      return seenOf(a) - seenOf(b);
    });

  const sortByOldestDue = (items: Word[]) =>
    shuffle(items).sort((a, b) => {
      const exDiff = excludedRank(a) - excludedRank(b);
      if (exDiff !== 0) return exDiff;
      const dueDiff = dueOf(a) - dueOf(b);
      if (dueDiff !== 0) return dueDiff;
      return seenOf(a) - seenOf(b);
    });

  const sortByUnifiedPriority = (items: Word[]) =>
    shuffle(items).sort((a, b) => {
      const exDiff = excludedRank(a) - excludedRank(b);
      if (exDiff !== 0) return exDiff;
      const dueFlagDiff = (isDue(a) ? 0 : 1) - (isDue(b) ? 0 : 1);
      if (dueFlagDiff !== 0) return dueFlagDiff;
      const starDiff = starsOf(a) - starsOf(b);
      if (starDiff !== 0) return starDiff;
      const dueDiff = dueOf(a) - dueOf(b);
      if (dueDiff !== 0) return dueDiff;
      return seenOf(a) - seenOf(b);
    });

  const add = (w: Word) => {
    if (picked.length >= targetCount || pickedIds.has(w.id)) return false;
    picked.push(w);
    pickedIds.add(w.id);
    return true;
  };

  // Step 0: Include any anchored non-mastered words if explicitly requested.
  if (anchorSet.size > 0) {
    const anchored = shuffle(
      combinedPool.filter((w) => anchorSet.has(w.id) && starsOf(w) < MASTERY_STARS)
    );
    for (const w of anchored) add(w);
  }

  // Step 1: Reserve up to `reservedStragglers` slots for under-2★ words (earlier levels first).
  if (reservedStragglers > 0) {
    const stragglers = sortStragglers(
      primaryPool.filter((w) => starsOf(w) < UNLOCK_NEXT_STARS && !pickedIds.has(w.id))
    );
    let stragglerCount = 0;
    for (const w of stragglers) {
      if (stragglerCount >= reservedStragglers || picked.length >= targetCount) break;
      if (add(w)) stragglerCount += 1;
    }
  }

  // Step 2: Deterministically include due 4★/5★ spelling check-ins whenever due.
  if (dueSpellingTarget > 0 && Math.random() < masteredChance) {
    const dueSpelling = sortByOldestDue(
      primaryPool.filter(
        (w) => starsOf(w) >= SPELLING_REVIEW_STARS && isDue(w) && !pickedIds.has(w.id)
      )
    );
    let spellingCount = 0;
    for (const w of dueSpelling) {
      if (spellingCount >= dueSpellingTarget || picked.length >= targetCount) break;
      if (add(w)) spellingCount += 1;
    }
  }

  // Step 3: Fill remaining slots from the primary pool (due now → lowest ★ → oldest due/seen).
  for (const w of sortByUnifiedPriority(primaryPool)) {
    if (picked.length >= targetCount) break;
    add(w);
  }

  // Step 4: Only draw from overflowPool if the primary pool was smaller than targetCount.
  if (picked.length < targetCount && extraOverflow.length > 0) {
    for (const w of sortByUnifiedPriority(extraOverflow)) {
      if (picked.length >= targetCount) break;
      add(w);
    }
  }

  return shuffle(picked);
}

/**
 * Picks words for the Teach stage, strictly NEVER selecting words that already have 5 stars.
 */
export function selectTeachCandidates(
  missed: Word[],
  known: Word[],
  setPool: Word[],
  wordsMastered: Record<string, WordProgress>,
  maxCount: number
): Word[] {
  const isTeachable = (w: Word) => getWordStars(wordsMastered, w.id) < MASTERY_STARS;
  const chosen: Word[] = [];
  const chosenIds = new Set<string>();

  const pushUnique = (w: Word) => {
    if (chosen.length >= maxCount || chosenIds.has(w.id) || !isTeachable(w)) return;
    chosen.push(w);
    chosenIds.add(w.id);
  };

  // Missed words (< 5 stars) always come first
  for (const w of missed) pushUnique(w);

  // If no missed teachable words, fall back to unstarred words in the set, then 1-4 star review words
  if (chosen.length === 0) {
    const unstarredInSet = shuffle(
      setPool.filter((w) => getWordStars(wordsMastered, w.id) === 0)
    );
    for (const w of unstarredInSet) {
      if (chosen.length >= Math.min(2, maxCount)) break;
      pushUnique(w);
    }
  }
  if (chosen.length === 0) {
    const learningKnown = shuffle(known.filter(isTeachable));
    for (const w of learningKnown) {
      if (chosen.length >= Math.min(2, maxCount)) break;
      pushUnique(w);
    }
  }
  if (chosen.length === 0) {
    const learningInSet = shuffle(setPool.filter(isTeachable));
    for (const w of learningInSet) {
      if (chosen.length >= Math.min(2, maxCount)) break;
      pushUnique(w);
    }
  }

  return chosen;
}
