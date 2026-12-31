import { describe, expect, it } from 'vitest';
import { FULL_ROUND_STAGES, FREE_PLAY_SIZE, TEST_WORDS_PER_ROUND } from '../../gameConfig';
import {
  advanceFullRound,
  completeFullRoundTest,
  createFreePlayStart,
  createFullRoundStart,
  earnNewStickers,
  finishFreePlayRound,
  getPoolForSet,
  getSetTitle,
  recordSpellingCheckAnswer,
  resolveRoundTargetSet,
} from '../roundFlow';
import {
  MASTERY_STARS,
  PlayerProgress,
  TestAnswer,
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

function answer(
  word: Word,
  correct = true,
  mode: TestAnswer['mode'] = 'recognize',
): TestAnswer {
  return { word, correct, mode };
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

  it('defaults normal rounds to the unified unlocked pool once Level 2 unlocks, unless an explicit override is given', () => {
    const firstLevel = wordsInLevel(FIRST_LEVEL_ID);
    const wordsMastered = teachAll(firstLevel.slice(0, 8), UNLOCK_NEXT_STARS);
    const unlockedWords = getUnlockedWords(HEART_WORDS, wordsMastered);

    const unifiedTarget = resolveRoundTargetSet({
      selectedSet: FIRST_LEVEL_ID,
      allWords: HEART_WORDS,
      unlockedWords,
      wordsMastered,
    });
    expect(unifiedTarget).toBe('mixed');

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
  it('applies ordered test results and moves to teach when missed words need teaching', () => {
    const progress = defaultProgress('Ada');
    const known = [HEART_WORDS[1], HEART_WORDS[2]];
    const missed = [HEART_WORDS[0]];

    const result = completeFullRoundTest({
      progress,
      selectedSet: FIRST_LEVEL_ID,
      setTitle: WORD_SETS[0].title,
      answers: [answer(known[0]), answer(known[1]), answer(missed[0], false)],
    });

    expect(result.masteryStarsEarned).toBe(2);
    expect(result.known.map((word) => word.id)).toEqual(known.map((word) => word.id));
    expect(result.missed.map((word) => word.id)).toEqual([missed[0].id]);
    expect(result.nextProgress.quickChecksCompleted).toBe(1);
    expect(result.nextProgress).not.toHaveProperty('totalStars');
    expect(result.nextProgress.currentStreak).toBe(0);
    expect(result.nextProgress.bestStreak).toBe(2);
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
      answers: [answer(known[0], true, 'spell'), answer(known[1], true, 'spell')],
    });

    expect(result.nextProgress.activeRound?.stage).toBe('bubble-pop');
    expect(result.nextProgress.activeRound?.teachIds).toEqual([]);
    expect(result.nextProgress.activeRound?.focusIds).toEqual(
      expect.arrayContaining(known.map((word) => word.id)),
    );
    expect(result.nextProgress.wordsMastered[known[0].id].stars).toBe(MASTERY_STARS);
    expect(result.masteryStarsEarned).toBe(0);
  });

  it('only adds one mastery star per word and requires no-Peek spelling at 4★ and 5★', () => {
    const word = HEART_WORDS[0];

    // 3★ -> 4★ by recognition.
    const atThree = completeFullRoundTest({
      progress: { ...defaultProgress('Ada'), wordsMastered: teachAll([word], 3) },
      selectedSet: FIRST_LEVEL_ID,
      setTitle: WORD_SETS[0].title,
      answers: [answer(word, true, 'recognize')],
    });
    expect(atThree.masteryStarsEarned).toBe(1);
    expect(atThree.nextProgress.wordsMastered[word.id].stars).toBe(4);
    expect(atThree.known).toHaveLength(1);

    // 4★ recognition defers star/SRS update to the end-of-round Spelling Check stage.
    const atFourRecognition = completeFullRoundTest({
      progress: { ...defaultProgress('Ada'), wordsMastered: teachAll([word], 4) },
      selectedSet: FIRST_LEVEL_ID,
      setTitle: WORD_SETS[0].title,
      answers: [answer(word, true, 'recognize')],
    });
    expect(atFourRecognition.masteryStarsEarned).toBe(0);
    expect(atFourRecognition.known).toHaveLength(1);
    expect(atFourRecognition.missed).toHaveLength(0);
    expect(atFourRecognition.nextProgress.activeRound?.spellingCheckIds).toEqual([word.id]);
    expect(atFourRecognition.nextProgress.wordsMastered[word.id].stars).toBe(4);

    // Passing the deferred Spelling Check promotes 4★ to 5★.
    const spelledFourPass = recordSpellingCheckAnswer({
      progress: atFourRecognition.nextProgress,
      word,
      correct: true,
    });
    expect(spelledFourPass.masteryStarsEarned).toBe(1);
    expect(spelledFourPass.nextProgress.wordsMastered[word.id]).toMatchObject({
      stars: 5,
      box: 5,
    });

    // Missing the deferred Spelling Check on a 5★ word drops it to 4★ and resets SRS.
    const spelledFiveMiss = recordSpellingCheckAnswer({
      progress: { ...defaultProgress('Ada'), wordsMastered: teachAll([word], 5) },
      word,
      correct: false,
    });
    expect(spelledFiveMiss.masteryStarsEarned).toBe(0);
    expect(spelledFiveMiss.nextProgress.wordsMastered[word.id]).toMatchObject({
      stars: 4,
      box: 0,
      dueAfterRound: 1,
    });

    // Missing recognition on a 5★ word drops it immediately without queuing Spelling Check.
    const missedFiveRecognition = completeFullRoundTest({
      progress: { ...defaultProgress('Ada'), wordsMastered: teachAll([word], 5) },
      selectedSet: FIRST_LEVEL_ID,
      setTitle: WORD_SETS[0].title,
      answers: [answer(word, false, 'recognize')],
    });
    expect(missedFiveRecognition.nextProgress.activeRound?.spellingCheckIds).toEqual([]);
    expect(missedFiveRecognition.nextProgress.wordsMastered[word.id]).toMatchObject({
      stars: 4,
      box: 0,
      dueAfterRound: 1,
    });

    // 4★ correct spelling reaches 5★.
    const atFourSpelling = completeFullRoundTest({
      progress: { ...defaultProgress('Ada'), wordsMastered: teachAll([word], 4) },
      selectedSet: FIRST_LEVEL_ID,
      setTitle: WORD_SETS[0].title,
      answers: [answer(word, true, 'spell')],
    });
    expect(atFourSpelling.masteryStarsEarned).toBe(1);
    expect(atFourSpelling.nextProgress.wordsMastered[word.id].stars).toBe(5);
    expect(atFourSpelling.nextProgress.wordsMastered[word.id].box).toBe(5);

    // 5★ spelling review keeps 5★; a miss drops to 4★ so it must be spelled again.
    const atFiveSpelling = completeFullRoundTest({
      progress: { ...defaultProgress('Ada'), wordsMastered: teachAll([word], 5) },
      selectedSet: FIRST_LEVEL_ID,
      setTitle: WORD_SETS[0].title,
      answers: [answer(word, true, 'spell')],
    });
    expect(atFiveSpelling.masteryStarsEarned).toBe(0);
    expect(atFiveSpelling.nextProgress.wordsMastered[word.id].stars).toBe(5);

    const atFiveMissed = completeFullRoundTest({
      progress: { ...defaultProgress('Ada'), wordsMastered: teachAll([word], 5) },
      selectedSet: FIRST_LEVEL_ID,
      setTitle: WORD_SETS[0].title,
      answers: [answer(word, false, 'spell')],
    });
    expect(atFiveMissed.masteryStarsEarned).toBe(0);
    expect(atFiveMissed.nextProgress.wordsMastered[word.id]).toMatchObject({
      stars: 4,
      box: 0,
      dueAfterRound: 1,
    });
  });

  it('tracks Test-only consecutive streaks and keeps the best session streak', () => {
    const words = HEART_WORDS.slice(0, 4);
    const progress: PlayerProgress = {
      ...defaultProgress('Ada'),
      currentStreak: 3,
      bestStreak: 4,
    };
    const result = completeFullRoundTest({
      progress,
      selectedSet: FIRST_LEVEL_ID,
      setTitle: WORD_SETS[0].title,
      answers: [
        answer(words[0], true),
        answer(words[1], true),
        answer(words[2], false),
        answer(words[3], true),
      ],
    });

    expect(result.nextProgress.currentStreak).toBe(1);
    expect(result.nextProgress.bestStreak).toBe(5);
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
    });

    expect(result.completedRound).toBe(false);
    expect(result.nextProgress.gamesPlayed['bubble-pop']).toBe(1);
    expect(result.nextProgress.wordsMastered).toEqual(progress.wordsMastered);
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
    });
    expect(fromTeach.nextProgress.activeRound?.stage).toBe('teach');
    expect(fromTeach.nextProgress.activeRound?.focusIds).toEqual([HEART_WORDS[1].id]);

    const fromKnown = advanceFullRound({
      progress,
      activeRound: { ...baseRound, teachIds: [] },
      activeStageWordListLength: 1,
    });
    expect(fromKnown.nextProgress.activeRound?.focusIds).toEqual([HEART_WORDS[2].id]);
  });

  it('skips spelling-check when empty and completes the round after sentence-bridge', () => {
    expect(FULL_ROUND_STAGES[FULL_ROUND_STAGES.length - 1].id).toBe('spelling-check');
    const progress: PlayerProgress = {
      ...defaultProgress('Ada'),
      bestStreak: 3,
      currentStreak: 2,
    };
    const activeRound = {
      setId: FIRST_LEVEL_ID,
      setTitle: WORD_SETS[0].title,
      stage: 'sentence-bridge' as const,
      knownIds: [HEART_WORDS[0].id],
      teachIds: [],
      focusIds: [HEART_WORDS[0].id],
      spellingCheckIds: [],
      stageWordIndex: 0,
    };

    const result = advanceFullRound({
      progress,
      activeRound,
      activeStageWordListLength: 1,
    });

    expect(result.completedRound).toBe(true);
    expect(result.nextProgress.activeRound).toBeNull();
    expect(result.nextProgress.roundsCompleted).toBe(1);
    expect(result.nextProgress.srsRoundCounter).toBe(1);
    expect(result.nextProgress.bestStreak).toBe(3);
    expect(result.nextProgress.currentStreak).toBe(2);
    expect(result.nextProgress.gamesPlayed['sentence-bridge']).toBe(1);
    expect(result.pendingStickerIds).toContain('first-step');
    expect(result.nextProgress.pendingRevealIds).toContain('first-step');
  });

  it('enters spelling-check when queued and finishes without bumping mini-game counts', () => {
    const progress = defaultProgress('Ada');
    const afterBridge = advanceFullRound({
      progress,
      activeRound: {
        setId: FIRST_LEVEL_ID,
        setTitle: WORD_SETS[0].title,
        stage: 'sentence-bridge',
        knownIds: [HEART_WORDS[0].id],
        teachIds: [],
        focusIds: [HEART_WORDS[0].id],
        spellingCheckIds: [HEART_WORDS[0].id],
        stageWordIndex: 0,
      },
      activeStageWordListLength: 1,
    });

    expect(afterBridge.completedRound).toBe(false);
    expect(afterBridge.nextProgress.activeRound?.stage).toBe('spelling-check');
    expect(afterBridge.nextProgress.gamesPlayed['sentence-bridge']).toBe(1);

    const afterSpelling = advanceFullRound({
      progress: afterBridge.nextProgress,
      activeRound: afterBridge.nextProgress.activeRound!,
      activeStageWordListLength: 1,
    });
    expect(afterSpelling.completedRound).toBe(true);
    expect(afterSpelling.nextProgress.roundsCompleted).toBe(1);
    expect(afterSpelling.nextProgress.gamesPlayed).toEqual(afterBridge.nextProgress.gamesPlayed);
  });
});

describe('free play completion', () => {
  it('counts game plays and game stickers without changing rounds, SRS, mastery, or streak', () => {
    const progress: PlayerProgress = {
      ...defaultProgress('Ada'),
      bestStreak: 5,
      currentStreak: 2,
      gamesPlayed: {
        'bubble-pop': 2,
        'heart-detective': 4,
        'tile-builder': 0,
        'sentence-bridge': 0,
      },
      wordsMastered: teachAll(HEART_WORDS.slice(0, 2), 1),
    };

    const first = finishFreePlayRound({
      progress,
      activeGame: 'heart-detective',
    });
    expect(first.nextProgress.roundsCompleted).toBe(0);
    expect(first.nextProgress.srsRoundCounter).toBe(0);
    expect(first.nextProgress.bestStreak).toBe(5);
    expect(first.nextProgress.currentStreak).toBe(2);
    expect(first.nextProgress.wordsMastered).toEqual(progress.wordsMastered);
    expect(first.nextProgress.gamesPlayed['heart-detective']).toBe(5);
    expect(first.pendingStickerIds).toContain('heart-spotter');
    expect(first.pendingStickerIds).not.toContain('first-step');
    expect(first.nextProgress.unlockedStickers).not.toContain('first-step');

    const second = finishFreePlayRound({
      progress: { ...first.nextProgress, pendingRevealIds: [] },
      activeGame: 'heart-detective',
    });
    expect(second.nextProgress.roundsCompleted).toBe(0);
    expect(second.nextProgress.gamesPlayed['heart-detective']).toBe(6);
    expect(second.pendingStickerIds.filter((id) => id === 'heart-spotter')).toHaveLength(0);
  });
});
