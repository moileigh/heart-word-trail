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

// --- Kid-Friendly 3-Word CVCC Save Code (24 exact bits + verbatim local lookup) ---
const WORD_INDEX_MAP = new Map<string, number>();
CODE_WORDS.forEach((w, i) => WORD_INDEX_MAP.set(w, i));

function packChecksum2(val: number): number {
  let h = 3;
  let n = val;
  for (let i = 0; i < 6; i++) {
    h = (h * 5 + (n & 0x0f)) % 4;
    n = Math.floor(n / 16);
  }
  return h & 0x03;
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

const THREE_WORD_MAX_LEVEL_INDEX = 3;
const THREE_WORD_MAX_MASTERED = 29;
const THREE_WORD_MAX_STARS_BUCKET = 63;
const THREE_WORD_MAX_ROUNDS = 31;
const THREE_WORD_MAX_STREAK_BUCKET = 15;

/**
 * The compact 3-word code only has 2 level bits and exact mastery counts up to 29.
 * When progress no longer fits safely, switch to the full-fidelity HWT2 format
 * instead of silently clamping or bucketing it.
 */
export function needsPortableV2(p: PlayerProgress, levelIdxOverride?: number): boolean {
  const allWords = [...HEART_WORDS, ...(p.customWords || [])];
  const levelIdx = levelIdxOverride ?? getUnlockedLevelIndex(allWords, p.wordsMastered);
  return (
    levelIdx > THREE_WORD_MAX_LEVEL_INDEX ||
    masteredCount(p) > THREE_WORD_MAX_MASTERED ||
    Math.round(p.totalStars / 20) > THREE_WORD_MAX_STARS_BUCKET ||
    Math.round(p.roundsCompleted) > THREE_WORD_MAX_ROUNDS ||
    Math.round(p.bestStreak / 6) > THREE_WORD_MAX_STREAK_BUCKET
  );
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

function unpackFromThreeWords(words: string[]): PlayerProgress | null {
  if (words.length !== 3) return null;
  let full = 0;
  let mult = 1;
  for (let i = 0; i < 3; i++) {
    const scrambled = WORD_INDEX_MAP.get(words[i]);
    if (scrambled === undefined) return null;
    const idx = (scrambled - i * 73 + 256) % 256;
    full += idx * mult;
    mult *= 256;
  }

  const check = Math.floor(full / 4194304) % 4;
  const data = full % 4194304;
  if (packChecksum2(data) !== check) return null;

  const levelIdx = data % 4;
  const starsBucket = Math.floor(data / 4) % 64;
  const rounds = Math.floor(data / 256) % 32;
  const masteredBucket = Math.floor(data / 8192) % 32;
  const streakBucket = Math.floor(data / 262144) % 16;

  const stars = starsBucket * 20;
  const mastered = decodeMastered5(masteredBucket);
  const streak = streakBucket * 6;

  const wordsMastered: Record<string, WordProgress> = {};
  // Ensure every word in levels BELOW unlocked levelIdx has at least UNLOCK_NEXT_STARS (2★)
  for (let lvl = 0; lvl < levelIdx; lvl++) {
    const setId = ORDERED_LEVEL_IDS[lvl];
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

function loadWordCodeStore(): Record<string, Partial<PlayerProgress>> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(WORDCODES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, Partial<PlayerProgress>>) : {};
  } catch {
    return {};
  }
}

export function encodeSaveCode(p: PlayerProgress): string {
  if (needsPortableV2(p)) {
    return encodePortableV2(p);
  }
  const code = packToThreeWords(p);
  if (typeof window !== 'undefined') {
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
  return code;
}

interface PortableV2Payload {
  v: 2;
  u?: string;
  s?: number;
  r?: number;
  sr?: number;
  q?: number;
  t?: number;
  b?: number;
  cs?: number;
  m?: Record<string, WordProgress>;
  g?: Partial<Record<MiniGameId, number>>;
  k?: string[];
  p?: string[];
  c?: Word[];
  mu?: boolean;
  sh?: boolean;
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function encodePortableV2(p: PlayerProgress): string {
  const payload: PortableV2Payload = {
    v: 2,
    u: p.username,
    s: p.totalStars,
    r: p.roundsCompleted,
    sr: p.srsRoundCounter ?? 0,
    q: p.quickChecksCompleted,
    t: p.wordsTaughtCount,
    b: p.bestStreak,
    cs: p.currentStreak ?? 0,
    m: p.wordsMastered,
    g: p.gamesPlayed,
    k: p.unlockedStickers,
    p: p.pendingRevealIds,
    c: p.customWords,
    mu: p.muted,
    sh: p.showHeartHints,
  };
  const body = toBase64Url(JSON.stringify(payload));
  return `HWT2-${body}.${legacyChecksum(body)}`;
}

function decodePortableV2(trimmed: string): PlayerProgress | null {
  try {
    const cleaned = trimmed.replace(/\s+/g, '').slice(5);
    const dotIdx = cleaned.lastIndexOf('.');
    if (dotIdx === -1) return null;
    const body = cleaned.slice(0, dotIdx);
    const check = cleaned.slice(dotIdx + 1).toUpperCase();
    if (legacyChecksum(body) !== check) return null;
    const json = JSON.parse(fromBase64Url(body)) as Partial<PortableV2Payload>;
    if (!json || json.v !== 2) return null;
    return normalizeProgress({
      username: typeof json.u === 'string' ? json.u : '',
      totalStars: typeof json.s === 'number' ? json.s : 0,
      roundsCompleted: typeof json.r === 'number' ? json.r : 0,
      srsRoundCounter:
        typeof json.sr === 'number' ? json.sr : typeof json.r === 'number' ? json.r : 0,
      quickChecksCompleted: typeof json.q === 'number' ? json.q : 0,
      wordsTaughtCount: typeof json.t === 'number' ? json.t : 0,
      bestStreak: typeof json.b === 'number' ? json.b : 0,
      currentStreak: typeof json.cs === 'number' ? json.cs : 0,
      wordsMastered: json.m || {},
      gamesPlayed: json.g as PlayerProgress['gamesPlayed'] | undefined,
      unlockedStickers: Array.isArray(json.k) ? json.k : [],
      pendingRevealIds: Array.isArray(json.p) ? json.p : [],
      customWords: Array.isArray(json.c) ? json.c : [],
      muted: typeof json.mu === 'boolean' ? json.mu : false,
      showHeartHints: typeof json.sh === 'boolean' ? json.sh : true,
      activeRound: null,
    });
  } catch {
    return null;
  }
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

  // Full-fidelity versioned code used when progress outgrows the compact 3-word format
  if (trimmed.slice(0, 5).toUpperCase() === 'HWT2-') {
    return decodePortableV2(trimmed);
  }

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

  // Parse 3-word CVCC save code (accepts spaces, dashes, commas, or mixed case)
  const words = trimmed
    .toLowerCase()
    .split(/[\s,\-_]+/)
    .filter(Boolean);
  if (words.length !== 3) return null;
  const normalizedKey = words.join('-');

  // Prefer verbatim local snapshot on this device if present
  const localStore = loadWordCodeStore();
  if (localStore[normalizedKey]) {
    return normalizeProgress(localStore[normalizedKey]);
  }

  // Otherwise decode mathematically across any device!
  return unpackFromThreeWords(words);
}
