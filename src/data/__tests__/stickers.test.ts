import { describe, expect, it } from 'vitest';
import { FIRST_LEVEL_ID, HEART_WORDS, WORD_SETS, Word } from '../words';
import {
  MASTERY_STARS,
  ORDERED_LEVEL_IDS,
  PlayerProgress,
  STICKERS,
  UNLOCK_NEXT_STARS,
  WordProgress,
  buildCustomWord,
  decodeSaveCode,
  defaultProgress,
  encodeSaveCode,
  findNextActiveSet,
  getUnlockedLevelIndex,
  getUnlockedWords,
  isLevelUnlocked,
  selectSrsWords,
} from '../stickers';

function teachAll(words: Word[], stars: number): Record<string, WordProgress> {
  return Object.fromEntries(
    words.map((word) => [
      word.id,
      { attempts: stars, correct: stars, stars, box: stars },
    ]),
  );
}

function wordsInLevel(levelId: string): Word[] {
  return HEART_WORDS.filter((word) => word.setId === levelId);
}

describe('level progression', () => {
  it('starts with only the first level unlocked', () => {
    const mastered: Record<string, WordProgress> = {};
    expect(getUnlockedLevelIndex(HEART_WORDS, mastered)).toBe(0);
    expect(isLevelUnlocked(FIRST_LEVEL_ID, HEART_WORDS, mastered)).toBe(true);
    if (WORD_SETS.length > 1) {
      expect(isLevelUnlocked(WORD_SETS[1].id, HEART_WORDS, mastered)).toBe(false);
    }
    expect(getUnlockedWords(HEART_WORDS, mastered).every((w) => w.setId === FIRST_LEVEL_ID)).toBe(
      true,
    );
    expect(findNextActiveSet(HEART_WORDS, mastered)).toBe(FIRST_LEVEL_ID);
  });

  it('unlocks the next level only when every word in the previous level has enough stars', () => {
    const firstLevel = wordsInLevel(FIRST_LEVEL_ID);
    const almost = teachAll(firstLevel.slice(0, -1), UNLOCK_NEXT_STARS);
    expect(getUnlockedLevelIndex(HEART_WORDS, almost)).toBe(0);

    const ready = teachAll(firstLevel, UNLOCK_NEXT_STARS);
    const nextIdx = Math.min(1, ORDERED_LEVEL_IDS.length - 1);
    expect(getUnlockedLevelIndex(HEART_WORDS, ready)).toBe(nextIdx);
    if (WORD_SETS.length > 1) {
      expect(isLevelUnlocked(WORD_SETS[1].id, HEART_WORDS, ready)).toBe(true);
      const unlockedWords = getUnlockedWords(HEART_WORDS, ready);
      expect(unlockedWords.some((w) => w.setId === WORD_SETS[1].id)).toBe(true);
      expect(findNextActiveSet(HEART_WORDS, ready)).toBe(WORD_SETS[1].id);
    }
  });

  it('skips empty levels and treats custom words as always unlocked', () => {
    const onlyLastLevel: Word[] = [
      { ...HEART_WORDS[0], id: 'last-only', setId: ORDERED_LEVEL_IDS[ORDERED_LEVEL_IDS.length - 1] },
    ];
    const mastered: Record<string, WordProgress> = {};
    // Every earlier registered level is empty, so progression skips straight to the last one.
    expect(getUnlockedLevelIndex(onlyLastLevel, mastered)).toBe(ORDERED_LEVEL_IDS.length - 1);
    expect(isLevelUnlocked(ORDERED_LEVEL_IDS[ORDERED_LEVEL_IDS.length - 1], onlyLastLevel, mastered)).toBe(true);
    expect(isLevelUnlocked('custom', HEART_WORDS, mastered)).toBe(true);
    expect(isLevelUnlocked('mixed', HEART_WORDS, mastered)).toBe(false);
    expect(isLevelUnlocked('unknown-level', HEART_WORDS, mastered)).toBe(false);
  });

  it('picker order uses the discovered level order', () => {
    expect(ORDERED_LEVEL_IDS).toEqual(WORD_SETS.map((set) => set.id));
  });
});

describe('selection and custom words', () => {
  it('selectSrsWords returns unique words from the pool', () => {
    const pool = HEART_WORDS.slice(0, 6);
    const progress = defaultProgress('test');
    const picked = selectSrsWords(pool, progress, 4);
    expect(picked).toHaveLength(4);
    expect(new Set(picked.map((word) => word.id)).size).toBe(4);
    expect(picked.every((word) => pool.includes(word))).toBe(true);
  });

  it('buildCustomWord marks heart letters and joins parts into the word', () => {
    const word = buildCustomWord('  Magic ', 'We did magic!', [0, 4]);
    expect(word.word).toBe('magic');
    expect(word.setId).toBe('custom');
    expect(word.parts.map((part) => part.text).join('')).toBe('magic');
    expect(word.parts.filter((part) => part.isHeart).map((part) => part.text)).toEqual(['m', 'c']);
    expect(word.sentence).toBe('We did magic!');
  });
});

describe('save codes', () => {
  it('round-trips stats through the 3-word code format', () => {
    const progress: PlayerProgress = {
      ...defaultProgress('Ada'),
      totalStars: 400,
      roundsCompleted: 5,
      bestStreak: 30,
      wordsMastered: teachAll(HEART_WORDS.slice(0, 3), MASTERY_STARS),
    };
    const code = encodeSaveCode(progress);
    expect(code.split('-')).toHaveLength(3);

    const decoded = decodeSaveCode(code);
    expect(decoded).not.toBeNull();
    expect(decoded!.totalStars).toBe(400);
    expect(decoded!.roundsCompleted).toBe(5);
    expect(decoded!.bestStreak).toBe(30);
    expect(
      Object.values(decoded!.wordsMastered).filter((w) => w.stars >= MASTERY_STARS),
    ).toHaveLength(3);
  });

  it('rejects malformed save codes', () => {
    expect(decodeSaveCode('')).toBeNull();
    expect(decodeSaveCode('not-a-real-code')).toBeNull();
  });

  it('still decodes legacy HWT1 save codes', () => {
    const payload = {
      u: 'Ada',
      s: 240,
      r: 4,
      q: 6,
      t: 12,
      b: 18,
      m: { [HEART_WORDS[0].id]: { attempts: 5, correct: 5, stars: 5 } },
      g: { 'bubble-pop': 2 },
      k: ['first-step'],
      p: [],
      c: [],
    };
    const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
    let sum = 0;
    for (let i = 0; i < body.length; i++) {
      sum = (sum * 31 + body.charCodeAt(i)) % 1296;
    }
    const check = sum.toString(36).toUpperCase().padStart(2, '0');

    const decoded = decodeSaveCode(`HWT1-${body}.${check}`);
    expect(decoded).not.toBeNull();
    expect(decoded!.username).toBe('Ada');
    expect(decoded!.totalStars).toBe(240);
    expect(decoded!.roundsCompleted).toBe(4);
    expect(decoded!.bestStreak).toBe(18);
    expect(decoded!.unlockedStickers).toEqual(['first-step']);
  });
});

describe('sticker catalog', () => {
  it('has unique sticker ids', () => {
    const ids = STICKERS.map((sticker) => sticker.id);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
