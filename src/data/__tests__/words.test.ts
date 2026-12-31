import { describe, expect, it } from 'vitest';
import {
  FIRST_LEVEL_ID,
  HEART_WORDS,
  WORD_LEVELS,
  WORD_SETS,
  areHomophones,
  blankSentence,
  pickFreshSentence,
  pickSafeDistractors,
  pickSentenceDistractors,
  sharesDistractorGroup,
  shuffle,
} from '../words';
import type { Word } from '../words';

describe('level data', () => {
  it('loads every level file with unique ids and metadata', () => {
    expect(WORD_LEVELS.length).toBeGreaterThan(0);
    const ids = WORD_LEVELS.map((level) => level.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const level of WORD_LEVELS) {
      expect(level.id).toMatch(/^[a-z0-9-]+$/);
      expect(level.title.trim()).not.toBe('');
      expect(level.lessons.trim()).not.toBe('');
      expect(level.summary.trim()).not.toBe('');
      expect(level.words.length).toBeGreaterThan(0);
    }
    expect(FIRST_LEVEL_ID).toBe(WORD_LEVELS[0].id);
  });

  it('keeps WORD_SETS in sync with level files', () => {
    expect(WORD_SETS).toEqual(
      WORD_LEVELS.map(({ id, title, lessons, summary }) => ({
        id,
        title,
        lessons,
        summary,
      })),
    );
  });

  it('assigns each word to its level and gives every word a unique id', () => {
    const expected = WORD_LEVELS.flatMap((level) =>
      level.words.map((word) => ({ id: word.id, setId: level.id })),
    );
    expect(HEART_WORDS.map(({ id, setId }) => ({ id, setId }))).toEqual(expected);
    const ids = HEART_WORDS.map((word) => word.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has well-formed words (parts spell the word, sentences mention it)', () => {
    for (const word of HEART_WORDS) {
      expect(word.word, word.id).toMatch(/^[A-Za-z]+$/);
      expect(word.id, word.word).not.toBe('');
      expect(word.parts.map((part) => part.text).join(''), word.id).toBe(word.word);
      expect(word.sentences.length, word.id).toBeGreaterThan(0);
      expect(word.tip.trim(), word.id).not.toBe('');
      expect(word.distractorGroups.length, word.id).toBeGreaterThan(0);
      for (const sentence of word.sentences) {
        expect(sentence.trim(), word.id).not.toBe('');
        expect(sentence, word.id).toMatch(new RegExp(`\\b${word.word}\\b`, 'i'));
      }
    }
  });

  it('groups all calendar words together and copulas is/was together', () => {
    const calendarWords = HEART_WORDS.filter((word) => word.setId === 'set-10');
    expect(calendarWords).toHaveLength(19);
    for (const word of calendarWords) {
      for (const other of calendarWords) {
        if (word.id !== other.id) {
          expect(sharesDistractorGroup(word, other), `${word.id} / ${other.id}`).toBe(true);
        }
      }
    }
    const is = HEART_WORDS.find((word) => word.id === 'is')!;
    const was = HEART_WORDS.find((word) => word.id === 'was')!;
    expect(sharesDistractorGroup(is, was)).toBe(true);
  });

  it('uses spoken-friendly notes and tips without slash phoneme notation', () => {
    for (const word of HEART_WORDS) {
      const heartParts = word.parts.filter((part) => part.isHeart);
      // Regular calendar words (days/months) can have zero tricky heart parts.
      if (word.setId !== 'set-10') {
        expect(heartParts.length, word.id).toBeGreaterThan(0);
      }
      for (const part of heartParts) {
        expect(part.note?.trim(), `${word.id}:${part.text}`).toBeTruthy();
        expect(part.note, `${word.id}:${part.text}`).not.toContain('/');
      }
      expect(word.tip, word.id).not.toContain('/');
    }
  });
});

describe('word helpers', () => {
  it('shuffle returns a permutation without mutating input', () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffle(input);
    expect(result).not.toBe(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
    expect([...result].sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it('blankSentence splits around the target word case-insensitively', () => {
    const target = HEART_WORDS.find((word) => word.word === 'the')!;
    const blanked = blankSentence(target, 'The cat sat on the mat.');
    expect(blanked.before).toBe('');
    expect(blanked.after).toBe(' cat sat on the mat.');
    const mid = blankSentence(target, 'We saw the cat.');
    expect(mid.before).toBe('We saw ');
    expect(mid.after).toBe(' cat.');
  });

  it('blankSentence falls back when the sentence lacks the word', () => {
    const target = HEART_WORDS[0];
    const result = blankSentence(target, 'Nothing matches here.');
    expect(result.before).toBe('Nothing matches here. ');
    expect(result.after).toBe('');
  });

  it('pickFreshSentence returns listed sentences and avoids consecutive repeats', () => {
    const word = HEART_WORDS.find((candidate) => candidate.sentences.length > 1)!;
    const allowed = new Set(word.sentences);
    let previous: string | undefined;
    for (let i = 0; i < 12; i++) {
      const sentence = pickFreshSentence(word);
      expect(allowed.has(sentence)).toBe(true);
      expect(sentence).not.toBe(previous);
      previous = sentence;
    }
  });

  it('detects homophones', () => {
    expect(areHomophones('to', 'two')).toBe(true);
    expect(areHomophones('There', 'their')).toBe(true);
    expect(areHomophones('cat', 'dog')).toBe(false);
    expect(areHomophones('the', 'the')).toBe(true);
  });

  it('pickSafeDistractors avoids the target and homophones', () => {
    const target = HEART_WORDS[0];
    const chosen = pickSafeDistractors(target, HEART_WORDS.slice(0, 20), 3);
    expect(chosen).toHaveLength(3);
    expect(new Set(chosen.map((word) => word.id)).size).toBe(3);
    for (const word of chosen) {
      expect(word.id).not.toBe(target.id);
      expect(areHomophones(word.word, target.word)).toBe(false);
    }
  });

  it('pickSentenceDistractors avoids same-group words, including calendar words', () => {
    const calendarWords = HEART_WORDS.filter((word) => word.setId === 'set-10');
    for (const target of calendarWords) {
      const chosen = pickSentenceDistractors(target, calendarWords, 3);
      expect(chosen).toHaveLength(3);
      expect(new Set(chosen.map((word) => word.id)).size).toBe(3);
      for (const word of chosen) {
        expect(word.id).not.toBe(target.id);
        expect(word.setId, `${target.id} / ${word.id}`).not.toBe('set-10');
        expect(sharesDistractorGroup(target, word)).toBe(false);
        expect(areHomophones(word.word, target.word)).toBe(false);
      }
    }

    const is = HEART_WORDS.find((word) => word.id === 'is')!;
    const was = HEART_WORDS.find((word) => word.id === 'was')!;
    for (let i = 0; i < 20; i++) {
      const chosen = pickSentenceDistractors(is, HEART_WORDS, 3);
      expect(chosen.map((word) => word.id)).not.toContain(was.id);
      expect(chosen.every((word) => !sharesDistractorGroup(is, word))).toBe(true);
    }
  });

  it('treats legacy custom words without distractor groups safely', () => {
    const legacyCustom = {
      ...HEART_WORDS[0],
      id: 'custom-magic',
      word: 'magic',
      setId: 'custom',
      sentences: ['We did magic!'],
      distractorGroups: undefined,
    } as unknown as Word;

    expect(sharesDistractorGroup(legacyCustom, HEART_WORDS[0])).toBe(false);
    const chosen = pickSentenceDistractors(legacyCustom, [legacyCustom, ...HEART_WORDS], 3);
    expect(chosen).toHaveLength(3);
    expect(chosen.map((word) => word.id)).not.toContain(legacyCustom.id);
  });
});
