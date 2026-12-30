import { FIRST_LEVEL_ID, HEART_WORDS, Word, WordSetId, WORD_SETS, WordPart, shuffle } from './words';
import { CODE_WORDS } from './codeWords';

export type MiniGameId = 'bubble-pop' | 'tile-builder' | 'heart-detective' | 'sentence-bridge';

export type RoundStageId =
  | 'test'
  | 'teach'
  | 'bubble-pop'
  | 'heart-detective'
  | 'tile-builder'
  | 'sentence-bridge';

export const MASTERY_STARS = 5;
export const UNLOCK_NEXT_STARS = 2;
// Level order comes from the auto-discovered files in src/data/levels/.
export const ORDERED_LEVEL_IDS: WordSetId[] = WORD_SETS.map((set) => set.id);

export interface WordProgress {
  attempts: number;
  correct: number;
  stars: number; // 0..5
  box?: number; // Leitner box 0..5
  lastSeenRound?: number;
  dueAfterRound?: number;
}

export interface ActiveFullRound {
  setId: string;
  setTitle: string;
  stage: RoundStageId;
  knownIds: string[];
  teachIds: string[]; // missed words (or highlighted words) taught first
  focusIds: string[]; // longer mixed list (missed + other sight words) played in all 4 mini-games
  stageWordIndex: number;
}

export interface PlayerProgress {
  username: string;
  totalStars: number;
  roundsCompleted: number;
  srsRoundCounter: number;
  quickChecksCompleted: number;
  wordsTaughtCount: number;
  bestStreak: number;
  currentStreak?: number;
  wordsMastered: Record<string, WordProgress>;
  gamesPlayed: Record<MiniGameId, number>;
  unlockedStickers: string[];
  pendingRevealIds: string[];
  customWords: Word[];
  muted: boolean;
  showHeartHints: boolean;
  activeRound: ActiveFullRound | null;
}

interface StickerDef {
  id: string;
  name: string;
  unlockLabel: string;
  check: (p: PlayerProgress) => boolean;
}

const masteredCount = (p: PlayerProgress) =>
  Object.values(p.wordsMastered).filter((w) => w.stars >= MASTERY_STARS).length;

// 48 stickers paced tightly so a first round earns just 1 sticker, rewarding steady practice over many rounds
export const STICKERS: StickerDef[] = [
  { id: 'first-step', name: 'Trail Acorn', unlockLabel: 'Finish 1 full round', check: (p) => p.roundsCompleted >= 1 },
  { id: 'word-check-hero', name: 'Trail Compass', unlockLabel: 'Finish 2 word checks', check: (p) => p.quickChecksCompleted >= 2 },
  { id: 'first-teacher', name: 'Chalk Heart', unlockLabel: 'Learn 11 new words', check: (p) => p.wordsTaughtCount >= 11 },
  { id: 'apple-basket', name: 'Orchard Apple', unlockLabel: 'Finish 3 full rounds', check: (p) => p.roundsCompleted >= 3 },
  { id: 'stars-15', name: 'Honey Star', unlockLabel: 'Collect 120 stars', check: (p) => p.totalStars >= 120 },
  { id: 'bubble-friend', name: 'Sky Bubble', unlockLabel: 'Play Bubble Pop 4 times', check: (p) => (p.gamesPlayed['bubble-pop'] || 0) >= 4 },
  { id: 'heart-spotter', name: 'Felt Heart', unlockLabel: 'Play Heart Detective 5 times', check: (p) => (p.gamesPlayed['heart-detective'] || 0) >= 5 },
  { id: 'block-builder', name: 'Maple Block', unlockLabel: 'Play Tile Builder 6 times', check: (p) => (p.gamesPlayed['tile-builder'] || 0) >= 6 },
  { id: 'bridge-walker', name: 'Stepping Stone', unlockLabel: 'Play Sentence Bridge 7 times', check: (p) => (p.gamesPlayed['sentence-bridge'] || 0) >= 7 },
  { id: 'streak-three', name: 'Warm Lantern', unlockLabel: 'Reach a streak of 28', check: (p) => p.bestStreak >= 28 },
  { id: 'tulip-bloom', name: 'Spring Tulip', unlockLabel: 'Finish 5 word checks', check: (p) => p.quickChecksCompleted >= 5 },
  { id: 'feather-quill', name: 'Owl Feather', unlockLabel: 'Master 8 words (5★)', check: (p) => masteredCount(p) >= 8 },
  { id: 'clover-luck', name: 'Meadow Clover', unlockLabel: 'Finish 7 full rounds', check: (p) => p.roundsCompleted >= 7 },
  { id: 'strawberry-pop', name: 'Sweet Berry', unlockLabel: 'Learn 20 new words', check: (p) => p.wordsTaughtCount >= 20 },
  { id: 'stars-75', name: 'Berry Pie', unlockLabel: 'Collect 240 stars', check: (p) => p.totalStars >= 240 },
  { id: 'bee-buzz', name: 'Clover Bee', unlockLabel: 'Reach a streak of 40', check: (p) => p.bestStreak >= 40 },
  { id: 'mushroom-cap', name: 'Forest Toadstool', unlockLabel: 'Finish 9 word checks', check: (p) => p.quickChecksCompleted >= 9 },
  { id: 'frog-lily', name: 'Lily Frog', unlockLabel: 'Play Bubble Pop 10 times', check: (p) => (p.gamesPlayed['bubble-pop'] || 0) >= 10 },
  { id: 'bluebird-song', name: 'Bluebird', unlockLabel: 'Play Heart Detective 11 times', check: (p) => (p.gamesPlayed['heart-detective'] || 0) >= 11 },
  { id: 'drum-beat', name: 'Trail Drum', unlockLabel: 'Play Tile Builder 12 times', check: (p) => (p.gamesPlayed['tile-builder'] || 0) >= 12 },
  { id: 'watering-can', name: 'Garden Can', unlockLabel: 'Play Sentence Bridge 13 times', check: (p) => (p.gamesPlayed['sentence-bridge'] || 0) >= 13 },
  { id: 'cozy-mug', name: 'Berry Teacup', unlockLabel: 'Finish 11 full rounds', check: (p) => p.roundsCompleted >= 11 },
  { id: 'whale-splash', name: 'Paper Whale', unlockLabel: 'Collect 360 stars', check: (p) => p.totalStars >= 360 },
  { id: 'master-five', name: 'Storybook Leaf', unlockLabel: 'Master 16 words (5★)', check: (p) => masteredCount(p) >= 16 },
  { id: 'pine-cone', name: 'Cedar Pinecone', unlockLabel: 'Learn 32 new words', check: (p) => p.wordsTaughtCount >= 32 },
  { id: 'streak-six', name: 'Golden Butterfly', unlockLabel: 'Reach a streak of 52', check: (p) => p.bestStreak >= 52 },
  { id: 'rainbow-arc', name: 'Sunlit Rainbow', unlockLabel: 'Collect 480 stars', check: (p) => p.totalStars >= 480 },
  { id: 'rounds-five', name: 'Scholar Owl', unlockLabel: 'Finish 15 full rounds', check: (p) => p.roundsCompleted >= 15 },
  { id: 'stars-35', name: 'Ribbon Bow', unlockLabel: 'Finish 15 word checks', check: (p) => p.quickChecksCompleted >= 15 },
  { id: 'ladybug-charm', name: 'Spotty Ladybug', unlockLabel: 'Play Bubble Pop 18 times', check: (p) => (p.gamesPlayed['bubble-pop'] || 0) >= 18 },
  { id: 'magnifying-lens', name: 'Brass Lens', unlockLabel: 'Play Heart Detective 19 times', check: (p) => (p.gamesPlayed['heart-detective'] || 0) >= 19 },
  { id: 'wooden-train', name: 'Maple Engine', unlockLabel: 'Play Tile Builder 20 times', check: (p) => (p.gamesPlayed['tile-builder'] || 0) >= 20 },
  { id: 'wooden-boat', name: 'River Boat', unlockLabel: 'Play Sentence Bridge 21 times', check: (p) => (p.gamesPlayed['sentence-bridge'] || 0) >= 21 },
  { id: 'snail-pal', name: 'Garden Snail', unlockLabel: 'Master 20 words (5★)', check: (p) => masteredCount(p) >= 20 },
  { id: 'honey-pot', name: 'Golden Honey Jar', unlockLabel: 'Collect 650 stars', check: (p) => p.totalStars >= 650 },
  { id: 'kite-sky', name: 'Ribbon Kite', unlockLabel: 'Learn 40 new words', check: (p) => p.wordsTaughtCount >= 40 },
  { id: 'paper-plane', name: 'Folded Flyer', unlockLabel: 'Reach a streak of 65', check: (p) => p.bestStreak >= 65 },
  { id: 'cupcake-treat', name: 'Honey Muffin', unlockLabel: 'Finish 22 full rounds', check: (p) => p.roundsCompleted >= 22 },
  { id: 'pumpkin-patch', name: 'Autumn Pumpkin', unlockLabel: 'Master 26 words (5★)', check: (p) => masteredCount(p) >= 26 },
  { id: 'camp-tent', name: 'Trail Tent', unlockLabel: 'Collect 850 stars', check: (p) => p.totalStars >= 850 },
  { id: 'moon-crescent', name: 'Sleepy Moon', unlockLabel: 'Finish 30 full rounds', check: (p) => p.roundsCompleted >= 30 },
  { id: 'fox-cub', name: 'Meadow Fox', unlockLabel: 'Master 32 words (5★)', check: (p) => masteredCount(p) >= 32 },
  { id: 'streak-20', name: 'Comet Spark', unlockLabel: 'Reach a streak of 85', check: (p) => p.bestStreak >= 85 },
  { id: 'music-bell', name: 'Trail Chime', unlockLabel: 'Finish 40 full rounds', check: (p) => p.roundsCompleted >= 40 },
  { id: 'turtle-shell', name: 'Pond Turtle', unlockLabel: 'Learn 55 new words', check: (p) => p.wordsTaughtCount >= 55 },
  { id: 'master-twelve', name: 'Trail Crown', unlockLabel: 'Collect 1100 stars', check: (p) => p.totalStars >= 1100 },
  { id: 'sun-medallion', name: 'Morning Sun', unlockLabel: 'Finish 35 word checks', check: (p) => p.quickChecksCompleted >= 35 },
  { id: 'rocket-star', name: 'Star Hopper', unlockLabel: 'Master 38 words (5★)', check: (p) => masteredCount(p) >= 38 },
];

const STORAGE_KEY = 'heart-word-trail-progress-v1';
const PROFILES_KEY = 'heart-word-trail-profiles-v1';
const WORDCODES_KEY = 'heart-word-trail-wordcodes-v1';
const MAX_STORED_WORD_CODES = 25;

export function defaultProgress(username = ''): PlayerProgress {
  return {
    username,
    totalStars: 0,
    roundsCompleted: 0,
    srsRoundCounter: 0,
    quickChecksCompleted: 0,
    wordsTaughtCount: 0,
    bestStreak: 0,
    currentStreak: 0,
    wordsMastered: {},
    gamesPlayed: {
      'bubble-pop': 0,
      'tile-builder': 0,
      'heart-detective': 0,
      'sentence-bridge': 0,
    },
    unlockedStickers: [],
    pendingRevealIds: [],
    customWords: [],
    muted: false,
    showHeartHints: true,
    activeRound: null,
  };
}

function normalizeProgress(parsed: Partial<PlayerProgress> | null | undefined): PlayerProgress {
  const base = defaultProgress();
  if (!parsed) return base;
  const activeRaw = parsed.activeRound as Partial<ActiveFullRound> | null | undefined;
  const activeRound: ActiveFullRound | null =
    activeRaw && activeRaw.setId && activeRaw.stage
      ? {
          setId: activeRaw.setId,
          setTitle: activeRaw.setTitle || 'Early Trail',
          stage: activeRaw.stage,
          knownIds: Array.isArray(activeRaw.knownIds) ? activeRaw.knownIds : [],
          teachIds: Array.isArray(activeRaw.teachIds)
            ? activeRaw.teachIds
            : Array.isArray(activeRaw.focusIds)
              ? activeRaw.focusIds
              : [],
          focusIds: Array.isArray(activeRaw.focusIds) ? activeRaw.focusIds : [],
          stageWordIndex: typeof activeRaw.stageWordIndex === 'number' ? activeRaw.stageWordIndex : 0,
        }
      : null;

  const srsRoundCounter =
    typeof parsed.srsRoundCounter === 'number'
      ? parsed.srsRoundCounter
      : typeof parsed.roundsCompleted === 'number'
        ? parsed.roundsCompleted
        : 0;

  // Backfill SRS metadata on legacy saved words so old mastered words aren't treated as immediately due every round
  const rawMastered = parsed.wordsMastered || {};
  const wordsMastered: Record<string, WordProgress> = {};
  for (const [id, wp] of Object.entries(rawMastered)) {
    if (!wp) continue;
    const stars = typeof wp.stars === 'number' ? Math.max(0, Math.min(MASTERY_STARS, wp.stars)) : 0;
    const box =
      typeof wp.box === 'number'
        ? Math.max(0, Math.min(MASTERY_STARS, wp.box))
        : stars >= MASTERY_STARS
          ? MASTERY_STARS
          : stars;
    const lastSeenRound = typeof wp.lastSeenRound === 'number' ? wp.lastSeenRound : srsRoundCounter;
    const dueAfterRound =
      typeof wp.dueAfterRound === 'number'
        ? wp.dueAfterRound
        : stars >= MASTERY_STARS
          ? srsRoundCounter + 5
          : srsRoundCounter;
    wordsMastered[id] = {
      attempts: typeof wp.attempts === 'number' ? wp.attempts : stars,
      correct: typeof wp.correct === 'number' ? wp.correct : stars,
      stars,
      box,
      lastSeenRound,
      dueAfterRound,
    };
  }

  return {
    ...base,
    ...parsed,
    username: typeof parsed.username === 'string' ? parsed.username : '',
    srsRoundCounter,
    currentStreak: typeof parsed.currentStreak === 'number' ? Math.max(0, parsed.currentStreak) : 0,
    gamesPlayed: {
      ...base.gamesPlayed,
      ...(parsed.gamesPlayed || {}),
    },
    wordsMastered,
    unlockedStickers: Array.isArray(parsed.unlockedStickers) ? parsed.unlockedStickers : [],
    pendingRevealIds: Array.isArray(parsed.pendingRevealIds) ? parsed.pendingRevealIds : [],
    customWords: Array.isArray(parsed.customWords) ? parsed.customWords : [],
    activeRound,
  };
}

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') return defaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress();
    return normalizeProgress(JSON.parse(raw) as Partial<PlayerProgress>);
  } catch {
    return defaultProgress();
  }
}

export function loadProfiles(): Record<string, PlayerProgress> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PROFILES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Partial<PlayerProgress>>;
    const out: Record<string, PlayerProgress> = {};
    for (const [k, v] of Object.entries(parsed)) {
      out[k] = normalizeProgress(v);
    }
    return out;
  } catch {
    return {};
  }
}

export function saveProgress(p: PlayerProgress) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    const trimmed = p.username.trim();
    if (trimmed.length > 0) {
      const profiles = loadProfiles();
      profiles[trimmed.toLowerCase()] = { ...p, username: trimmed };
      window.localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
    }
  } catch {
    // ignore storage quota errors
  }
}

export function removeProfile(nameKey: string) {
  if (typeof window === 'undefined') return;
  try {
    const profiles = loadProfiles();
    delete profiles[nameKey.toLowerCase()];
    window.localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch {
    // ignore
  }
}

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

export function buildCustomWord(word: string, sentence: string, heartIndexes: number[]): Word {
  const cleanWord = word.trim().toLowerCase();
  const heartSet = new Set(heartIndexes);
  const parts: WordPart[] = [];
  for (let i = 0; i < cleanWord.length; i++) {
    const ch = cleanWord[i];
    const isHeart = heartSet.has(i);
    if (parts.length > 0 && parts[parts.length - 1].isHeart === isHeart) {
      parts[parts.length - 1].text += ch;
    } else {
      parts.push({
        text: ch,
        isHeart,
        note: isHeart ? 'tricky part' : undefined,
      });
    }
  }
  const safeSentence =
    sentence.trim().length > 0
      ? sentence.trim()
      : `Let us read the word ${cleanWord} together.`;
  return {
    id: `custom-${cleanWord}-${Date.now()}`,
    word: cleanWord,
    setId: 'custom',
    lesson: 'Custom',
    parts,
    sentence: safeSentence,
    tip: 'Practice this tricky part by heart!',
  };
}

// --- Spaced Repetition System (Leitner Boxes 0..5, round-based intervals) ---
const SRS_INTERVALS = [0, 1, 2, 3, 5, 8] as const;

function getWordStars(
  wordsMastered: Record<string, WordProgress>,
  wordId: string
): number {
  return wordsMastered[wordId]?.stars || 0;
}

function getWordBox(wp: WordProgress | undefined): number {
  if (!wp) return 0;
  if (typeof wp.box === 'number') return Math.max(0, Math.min(MASTERY_STARS, wp.box));
  return Math.max(0, Math.min(MASTERY_STARS, wp.stars));
}

export function applyWordSrs(
  prev: WordProgress | undefined,
  firstTry: boolean,
  currentRound: number
): WordProgress {
  const cur: WordProgress = prev || {
    attempts: 0,
    correct: 0,
    stars: 0,
    box: 0,
    lastSeenRound: 0,
    dueAfterRound: 0,
  };
  const curBox = getWordBox(cur);

  if (firstTry) {
    const nextBox = Math.min(MASTERY_STARS, curBox + 1);
    const nextStars = Math.min(MASTERY_STARS, cur.stars + 1);
    return {
      attempts: cur.attempts + 1,
      correct: cur.correct + 1,
      stars: nextStars,
      box: nextBox,
      lastSeenRound: currentRound,
      dueAfterRound: currentRound + SRS_INTERVALS[nextBox],
    };
  }

  // Assisted correct (needed another try): bump 0-star word to 1 star, keep existing stars, review sooner
  const nextBox = Math.min(1, curBox > 0 ? 1 : 0);
  const nextStars = cur.stars === 0 ? 1 : cur.stars;
  return {
    attempts: cur.attempts + 1,
    correct: cur.correct + 1,
    stars: nextStars,
    box: nextBox,
    lastSeenRound: currentRound,
    dueAfterRound: currentRound + 1,
  };
}

export function markWordMissedSrs(
  prev: WordProgress | undefined,
  currentRound: number
): WordProgress {
  const cur: WordProgress = prev || {
    attempts: 0,
    correct: 0,
    stars: 0,
    box: 0,
    lastSeenRound: 0,
    dueAfterRound: 0,
  };
  return {
    attempts: cur.attempts + 1,
    correct: cur.correct,
    stars: cur.stars,
    box: 0,
    lastSeenRound: currentRound,
    dueAfterRound: currentRound + 1,
  };
}

interface SelectSrsOptions {
  minUnstarred?: number;
  maxMastered?: number;
  excludeIds?: string[];
  anchorIds?: string[];
  /** Optional larger list (e.g. full word bank) to draw unstarred words from if `pool` is running out of non-5-star words. */
  overflowPool?: Word[];
  /** Probability (0..1) of sneaking in up to `maxMastered` due 5-star word for review. */
  masteredChance?: number;
}

/**
 * Returns the highest unlocked level index (0 = Level 1 only, 1 = Levels 1-2, ...).
 * Level N+1 unlocks only once EVERY word in Level N has at least `UNLOCK_NEXT_STARS` (2) stars.
 */
export function getUnlockedLevelIndex(
  words: Word[],
  wordsMastered: Record<string, WordProgress>
): number {
  let unlockedIdx = 0;
  for (let i = 0; i < ORDERED_LEVEL_IDS.length - 1; i++) {
    const levelWords = words.filter((w) => w.setId === ORDERED_LEVEL_IDS[i]);
    if (levelWords.length === 0) {
      unlockedIdx = i + 1;
      continue;
    }
    const allReady = levelWords.every(
      (w) => getWordStars(wordsMastered, w.id) >= UNLOCK_NEXT_STARS
    );
    if (allReady) {
      unlockedIdx = i + 1;
    } else {
      break;
    }
  }
  return unlockedIdx;
}

export function isLevelUnlocked(
  setId: Word['setId'] | 'mixed',
  words: Word[],
  wordsMastered: Record<string, WordProgress>
): boolean {
  if (setId === 'custom') return true;
  const maxIdx = getUnlockedLevelIndex(words, wordsMastered);
  if (setId === 'mixed') return maxIdx >= 1;
  const idx = ORDERED_LEVEL_IDS.indexOf(setId);
  return idx !== -1 && idx <= maxIdx;
}

/**
 * Returns ONLY words from currently unlocked levels (plus custom words).
 * Keeps harder levels locked until every earlier-level word reaches 2+ stars.
 */
export function getUnlockedWords(
  allWords: Word[],
  wordsMastered: Record<string, WordProgress>
): Word[] {
  const maxIdx = getUnlockedLevelIndex(allWords, wordsMastered);
  const allowedSets = new Set<string>(ORDERED_LEVEL_IDS.slice(0, maxIdx + 1));
  return allWords.filter((w) => w.setId === 'custom' || allowedSets.has(w.setId));
}

/**
 * Finds the highest-priority UNLOCKED level that still has unstarred or non-5-star words.
 * Never skips ahead into locked levels!
 */
export function findNextActiveSet(
  words: Word[],
  wordsMastered: Record<string, WordProgress>
): WordSetId | 'mixed' {
  const maxIdx = getUnlockedLevelIndex(words, wordsMastered);
  const unlockedSets = ORDERED_LEVEL_IDS.slice(0, maxIdx + 1);
  // Prefer the newest unlocked level that still has unstarred (0-star) words
  for (let i = unlockedSets.length - 1; i >= 0; i--) {
    const s = unlockedSets[i];
    if (words.some((w) => w.setId === s && getWordStars(wordsMastered, w.id) === 0)) {
      return s;
    }
  }
  for (const s of unlockedSets) {
    if (words.some((w) => w.setId === s && getWordStars(wordsMastered, w.id) < MASTERY_STARS)) {
      return s;
    }
  }
  return maxIdx >= 1 ? 'mixed' : FIRST_LEVEL_ID;
}

/**
 * Selects a varied batch of words using spaced repetition:
 * 1. Guarantees at least `minUnstarred` (default 3) words with 0 stars (drawing from `overflowPool` if `pool` runs out).
 * 2. Optionally includes up to `maxMastered` (default 1) DUE 5-star word for spaced review.
 * 3. Prioritizes non-excluded due 1-4 star words and additional unstarred words from `pool`, then `overflowPool`.
 * 4. Falls back to remaining 5-star words only when literally no non-5-star words remain.
 */
export function selectSrsWords(
  pool: Word[],
  progress: Pick<PlayerProgress, 'wordsMastered' | 'srsRoundCounter'>,
  count: number,
  opts: SelectSrsOptions = {}
): Word[] {
  const {
    minUnstarred = 3,
    maxMastered = 1,
    excludeIds = [],
    anchorIds = [],
    overflowPool = [],
    masteredChance = 0.25,
  } = opts;
  if (pool.length === 0 && overflowPool.length === 0) return [];
  if (count <= 0) return [];

  const combinedPool: Word[] = [];
  const seenCombined = new Set<string>();
  for (const w of pool) {
    if (!seenCombined.has(w.id)) {
      seenCombined.add(w.id);
      combinedPool.push(w);
    }
  }
  for (const w of overflowPool) {
    if (!seenCombined.has(w.id)) {
      seenCombined.add(w.id);
      combinedPool.push(w);
    }
  }

  const targetCount = Math.min(count, combinedPool.length);
  const currentRound = progress.srsRoundCounter || 0;
  const excludeSet = new Set(excludeIds);
  const anchorSet = new Set(anchorIds);
  const picked: Word[] = [];
  const pickedIds = new Set<string>();

  const sortBySrsAge = (items: Word[], preferNotExcluded = true) =>
    shuffle(items).sort((a, b) => {
      if (preferNotExcluded) {
        const aEx = excludeSet.has(a.id) ? 1 : 0;
        const bEx = excludeSet.has(b.id) ? 1 : 0;
        if (aEx !== bEx) return aEx - bEx;
      }
      const wa = progress.wordsMastered[a.id];
      const wb = progress.wordsMastered[b.id];
      const dueA = wa?.dueAfterRound ?? 0;
      const dueB = wb?.dueAfterRound ?? 0;
      if (dueA !== dueB) return dueA - dueB;
      const seenA = wa?.lastSeenRound ?? -1;
      const seenB = wb?.lastSeenRound ?? -1;
      return seenA - seenB;
    });

  const add = (w: Word) => {
    if (picked.length >= targetCount || pickedIds.has(w.id)) return false;
    picked.push(w);
    pickedIds.add(w.id);
    return true;
  };

  const poolIdSet = new Set(pool.map((w) => w.id));
  const extraOverflow = combinedPool.filter((w) => !poolIdSet.has(w.id));

  // Partition primary pool & overflow pool by mastery level
  const unstarredPool = pool.filter((w) => getWordStars(progress.wordsMastered, w.id) === 0);
  const unstarredOverflow = extraOverflow.filter((w) => getWordStars(progress.wordsMastered, w.id) === 0);
  const learningPool = pool.filter((w) => {
    const s = getWordStars(progress.wordsMastered, w.id);
    return s > 0 && s < MASTERY_STARS;
  });
  const learningOverflow = extraOverflow.filter((w) => {
    const s = getWordStars(progress.wordsMastered, w.id);
    return s > 0 && s < MASTERY_STARS;
  });
  const dueLearningPool = learningPool.filter(
    (w) => (progress.wordsMastered[w.id]?.dueAfterRound ?? 0) <= currentRound
  );
  const futureLearningPool = learningPool.filter(
    (w) => (progress.wordsMastered[w.id]?.dueAfterRound ?? 0) > currentRound
  );
  const dueLearningOverflow = learningOverflow.filter(
    (w) => (progress.wordsMastered[w.id]?.dueAfterRound ?? 0) <= currentRound
  );
  const futureLearningOverflow = learningOverflow.filter(
    (w) => (progress.wordsMastered[w.id]?.dueAfterRound ?? 0) > currentRound
  );
  const masteredPool = pool.filter((w) => getWordStars(progress.wordsMastered, w.id) >= MASTERY_STARS);
  const dueMasteredPool = combinedPool.filter(
    (w) =>
      getWordStars(progress.wordsMastered, w.id) >= MASTERY_STARS &&
      (progress.wordsMastered[w.id]?.dueAfterRound ?? 0) <= currentRound
  );

  // Step 1: Guarantee at least `minUnstarred` zero-star words (primary pool first, then overflow further down the list!)
  const unstarredPoolSorted = sortBySrsAge(unstarredPool, true);
  const unstarredOverflowSorted = sortBySrsAge(unstarredOverflow, true);
  let unstarredPicked = 0;
  for (const w of unstarredPoolSorted) {
    if (unstarredPicked >= minUnstarred || picked.length >= targetCount) break;
    if (add(w)) unstarredPicked += 1;
  }
  for (const w of unstarredOverflowSorted) {
    if (unstarredPicked >= minUnstarred || picked.length >= targetCount) break;
    if (add(w)) unstarredPicked += 1;
  }

  // Step 2: Include anchored words (e.g. newly taught non-mastered words) if room remains
  const anchored = shuffle(
    combinedPool.filter(
      (w) => anchorSet.has(w.id) && !pickedIds.has(w.id) && getWordStars(progress.wordsMastered, w.id) < MASTERY_STARS
    )
  );
  for (const w of anchored) {
    add(w);
  }

  // Step 3: Occasionally sneak in at most `maxMastered` (default 1) DUE 5-star word for review
  if (maxMastered > 0 && dueMasteredPool.length > 0 && Math.random() < masteredChance) {
    const dueMasteredSorted = sortBySrsAge(dueMasteredPool, true);
    let masteredPicked = 0;
    for (const w of dueMasteredSorted) {
      if (masteredPicked >= maxMastered || picked.length >= targetCount) break;
      if (add(w)) masteredPicked += 1;
    }
  }

  // Step 4: Fill with non-excluded due 1-4 star words, then non-excluded extra unstarred words (primary pool)
  const dueLearningPoolSorted = sortBySrsAge(dueLearningPool, true);
  for (const w of dueLearningPoolSorted) {
    if (!excludeSet.has(w.id)) add(w);
  }
  for (const w of unstarredPoolSorted) {
    if (!excludeSet.has(w.id)) add(w);
  }

  // Step 5: Pull additional unstarred words from further down the list BEFORE repeating 5-star words
  for (const w of unstarredOverflowSorted) {
    if (!excludeSet.has(w.id)) add(w);
  }

  // Step 6: Fill with remaining non-5-star words (due/future learning & remaining unstarred)
  for (const w of dueLearningPoolSorted) add(w);
  for (const w of sortBySrsAge(futureLearningPool, true)) add(w);
  for (const w of unstarredPoolSorted) add(w);
  for (const w of unstarredOverflowSorted) add(w);
  for (const w of sortBySrsAge(dueLearningOverflow, true)) add(w);
  for (const w of sortBySrsAge(futureLearningOverflow, true)) add(w);

  // Step 7: Only use 5-star mastered words to fill remaining slots when no non-5-star words are left
  for (const w of sortBySrsAge(masteredPool, true)) add(w);
  for (const w of sortBySrsAge(extraOverflow.filter((x) => getWordStars(progress.wordsMastered, x.id) >= MASTERY_STARS), true)) {
    add(w);
  }

  return shuffle(picked);
}

/**
 * Picks words for the Teach stage, strictly NEVER selecting words that already have 5 stars.
 */
export function selectTeachCandidates(
  missed: Word[],
  known: Word[],
  setPool: Word[],
  wordsMastered: Record<string, WordProgress>,
  maxCount: number
): Word[] {
  const isTeachable = (w: Word) => getWordStars(wordsMastered, w.id) < MASTERY_STARS;
  const chosen: Word[] = [];
  const chosenIds = new Set<string>();

  const pushUnique = (w: Word) => {
    if (chosen.length >= maxCount || chosenIds.has(w.id) || !isTeachable(w)) return;
    chosen.push(w);
    chosenIds.add(w.id);
  };

  // Missed words (< 5 stars) always come first
  for (const w of missed) pushUnique(w);

  // If no missed teachable words, fall back to unstarred words in the set, then 1-4 star review words
  if (chosen.length === 0) {
    const unstarredInSet = shuffle(
      setPool.filter((w) => getWordStars(wordsMastered, w.id) === 0)
    );
    for (const w of unstarredInSet) {
      if (chosen.length >= Math.min(2, maxCount)) break;
      pushUnique(w);
    }
  }
  if (chosen.length === 0) {
    const learningKnown = shuffle(known.filter(isTeachable));
    for (const w of learningKnown) {
      if (chosen.length >= Math.min(2, maxCount)) break;
      pushUnique(w);
    }
  }
  if (chosen.length === 0) {
    const learningInSet = shuffle(setPool.filter(isTeachable));
    for (const w of learningInSet) {
      if (chosen.length >= Math.min(2, maxCount)) break;
      pushUnique(w);
    }
  }

  return chosen;
}
