import { describe, expect, it } from 'vitest';
import { CODE_WORDS } from '../codeWords';

describe('CODE_WORDS', () => {
  it('contains 256 unique 4-letter lowercase words', () => {
    expect(CODE_WORDS).toHaveLength(256);
    expect(new Set(CODE_WORDS).size).toBe(256);
    for (const word of CODE_WORDS) {
      expect(word).toMatch(/^[a-z]{4}$/);
    }
  });
});
