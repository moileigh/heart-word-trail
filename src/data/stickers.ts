import { UFLI_WORDS, UfliWord, WordPart } from './ufliWords';
import { CODE_WORDS } from './codeWords';

export type MiniGameId = 'bubble-pop' | 'tile-builder' | 'heart-detective' | 'sentence-bridge';

export type RoundStageId =
  | 'test'
  | 'teach'
  | 'bubble-pop'
  | 'heart-detective'
  | 'tile-builder'
  | 'sentence-bridge';

export interface WordProgress {
  attempts: number;
  correct: number;
  stars: number; // 0..3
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
  quickChecksCompleted: number;
  wordsTaughtCount: number;
  bestStreak: number;
  wordsMastered: Record<string, WordProgress>;
  gamesPlayed: Record<MiniGameId, number>;
  unlockedStickers: string[];
  pendingRevealIds: string[];
  customWords: UfliWord[];
  muted: boolean;
  showHeartHints: boolean;
  activeRound: ActiveFullRound | null;
}

export interface StickerDef {
  id: string;
  name: string;
  unlockLabel: string;
  check: (p: PlayerProgress) => boolean;
}

const masteredCount = (p: PlayerProgress) =>
  Object.values(p.wordsMastered).filter((w) => w.stars >= 3).length;

// Balanced, rewarding milestones that take steady practice across rounds to earn
export const STICKERS: StickerDef[] = [
  {
    id: 'word-check-hero',
    name: 'Trail Compass',
    unlockLabel: 'Finish 2 word checks',
    check: (p) => p.quickChecksCompleted >= 2,
  },
  {
    id: 'first-teacher',
    name: 'Chalk Heart',
    unlockLabel: 'Learn 3 new words',
    check: (p) => p.wordsTaughtCount >= 3,
  },
  {
    id: 'first-step',
    name: 'Trail Acorn',
    unlockLabel: 'Finish 2 full rounds',
    check: (p) => p.roundsCompleted >= 2,
  },
  {
    id: 'bubble-friend',
    name: 'Sky Bubble',
    unlockLabel: 'Play Bubble Pop 3 times',
    check: (p) => (p.gamesPlayed['bubble-pop'] || 0) >= 3,
  },
  {
    id: 'heart-spotter',
    name: 'Felt Heart',
    unlockLabel: 'Play Heart Detective 3 times',
    check: (p) => (p.gamesPlayed['heart-detective'] || 0) >= 3,
  },
  {
    id: 'block-builder',
    name: 'Maple Block',
    unlockLabel: 'Play Tile Builder 3 times',
    check: (p) => (p.gamesPlayed['tile-builder'] || 0) >= 3,
  },
  {
    id: 'bridge-walker',
    name: 'Stepping Stone',
    unlockLabel: 'Play Sentence Bridge 3 times',
    check: (p) => (p.gamesPlayed['sentence-bridge'] || 0) >= 3,
  },
  {
    id: 'streak-three',
    name: 'Warm Lantern',
    unlockLabel: 'Reach a streak of 5',
    check: (p) => p.bestStreak >= 5,
  },
  {
    id: 'feather-quill',
    name: 'Owl Feather',
    unlockLabel: 'Master 5 words',
    check: (p) => masteredCount(p) >= 5,
  },
  {
    id: 'clover-luck',
    name: 'Meadow Clover',
    unlockLabel: 'Finish 4 full rounds',
    check: (p) => p.roundsCompleted >= 4,
  },
  {
    id: 'stars-15',
    name: 'Honey Star',
    unlockLabel: 'Collect 35 stars',
    check: (p) => p.totalStars >= 35,
  },
  {
    id: 'master-five',
    name: 'Storybook Leaf',
    unlockLabel: 'Master 8 words',
    check: (p) => masteredCount(p) >= 8,
  },
  {
    id: 'streak-six',
    name: 'Golden Butterfly',
    unlockLabel: 'Reach a streak of 10',
    check: (p) => p.bestStreak >= 10,
  },
  {
    id: 'rainbow-arc',
    name: 'Sunlit Rainbow',
    unlockLabel: 'Collect 60 stars',
    check: (p) => p.totalStars >= 60,
  },
  {
    id: 'mushroom-cap',
    name: 'Forest Toadstool',
    unlockLabel: 'Complete 5 word checks',
    check: (p) => p.quickChecksCompleted >= 5,
  },
  {
    id: 'cozy-mug',
    name: 'Berry Teacup',
    unlockLabel: 'Finish 6 full rounds',
    check: (p) => p.roundsCompleted >= 6,
  },
  {
    id: 'stars-35',
    name: 'Ribbon Bow',
    unlockLabel: 'Collect 90 stars',
    check: (p) => p.totalStars >= 90,
  },
  {
    id: 'snail-pal',
    name: 'Garden Snail',
    unlockLabel: 'Master 14 words',
    check: (p) => masteredCount(p) >= 14,
  },
  {
    id: 'honey-pot',
    name: 'Golden Honey Jar',
    unlockLabel: 'Collect 130 stars',
    check: (p) => p.totalStars >= 130,
  },
  {
    id: 'paper-plane',
    name: 'Folded Flyer',
    unlockLabel: 'Reach a streak of 15',
    check: (p) => p.bestStreak >= 15,
  },
  {
    id: 'rounds-five',
    name: 'Scholar Owl',
    unlockLabel: 'Finish 10 full rounds',
    check: (p) => p.roundsCompleted >= 10,
  },
  {
    id: 'master-twelve',
    name: 'Trail Crown',
    unlockLabel: 'Master 20 words',
    check: (p) => masteredCount(p) >= 20,
  },
  {
    id: 'camp-tent',
    name: 'Trail Tent',
    unlockLabel: 'Collect 180 stars',
    check: (p) => p.totalStars >= 180,
  },
  {
    id: 'sun-medallion',
    name: 'Morning Sun',
    unlockLabel: 'Master 30 words',
    check: (p) => masteredCount(p) >= 30,
  },
];

const STORAGE_KEY = 'heart-word-trail-progress-v1';
const PROFILES_KEY = 'heart-word-trail-profiles-v1';
const WORDCODES_KEY = 'heart-word-trail-wordcodes-v1';

export function defaultProgress(username = ''): PlayerProgress {
  return {
    username,
    totalStars: 0,
    roundsCompleted: 0,
    quickChecksCompleted: 0,
    wordsTaughtCount: 0,
    bestStreak: 0,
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

  return {
    ...base,
    ...parsed,
    username: typeof parsed.username === 'string' ? parsed.username : '',
    gamesPlayed: {
      ...base.gamesPlayed,
      ...(parsed.gamesPlayed || {}),
    },
    wordsMastered: parsed.wordsMastered || {},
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

function packChecksum3(val: number): number {
  let h = 5;
  let n = val;
  for (let i = 0; i < 6; i++) {
    h = (h * 7 + (n & 0x0f)) % 8;
    n = Math.floor(n / 16);
  }
  return h & 0x07;
}

function packToThreeWords(p: PlayerProgress): string {
  const stars = Math.min(255, Math.max(0, Math.round(p.totalStars))); // 8 bits (0..255)
  const rounds = Math.min(15, Math.max(0, Math.round(p.roundsCompleted))); // 4 bits (0..15)
  const streak = Math.min(15, Math.max(0, Math.round(p.bestStreak))); // 4 bits (0..15)
  const mastered = Math.min(31, Math.max(0, masteredCount(p))); // 5 bits (0..31)

  // Compose 21 payload bits
  let data = stars; // bits 0..7
  data += rounds * 256; // bits 8..11 (2^8)
  data += streak * 4096; // bits 12..15 (2^12)
  data += mastered * 65536; // bits 16..20 (2^16)

  const check = packChecksum3(data); // bits 21..23 (3 bits)
  let full = data + check * 2097152; // 2^21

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

  const check = Math.floor(full / 2097152) % 8;
  const data = full % 2097152;
  if (packChecksum3(data) !== check) return null;

  const stars = data % 256;
  const rounds = Math.floor(data / 256) % 16;
  const streak = Math.floor(data / 4096) % 16;
  const mastered = Math.floor(data / 65536) % 32;

  const wordsMastered: Record<string, WordProgress> = {};
  for (let i = 0; i < Math.min(mastered, UFLI_WORDS.length); i++) {
    const w = UFLI_WORDS[i];
    wordsMastered[w.id] = { attempts: 3, correct: 3, stars: 3 };
  }

  const restored: PlayerProgress = normalizeProgress({
    totalStars: stars,
    roundsCompleted: rounds,
    bestStreak: streak,
    quickChecksCompleted: rounds,
    wordsTaughtCount: Math.max(rounds * 2, mastered),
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
      store[code] = { ...p, activeRound: null };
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
        k?: string[]; p?: string[]; c?: UfliWord[];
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

export function buildCustomWord(word: string, sentence: string, heartIndexes: number[]): UfliWord {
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
