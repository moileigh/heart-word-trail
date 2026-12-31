import {
  ActiveFullRound,
  isRoundStageId,
  MASTERY_STARS,
  MiniGameId,
  PlayerProgress,
  WordProgress,
} from './progressTypes';
import type { DistractorGroup, Word, WordPart } from './words';
import { STICKERS } from './stickerCatalog';

const STORAGE_KEY = 'heart-word-trail-progress-v1';
const PROFILES_KEY = 'heart-word-trail-profiles-v1';
const VALID_DISTRACTOR_GROUPS: DistractorGroup[] = [
  'nominal',
  'verbal',
  'preposition',
  'conjunction',
];
const KNOWN_STICKER_IDS = new Set(STICKERS.map((sticker) => sticker.id));

function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function nonNegativeNumber(value: unknown, fallback = 0): number {
  return Math.max(0, finiteNumber(value, fallback));
}

function stringIds(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
    : [];
}

function normalizeWordParts(raw: unknown, word: string): WordPart[] {
  if (Array.isArray(raw)) {
    const parts: WordPart[] = [];
    for (const entry of raw) {
      if (!entry || typeof entry !== 'object') continue;
      const part = entry as Partial<WordPart>;
      if (typeof part.text !== 'string' || part.text.length === 0) continue;
      if (typeof part.isHeart !== 'boolean') continue;
      parts.push({
        text: part.text,
        isHeart: part.isHeart,
        ...(typeof part.note === 'string' && part.note.trim().length > 0
          ? { note: part.note }
          : {}),
      });
    }
    if (
      parts.length > 0 &&
      parts
        .map((part) => part.text)
        .join('')
        .toLowerCase() === word.toLowerCase()
    ) {
      return parts;
    }
  }
  return [{ text: word, isHeart: false }];
}

export function defaultProgress(username = ''): PlayerProgress {
  return {
    username,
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

function normalizeStoredCustomWords(raw: unknown): Word[] {
  if (!Array.isArray(raw)) return [];
  const out: Word[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const { sentence, ...rest } = entry as Partial<Word> & { sentence?: unknown };
    const id = typeof rest.id === 'string' ? rest.id.trim() : '';
    const word = typeof rest.word === 'string' ? rest.word.trim() : '';
    if (!id || !word) continue;

    const existing = Array.isArray(rest.sentences)
      ? rest.sentences.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
      : [];
    const sentences =
      existing.length > 0
        ? existing
        : typeof sentence === 'string' && sentence.trim().length > 0
          ? [sentence.trim()]
          : [];
    if (sentences.length === 0) continue;

    const storedGroups = Array.isArray(rest.distractorGroups) ? rest.distractorGroups : [];
    const distractorGroups = storedGroups.filter((group): group is DistractorGroup =>
      VALID_DISTRACTOR_GROUPS.includes(group as DistractorGroup)
    );
    out.push({
      id,
      word,
      setId: 'custom',
      parts: normalizeWordParts(rest.parts, word),
      sentences,
      tip:
        typeof rest.tip === 'string' && rest.tip.trim().length > 0
          ? rest.tip
          : 'Practice this tricky part by heart!',
      distractorGroups,
    });
  }
  return out;
}

export function normalizeProgress(parsed: Partial<PlayerProgress> | null | undefined): PlayerProgress {
  const base = defaultProgress();
  if (!parsed) return base;
  const activeRaw = parsed.activeRound as Partial<ActiveFullRound> | null | undefined;
  const activeStage = activeRaw?.stage;
  const activeRound: ActiveFullRound | null =
    activeRaw &&
    typeof activeRaw.setId === 'string' &&
    activeRaw.setId.trim().length > 0 &&
    isRoundStageId(activeStage)
      ? {
          setId: activeRaw.setId,
          setTitle:
            typeof activeRaw.setTitle === 'string' && activeRaw.setTitle.trim().length > 0
              ? activeRaw.setTitle
              : 'Early Trail',
          stage: activeStage,
          knownIds: stringIds(activeRaw.knownIds),
          teachIds: Array.isArray(activeRaw.teachIds)
            ? stringIds(activeRaw.teachIds)
            : stringIds(activeRaw.focusIds),
          focusIds: stringIds(activeRaw.focusIds),
          spellingCheckIds: stringIds(activeRaw.spellingCheckIds),
          stageWordIndex: Math.floor(
            nonNegativeNumber(activeRaw.stageWordIndex, 0),
          ),
        }
      : null;

  const roundsCompleted = nonNegativeNumber(parsed.roundsCompleted, 0);
  const srsRoundCounter = nonNegativeNumber(parsed.srsRoundCounter, roundsCompleted);

  // Backfill SRS metadata on legacy saved words so old mastered words aren't treated as immediately due every round
  const rawMastered = parsed.wordsMastered || {};
  const wordsMastered: Record<string, WordProgress> = {};
  for (const [id, wp] of Object.entries(rawMastered)) {
    if (!wp) continue;
    const stars = Math.max(0, Math.min(MASTERY_STARS, finiteNumber(wp.stars, 0)));
    const box =
      typeof wp.box === 'number' && Number.isFinite(wp.box)
        ? Math.max(0, Math.min(MASTERY_STARS, wp.box))
        : stars >= MASTERY_STARS
          ? MASTERY_STARS
          : stars;
    const lastSeenRound = nonNegativeNumber(wp.lastSeenRound, srsRoundCounter);
    const dueAfterRound =
      typeof wp.dueAfterRound === 'number' && Number.isFinite(wp.dueAfterRound)
        ? Math.max(0, wp.dueAfterRound)
        : stars >= MASTERY_STARS
          ? srsRoundCounter + 5
          : srsRoundCounter;
    wordsMastered[id] = {
      attempts: nonNegativeNumber(wp.attempts, stars),
      correct: nonNegativeNumber(wp.correct, stars),
      stars,
      box,
      lastSeenRound,
      dueAfterRound,
    };
  }

  const gamesPlayed = { ...base.gamesPlayed };
  const rawGames = parsed.gamesPlayed as Record<string, unknown> | null | undefined;
  for (const gameId of Object.keys(gamesPlayed) as MiniGameId[]) {
    gamesPlayed[gameId] = nonNegativeNumber(rawGames?.[gameId], 0);
  }

  const unlockedStickers = [
    ...new Set(
      stringIds(parsed.unlockedStickers).filter((id) => KNOWN_STICKER_IDS.has(id)),
    ),
  ];
  const pendingRevealIds = [
    ...new Set(
      stringIds(parsed.pendingRevealIds).filter((id) => unlockedStickers.includes(id)),
    ),
  ];

  return {
    username: typeof parsed.username === 'string' ? parsed.username : '',
    roundsCompleted,
    srsRoundCounter,
    quickChecksCompleted: nonNegativeNumber(parsed.quickChecksCompleted, 0),
    wordsTaughtCount: nonNegativeNumber(parsed.wordsTaughtCount, 0),
    bestStreak: nonNegativeNumber(parsed.bestStreak, 0),
    // Streak is a session stat; reloading always starts a fresh current streak.
    currentStreak: 0,
    wordsMastered,
    gamesPlayed,
    unlockedStickers,
    pendingRevealIds,
    customWords: normalizeStoredCustomWords(parsed.customWords),
    muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
    showHeartHints: typeof parsed.showHeartHints === 'boolean' ? parsed.showHeartHints : true,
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
