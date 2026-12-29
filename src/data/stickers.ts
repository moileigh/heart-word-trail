import { UfliWord, WordPart } from './ufliWords';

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

// --- Portable Save Code (Works offline & across devices!) ---
function checksum(str: string): string {
  let sum = 0;
  for (let i = 0; i < str.length; i++) {
    sum = (sum * 31 + str.charCodeAt(i)) % 1296; // 36^2
  }
  return sum.toString(36).toUpperCase().padStart(2, '0');
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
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

export function encodeSaveCode(p: PlayerProgress): string {
  const payload = {
    u: p.username.trim(),
    s: p.totalStars,
    r: p.roundsCompleted,
    q: p.quickChecksCompleted,
    t: p.wordsTaughtCount,
    b: p.bestStreak,
    m: p.wordsMastered,
    g: p.gamesPlayed,
    k: p.unlockedStickers,
    p: p.pendingRevealIds,
    c: p.customWords,
  };
  const body = toBase64Url(JSON.stringify(payload));
  return `HWT1-${body}.${checksum(body)}`;
}

export function decodeSaveCode(rawCode: string): PlayerProgress | null {
  try {
    const cleaned = rawCode.trim().replace(/\s+/g, '');
    if (!cleaned.startsWith('HWT1-')) return null;
    const withoutPrefix = cleaned.slice(5);
    const dotIdx = withoutPrefix.lastIndexOf('.');
    if (dotIdx === -1) return null;
    const body = withoutPrefix.slice(0, dotIdx);
    const check = withoutPrefix.slice(dotIdx + 1).toUpperCase();
    if (checksum(body) !== check) return null;

    const json = JSON.parse(fromBase64Url(body)) as {
      u?: string;
      s?: number;
      r?: number;
      q?: number;
      t?: number;
      b?: number;
      m?: Record<string, WordProgress>;
      g?: Record<MiniGameId, number>;
      k?: string[];
      p?: string[];
      c?: UfliWord[];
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
