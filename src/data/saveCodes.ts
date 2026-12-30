import { CODE_WORDS } from './codeWords';
import {
  MASTERY_STARS,
  masteredCount,
  MiniGameId,
  ORDERED_LEVEL_IDS,
  PlayerProgress,
  UNLOCK_NEXT_STARS,
  WordProgress,
} from './progressTypes';
import { normalizeProgress } from './progressStorage';
import { getUnlockedLevelIndex } from './srs';
import { STICKERS } from './stickerCatalog';
import { HEART_WORDS, Word } from './words';

const WORDCODES_KEY = 'heart-word-trail-wordcodes-v1';
const MAX_STORED_WORD_CODES = 25;

// --- Kid-Friendly 3-to-5-Word CVCC Save Code (8 bits per word, verbatim local lookup) ---
const WORD_INDEX_MAP = new Map<string, number>();
CODE_WORDS.forEach((w, i) => WORD_INDEX_MAP.set(w, i));

// Kept exactly as-is so existing 3-word codes keep their original checksums.
function packChecksum2(val: number): number {
  let h = 3;
  let n = val;
  for (let i = 0; i < 6; i++) {
    h = (h * 5 + (n & 0x0f)) % 4;
    n = Math.floor(n / 16);
  }
  return h & 0x03;
}

// 5-bit checksum used by the 4-word and 5-word formats for stronger typo detection.
function packChecksum5(val: number, payloadBits: number): number {
  let h = 31;
  let n = val;
  const nibbles = Math.ceil(payloadBits / 4);
  for (let i = 0; i < nibbles; i++) {
    h = (h * 5 + (n & 0x0f)) % 32;
    n = Math.floor(n / 16);
  }
  return h & 0x1f;
}

// Map 0..40 mastered words into 5 bits (0..31) keeping 0..29 exact
function encodeMastered5(m: number): number {
  const clamped = Math.max(0, Math.min(40, Math.round(m)));
  if (clamped <= 29) return clamped;
  if (clamped < 36) return 30;
  return 31;
}

function decodeMastered5(bucket: number): number {
  if (bucket <= 29) return bucket;
  if (bucket === 30) return 32;
  return 38;
}

export type SaveCodeWordCount = 3 | 4 | 5;

/**
 * Picks the shortest manual CVCC word code that can hold the progress:
 * - 3 words: up to 4 levels, 29 mastered, 31 rounds, 1260 stars, 90 streak
 * - 4 words: up to 8 levels, 63 mastered, 63 rounds, 2540 stars, 186 streak
 * - 5 words: up to 16 levels, 255 mastered, 255 rounds, 10220 stars, 378 streak
 */
export function getSaveCodeWordCount(
  p: PlayerProgress,
  levelIdxOverride?: number,
): SaveCodeWordCount {
  const allWords = [...HEART_WORDS, ...(p.customWords || [])];
  const levelIdx = levelIdxOverride ?? getUnlockedLevelIndex(allWords, p.wordsMastered);
  const mastered = masteredCount(p);
  const starsBucket = Math.round(p.totalStars / 20);
  const rounds = Math.round(p.roundsCompleted);
  const streakBucket = Math.round(p.bestStreak / 6);

  if (
    levelIdx <= 3 &&
    mastered <= 29 &&
    starsBucket <= 63 &&
    rounds <= 31 &&
    streakBucket <= 15
  ) {
    return 3;
  }
  if (
    levelIdx <= 7 &&
    mastered <= 63 &&
    starsBucket <= 127 &&
    rounds <= 63 &&
    streakBucket <= 31
  ) {
    return 4;
  }
  return 5;
}

function packToThreeWords(p: PlayerProgress): string {
  const allWords = [...HEART_WORDS, ...(p.customWords || [])];
  // Save-code format has 2 level bits, so portable codes cap the unlocked level at index 3.
  const levelIdx = Math.min(3, Math.max(0, getUnlockedLevelIndex(allWords, p.wordsMastered))); // 2 bits (0..3)
  const starsBucket = Math.min(63, Math.max(0, Math.round(p.totalStars / 20))); // 6 bits (0..1260)
  const rounds = Math.min(31, Math.max(0, Math.round(p.roundsCompleted))); // 5 bits (0..31)
  const masteredBucket = encodeMastered5(masteredCount(p)); // 5 bits (0..31 -> 0..38)
  const streakBucket = Math.min(15, Math.max(0, Math.round(p.bestStreak / 6))); // 4 bits (0..90)

  // Compose 22 payload bits
  let data = levelIdx; // bits 0..1 (2 bits)
  data += starsBucket * 4; // bits 2..7 (6 bits)
  data += rounds * 256; // bits 8..12 (5 bits)
  data += masteredBucket * 8192; // bits 13..17 (5 bits)
  data += streakBucket * 262144; // bits 18..21 (4 bits)

  const check = packChecksum2(data); // bits 22..23 (2 bits)
  let full = data + check * 4194304; // 2^22

  const words: string[] = [];
  for (let i = 0; i < 3; i++) {
    const idx = full % 256;
    full = Math.floor(full / 256);
    // Lightly scramble each slot so even fresh scores read as varied CVCC words
    const scrambled = (idx + i * 73) % 256;
    words.push(CODE_WORDS[scrambled]);
  }
  return words.join('-');
}

function packToFourWords(p: PlayerProgress): string {
  const allWords = [...HEART_WORDS, ...(p.customWords || [])];
  const levelIdx = Math.min(7, Math.max(0, getUnlockedLevelIndex(allWords, p.wordsMastered))); // 3 bits
  const starsBucket = Math.min(127, Math.max(0, Math.round(p.totalStars / 20))); // 7 bits (0..2540)
  const rounds = Math.min(63, Math.max(0, Math.round(p.roundsCompleted))); // 6 bits (0..63)
  const mastered = Math.min(63, Math.max(0, masteredCount(p))); // 6 bits exact (0..63)
  const streakBucket = Math.min(31, Math.max(0, Math.round(p.bestStreak / 6))); // 5 bits (0..186)

  // Compose 27 payload bits
  let data = levelIdx; // bits 0..2 (3 bits)
  data += starsBucket * 8; // bits 3..9 (7 bits)
  data += rounds * 1024; // bits 10..15 (6 bits)
  data += mastered * 65536; // bits 16..21 (6 bits)
  data += streakBucket * 4194304; // bits 22..26 (5 bits)

  const check = packChecksum5(data, 27); // bits 27..31 (5 bits)
  const full = data + check * 134217728; // 2^27

  const words: string[] = [];
  let remaining = full;
  for (let i = 0; i < 4; i++) {
    const idx = remaining % 256;
    remaining = Math.floor(remaining / 256);
    const scrambled = (idx + i * 73) % 256;
    words.push(CODE_WORDS[scrambled]);
  }
  return words.join('-');
}

function packToFiveWords(p: PlayerProgress): string {
  const allWords = [...HEART_WORDS, ...(p.customWords || [])];
  const levelIdx = Math.min(15, Math.max(0, getUnlockedLevelIndex(allWords, p.wordsMastered))); // 4 bits
  const starsBucket = Math.min(511, Math.max(0, Math.round(p.totalStars / 20))); // 9 bits (0..10220)
  const rounds = Math.min(255, Math.max(0, Math.round(p.roundsCompleted))); // 8 bits (0..255)
  const mastered = Math.min(255, Math.max(0, masteredCount(p))); // 8 bits exact (0..255)
  const streakBucket = Math.min(63, Math.max(0, Math.round(p.bestStreak / 6))); // 6 bits (0..378)

  // Compose 35 payload bits
  let data = levelIdx; // bits 0..3 (4 bits)
  data += starsBucket * 16; // bits 4..12 (9 bits)
  data += rounds * 8192; // bits 13..20 (8 bits)
  data += mastered * 2097152; // bits 21..28 (8 bits)
  data += streakBucket * 536870912; // bits 29..34 (6 bits)

  const check = packChecksum5(data, 35); // bits 35..39 (5 bits)
  const full = data + check * 34359738368; // 2^35

  const words: string[] = [];
  let remaining = full;
  for (let i = 0; i < 5; i++) {
    const idx = remaining % 256;
    remaining = Math.floor(remaining / 256);
    const scrambled = (idx + i * 73) % 256;
    words.push(CODE_WORDS[scrambled]);
  }
  return words.join('-');
}

function decodeWordInteger(words: string[]): number | null {
  let full = 0;
  let mult = 1;
  for (let i = 0; i < words.length; i++) {
    const scrambled = WORD_INDEX_MAP.get(words[i]);
    if (scrambled === undefined) return null;
    const idx = (scrambled - i * 73 + 256) % 256;
    full += idx * mult;
    mult *= 256;
  }
  return full;
}

interface CompactRestoreStats {
  levelIdx: number;
  mastered: number;
  stars: number;
  rounds: number;
  streak: number;
}

function restoreFromCompactStats({
  levelIdx,
  mastered,
  stars,
  rounds,
  streak,
}: CompactRestoreStats): PlayerProgress {
  const wordsMastered: Record<string, WordProgress> = {};
  // Ensure every word in levels BELOW unlocked levelIdx has at least UNLOCK_NEXT_STARS (2★)
  for (let lvl = 0; lvl < levelIdx; lvl++) {
    const setId = ORDERED_LEVEL_IDS[lvl];
    if (!setId) break;
    for (const w of HEART_WORDS) {
      if (w.setId === setId) {
        wordsMastered[w.id] = {
          attempts: UNLOCK_NEXT_STARS,
          correct: UNLOCK_NEXT_STARS,
          stars: UNLOCK_NEXT_STARS,
          box: UNLOCK_NEXT_STARS,
          lastSeenRound: rounds,
          dueAfterRound: rounds + 2,
        };
      }
    }
  }
  // Mark mastered words (5★) starting from the beginning of the word bank
  for (let i = 0; i < Math.min(mastered, HEART_WORDS.length); i++) {
    const w = HEART_WORDS[i];
    wordsMastered[w.id] = {
      attempts: MASTERY_STARS,
      correct: MASTERY_STARS,
      stars: MASTERY_STARS,
      box: MASTERY_STARS,
      lastSeenRound: rounds,
      dueAfterRound: rounds + 5,
    };
  }

  const restored: PlayerProgress = normalizeProgress({
    totalStars: stars,
    roundsCompleted: rounds,
    srsRoundCounter: rounds,
    bestStreak: streak,
    currentStreak: 0,
    quickChecksCompleted: rounds,
    wordsTaughtCount: Math.max(rounds * 3, mastered),
    wordsMastered,
    gamesPlayed: {
      'bubble-pop': rounds,
      'heart-detective': rounds,
      'tile-builder': rounds,
      'sentence-bridge': rounds,
    },
    activeRound: null,
  });

  // Automatically unlock every sticker milestone earned by the restored stats
  restored.unlockedStickers = STICKERS.filter((s) => s.check(restored)).map((s) => s.id);
  return restored;
}

function unpackFromThreeWords(words: string[]): PlayerProgress | null {
  if (words.length !== 3) return null;
  const full = decodeWordInteger(words);
  if (full === null) return null;

  const check = Math.floor(full / 4194304) % 4;
  const data = full % 4194304;
  if (packChecksum2(data) !== check) return null;

  const levelIdx = data % 4;
  const starsBucket = Math.floor(data / 4) % 64;
  const rounds = Math.floor(data / 256) % 32;
  const masteredBucket = Math.floor(data / 8192) % 32;
  const streakBucket = Math.floor(data / 262144) % 16;

  return restoreFromCompactStats({
    levelIdx,
    mastered: decodeMastered5(masteredBucket),
    stars: starsBucket * 20,
    rounds,
    streak: streakBucket * 6,
  });
}

function unpackFromFourWords(words: string[]): PlayerProgress | null {
  if (words.length !== 4) return null;
  const full = decodeWordInteger(words);
  if (full === null) return null;

  const check = Math.floor(full / 134217728) % 32;
  const data = full % 134217728;
  if (packChecksum5(data, 27) !== check) return null;

  const levelIdx = data % 8;
  const starsBucket = Math.floor(data / 8) % 128;
  const rounds = Math.floor(data / 1024) % 64;
  const mastered = Math.floor(data / 65536) % 64;
  const streakBucket = Math.floor(data / 4194304) % 32;

  return restoreFromCompactStats({
    levelIdx,
    mastered,
    stars: starsBucket * 20,
    rounds,
    streak: streakBucket * 6,
  });
}

function unpackFromFiveWords(words: string[]): PlayerProgress | null {
  if (words.length !== 5) return null;
  const full = decodeWordInteger(words);
  if (full === null) return null;

  const check = Math.floor(full / 34359738368) % 32;
  const data = full % 34359738368;
  if (packChecksum5(data, 35) !== check) return null;

  const levelIdx = data % 16;
  const starsBucket = Math.floor(data / 16) % 512;
  const rounds = Math.floor(data / 8192) % 256;
  const mastered = Math.floor(data / 2097152) % 256;
  const streakBucket = Math.floor(data / 536870912) % 64;

  return restoreFromCompactStats({
    levelIdx,
    mastered,
    stars: starsBucket * 20,
    rounds,
    streak: streakBucket * 6,
  });
}

function loadWordCodeStore(): Record<string, Partial<PlayerProgress>> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(WORDCODES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, Partial<PlayerProgress>>) : {};
  } catch {
    return {};
  }
}

function rememberWordCode(code: string, p: PlayerProgress) {
  if (typeof window === 'undefined') return;
  try {
    const store = loadWordCodeStore();
    delete store[code];
    store[code] = { ...p, activeRound: null };
    const keys = Object.keys(store);
    for (let i = 0; i < keys.length - MAX_STORED_WORD_CODES; i++) {
      delete store[keys[i]];
    }
    window.localStorage.setItem(WORDCODES_KEY, JSON.stringify(store));
  } catch {
    // ignore storage quota
  }
}

export function encodeSaveCode(p: PlayerProgress): string {
  const wordCount = getSaveCodeWordCount(p);
  const code =
    wordCount === 3
      ? packToThreeWords(p)
      : wordCount === 4
        ? packToFourWords(p)
        : packToFiveWords(p);
  rememberWordCode(code, p);
  return code;
}

function legacyChecksum(str: string): string {
  let sum = 0;
  for (let i = 0; i < str.length; i++) {
    sum = (sum * 31 + str.charCodeAt(i)) % 1296;
  }
  return sum.toString(36).toUpperCase().padStart(2, '0');
}

function fromBase64Url(input: string): string {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function decodeSaveCode(rawCode: string): PlayerProgress | null {
  const trimmed = rawCode.trim();
  if (!trimmed) return null;

  // Support legacy HWT1-... codes seamlessly
  if (trimmed.startsWith('HWT1-')) {
    try {
      const cleaned = trimmed.replace(/\s+/g, '').slice(5);
      const dotIdx = cleaned.lastIndexOf('.');
      if (dotIdx === -1) return null;
      const body = cleaned.slice(0, dotIdx);
      const check = cleaned.slice(dotIdx + 1).toUpperCase();
      if (legacyChecksum(body) !== check) return null;
      const json = JSON.parse(fromBase64Url(body)) as {
        u?: string; s?: number; r?: number; q?: number; t?: number; b?: number;
        m?: Record<string, WordProgress>; g?: Record<MiniGameId, number>;
        k?: string[]; p?: string[]; c?: Word[];
      };
      return normalizeProgress({
        username: json.u || '',
        totalStars: typeof json.s === 'number' ? json.s : 0,
        roundsCompleted: typeof json.r === 'number' ? json.r : 0,
        quickChecksCompleted: typeof json.q === 'number' ? json.q : 0,
        wordsTaughtCount: typeof json.t === 'number' ? json.t : 0,
        bestStreak: typeof json.b === 'number' ? json.b : 0,
        wordsMastered: json.m || {},
        gamesPlayed: json.g,
        unlockedStickers: Array.isArray(json.k) ? json.k : [],
        pendingRevealIds: Array.isArray(json.p) ? json.p : [],
        customWords: Array.isArray(json.c) ? json.c : [],
        activeRound: null,
      });
    } catch {
      return null;
    }
  }

  // Parse 3-to-5-word CVCC save code (accepts spaces, dashes, commas, or mixed case)
  const words = trimmed
    .toLowerCase()
    .split(/[\s,\-_]+/)
    .filter(Boolean);
  if (words.length < 3 || words.length > 5) return null;
  const normalizedKey = words.join('-');

  // Prefer verbatim local snapshot on this device if present
  const localStore = loadWordCodeStore();
  if (localStore[normalizedKey]) {
    return normalizeProgress(localStore[normalizedKey]);
  }

  // Otherwise decode mathematically across any device!
  if (words.length === 3) return unpackFromThreeWords(words);
  if (words.length === 4) return unpackFromFourWords(words);
  return unpackFromFiveWords(words);
}
