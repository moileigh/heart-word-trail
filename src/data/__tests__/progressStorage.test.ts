import { beforeEach, describe, expect, it } from 'vitest';
import {
  defaultProgress,
  loadProgress,
  loadProfiles,
  removeProfile,
  saveProgress,
} from '../stickers';

const STORAGE_KEY = 'heart-word-trail-progress-v1';
const PROFILES_KEY = 'heart-word-trail-profiles-v1';

describe('progress storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('saves best streak and resets the session streak when loaded', () => {
    const progress = {
      ...defaultProgress('Maya'),
      roundsCompleted: 2,
      bestStreak: 5,
      currentStreak: 7,
    };
    saveProgress(progress);

    const loaded = loadProgress();
    expect(loaded.username).toBe('Maya');
    expect(loaded.roundsCompleted).toBe(2);
    expect(loaded.bestStreak).toBe(5);
    expect(loaded.currentStreak).toBe(0);
    expect(loaded).not.toHaveProperty('totalStars');
  });

  it('stores one profile per student and switches between them', () => {
    saveProgress({ ...defaultProgress('  Maya  '), roundsCompleted: 2 });
    saveProgress({ ...defaultProgress('Leo'), roundsCompleted: 3 });

    const profiles = loadProfiles();
    expect(Object.keys(profiles).sort()).toEqual(['leo', 'maya']);
    expect(profiles.maya.username).toBe('Maya');
    expect(profiles.maya.roundsCompleted).toBe(2);
    expect(profiles.leo.roundsCompleted).toBe(3);

    expect(loadProgress().username).toBe('Leo');

    removeProfile('MAYA');
    expect(Object.keys(loadProfiles())).toEqual(['leo']);
  });

  it('falls back to defaults for corrupt storage', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not-valid-json');
    window.localStorage.setItem(PROFILES_KEY, '{not-valid-json');

    expect(loadProgress()).toEqual(defaultProgress());
    expect(loadProfiles()).toEqual({});
  });

  it('drops legacy generic stars and keeps local-only best streak', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        username: 'Ada',
        totalStars: 2400,
        bestStreak: 18,
        currentStreak: 12,
      }),
    );

    const loaded = loadProgress();
    expect(loaded.bestStreak).toBe(18);
    expect(loaded.currentStreak).toBe(0);
    expect(loaded).not.toHaveProperty('totalStars');
  });

  it('migrates legacy custom word sentences into a sentence list', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        username: 'Ada',
        customWords: [
          {
            id: 'custom-magic',
            word: 'magic',
            setId: 'custom',
            parts: [],
            sentence: 'We did magic!',
            tip: 'Practice this tricky part by heart!',
          },
          {
            id: 'custom-zap',
            word: 'zap',
            setId: 'custom',
            parts: [],
            sentences: ['We zap the bug.'],
            tip: 'Practice this tricky part by heart!',
            distractorGroups: ['nominal', 'bogus'],
          },
          {
            id: 'custom-empty',
            word: 'empty',
            setId: 'custom',
            parts: [],
            sentence: '   ',
            tip: 'Practice this tricky part by heart!',
          },
        ],
      }),
    );

    const loaded = loadProgress();
    expect(loaded.customWords).toHaveLength(2);
    expect(loaded.customWords[0].sentences).toEqual(['We did magic!']);
    expect(loaded.customWords[0]).not.toHaveProperty('sentence');
    expect(loaded.customWords[0].distractorGroups).toEqual([]);
    expect(loaded.customWords[0].parts).toEqual([{ text: 'magic', isHeart: false }]);
    expect(loaded.customWords[1].sentences).toEqual(['We zap the bug.']);
    expect(loaded.customWords[1].distractorGroups).toEqual(['nominal']);
  });

  it('drops malformed custom words and sanitizes saved game, sticker, and round state', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        username: 'Ada',
        customWords: [
          {
            id: 'custom-valid',
            word: 'magic',
            setId: 'not-custom',
            parts: [
              { text: 'mag', isHeart: false },
              { text: 'ic', isHeart: true, note: 'says ick' },
            ],
            sentences: ['We did magic!'],
            tip: 'Remember the tricky i.',
            distractorGroups: ['nominal', 'unknown'],
          },
          {
            id: 'custom-bad-parts',
            word: 'zap',
            parts: 'broken',
            sentences: ['We zap the bug.'],
          },
          {
            word: 'missing-id',
            sentences: ['This word has no id.'],
          },
          {
            id: 'custom-empty',
            word: 'empty',
            sentence: '   ',
          },
        ],
        gamesPlayed: {
          'bubble-pop': 4,
          'tile-builder': -2,
          'heart-detective': 'bad',
          'sentence-bridge': Number.MAX_SAFE_INTEGER,
          'unknown-game': 99,
        },
        unlockedStickers: ['first-step', 'first-step', 'not-a-sticker'],
        pendingRevealIds: ['first-step', 'not-unlocked', 'not-a-sticker'],
        wordsMastered: {
          the: { attempts: 5, correct: 5, stars: 99 },
          is: { stars: 'bad', attempts: 'bad' },
        },
        activeRound: {
          setId: 'set-1',
          stage: 'not-a-stage',
          knownIds: ['the', 42],
        },
      }),
    );

    const loaded = loadProgress();
    expect(loaded.customWords).toHaveLength(2);
    expect(loaded.customWords[0]).toMatchObject({
      id: 'custom-valid',
      word: 'magic',
      setId: 'custom',
      distractorGroups: ['nominal'],
      tip: 'Remember the tricky i.',
    });
    expect(loaded.customWords[1]).toMatchObject({
      id: 'custom-bad-parts',
      word: 'zap',
      parts: [{ text: 'zap', isHeart: false }],
    });
    expect(loaded.gamesPlayed).toEqual({
      'bubble-pop': 4,
      'tile-builder': 0,
      'heart-detective': 0,
      'sentence-bridge': Number.MAX_SAFE_INTEGER,
    });
    expect(loaded.unlockedStickers).toEqual(['first-step']);
    expect(loaded.pendingRevealIds).toEqual(['first-step']);
    expect(loaded.wordsMastered.the.stars).toBe(5);
    expect(loaded.wordsMastered.is).toMatchObject({ stars: 0, attempts: 0, correct: 0 });
    expect(loaded.activeRound).toBeNull();
  });

  it('backfills legacy progress fields and active round focus words', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        username: 'Ada',
        roundsCompleted: 4,
        wordsMastered: {
          the: { attempts: 5, correct: 5, stars: 5 },
          is: { attempts: 1, correct: 0, stars: 1 },
        },
        activeRound: {
          setId: 'set-1',
          setTitle: 'Early Trail',
          stage: 'bubble-pop',
          focusIds: ['the', 'is'],
        },
      }),
    );

    const loaded = loadProgress();
    expect(loaded.srsRoundCounter).toBe(4);
    expect(loaded.wordsMastered.the).toMatchObject({
      box: 5,
      lastSeenRound: 4,
      dueAfterRound: 9,
    });
    expect(loaded.wordsMastered.is).toMatchObject({
      box: 1,
      lastSeenRound: 4,
      dueAfterRound: 4,
    });
    expect(loaded.activeRound).toMatchObject({
      setId: 'set-1',
      stage: 'bubble-pop',
      teachIds: ['the', 'is'],
      focusIds: ['the', 'is'],
      stageWordIndex: 0,
    });
    expect(loaded.gamesPlayed).toEqual(defaultProgress().gamesPlayed);
  });
});
