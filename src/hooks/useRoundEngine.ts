import { useCallback, useMemo, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { ViewMode } from '../appTypes';
import type { MiniGameId, PlayerProgress } from '../data/progressTypes';
import type { Word, WordSetId } from '../data/words';
import {
  advanceFullRound,
  applyWordAttemptProgress,
  completeFullRoundTest,
  createFreePlayStart,
  createFullRoundStart,
  finishFreePlayRound,
  getSetTitle,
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
  // Active full-round test snapshot
  const [testWords, setTestWords] = useState<Word[]>([]);
  const [testKnown, setTestKnown] = useState<Word[]>([]);
  const [testMissed, setTestMissed] = useState<Word[]>([]);

  // Round stats (used by both full-round and free-play summary)
  const [roundStars, setRoundStars] = useState(0);
  const [roundStreak, setRoundStreak] = useState(0);
  const [roundBestStreak, setRoundBestStreak] = useState(0);
  const [roundFirstTryCount, setRoundFirstTryCount] = useState(0);
  const [roundTotalChecks, setRoundTotalChecks] = useState(0);
  const [summaryStickerIds, setSummaryStickerIds] = useState<string[]>([]);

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

  const activeStageWordList =
    activeRound?.stage === 'teach' ? teachWordsList : focusWordsList;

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
    setTestWords([]);
    setTestKnown([]);
    setTestMissed([]);
    setRoundWords([]);
    setRoundPool([]);
    setWordIndex(0);
    setLastFreePlayIds([]);
    setRoundStars(0);
    setRoundStreak(0);
    setRoundBestStreak(0);
    setRoundFirstTryCount(0);
    setRoundTotalChecks(0);
    setSummaryStickerIds([]);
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
      setTestWords(testBatch);
      setTestKnown([]);
      setTestMissed([]);
      setRoundStars(0);
      setRoundStreak(0);
      setRoundBestStreak(0);
      setRoundFirstTryCount(0);
      setRoundTotalChecks(0);
      setSummaryStickerIds([]);
      setProgress((prev) => ({ ...prev, activeRound: round }));
      setView('full-round');
    },
    [allWords, progress, selectedSet, setProgress, setSelectedSet, setView, unlockedWords],
  );

  const handleTestComplete = useCallback(
    (known: Word[], missed: Word[]) => {
      setTestKnown(known);
      setTestMissed(missed);

      const { nextProgress, bonusStars } = completeFullRoundTest({
        progress,
        selectedSet,
        setTitle: getSetTitle(selectedSet),
        known,
        missed,
      });
      setRoundStars((stars) => stars + bonusStars);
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

  const advanceFullRoundStep = useCallback(() => {
    if (!activeRound) return;
    stopSpeech();

    const { nextProgress, completedRound, pendingStickerIds } = advanceFullRound({
      progress,
      activeRound,
      activeStageWordListLength: activeStageWordList.length,
      roundBestStreak,
    });
    setProgress(nextProgress);

    if (completedRound) {
      // Show every unopened earned sticker right on the Round Complete screen to click & reveal!
      setSummaryStickerIds([...pendingStickerIds]);
      playVictory(progress.muted);
      triggerBurst('victory', 0.5, 0.5);
      setView('round-complete');
    }
  }, [
    activeRound,
    activeStageWordList.length,
    progress,
    roundBestStreak,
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
      setRoundStars(0);
      setRoundStreak(0);
      setRoundBestStreak(0);
      setRoundFirstTryCount(0);
      setRoundTotalChecks(0);
      setSummaryStickerIds([]);
      setView('playing');
    },
    [allWords, lastFreePlayIds, progress, selectedSet, setSelectedSet, setView, unlockedWords],
  );

  const handleWordResult = useCallback(
    (word: Word, firstTry: boolean, originX?: number, originY?: number) => {
      const earned = firstTry ? 2 : 1;
      setRoundStars((stars) => stars + earned);
      setRoundTotalChecks((total) => total + 1);
      if (firstTry) {
        setRoundFirstTryCount((count) => count + 1);
      }

      const nextStreak = firstTry ? roundStreak + 1 : 0;
      setRoundStreak(nextStreak);
      setRoundBestStreak((best) => Math.max(best, nextStreak));

      setProgress((prev) => applyWordAttemptProgress(prev, word, firstTry, nextStreak));
      triggerBurst('micro', originX, originY);
    },
    [roundStreak, setProgress, triggerBurst],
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
      roundBestStreak,
    });
    setSummaryStickerIds([...pendingStickerIds]);
    setProgress(nextProgress);
    playVictory(progress.muted);
    triggerBurst('victory', 0.5, 0.52);
    setView('summary');
  }, [
    activeGame,
    progress,
    roundBestStreak,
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
    roundStreak,
    roundBestStreak,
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
    activeStageWordList,
    currentFocusWord,
    fullRoundDistractorPool,
    startFullRound,
    handleTestComplete,
    advanceFullRoundStep,
    startRound,
    handleWordResult,
    handleNextFreePlayWord,
    resetRoundState,
  };
}
