import { describe, expect, it } from 'vitest';
import { FULL_ROUND_STAGES, FREE_PLAY_SIZE, TEST_WORDS_PER_ROUND } from '../../gameConfig';
import {
  advanceFullRound,
  applyWordAttemptProgress,
  completeFullRoundTest,
  createFreePlayStart,
  createFullRoundStart,
  earnNewStickers,
  finishFreePlayRound,
  getPoolForSet,
  getSetTitle,
  resolveRoundTargetSet,
} from '../roundFlow';
import {
  MASTERY_STARS,
  PlayerProgress,
  UNLOCK_NEXT_STARS,
  WordProgress,
  defaultProgress,
  findNextActiveSet,
  getUnlockedWords,
} from '../stickers';
import { FIRST_LEVEL_ID, HEART_WORDS, WORD_SETS, Word } from '../words';

function teachAll(words: Word[], stars: number): Record<string, WordProgress> {
  return Object.fromEntries(
    words.map((word) => [
      word.id,
      { attempts: stars, correct: stars, stars, box: stars, lastSeenRound: 0, dueAfterRound: 0 },
    ]),
  );
}

function wordsInLevel(levelId: string): Word[] {
  return HEART_WORDS.filter((word) => word.setId === levelId);
}

describe('sticker and level helpers', () => {
  it('awards new stickers once and queues them for reveal', () => {
    const candidate: PlayerProgress = {
      ...defaultProgress('Ada'),
      roundsCompleted: 1,
    };
    const first = earnNewStickers(candidate);
    expect(first.newlyEarned).toEqual(['first-step']);
    expect(first.next.unlockedStickers).toContain('first-step');
    expect(first.next.pendingRevealIds).toContain('first-step');

    const second = earnNewStickers(first.next);
    expect(second.newlyEarned).toEqual([]);
    expect(second.next).toBe(first.next);
  });

  it('returns pools and titles for sets, mixed, custom, and unknown sets', () => {
    const unlockedWords = getUnlockedWords(HEART_WORDS, {});
    expect(getPoolForSet('mixed', unlockedWords)).toBe(unlockedWords);

    const firstLevel = unlockedWords.filter((word) => word.setId === FIRST_LEVEL_ID);
    expect(getPoolForSet(FIRST_LEVEL_ID, unlockedWords)).toEqual(firstLevel);
    expect(getPoolForSet('unknown-level', unlockedWords)).toEqual(firstLevel);

    expect(getSetTitle('mixed')).toBe('Mixed Trail');
    expect(getSetTitle('custom')).toBe('Custom List');
    expect(getSetTitle(FIRST_LEVEL_ID)).toBe(WORD_SETS[0].title);
    expect(getSetTitle('unknown-level')).toBe(WORD_SETS[0].title);
  });
});

describe('round start selection', () => {
  it('falls back from a locked selected set to the next active set', () => {
    const wordsMastered = {};
    const allWords = HEART_WORDS;
    const unlockedWords = getUnlockedWords(allWords, wordsMastered);
    const lockedSet = WORD_SETS[WORD_SETS.length - 1].id;

    const targetSet = resolveRoundTargetSet({
      selectedSet: lockedSet,
      allWords,
      unlockedWords,
      wordsMastered,
    });
    expect(targetSet).toBe(findNextActiveSet(allWords, wordsMastered));
    expect(targetSet).toBe(FIRST_LEVEL_ID);
  });

  it('auto-advances a completed unlocked set unless an explicit override is given', () => {
    const firstLevel = wordsInLevel(FIRST_LEVEL_ID);
    const wordsMastered = teachAll(firstLevel, UNLOCK_NEXT_STARS);
    const unlockedWords = getUnlockedWords(HEART_WORDS, wordsMastered);

    const autoTarget = resolveRoundTargetSet({
      selectedSet: FIRST_LEVEL_ID,
      allWords: HEART_WORDS,
      unlockedWords,
      wordsMastered,
    });
    expect(autoTarget).toBe(WORD_SETS[1].id);

    const pinnedTarget = resolveRoundTargetSet({
      selectedSet: FIRST_LEVEL_ID,
      setOverride: FIRST_LEVEL_ID,
      allWords: HEART_WORDS,
      unlockedWords,
      wordsMastered,
    });
    expect(pinnedTarget).toBe(FIRST_LEVEL_ID);
  });

  it('keeps custom and unlocked mixed selections without auto-advancing', () => {
    const firstLevel = wordsInLevel(FIRST_LEVEL_ID);
    const wordsMastered = teachAll(firstLevel, UNLOCK_NEXT_STARS);
    const unlockedWords = getUnlockedWords(HEART_WORDS, wordsMastered);

    expect(
      resolveRoundTargetSet({
        selectedSet: 'custom',
        allWords: HEART_WORDS,
        unlockedWords,
        wordsMastered,
      }),
    ).toBe('custom');

    expect(
      resolveRoundTargetSet({
        selectedSet: 'mixed',
        allWords: HEART_WORDS,
        unlockedWords,
        wordsMastered,
      }),
    ).toBe('mixed');
  });

  it('creates a full round with a test batch from the resolved set', () => {
    const progress = defaultProgress('Ada');
    const unlockedWords = getUnlockedWords(HEART_WORDS, progress.wordsMastered);
    const start = createFullRoundStart({
      progress,
      selectedSet: FIRST_LEVEL_ID,
      allWords: HEART_WORDS,
      unlockedWords,
    });

    expect(start.targetSet).toBe(FIRST_LEVEL_ID);
    expect(start.activeRound).toMatchObject({
      setId: FIRST_LEVEL_ID,
      setTitle: WORD_SETS[0].title,
      stage: 'test',
      knownIds: [],
      teachIds: [],
      focusIds: [],
      stageWordIndex: 0,
    });
    expect(start.testBatch).toHaveLength(
      Math.min(TEST_WORDS_PER_ROUND, unlockedWords.length),
    );
    expect(new Set(start.testBatch.map((word) => word.id)).size).toBe(start.testBatch.length);
    expect(start.testBatch.every((word) => word.setId === FIRST_LEVEL_ID)).toBe(true);
  });

  it('creates a free-play round using the requested game and unlocked pool', () => {
    const progress = defaultProgress('Ada');
    const unlockedWords = getUnlockedWords(HEART_WORDS, progress.wordsMastered);
    const start = createFreePlayStart({
      progress,
      selectedSet: FIRST_LEVEL_ID,
      allWords: HEART_WORDS,
      unlockedWords,
      lastFreePlayIds: [],
      gameId: 'tile-builder',
    });

    expect(start.targetSet).toBe(FIRST_LEVEL_ID);
    expect(start.activeGame).toBe('tile-builder');
    expect(start.roundWords).toHaveLength(Math.min(FREE_PLAY_SIZE, unlockedWords.length));
    expect(start.lastFreePlayIds).toEqual(start.roundWords.map((word) => word.id));
    expect(start.roundPool).toEqual(unlockedWords.filter((word) => word.setId === FIRST_LEVEL_ID));
  });
});

describe('full round progress', () => {
  it('applies test results and moves to teach when missed words need teaching', () => {
    const progress = defaultProgress('Ada');
    const known = [HEART_WORDS[1], HEART_WORDS[2]];
    const missed = [HEART_WORDS[0]];

    const result = completeFullRoundTest({
      progress,
      selectedSet: FIRST_LEVEL_ID,
      setTitle: WORD_SETS[0].title,
      known,
      missed,
    });

    expect(result.bonusStars).toBe(2);
    expect(result.nextProgress.totalStars).toBe(2);
    expect(result.nextProgress.quickChecksCompleted).toBe(1);
    expect(result.nextProgress.activeRound).toMatchObject({
      setId: FIRST_LEVEL_ID,
      setTitle: WORD_SETS[0].title,
      stage: 'teach',
      knownIds: known.map((word) => word.id),
      stageWordIndex: 0,
    });
    expect(result.nextProgress.activeRound?.teachIds).toContain(missed[0].id);
    expect(result.nextProgress.activeRound?.focusIds).toContain(missed[0].id);
    expect(result.nextProgress.wordsMastered[known[0].id].stars).toBe(1);
    expect(result.nextProgress.wordsMastered[missed[0].id].attempts).toBe(1);
  });

  it('skips teach when every known word is already mastered and nothing was missed', () => {
    const known = [HEART_WORDS[0], HEART_WORDS[1]];
    const progress: PlayerProgress = {
      ...defaultProgress('Ada'),
      wordsMastered: teachAll(known, MASTERY_STARS),
    };

    const result = completeFullRoundTest({
      progress,
      selectedSet: FIRST_LEVEL_ID,
      setTitle: WORD_SETS[0].title,
      known,
      missed: [],
    });

    expect(result.nextProgress.activeRound?.stage).toBe('bubble-pop');
    expect(result.nextProgress.activeRound?.teachIds).toEqual([]);
    expect(result.nextProgress.activeRound?.focusIds).toEqual(
      expect.arrayContaining(known.map((word) => word.id)),
    );
  });

  it('advances within a stage and only bumps wordsTaughtCount during teach', () => {
    const progress = defaultProgress('Ada');
    const activeRound = {
      setId: FIRST_LEVEL_ID,
      setTitle: WORD_SETS[0].title,
      stage: 'teach' as const,
      knownIds: [],
      teachIds: [HEART_WORDS[0].id, HEART_WORDS[1].id],
      focusIds: [HEART_WORDS[0].id, HEART_WORDS[1].id],
      stageWordIndex: 0,
    };

    const result = advanceFullRound({
      progress,
      activeRound,
      activeStageWordListLength: 2,
      roundBestStreak: 0,
    });

    expect(result.completedRound).toBe(false);
    expect(result.nextProgress.wordsTaughtCount).toBe(1);
    expect(result.nextProgress.activeRound?.stage).toBe('teach');
    expect(result.nextProgress.activeRound?.stageWordIndex).toBe(1);

    const practiceRound = {
      ...activeRound,
      stage: 'bubble-pop' as const,
      teachIds: [],
      stageWordIndex: 0,
    };
    const practiceResult = advanceFullRound({
      progress,
      activeRound: practiceRound,
      activeStageWordListLength: 2,
      roundBestStreak: 0,
    });
    expect(practiceResult.nextProgress.wordsTaughtCount).toBe(0);
    expect(practiceResult.nextProgress.activeRound?.stageWordIndex).toBe(1);
  });

  it('advances to the next stage and records game plays for practice games', () => {
    const progress = defaultProgress('Ada');
    const focusIds = [HEART_WORDS[0].id, HEART_WORDS[1].id];
    const activeRound = {
      setId: FIRST_LEVEL_ID,
      setTitle: WORD_SETS[0].title,
      stage: 'bubble-pop' as const,
      knownIds: [HEART_WORDS[2].id],
      teachIds: [],
      focusIds,
      stageWordIndex: 1,
    };

    const result = advanceFullRound({
      progress,
      activeRound,
      activeStageWordListLength: 2,
      roundBestStreak: 0,
    });

    expect(result.completedRound).toBe(false);
    expect(result.nextProgress.gamesPlayed['bubble-pop']).toBe(1);
    expect(result.nextProgress.activeRound).toMatchObject({
      stage: 'heart-detective',
      stageWordIndex: 0,
    });
    expect(new Set(result.nextProgress.activeRound?.focusIds).size).toBe(focusIds.length);
    expect([...(result.nextProgress.activeRound?.focusIds ?? [])].sort()).toEqual([...focusIds].sort());
  });

  it('falls back to teach or known ids when focus ids are empty', () => {
    const progress = defaultProgress('Ada');
    const baseRound = {
      setId: FIRST_LEVEL_ID,
      setTitle: WORD_SETS[0].title,
      stage: 'test' as const,
      knownIds: [HEART_WORDS[2].id],
      teachIds: [HEART_WORDS[1].id],
      focusIds: [],
      stageWordIndex: 0,
    };

    const fromTeach = advanceFullRound({
      progress,
      activeRound: baseRound,
      activeStageWordListLength: 1,
      roundBestStreak: 0,
    });
    expect(fromTeach.nextProgress.activeRound?.stage).toBe('teach');
    expect(fromTeach.nextProgress.activeRound?.focusIds).toEqual([HEART_WORDS[1].id]);

    const fromKnown = advanceFullRound({
      progress,
      activeRound: { ...baseRound, teachIds: [] },
      activeStageWordListLength: 1,
      roundBestStreak: 0,
    });
    expect(fromKnown.nextProgress.activeRound?.focusIds).toEqual([HEART_WORDS[2].id]);
  });

  it('completes the final stage, updates round stats, and queues stickers', () => {
    expect(FULL_ROUND_STAGES[FULL_ROUND_STAGES.length - 1].id).toBe('sentence-bridge');
    const progress: PlayerProgress = {
      ...defaultProgress('Ada'),
      bestStreak: 3,
    };
    const activeRound = {
      setId: FIRST_LEVEL_ID,
      setTitle: WORD_SETS[0].title,
      stage: 'sentence-bridge' as const,
      knownIds: [HEART_WORDS[0].id],
      teachIds: [],
      focusIds: [HEART_WORDS[0].id],
      stageWordIndex: 0,
    };

    const result = advanceFullRound({
      progress,
      activeRound,
      activeStageWordListLength: 1,
      roundBestStreak: 6,
    });

    expect(result.completedRound).toBe(true);
    expect(result.nextProgress.activeRound).toBeNull();
    expect(result.nextProgress.roundsCompleted).toBe(1);
    expect(result.nextProgress.srsRoundCounter).toBe(1);
    expect(result.nextProgress.bestStreak).toBe(6);
    expect(result.nextProgress.gamesPlayed['sentence-bridge']).toBe(1);
    expect(result.pendingStickerIds).toContain('first-step');
    expect(result.nextProgress.pendingRevealIds).toContain('first-step');
  });
});

describe('word attempts and free play completion', () => {
  it('tracks stars, streaks, and SRS on first-try and retry attempts', () => {
    const progress = defaultProgress('Ada');
    const word = HEART_WORDS[0];

    const firstTry = applyWordAttemptProgress(progress, word, true, 1);
    expect(firstTry.totalStars).toBe(2);
    expect(firstTry.currentStreak).toBe(1);
    expect(firstTry.bestStreak).toBe(1);
    expect(firstTry.wordsMastered[word.id]).toMatchObject({
      attempts: 1,
      correct: 1,
      stars: 1,
      box: 1,
    });

    const withRoundStreak = applyWordAttemptProgress(firstTry, HEART_WORDS[1], true, 7);
    expect(withRoundStreak.totalStars).toBe(4);
    expect(withRoundStreak.currentStreak).toBe(2);
    expect(withRoundStreak.bestStreak).toBe(7);

    const missed = applyWordAttemptProgress(withRoundStreak, word, false, 0);
    expect(missed.totalStars).toBe(5);
    expect(missed.currentStreak).toBe(0);
    expect(missed.bestStreak).toBe(7);
    expect(missed.wordsMastered[word.id].attempts).toBe(2);
  });

  it('finishes free play with round counters, game plays, and pending stickers', () => {
    const progress: PlayerProgress = {
      ...defaultProgress('Ada'),
      gamesPlayed: {
        'bubble-pop': 2,
        'heart-detective': 0,
        'tile-builder': 0,
        'sentence-bridge': 0,
      },
    };

    const first = finishFreePlayRound({
      progress,
      activeGame: 'heart-detective',
      roundBestStreak: 5,
    });
    expect(first.nextProgress.roundsCompleted).toBe(1);
    expect(first.nextProgress.srsRoundCounter).toBe(1);
    expect(first.nextProgress.bestStreak).toBe(5);
    expect(first.nextProgress.gamesPlayed['heart-detective']).toBe(1);
    expect(first.pendingStickerIds).toContain('first-step');
    expect(first.nextProgress.unlockedStickers).toContain('first-step');

    const second = finishFreePlayRound({
      progress: first.nextProgress,
      activeGame: 'heart-detective',
      roundBestStreak: 5,
    });
    expect(second.nextProgress.roundsCompleted).toBe(2);
    expect(second.nextProgress.gamesPlayed['heart-detective']).toBe(2);
    expect(second.pendingStickerIds.filter((id) => id === 'first-step')).toHaveLength(1);
  });
});
