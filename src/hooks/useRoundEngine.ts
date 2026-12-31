import { useCallback, useMemo, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { ViewMode } from '../appTypes';
import type { MiniGameId, PlayerProgress, TestAnswer } from '../data/progressTypes';
import type { Word, WordSetId } from '../data/words';
import {
  advanceFullRound,
  completeFullRoundTest,
  createFreePlayStart,
  createFullRoundStart,
  finishFreePlayRound,
  getSetTitle,
  recordSpellingCheckAnswer,
} from '../data/roundFlow';
import { playVictory, stopSpeech } from '../utils/audio';

interface UseRoundEngineOptions {
  progress: PlayerProgress;
  setProgress: Dispatch<SetStateAction<PlayerProgress>>;
  selectedSet: WordSetId | 'mixed';
  setSelectedSet: Dispatch<SetStateAction<WordSetId | 'mixed'>>;
  allWords: Word[];
  unlockedWords: Word[];
  triggerBurst: (kind: 'micro' | 'victory', originX?: number, originY?: number) => void;
  setView: Dispatch<SetStateAction<ViewMode>>;
}

interface RoundViewState {
  testWords: Word[];
  testKnown: Word[];
  testMissed: Word[];
  roundStars: number;
  roundFirstTryCount: number;
  roundTotalChecks: number;
  summaryStickerIds: string[];
  spellingCheckAnswered: { wordId: string; correct: boolean } | null;
}

const EMPTY_ROUND_VIEW_STATE: RoundViewState = {
  testWords: [],
  testKnown: [],
  testMissed: [],
  roundStars: 0,
  roundFirstTryCount: 0,
  roundTotalChecks: 0,
  summaryStickerIds: [],
  spellingCheckAnswered: null,
};

export function useRoundEngine({
  progress,
  setProgress,
  selectedSet,
  setSelectedSet,
  allWords,
  unlockedWords,
  triggerBurst,
  setView,
}: UseRoundEngineOptions) {
  // Full-round view snapshot and stats. Mastery stars only come from the Test;
  // details remain grouped so new snapshot fields reset together predictably.
  const [roundView, setRoundView] = useState<RoundViewState>(EMPTY_ROUND_VIEW_STATE);
  const {
    testWords,
    testKnown,
    testMissed,
    roundStars,
    roundFirstTryCount,
    roundTotalChecks,
    summaryStickerIds,
    spellingCheckAnswered,
  } = roundView;

  // Free-play standalone round state
  const [activeGame, setActiveGame] = useState<MiniGameId>('bubble-pop');
  const [roundWords, setRoundWords] = useState<Word[]>([]);
  const [roundPool, setRoundPool] = useState<Word[]>([]);
  const [wordIndex, setWordIndex] = useState(0);
  const [lastFreePlayIds, setLastFreePlayIds] = useState<string[]>([]);

  const activeRound = progress.activeRound;

  const wordById = useMemo(() => {
    const map = new Map<string, Word>();
    for (const word of allWords) map.set(word.id, word);
    return map;
  }, [allWords]);

  const teachWordsList = useMemo(() => {
    if (!activeRound) return [];
    const ids = activeRound.teachIds || [];
    return ids.map((id) => wordById.get(id)).filter((word): word is Word => Boolean(word));
  }, [activeRound, wordById]);

  const focusWordsList = useMemo(() => {
    if (!activeRound) return [];
    return activeRound.focusIds
      .map((id) => wordById.get(id))
      .filter((word): word is Word => Boolean(word));
  }, [activeRound, wordById]);

  const spellingCheckWordsList = useMemo(() => {
    if (!activeRound?.spellingCheckIds) return [];
    return activeRound.spellingCheckIds
      .map((id) => wordById.get(id))
      .filter((word): word is Word => Boolean(word));
  }, [activeRound, wordById]);

  const activeStageWordList =
    activeRound?.stage === 'teach'
      ? teachWordsList
      : activeRound?.stage === 'spelling-check'
        ? spellingCheckWordsList
        : focusWordsList;

  const currentFocusWord =
    activeRound && activeStageWordList[activeRound.stageWordIndex]
      ? activeStageWordList[activeRound.stageWordIndex]
      : null;

  const fullRoundDistractorPool = useMemo(() => {
    if (!activeRound) return unlockedWords;
    const familiarIds = new Set<string>([...activeRound.knownIds, ...activeRound.focusIds]);
    const familiar = unlockedWords.filter((word) => familiarIds.has(word.id));
    if (familiar.length >= 6) return familiar;
    const rest = unlockedWords.filter((word) => !familiarIds.has(word.id));
    return [...familiar, ...rest.slice(0, 8 - familiar.length)];
  }, [activeRound, unlockedWords]);

  const resetRoundState = useCallback(() => {
    setRoundWords([]);
    setRoundPool([]);
    setWordIndex(0);
    setLastFreePlayIds([]);
    setRoundView(EMPTY_ROUND_VIEW_STATE);
  }, []);

  const startFullRound = useCallback(
    (setOverride?: WordSetId | 'mixed') => {
      stopSpeech();
      const { targetSet, testBatch, activeRound: round } = createFullRoundStart({
        progress,
        selectedSet,
        setOverride,
        allWords,
        unlockedWords,
      });
      setSelectedSet(targetSet);
      setRoundView({ ...EMPTY_ROUND_VIEW_STATE, testWords: testBatch });
      setProgress((prev) => ({ ...prev, activeRound: round }));
      setView('full-round');
    },
    [allWords, progress, selectedSet, setProgress, setSelectedSet, setView, unlockedWords],
  );

  const handleTestComplete = useCallback(
    (answers: TestAnswer[]) => {
      const { nextProgress, masteryStarsEarned, known, missed } = completeFullRoundTest({
        progress,
        selectedSet,
        setTitle: getSetTitle(selectedSet),
        answers,
      });
      setRoundView((prev) => ({
        ...prev,
        testKnown: known,
        testMissed: missed,
        roundStars: masteryStarsEarned,
        roundFirstTryCount: known.length,
        roundTotalChecks: answers.length,
      }));
      setProgress(nextProgress);

      if (missed.length === 0) {
        playVictory(progress.muted);
        triggerBurst('victory', 0.5, 0.5);
      } else {
        triggerBurst('micro', 0.5, 0.45);
      }
      setView('test-transition');
    },
    [progress, selectedSet, setProgress, setView, triggerBurst],
  );

  const handleSpellingCheckResult = useCallback(
    (word: Word, correct: boolean) => {
      const { nextProgress, masteryStarsEarned } = recordSpellingCheckAnswer({
        progress,
        word,
        correct,
      });
      setProgress(nextProgress);
      setRoundView((prev) => ({
        ...prev,
        spellingCheckAnswered: { wordId: word.id, correct },
        roundStars: prev.roundStars + masteryStarsEarned,
      }));
      if (correct) {
        triggerBurst('micro', 0.5, 0.45);
      }
    },
    [progress, setProgress, triggerBurst],
  );

  const advanceFullRoundStep = useCallback(() => {
    if (!activeRound) return;
    stopSpeech();

    const { nextProgress, completedRound, pendingStickerIds } = advanceFullRound({
      progress,
      activeRound,
      activeStageWordListLength: activeStageWordList.length,
    });
    setProgress(nextProgress);
    setRoundView((prev) => ({
      ...prev,
      spellingCheckAnswered: null,
      summaryStickerIds: completedRound ? [...pendingStickerIds] : prev.summaryStickerIds,
    }));

    if (completedRound) {
      // Show every unopened earned sticker right on the Round Complete screen to click & reveal!
      playVictory(progress.muted);
      triggerBurst('victory', 0.5, 0.5);
      setView('round-complete');
    }
  }, [
    activeRound,
    activeStageWordList.length,
    progress,
    setProgress,
    setView,
    triggerBurst,
  ]);

  const startRound = useCallback(
    (gameId: MiniGameId, setOverride?: WordSetId | 'mixed') => {
      stopSpeech();
      const start = createFreePlayStart({
        progress,
        selectedSet,
        setOverride,
        allWords,
        unlockedWords,
        lastFreePlayIds,
        gameId,
      });
      setSelectedSet(start.targetSet);
      setLastFreePlayIds(start.lastFreePlayIds);
      setActiveGame(start.activeGame);
      setRoundWords(start.roundWords);
      setRoundPool(start.roundPool);
      setWordIndex(0);
      setRoundView((prev) => ({
        ...prev,
        roundStars: 0,
        roundFirstTryCount: 0,
        roundTotalChecks: 0,
        summaryStickerIds: [],
      }));
      setView('playing');
    },
    [allWords, lastFreePlayIds, progress, selectedSet, setSelectedSet, setView, unlockedWords],
  );

  const handleWordResult = useCallback(
    (word: Word, firstTry: boolean, originX?: number, originY?: number) => {
      void word;
      setRoundView((prev) => ({
        ...prev,
        roundTotalChecks: prev.roundTotalChecks + 1,
        roundFirstTryCount: firstTry ? prev.roundFirstTryCount + 1 : prev.roundFirstTryCount,
      }));
      // Mini-games and free play are practice-only: no mastery, SRS, or Test streak changes.
      triggerBurst('micro', originX, originY);
    },
    [triggerBurst],
  );

  const handleNextFreePlayWord = useCallback(() => {
    stopSpeech();
    if (wordIndex + 1 < roundWords.length) {
      setWordIndex((index) => index + 1);
      return;
    }

    const { nextProgress, pendingStickerIds } = finishFreePlayRound({
      progress,
      activeGame,
    });
    setRoundView((prev) => ({
      ...prev,
      summaryStickerIds: [...pendingStickerIds],
    }));
    setProgress(nextProgress);
    playVictory(progress.muted);
    triggerBurst('victory', 0.5, 0.52);
    setView('summary');
  }, [
    activeGame,
    progress,
    roundWords.length,
    setProgress,
    setView,
    triggerBurst,
    wordIndex,
  ]);

  return {
    testWords,
    testKnown,
    testMissed,
    roundStars,
    roundFirstTryCount,
    roundTotalChecks,
    summaryStickerIds,
    activeGame,
    roundWords,
    roundPool,
    wordIndex,
    currentWord: roundWords[wordIndex],
    teachWordsList,
    focusWordsList,
    spellingCheckWordsList,
    spellingCheckAnswered,
    activeStageWordList,
    currentFocusWord,
    fullRoundDistractorPool,
    startFullRound,
    handleTestComplete,
    handleSpellingCheckResult,
    advanceFullRoundStep,
    startRound,
    handleWordResult,
    handleNextFreePlayWord,
    resetRoundState,
  };
}
