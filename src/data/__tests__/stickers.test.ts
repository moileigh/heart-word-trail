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
import { CODE_WORDS } from '../codeWords';
import { getSaveCodeWordCount } from '../saveCodes';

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
    expect(word.sentences).toEqual(['We did magic!']);
  });
});

describe('save codes', () => {
  it('round-trips progress through the 3-word code format without stars or streak', () => {
    const progress: PlayerProgress = {
      ...defaultProgress('Ada'),
      roundsCompleted: 5,
      bestStreak: 30,
      wordsMastered: teachAll(HEART_WORDS.slice(0, 3), MASTERY_STARS),
    };
    const code = encodeSaveCode(progress);
    expect(code.split('-')).toHaveLength(3);

    // Decode mathematically as if from another device.
    window.localStorage.clear();
    const decoded = decodeSaveCode(code);
    expect(decoded).not.toBeNull();
    expect(decoded).not.toHaveProperty('totalStars');
    expect(decoded!.roundsCompleted).toBe(5);
    expect(decoded!.bestStreak).toBe(0);
    expect(
      Object.values(decoded!.wordsMastered).filter((w) => w.stars >= MASTERY_STARS),
    ).toHaveLength(3);

    // The same-device snapshot must not leak best streak back through a save code either.
    expect(encodeSaveCode(progress)).toBe(code);
    const sameDevice = decodeSaveCode(code);
    expect(sameDevice!.bestStreak).toBe(0);
    expect(sameDevice!.currentStreak).toBe(0);
  });

  it('still decodes legacy 4-word codes that contain stars and streak bits', () => {
    window.localStorage.clear();
    const checksum5 = (val: number, payloadBits: number) => {
      let h = 31;
      let n = val;
      const nibbles = Math.ceil(payloadBits / 4);
      for (let i = 0; i < nibbles; i++) {
        h = (h * 5 + (n & 0x0f)) % 32;
        n = Math.floor(n / 16);
      }
      return h & 0x1f;
    };
    const levelIdx = 4;
    const starsBucket = 50;
    const rounds = 40;
    const mastered = 30;
    const streakBucket = 10;
    let data = levelIdx;
    data += starsBucket * 8;
    data += rounds * 1024;
    data += mastered * 65536;
    data += streakBucket * 4194304;
    const full = data + checksum5(data, 27) * 134217728;
    const words: string[] = [];
    let remaining = full;
    for (let i = 0; i < 4; i++) {
      const idx = remaining % 256;
      remaining = Math.floor(remaining / 256);
      words.push(CODE_WORDS[(idx + i * 73) % 256]);
    }

    const decoded = decodeSaveCode(words.join('-'));
    expect(decoded).not.toBeNull();
    expect(decoded).not.toHaveProperty('totalStars');
    expect(decoded!.bestStreak).toBe(0);
    expect(decoded!.roundsCompleted).toBe(40);
    expect(
      Object.values(decoded!.wordsMastered).filter((w) => w.stars >= MASTERY_STARS),
    ).toHaveLength(30);
  });

  it('rejects malformed save codes', () => {
    expect(decodeSaveCode('')).toBeNull();
    expect(decodeSaveCode('not-a-real-code')).toBeNull();
  });

  it('keeps compact 3-word codes for progress within the format limits', () => {
    window.localStorage.clear();
    const progress: PlayerProgress = {
      ...defaultProgress('Ada'),
      wordsMastered: teachAll(HEART_WORDS.slice(0, 29), MASTERY_STARS),
    };
    expect(getSaveCodeWordCount(progress)).toBe(3);

    const code = encodeSaveCode(progress);
    expect(code.split('-')).toHaveLength(3);

    // Decode mathematically as if from another device, without the local snapshot.
    window.localStorage.clear();
    const decoded = decodeSaveCode(code);
    expect(decoded).not.toBeNull();
    expect(
      Object.values(decoded!.wordsMastered).filter((w) => w.stars >= MASTERY_STARS),
    ).toHaveLength(29);
  });

  it('decodes pre-existing 3-word codes and ignores legacy stars and streak', () => {
    window.localStorage.clear();
    const decoded = decodeSaveCode('bust-muck-hack');
    expect(decoded).not.toBeNull();
    expect(decoded).not.toHaveProperty('totalStars');
    expect(decoded).toMatchObject({
      roundsCompleted: 5,
      bestStreak: 0,
    });
    expect(
      Object.values(decoded!.wordsMastered).filter((w) => w.stars >= MASTERY_STARS),
    ).toHaveLength(3);
  });

  it('uses 4 words when progress outgrows the compact format and 5 beyond that', () => {
    expect(getSaveCodeWordCount(defaultProgress('Ada'), 3)).toBe(3);
    expect(getSaveCodeWordCount(defaultProgress('Ada'), 4)).toBe(4);
    expect(getSaveCodeWordCount({ ...defaultProgress('Ada'), roundsCompleted: 31 })).toBe(3);
    expect(getSaveCodeWordCount({ ...defaultProgress('Ada'), roundsCompleted: 32 })).toBe(4);
    expect(getSaveCodeWordCount({ ...defaultProgress('Ada'), bestStreak: 500 })).toBe(3);
    expect(
      getSaveCodeWordCount({
        ...defaultProgress('Ada'),
        wordsMastered: teachAll(HEART_WORDS.slice(0, 30), MASTERY_STARS),
      }),
    ).toBe(4);

    expect(getSaveCodeWordCount(defaultProgress('Ada'), 7)).toBe(4);
    expect(getSaveCodeWordCount(defaultProgress('Ada'), 8)).toBe(5);
    expect(getSaveCodeWordCount({ ...defaultProgress('Ada'), roundsCompleted: 63 })).toBe(4);
    expect(getSaveCodeWordCount({ ...defaultProgress('Ada'), roundsCompleted: 64 })).toBe(5);
  });

  it('encodes 4-word CVCC codes for larger profiles', () => {
    window.localStorage.clear();
    const progress: PlayerProgress = {
      ...defaultProgress('Ada'),
      roundsCompleted: 40,
      bestStreak: 101,
      wordsMastered: teachAll(HEART_WORDS.slice(0, 30), MASTERY_STARS),
    };

    const code = encodeSaveCode(progress);
    const words = code.split('-');
    expect(words).toHaveLength(4);
    expect(words.every((word) => CODE_WORDS.includes(word))).toBe(true);

    // Decode mathematically as if written down and retyped on another device.
    window.localStorage.clear();
    const decoded = decodeSaveCode(words.join(' '));
    expect(decoded).not.toBeNull();
    expect(decoded).not.toHaveProperty('totalStars');
    expect(decoded!.roundsCompleted).toBe(40);
    expect(decoded!.bestStreak).toBe(0);
    expect(decoded!.srsRoundCounter).toBe(40);
    expect(
      Object.values(decoded!.wordsMastered).filter((w) => w.stars >= MASTERY_STARS),
    ).toHaveLength(30);
  });

  it('encodes 5-word CVCC codes for very large profiles', () => {
    window.localStorage.clear();
    const progress: PlayerProgress = {
      ...defaultProgress('Ada'),
      roundsCompleted: 70,
      bestStreak: 200,
      wordsMastered: teachAll(HEART_WORDS.slice(0, 30), MASTERY_STARS),
    };

    const code = encodeSaveCode(progress);
    const words = code.split('-');
    expect(words).toHaveLength(5);
    expect(words.every((word) => CODE_WORDS.includes(word))).toBe(true);

    window.localStorage.clear();
    const decoded = decodeSaveCode(words.join('-'));
    expect(decoded).not.toBeNull();
    expect(decoded).not.toHaveProperty('totalStars');
    expect(decoded!.roundsCompleted).toBe(70);
    expect(decoded!.bestStreak).toBe(0);
    expect(
      Object.values(decoded!.wordsMastered).filter((w) => w.stars >= MASTERY_STARS),
    ).toHaveLength(30);
  });

  it('rejects malformed 4-word and 5-word save codes', () => {
    const progress: PlayerProgress = {
      ...defaultProgress('Ada'),
      roundsCompleted: 70,
      wordsMastered: teachAll(HEART_WORDS.slice(0, 30), MASTERY_STARS),
    };
    const code = encodeSaveCode(progress);
    const words = code.split('-');
    const replacement = CODE_WORDS[(CODE_WORDS.indexOf(words[4]) + 1) % CODE_WORDS.length];
    const tampered = [...words.slice(0, 4), replacement].join('-');
    expect(decodeSaveCode(tampered)).toBeNull();
    expect(decodeSaveCode('HWT2-not-valid')).toBeNull();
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
      c: [
        {
          id: 'custom-zap',
          word: 'zap',
          setId: 'custom',
          parts: [],
          sentence: 'We zap the bug.',
          tip: 'Practice this tricky part by heart!',
        },
      ],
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
    expect(decoded).not.toHaveProperty('totalStars');
    expect(decoded!.roundsCompleted).toBe(4);
    expect(decoded!.bestStreak).toBe(0);
    expect(decoded!.unlockedStickers).toEqual(['first-step']);
    expect(decoded!.customWords[0].sentences).toEqual(['We zap the bug.']);
  });
});

describe('sticker catalog', () => {
  it('has unique sticker ids and valid progress getters', () => {
    const ids = STICKERS.map((sticker) => sticker.id);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);

    const fresh = defaultProgress('Ada');
    for (const sticker of STICKERS) {
      const progress = sticker.getProgress(fresh);
      expect(progress.current).toBeGreaterThanOrEqual(0);
      expect(progress.target).toBeGreaterThan(0);
    }
  });

  it('keeps Round 1 paced to 1 sticker and lets strong readers earn every sticker without Teach', () => {
    const round1: PlayerProgress = {
      ...defaultProgress('Ada'),
      roundsCompleted: 1,
      quickChecksCompleted: 1,
      bestStreak: 5,
      gamesPlayed: {
        'bubble-pop': 1,
        'heart-detective': 1,
        'tile-builder': 1,
        'sentence-bridge': 1,
      },
      wordsMastered: teachAll(HEART_WORDS.slice(0, 10), 2),
    };
    expect(STICKERS.filter((s) => s.check(round1)).map((s) => s.id)).toEqual(['first-step']);

    const strongReader: PlayerProgress = {
      ...defaultProgress('Max'),
      wordsTaughtCount: 0,
      roundsCompleted: 40,
      quickChecksCompleted: 35,
      bestStreak: 90,
      gamesPlayed: {
        'bubble-pop': 25,
        'heart-detective': 25,
        'tile-builder': 25,
        'sentence-bridge': 25,
      },
      wordsMastered: teachAll(HEART_WORDS, MASTERY_STARS),
    };
    expect(STICKERS.filter((s) => !s.check(strongReader)).map((s) => s.id)).toEqual([]);
  });

  it('retunes Test streak stickers to 8/16/24/32/40', () => {
    const streakStickers = STICKERS.filter((s) => s.id.startsWith('streak-') || ['bee-buzz', 'paper-plane'].includes(s.id));
    expect(streakStickers.map((s) => s.getProgress(defaultProgress('Ada')).target)).toEqual([
      8, 16, 24, 32, 40,
    ]);
    for (const sticker of streakStickers) {
      const target = sticker.getProgress(defaultProgress('Ada')).target;
      expect(sticker.check({ ...defaultProgress('Ada'), bestStreak: target - 1 })).toBe(false);
      expect(sticker.check({ ...defaultProgress('Ada'), bestStreak: target })).toBe(true);
    }
  });

  it('generates shiny level stickers dynamically and awards the grand crown when all words are 5★', () => {
    const levelShinies = STICKERS.filter((s) => s.rarity === 'shiny');
    expect(levelShinies).toHaveLength(WORD_SETS.length);
    expect(levelShinies.map((s) => s.id)).toEqual(WORD_SETS.map((set) => `shiny-level-${set.id}`));

    for (const set of WORD_SETS) {
      const levelWords = wordsInLevel(set.id);
      const almostDone: PlayerProgress = {
        ...defaultProgress('Sam'),
        wordsMastered: teachAll(levelWords.slice(0, -1), MASTERY_STARS),
      };
      const done: PlayerProgress = {
        ...defaultProgress('Sam'),
        wordsMastered: teachAll(levelWords, MASTERY_STARS),
      };
      const shiny = STICKERS.find((s) => s.id === `shiny-level-${set.id}`)!;
      expect(shiny.name).toBe(`${set.title} Star`);
      expect(shiny.check(almostDone)).toBe(false);
      expect(STICKERS.filter((s) => s.rarity && s.check(done)).map((s) => s.id)).toEqual([
        shiny.id,
      ]);
      expect(shiny.getProgress(done)).toMatchObject({
        current: levelWords.length,
        target: levelWords.length,
      });
    }

    const allDone: PlayerProgress = {
      ...defaultProgress('Sam'),
      wordsMastered: teachAll(HEART_WORDS, MASTERY_STARS),
    };
    const grand = STICKERS.find((s) => s.rarity === 'grand-shiny');
    expect(grand).toBeDefined();
    expect(grand!.check(allDone)).toBe(true);
    expect(grand!.getProgress(allDone)).toMatchObject({
      current: HEART_WORDS.length,
      target: HEART_WORDS.length,
    });
  });
});
