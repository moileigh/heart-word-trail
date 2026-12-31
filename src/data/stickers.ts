// Public facade for progress, stickers, SRS, and save codes.
// Implementation lives in smaller focused modules:
// - progressTypes.ts: shared types and constants
// - progressStorage.ts: localStorage persistence and normalization
// - stickerCatalog.ts: sticker definitions and unlock conditions
// - saveCodes.ts: portable 3-to-5-word and legacy save codes
// - srs.ts: spaced repetition, word selection, and level unlocking

export type {
  ActiveFullRound,
  MiniGameId,
  PlayerProgress,
  RoundStageId,
  TestAnswer,
  TestAnswerMode,
  WordProgress,
} from './progressTypes';
export {
  MASTERY_STARS,
  ORDERED_LEVEL_IDS,
  SPELLING_REVIEW_STARS,
  UNLOCK_LEVEL_RATIO,
  UNLOCK_NEXT_STARS,
  masteredCount,
} from './progressTypes';
export {
  defaultProgress,
  loadProgress,
  loadProfiles,
  removeProfile,
  saveProgress,
} from './progressStorage';
export { STICKERS, getGameCompletionStatus } from './stickerCatalog';
export type {
  GameCompletionStatus,
  StickerDef,
  StickerProgress,
  StickerRarity,
} from './stickerCatalog';
export { decodeSaveCode, encodeSaveCode, rememberSaveCode } from './saveCodes';
export {
  applyWordSrs,
  findNextActiveSet,
  getLevelUnlockProgress,
  getLevelUnlockRequirement,
  getUnlockedLevelIndex,
  getUnlockedWords,
  isLevelUnlocked,
  markWordMissedSrs,
  selectSrsWords,
  selectTeachCandidates,
} from './srs';
export type { LevelUnlockProgress, SelectSrsOptions } from './srs';
export { buildCustomWord } from './words';
