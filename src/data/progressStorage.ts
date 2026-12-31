import { ActiveFullRound, MASTERY_STARS, PlayerProgress, WordProgress } from './progressTypes';
import type { DistractorGroup, Word } from './words';

const STORAGE_KEY = 'heart-word-trail-progress-v1';
const PROFILES_KEY = 'heart-word-trail-profiles-v1';
const VALID_DISTRACTOR_GROUPS: DistractorGroup[] = [
  'nominal',
  'verbal',
  'preposition',
  'conjunction',
];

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
    out.push({ ...(rest as Word), sentences, distractorGroups });
  }
  return out;
}

export function normalizeProgress(parsed: Partial<PlayerProgress> | null | undefined): PlayerProgress {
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
          spellingCheckIds: Array.isArray(activeRaw.spellingCheckIds)
            ? activeRaw.spellingCheckIds
            : [],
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
    username: typeof parsed.username === 'string' ? parsed.username : '',
    roundsCompleted:
      typeof parsed.roundsCompleted === 'number' ? Math.max(0, parsed.roundsCompleted) : 0,
    srsRoundCounter,
    quickChecksCompleted:
      typeof parsed.quickChecksCompleted === 'number'
        ? Math.max(0, parsed.quickChecksCompleted)
        : 0,
    wordsTaughtCount:
      typeof parsed.wordsTaughtCount === 'number' ? Math.max(0, parsed.wordsTaughtCount) : 0,
    bestStreak:
      typeof parsed.bestStreak === 'number' ? Math.max(0, parsed.bestStreak) : 0,
    // Streak is a session stat; reloading always starts a fresh current streak.
    currentStreak: 0,
    wordsMastered,
    gamesPlayed: {
      ...base.gamesPlayed,
      ...(parsed.gamesPlayed || {}),
    },
    unlockedStickers: Array.isArray(parsed.unlockedStickers) ? parsed.unlockedStickers : [],
    pendingRevealIds: Array.isArray(parsed.pendingRevealIds) ? parsed.pendingRevealIds : [],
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
