import { WORD_SETS, Word, WordSetId } from './words';

export type MiniGameId = 'bubble-pop' | 'tile-builder' | 'heart-detective' | 'sentence-bridge';

export type RoundStageId =
  | 'test'
  | 'teach'
  | 'bubble-pop'
  | 'heart-detective'
  | 'tile-builder'
  | 'sentence-bridge'
  | 'spelling-check';

export const ROUND_STAGE_IDS = [
  'test',
  'teach',
  'bubble-pop',
  'heart-detective',
  'tile-builder',
  'sentence-bridge',
  'spelling-check',
] as const satisfies readonly RoundStageId[];

export function isRoundStageId(value: unknown): value is RoundStageId {
  return typeof value === 'string' && (ROUND_STAGE_IDS as readonly string[]).includes(value);
}

export const MASTERY_STARS = 5;
export const UNLOCK_NEXT_STARS = 2;
export const UNLOCK_LEVEL_RATIO = 0.8;
// Words at 4★ or 5★ must pass a no-Peek spelling check in the Test.
export const SPELLING_REVIEW_STARS = MASTERY_STARS - 1;
// Level order comes from the auto-discovered files in src/data/levels/.
export const ORDERED_LEVEL_IDS: WordSetId[] = WORD_SETS.map((set) => set.id);

export const masteredCount = (p: PlayerProgress) =>
  Object.values(p.wordsMastered).filter((w) => w.stars >= MASTERY_STARS).length;

export interface WordProgress {
  attempts: number;
  correct: number;
  stars: number; // 0..5
  box?: number; // Leitner box 0..5
  lastSeenRound?: number;
  dueAfterRound?: number;
}

export type TestAnswerMode = 'recognize' | 'spell';

export interface TestAnswer {
  word: Word;
  correct: boolean;
  mode: TestAnswerMode;
}

export interface ActiveFullRound {
  setId: string;
  setTitle: string;
  stage: RoundStageId;
  knownIds: string[];
  teachIds: string[]; // missed words (or highlighted words) taught first
  focusIds: string[]; // longer mixed list (missed + other sight words) played in all 4 mini-games
  spellingCheckIds?: string[]; // 4★/5★ words recognized in Test, checked by no-Peek spelling at the end
  stageWordIndex: number;
}

export interface PlayerProgress {
  username: string;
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
