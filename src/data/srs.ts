import { FIRST_LEVEL_ID, shuffle, Word, WordSetId } from './words';
import {
  MASTERY_STARS,
  ORDERED_LEVEL_IDS,
  PlayerProgress,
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
  firstTry: boolean,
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
  const curBox = getWordBox(cur);

  if (firstTry) {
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

  // Assisted correct (needed another try): bump 0-star word to 1 star, keep existing stars, review sooner
  const nextBox = Math.min(1, curBox > 0 ? 1 : 0);
  const nextStars = cur.stars === 0 ? 1 : cur.stars;
  return {
    attempts: cur.attempts + 1,
    correct: cur.correct + 1,
    stars: nextStars,
    box: nextBox,
    lastSeenRound: currentRound,
    dueAfterRound: currentRound + 1,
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
  minUnstarred?: number;
  maxMastered?: number;
  excludeIds?: string[];
  anchorIds?: string[];
  /** Optional larger list (e.g. full word bank) to draw unstarred words from if `pool` is running out of non-5-star words. */
  overflowPool?: Word[];
  /** Probability (0..1) of sneaking in up to `maxMastered` due 5-star word for review. */
  masteredChance?: number;
}

/**
 * Returns the highest unlocked level index (0 = Level 1 only, 1 = Levels 1-2, ...).
 * Level N+1 unlocks only once EVERY word in Level N has at least `UNLOCK_NEXT_STARS` (2) stars.
 */
export function getUnlockedLevelIndex(
  words: Word[],
  wordsMastered: Record<string, WordProgress>
): number {
  let unlockedIdx = 0;
  for (let i = 0; i < ORDERED_LEVEL_IDS.length - 1; i++) {
    const levelWords = words.filter((w) => w.setId === ORDERED_LEVEL_IDS[i]);
    if (levelWords.length === 0) {
      unlockedIdx = i + 1;
      continue;
    }
    const allReady = levelWords.every(
      (w) => getWordStars(wordsMastered, w.id) >= UNLOCK_NEXT_STARS
    );
    if (allReady) {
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
 * Keeps harder levels locked until every earlier-level word reaches 2+ stars.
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
 * Finds the highest-priority UNLOCKED level that still has unstarred or non-5-star words.
 * Never skips ahead into locked levels!
 */
export function findNextActiveSet(
  words: Word[],
  wordsMastered: Record<string, WordProgress>
): WordSetId | 'mixed' {
  const maxIdx = getUnlockedLevelIndex(words, wordsMastered);
  const unlockedSets = ORDERED_LEVEL_IDS.slice(0, maxIdx + 1);
  // Prefer the newest unlocked level that still has unstarred (0-star) words
  for (let i = unlockedSets.length - 1; i >= 0; i--) {
    const s = unlockedSets[i];
    if (words.some((w) => w.setId === s && getWordStars(wordsMastered, w.id) === 0)) {
      return s;
    }
  }
  for (const s of unlockedSets) {
    if (words.some((w) => w.setId === s && getWordStars(wordsMastered, w.id) < MASTERY_STARS)) {
      return s;
    }
  }
  return maxIdx >= 1 ? 'mixed' : FIRST_LEVEL_ID;
}

/**
 * Selects a varied batch of words using spaced repetition:
 * 1. Guarantees at least `minUnstarred` (default 3) words with 0 stars (drawing from `overflowPool` if `pool` runs out).
 * 2. Optionally includes up to `maxMastered` (default 1) DUE 5-star word for spaced review.
 * 3. Prioritizes non-excluded due 1-4 star words and additional unstarred words from `pool`, then `overflowPool`.
 * 4. Falls back to remaining 5-star words only when literally no non-5-star words remain.
 */
export function selectSrsWords(
  pool: Word[],
  progress: Pick<PlayerProgress, 'wordsMastered' | 'srsRoundCounter'>,
  count: number,
  opts: SelectSrsOptions = {}
): Word[] {
  const {
    minUnstarred = 3,
    maxMastered = 1,
    excludeIds = [],
    anchorIds = [],
    overflowPool = [],
    masteredChance = 0.25,
  } = opts;
  if (pool.length === 0 && overflowPool.length === 0) return [];
  if (count <= 0) return [];

  const combinedPool: Word[] = [];
  const seenCombined = new Set<string>();
  for (const w of pool) {
    if (!seenCombined.has(w.id)) {
      seenCombined.add(w.id);
      combinedPool.push(w);
    }
  }
  for (const w of overflowPool) {
    if (!seenCombined.has(w.id)) {
      seenCombined.add(w.id);
      combinedPool.push(w);
    }
  }

  const targetCount = Math.min(count, combinedPool.length);
  const currentRound = progress.srsRoundCounter || 0;
  const excludeSet = new Set(excludeIds);
  const anchorSet = new Set(anchorIds);
  const picked: Word[] = [];
  const pickedIds = new Set<string>();

  const sortBySrsAge = (items: Word[], preferNotExcluded = true) =>
    shuffle(items).sort((a, b) => {
      if (preferNotExcluded) {
        const aEx = excludeSet.has(a.id) ? 1 : 0;
        const bEx = excludeSet.has(b.id) ? 1 : 0;
        if (aEx !== bEx) return aEx - bEx;
      }
      const wa = progress.wordsMastered[a.id];
      const wb = progress.wordsMastered[b.id];
      const dueA = wa?.dueAfterRound ?? 0;
      const dueB = wb?.dueAfterRound ?? 0;
      if (dueA !== dueB) return dueA - dueB;
      const seenA = wa?.lastSeenRound ?? -1;
      const seenB = wb?.lastSeenRound ?? -1;
      return seenA - seenB;
    });

  const add = (w: Word) => {
    if (picked.length >= targetCount || pickedIds.has(w.id)) return false;
    picked.push(w);
    pickedIds.add(w.id);
    return true;
  };

  const poolIdSet = new Set(pool.map((w) => w.id));
  const extraOverflow = combinedPool.filter((w) => !poolIdSet.has(w.id));

  // Partition primary pool & overflow pool by mastery level
  const unstarredPool = pool.filter((w) => getWordStars(progress.wordsMastered, w.id) === 0);
  const unstarredOverflow = extraOverflow.filter((w) => getWordStars(progress.wordsMastered, w.id) === 0);
  const learningPool = pool.filter((w) => {
    const s = getWordStars(progress.wordsMastered, w.id);
    return s > 0 && s < MASTERY_STARS;
  });
  const learningOverflow = extraOverflow.filter((w) => {
    const s = getWordStars(progress.wordsMastered, w.id);
    return s > 0 && s < MASTERY_STARS;
  });
  const dueLearningPool = learningPool.filter(
    (w) => (progress.wordsMastered[w.id]?.dueAfterRound ?? 0) <= currentRound
  );
  const futureLearningPool = learningPool.filter(
    (w) => (progress.wordsMastered[w.id]?.dueAfterRound ?? 0) > currentRound
  );
  const dueLearningOverflow = learningOverflow.filter(
    (w) => (progress.wordsMastered[w.id]?.dueAfterRound ?? 0) <= currentRound
  );
  const futureLearningOverflow = learningOverflow.filter(
    (w) => (progress.wordsMastered[w.id]?.dueAfterRound ?? 0) > currentRound
  );
  const masteredPool = pool.filter((w) => getWordStars(progress.wordsMastered, w.id) >= MASTERY_STARS);
  const dueMasteredPool = combinedPool.filter(
    (w) =>
      getWordStars(progress.wordsMastered, w.id) >= MASTERY_STARS &&
      (progress.wordsMastered[w.id]?.dueAfterRound ?? 0) <= currentRound
  );

  // Step 1: Guarantee at least `minUnstarred` zero-star words (primary pool first, then overflow further down the list!)
  const unstarredPoolSorted = sortBySrsAge(unstarredPool, true);
  const unstarredOverflowSorted = sortBySrsAge(unstarredOverflow, true);
  let unstarredPicked = 0;
  for (const w of unstarredPoolSorted) {
    if (unstarredPicked >= minUnstarred || picked.length >= targetCount) break;
    if (add(w)) unstarredPicked += 1;
  }
  for (const w of unstarredOverflowSorted) {
    if (unstarredPicked >= minUnstarred || picked.length >= targetCount) break;
    if (add(w)) unstarredPicked += 1;
  }

  // Step 2: Include anchored words (e.g. newly taught non-mastered words) if room remains
  const anchored = shuffle(
    combinedPool.filter(
      (w) => anchorSet.has(w.id) && !pickedIds.has(w.id) && getWordStars(progress.wordsMastered, w.id) < MASTERY_STARS
    )
  );
  for (const w of anchored) {
    add(w);
  }

  // Step 3: Occasionally sneak in at most `maxMastered` (default 1) DUE 5-star word for review
  if (maxMastered > 0 && dueMasteredPool.length > 0 && Math.random() < masteredChance) {
    const dueMasteredSorted = sortBySrsAge(dueMasteredPool, true);
    let masteredPicked = 0;
    for (const w of dueMasteredSorted) {
      if (masteredPicked >= maxMastered || picked.length >= targetCount) break;
      if (add(w)) masteredPicked += 1;
    }
  }

  // Step 4: Fill with non-excluded due 1-4 star words, then non-excluded extra unstarred words (primary pool)
  const dueLearningPoolSorted = sortBySrsAge(dueLearningPool, true);
  for (const w of dueLearningPoolSorted) {
    if (!excludeSet.has(w.id)) add(w);
  }
  for (const w of unstarredPoolSorted) {
    if (!excludeSet.has(w.id)) add(w);
  }

  // Step 5: Pull additional unstarred words from further down the list BEFORE repeating 5-star words
  for (const w of unstarredOverflowSorted) {
    if (!excludeSet.has(w.id)) add(w);
  }

  // Step 6: Fill with remaining non-5-star words (due/future learning & remaining unstarred)
  for (const w of dueLearningPoolSorted) add(w);
  for (const w of sortBySrsAge(futureLearningPool, true)) add(w);
  for (const w of unstarredPoolSorted) add(w);
  for (const w of unstarredOverflowSorted) add(w);
  for (const w of sortBySrsAge(dueLearningOverflow, true)) add(w);
  for (const w of sortBySrsAge(futureLearningOverflow, true)) add(w);

  // Step 7: Only use 5-star mastered words to fill remaining slots when no non-5-star words are left
  for (const w of sortBySrsAge(masteredPool, true)) add(w);
  for (const w of sortBySrsAge(extraOverflow.filter((x) => getWordStars(progress.wordsMastered, x.id) >= MASTERY_STARS), true)) {
    add(w);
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
