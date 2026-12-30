import { FIRST_LEVEL_ID, WORD_SETS, Word, WordSetId, shuffle } from './words';
import {
  ActiveFullRound,
  MASTERY_STARS,
  MiniGameId,
  PlayerProgress,
  RoundStageId,
  SPELLING_REVIEW_STARS,
  STICKERS,
  TestAnswer,
  UNLOCK_NEXT_STARS,
  applyWordSrs,
  markWordMissedSrs,
} from './stickers';
import { findNextActiveSet, isLevelUnlocked, selectSrsWords, selectTeachCandidates } from './srs';
import {
  FREE_PLAY_SIZE,
  FULL_ROUND_STAGES,
  GAME_WORDS_PER_STAGE,
  MAX_TEACH_WORDS_PER_ROUND,
  TEST_WORDS_PER_ROUND,
} from '../gameConfig';

export interface EarnStickersResult {
  next: PlayerProgress;
  newlyEarned: string[];
}

/** Adds any newly earned stickers to both the unlocked list and the reveal queue. */
export function earnNewStickers(candidate: PlayerProgress): EarnStickersResult {
  const newlyEarned: string[] = [];
  for (const sticker of STICKERS) {
    if (!candidate.unlockedStickers.includes(sticker.id) && sticker.check(candidate)) {
      newlyEarned.push(sticker.id);
    }
  }
  if (newlyEarned.length === 0) {
    return { next: candidate, newlyEarned: [] };
  }
  return {
    next: {
      ...candidate,
      unlockedStickers: [...candidate.unlockedStickers, ...newlyEarned],
      pendingRevealIds: [...candidate.pendingRevealIds, ...newlyEarned],
    },
    newlyEarned,
  };
}

export function getPoolForSet(setId: WordSetId | 'mixed', unlockedWords: Word[]): Word[] {
  if (setId === 'mixed') return unlockedWords;
  const matches = unlockedWords.filter((word) => word.setId === setId);
  if (matches.length > 0) return matches;
  return unlockedWords.filter((word) => word.setId === FIRST_LEVEL_ID);
}

export function getSetTitle(setId: WordSetId | 'mixed'): string {
  if (setId === 'mixed') return 'Mixed Trail';
  if (setId === 'custom') return 'Custom List';
  return (WORD_SETS.find((set) => set.id === setId) || WORD_SETS[0]).title;
}

interface TargetSetParams {
  selectedSet: WordSetId | 'mixed';
  setOverride?: WordSetId | 'mixed';
  allWords: Word[];
  unlockedWords: Word[];
  wordsMastered: PlayerProgress['wordsMastered'];
}

/** Picks the level to play, falling back to the next unlocked level when needed. */
export function resolveRoundTargetSet({
  selectedSet,
  setOverride,
  allWords,
  unlockedWords,
  wordsMastered,
}: TargetSetParams): WordSetId | 'mixed' {
  let targetSet = setOverride ?? selectedSet;
  if (!isLevelUnlocked(targetSet, allWords, wordsMastered)) {
    targetSet = findNextActiveSet(allWords, wordsMastered);
  }
  // If no explicit set override and the current set is completely 2★+ or mastered,
  // advance to the next active unlocked set.
  if (!setOverride && targetSet !== 'mixed' && targetSet !== 'custom') {
    const curPool = getPoolForSet(targetSet, unlockedWords);
    const allAtUnlockStars = curPool.every(
      (word) => (wordsMastered[word.id]?.stars || 0) >= UNLOCK_NEXT_STARS,
    );
    if (allAtUnlockStars) {
      targetSet = findNextActiveSet(allWords, wordsMastered);
    }
  }
  return targetSet;
}

export interface FullRoundStart {
  targetSet: WordSetId | 'mixed';
  testBatch: Word[];
  activeRound: ActiveFullRound;
}

export function createFullRoundStart({
  progress,
  selectedSet,
  setOverride,
  allWords,
  unlockedWords,
}: Omit<TargetSetParams, 'wordsMastered'> & { progress: PlayerProgress }): FullRoundStart {
  const targetSet = resolveRoundTargetSet({
    selectedSet,
    setOverride,
    allWords,
    unlockedWords,
    wordsMastered: progress.wordsMastered,
  });
  const pool = getPoolForSet(targetSet, unlockedWords);
  const testBatch = selectSrsWords(
    pool,
    progress,
    Math.min(TEST_WORDS_PER_ROUND, unlockedWords.length),
    { minUnstarred: 3, maxMastered: 1, overflowPool: unlockedWords, masteredChance: 0.25 },
  );
  return {
    targetSet,
    testBatch,
    activeRound: {
      setId: targetSet,
      setTitle: getSetTitle(targetSet),
      stage: 'test',
      knownIds: [],
      teachIds: [],
      focusIds: [],
      stageWordIndex: 0,
    },
  };
}

export interface FullRoundTestResult {
  nextProgress: PlayerProgress;
  masteryStarsEarned: number;
  known: Word[];
  missed: Word[];
}

/**
 * Applies ordered Test results, selects teach/focus words, and advances to Teach or Bubble Pop.
 * Only the Test updates mastery stars and SRS. Words at 4★+ require a spelling answer.
 */
export function completeFullRoundTest({
  progress,
  selectedSet,
  setTitle,
  answers,
}: {
  progress: PlayerProgress;
  selectedSet: WordSetId | 'mixed';
  setTitle: string;
  answers: TestAnswer[];
}): FullRoundTestResult {
  const currentRound = progress.srsRoundCounter || 0;
  const updatedMastered = { ...progress.wordsMastered };
  const known: Word[] = [];
  const missed: Word[] = [];
  let masteryStarsEarned = 0;
  let currentStreak = progress.currentStreak || 0;
  let bestStreak = progress.bestStreak;

  for (const answer of answers) {
    const prev = updatedMastered[answer.word.id];
    const prevStars = prev?.stars || 0;
    const needsSpelling = prevStars >= SPELLING_REVIEW_STARS;
    const passed = answer.correct && (!needsSpelling || answer.mode === 'spell');

    if (passed) {
      known.push(answer.word);
      const next = applyWordSrs(prev, true, currentRound);
      if (next.stars > prevStars) {
        masteryStarsEarned += 1;
      }
      updatedMastered[answer.word.id] = next;
      currentStreak += 1;
      bestStreak = Math.max(bestStreak, currentStreak);
    } else {
      missed.push(answer.word);
      const missedProgress = markWordMissedSrs(prev, currentRound);
      // A failed 5★ review drops the word to 4★ so it must be spelled independently again.
      updatedMastered[answer.word.id] =
        prevStars >= MASTERY_STARS
          ? { ...missedProgress, stars: MASTERY_STARS - 1 }
          : missedProgress;
      currentStreak = 0;
    }
  }

  const testRoundPool = [...missed, ...known];
  const teachWords = selectTeachCandidates(
    missed,
    known,
    testRoundPool,
    updatedMastered,
    MAX_TEACH_WORDS_PER_ROUND,
  );

  // Build the round's practice list strictly from this round's Test & Teach words so
  // every mini-game reuses the same words.
  const focusTargetCount = Math.min(GAME_WORDS_PER_STAGE, testRoundPool.length);
  const pickedFocus: Word[] = [];
  const pickedFocusIds = new Set<string>();
  const addFocus = (word: Word) => {
    if (pickedFocus.length >= focusTargetCount || pickedFocusIds.has(word.id)) return;
    pickedFocus.push(word);
    pickedFocusIds.add(word.id);
  };
  for (const teachWord of teachWords) addFocus(teachWord);
  for (const missedWord of missed) addFocus(missedWord);
  const nonMasteredKnown = shuffle(
    known.filter((word) => (updatedMastered[word.id]?.stars || 0) < MASTERY_STARS),
  );
  for (const knownWord of nonMasteredKnown) addFocus(knownWord);
  const masteredKnown = shuffle(
    known.filter((word) => (updatedMastered[word.id]?.stars || 0) >= MASTERY_STARS),
  );
  for (const knownWord of masteredKnown) addFocus(knownWord);
  const mixedFocusWords = shuffle(pickedFocus);

  const nextStage: RoundStageId = teachWords.length > 0 ? 'teach' : 'bubble-pop';
  const nextRound: ActiveFullRound = {
    setId: selectedSet,
    setTitle,
    stage: nextStage,
    knownIds: known.map((word) => word.id),
    teachIds: teachWords.map((word) => word.id),
    focusIds: mixedFocusWords.map((word) => word.id),
    stageWordIndex: 0,
  };

  const candidate: PlayerProgress = {
    ...progress,
    quickChecksCompleted: progress.quickChecksCompleted + 1,
    currentStreak,
    bestStreak,
    wordsMastered: updatedMastered,
    activeRound: nextRound,
  };
  const { next } = earnNewStickers(candidate);

  return { nextProgress: next, masteryStarsEarned, known, missed };
}

export interface FullRoundAdvanceResult {
  nextProgress: PlayerProgress;
  completedRound: boolean;
  pendingStickerIds: string[];
}

/** Advances within the current stage, to the next stage, or completes the full round. */
export function advanceFullRound({
  progress,
  activeRound,
  activeStageWordListLength,
}: {
  progress: PlayerProgress;
  activeRound: ActiveFullRound;
  activeStageWordListLength: number;
}): FullRoundAdvanceResult {
  const curStageIdx = FULL_ROUND_STAGES.findIndex((stage) => stage.id === activeRound.stage);
  const hasMoreWordsInStage = activeRound.stageWordIndex + 1 < activeStageWordListLength;

  // Increment wordsTaughtCount when finishing teaching each word.
  const taughtBump = activeRound.stage === 'teach' ? 1 : 0;

  if (hasMoreWordsInStage) {
    const nextProgress = earnNewStickers({
      ...progress,
      wordsTaughtCount: progress.wordsTaughtCount + taughtBump,
      activeRound: {
        ...activeRound,
        stageWordIndex: activeRound.stageWordIndex + 1,
      },
    }).next;
    return { nextProgress, completedRound: false, pendingStickerIds: [] };
  }

  // Finished all words for this stage -> advance in exact order with a fresh shuffle.
  const gamesPlayedNext =
    activeRound.stage !== 'test' && activeRound.stage !== 'teach'
      ? {
          ...progress.gamesPlayed,
          [activeRound.stage]: (progress.gamesPlayed[activeRound.stage] || 0) + 1,
        }
      : progress.gamesPlayed;

  if (curStageIdx < FULL_ROUND_STAGES.length - 1) {
    const nextStage = FULL_ROUND_STAGES[curStageIdx + 1].id;
    const baseIds =
      activeRound.focusIds.length > 0
        ? activeRound.focusIds
        : activeRound.teachIds.length > 0
          ? activeRound.teachIds
          : activeRound.knownIds;
    const shuffledIds = shuffle([...baseIds]);

    const nextProgress = earnNewStickers({
      ...progress,
      wordsTaughtCount: progress.wordsTaughtCount + taughtBump,
      gamesPlayed: gamesPlayedNext,
      activeRound: {
        ...activeRound,
        stage: nextStage,
        focusIds: shuffledIds,
        stageWordIndex: 0,
      },
    }).next;
    return { nextProgress, completedRound: false, pendingStickerIds: [] };
  }

  // Completed all stages -> advance the SRS round counter so due intervals tick forward.
  const candidate: PlayerProgress = {
    ...progress,
    roundsCompleted: progress.roundsCompleted + 1,
    srsRoundCounter: (progress.srsRoundCounter || 0) + 1,
    gamesPlayed: gamesPlayedNext,
    activeRound: null,
  };
  const { next } = earnNewStickers(candidate);
  return {
    nextProgress: next,
    completedRound: true,
    pendingStickerIds: [...next.pendingRevealIds],
  };
}

export interface FreePlayStart {
  targetSet: WordSetId | 'mixed';
  activeGame: MiniGameId;
  roundWords: Word[];
  roundPool: Word[];
  lastFreePlayIds: string[];
}

export function createFreePlayStart({
  progress,
  selectedSet,
  setOverride,
  allWords,
  unlockedWords,
  lastFreePlayIds,
  gameId,
}: Omit<TargetSetParams, 'wordsMastered'> & {
  progress: PlayerProgress;
  lastFreePlayIds: string[];
  gameId: MiniGameId;
}): FreePlayStart {
  const targetSet = resolveRoundTargetSet({
    selectedSet,
    setOverride,
    allWords,
    unlockedWords,
    wordsMastered: progress.wordsMastered,
  });
  const pool = getPoolForSet(targetSet, unlockedWords);
  const chosen = selectSrsWords(
    pool,
    progress,
    Math.min(FREE_PLAY_SIZE, unlockedWords.length),
    {
      minUnstarred: 3,
      maxMastered: 1,
      excludeIds: lastFreePlayIds,
      overflowPool: unlockedWords,
      masteredChance: 0.25,
    },
  );
  return {
    targetSet,
    activeGame: gameId,
    roundWords: chosen,
    roundPool: pool.length >= 6 ? pool : unlockedWords,
    lastFreePlayIds: chosen.map((word) => word.id),
  };
}

export interface FreePlayFinishResult {
  nextProgress: PlayerProgress;
  pendingStickerIds: string[];
}

/** Free play is practice-only: it counts game plays and game stickers, not rounds or SRS. */
export function finishFreePlayRound({
  progress,
  activeGame,
}: {
  progress: PlayerProgress;
  activeGame: MiniGameId;
}): FreePlayFinishResult {
  const candidate: PlayerProgress = {
    ...progress,
    gamesPlayed: {
      ...progress.gamesPlayed,
      [activeGame]: (progress.gamesPlayed[activeGame] || 0) + 1,
    },
  };
  const { next } = earnNewStickers(candidate);
  return { nextProgress: next, pendingStickerIds: [...next.pendingRevealIds] };
}
