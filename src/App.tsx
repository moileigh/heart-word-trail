import { useCallback, useEffect, useMemo, useState } from 'react';
import { FIRST_LEVEL_ID, HEART_WORDS, Word, WORD_SETS, WordSetId, shuffle } from './data/words';
import {
  ActiveFullRound,
  MASTERY_STARS,
  MiniGameId,
  PlayerProgress,
  RoundStageId,
  STICKERS,
  UNLOCK_NEXT_STARS,
  applyWordSrs,
  defaultProgress,
  findNextActiveSet,
  getUnlockedWords,
  isLevelUnlocked,
  loadProgress,
  markWordMissedSrs,
  saveProgress,
  selectSrsWords,
  selectTeachCandidates,
} from './data/stickers';
import { playStickerUnlock, playVictory, speakText, stopSpeech } from './utils/audio';
import { CelebrationBurst, BurstTrigger } from './components/CelebrationBurst';
import { AppHeader } from './components/AppHeader';
import { RoundSummaryView } from './components/RoundSummaryView';
import type { NavView, ViewMode } from './appTypes';
import {
  FREE_PLAY_SIZE,
  FULL_ROUND_STAGES,
  GAME_WORDS_PER_STAGE,
  MAX_TEACH_WORDS_PER_ROUND,
  MINI_GAMES,
  TEST_WORDS_PER_ROUND,
} from './gameConfig';
import { HomeView } from './views/HomeView';
import { FullRoundView } from './views/FullRoundView';
import { TestTransitionView } from './views/TestTransitionView';
import { FreePlayView } from './views/FreePlayView';
import { PlayerCodeModal } from './components/PlayerCodeModal';
import { StudentSelectGate } from './components/StudentSelectGate';
import { WordBankView } from './components/WordBankView';
import { StickerBookView } from './components/StickerBookView';
import { OfflineIndicator } from './components/OfflineIndicator';


export default function App() {
  const [view, setView] = useState<ViewMode>('home');
  const [hasSelectedStudent, setHasSelectedStudent] = useState(false);
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [profileEpoch, setProfileEpoch] = useState(0);
  const [selectedSet, setSelectedSet] = useState<WordSetId | 'mixed'>(() => {
    const initial = loadProgress();
    return findNextActiveSet([...HEART_WORDS, ...initial.customWords], initial.wordsMastered);
  });

  // Active full round test results snapshot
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

  // Free play standalone round state
  const [activeGame, setActiveGame] = useState<MiniGameId>('bubble-pop');
  const [roundWords, setRoundWords] = useState<Word[]>([]);
  const [roundPool, setRoundPool] = useState<Word[]>([]);
  const [wordIndex, setWordIndex] = useState(0);
  const [lastFreePlayIds, setLastFreePlayIds] = useState<string[]>([]);

  const [burst, setBurst] = useState<BurstTrigger | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);

  useEffect(() => {
    if (hasSelectedStudent) {
      saveProgress(progress);
    }
  }, [hasSelectedStudent, progress]);

  const allWords = useMemo(
    () => [...HEART_WORDS, ...progress.customWords],
    [progress.customWords]
  );

  const unlockedWords = useMemo(
    () => getUnlockedWords(allWords, progress.wordsMastered),
    [allWords, progress.wordsMastered]
  );

  const wordById = useMemo(() => {
    const map = new Map<string, Word>();
    for (const w of allWords) map.set(w.id, w);
    return map;
  }, [allWords]);

  const getPoolForSet = useCallback(
    (setId: WordSetId | 'mixed'): Word[] => {
      if (setId === 'mixed') return unlockedWords;
      const matches = unlockedWords.filter((w) => w.setId === setId);
      if (matches.length > 0) return matches;
      return unlockedWords.filter((w) => w.setId === FIRST_LEVEL_ID);
    },
    [unlockedWords]
  );

  const activeSetMeta =
    selectedSet === 'mixed'
      ? { title: 'Mixed Trail', lessons: 'Unlocked levels' }
      : selectedSet === 'custom'
        ? { title: 'Custom List', lessons: `${progress.customWords.length} words` }
        : WORD_SETS.find((s) => s.id === selectedSet) || WORD_SETS[0];

  const triggerBurst = useCallback(
    (kind: 'micro' | 'victory', originX?: number, originY?: number) => {
      setBurst({ id: Date.now() + Math.random(), kind, originX, originY });
    },
    []
  );

  // Computes newly earned stickers and adds them to BOTH unlockedStickers & pendingRevealIds
  const earnNewStickers = useCallback(
    (candidate: PlayerProgress): { next: PlayerProgress; newlyEarned: string[] } => {
      const newlyEarned: string[] = [];
      for (const st of STICKERS) {
        if (!candidate.unlockedStickers.includes(st.id) && st.check(candidate)) {
          newlyEarned.push(st.id);
        }
      }
      if (newlyEarned.length === 0) {
        return { next: candidate, newlyEarned: [] };
      }
      return {
        next: {
          ...candidate,
          unlockedStickers: [...candidate.unlockedStickers, ...newlyEarned],
          pendingRevealIds: [...candidate.pendingRevealIds, ...newlyEarned],
        },
        newlyEarned,
      };
    },
    []
  );

  const markStickerRevealed = useCallback(
    (id: string, originX: number, originY: number) => {
      const meta = STICKERS.find((s) => s.id === id);
      playStickerUnlock(progress.muted);
      if (meta) {
        speakText(`You got the ${meta.name} sticker!`, progress.muted, 0.9);
      }
      setProgress((prev) => ({
        ...prev,
        pendingRevealIds: prev.pendingRevealIds.filter((x) => x !== id),
      }));
      triggerBurst('micro', originX, originY);
    },
    [progress.muted, triggerBurst]
  );

  // --- Full Ordered Round (Test -> Teach -> Bubble Pop -> Heart Detective -> Tile Builder -> Sentence Bridge) ---
  const startFullRound = useCallback(
    (setOverride?: WordSetId | 'mixed') => {
      stopSpeech();
      let targetSet = setOverride ?? selectedSet;
      if (!isLevelUnlocked(targetSet, allWords, progress.wordsMastered)) {
        targetSet = findNextActiveSet(allWords, progress.wordsMastered);
      }
      // If no explicit set override and the current set is completely 2★+ (and a newer unlocked
      // set has 0-star words) or completely 5-star mastered, advance to the next unlocked set!
      if (!setOverride && targetSet !== 'mixed' && targetSet !== 'custom') {
        const curPool = getPoolForSet(targetSet);
        const allAtUnlockStars = curPool.every(
          (w) => (progress.wordsMastered[w.id]?.stars || 0) >= UNLOCK_NEXT_STARS
        );
        if (allAtUnlockStars) {
          targetSet = findNextActiveSet(allWords, progress.wordsMastered);
        }
      }
      setSelectedSet(targetSet);
      const pool = getPoolForSet(targetSet);
      const title =
        targetSet === 'mixed'
          ? 'Mixed Trail'
          : targetSet === 'custom'
            ? 'Custom List'
            : (WORD_SETS.find((s) => s.id === targetSet) || WORD_SETS[0]).title;

      const testBatch = selectSrsWords(
        pool,
        progress,
        Math.min(TEST_WORDS_PER_ROUND, unlockedWords.length),
        { minUnstarred: 3, maxMastered: 1, overflowPool: unlockedWords, masteredChance: 0.25 }
      );
      setTestWords(testBatch);
      setTestKnown([]);
      setTestMissed([]);
      setRoundStars(0);
      setRoundStreak(0);
      setRoundBestStreak(0);
      setRoundFirstTryCount(0);
      setRoundTotalChecks(0);
      setSummaryStickerIds([]);

      const round: ActiveFullRound = {
        setId: targetSet,
        setTitle: title,
        stage: 'test',
        knownIds: [],
        teachIds: [],
        focusIds: [],
        stageWordIndex: 0,
      };
      setProgress((prev) => ({ ...prev, activeRound: round }));
      setView('full-round');
    },
    [allWords, getPoolForSet, progress, selectedSet, unlockedWords]
  );

  const handleTestComplete = useCallback(
    (known: Word[], missed: Word[]) => {
      setTestKnown(known);
      setTestMissed(missed);

      const currentRound = progress.srsRoundCounter || 0;
      const updatedMastered = { ...progress.wordsMastered };
      for (const kw of known) {
        updatedMastered[kw.id] = applyWordSrs(updatedMastered[kw.id], true, currentRound);
      }
      for (const mw of missed) {
        updatedMastered[mw.id] = markWordMissedSrs(updatedMastered[mw.id], currentRound);
      }

      const testRoundPool = [...missed, ...known];
      // Strictly never teach words that already have 5 stars, and only teach words from this round's Test!
      const teachWords = selectTeachCandidates(
        missed,
        known,
        testRoundPool,
        updatedMastered,
        MAX_TEACH_WORDS_PER_ROUND
      );

      // Build the round's practice list strictly from THIS round's Test & Teach words so
      // Bubble Pop, Heart Detective, Tile Builder, and Sentence Bridge all reuse the same words.
      const focusTargetCount = Math.min(GAME_WORDS_PER_STAGE, testRoundPool.length);
      const pickedFocus: Word[] = [];
      const pickedFocusIds = new Set<string>();
      const addFocus = (w: Word) => {
        if (pickedFocus.length >= focusTargetCount || pickedFocusIds.has(w.id)) return;
        pickedFocus.push(w);
        pickedFocusIds.add(w.id);
      };
      for (const tw of teachWords) addFocus(tw);
      for (const mw of missed) addFocus(mw);
      const nonMasteredKnown = shuffle(
        known.filter((w) => (updatedMastered[w.id]?.stars || 0) < MASTERY_STARS)
      );
      for (const kw of nonMasteredKnown) addFocus(kw);
      const masteredKnown = shuffle(
        known.filter((w) => (updatedMastered[w.id]?.stars || 0) >= MASTERY_STARS)
      );
      for (const kw of masteredKnown) addFocus(kw);
      const mixedFocusWords = shuffle(pickedFocus);

      const bonusStars = known.length;
      setRoundStars((s) => s + bonusStars);

      // Skip the Teach stage completely if every word in the set already has 5 stars
      const nextStage: RoundStageId = teachWords.length > 0 ? 'teach' : 'bubble-pop';

      const nextRound: ActiveFullRound = {
        setId: selectedSet,
        setTitle: activeSetMeta.title,
        stage: nextStage,
        knownIds: known.map((w) => w.id),
        teachIds: teachWords.map((w) => w.id),
        focusIds: mixedFocusWords.map((w) => w.id),
        stageWordIndex: 0,
      };

      const candidate: PlayerProgress = {
        ...progress,
        totalStars: progress.totalStars + bonusStars,
        quickChecksCompleted: progress.quickChecksCompleted + 1,
        wordsMastered: updatedMastered,
        activeRound: nextRound,
      };
      const { next } = earnNewStickers(candidate);
      setProgress(next);

      if (missed.length === 0) {
        playVictory(progress.muted);
        triggerBurst('victory', 0.5, 0.5);
      } else {
        triggerBurst('micro', 0.5, 0.45);
      }
      setView('test-transition');
    },
    [activeSetMeta.title, earnNewStickers, progress, selectedSet, triggerBurst]
  );

  const activeRound = progress.activeRound;
  const teachWordsList = useMemo(() => {
    if (!activeRound) return [];
    const ids = activeRound.teachIds || [];
    return ids
      .map((id) => wordById.get(id))
      .filter((w): w is Word => Boolean(w));
  }, [activeRound, wordById]);

  const focusWordsList = useMemo(() => {
    if (!activeRound) return [];
    return activeRound.focusIds
      .map((id) => wordById.get(id))
      .filter((w): w is Word => Boolean(w));
  }, [activeRound, wordById]);

  const activeStageWordList =
    activeRound?.stage === 'teach' ? teachWordsList : focusWordsList;

  const currentFocusWord =
    activeRound && activeStageWordList[activeRound.stageWordIndex]
      ? activeStageWordList[activeRound.stageWordIndex]
      : null;

  const fullRoundDistractorPool = useMemo(() => {
    if (!activeRound) return unlockedWords;
    const familiarIds = new Set<string>([
      ...activeRound.knownIds,
      ...activeRound.focusIds,
    ]);
    const familiar = unlockedWords.filter((w) => familiarIds.has(w.id));
    if (familiar.length >= 6) return familiar;
    const rest = unlockedWords.filter((w) => !familiarIds.has(w.id));
    return [...familiar, ...rest.slice(0, 8 - familiar.length)];
  }, [activeRound, unlockedWords]);

  const advanceFullRoundStep = useCallback(() => {
    if (!activeRound) return;
    stopSpeech();

    const curStageIdx = FULL_ROUND_STAGES.findIndex((s) => s.id === activeRound.stage);
    const hasMoreWordsInStage = activeRound.stageWordIndex + 1 < activeStageWordList.length;

    // Increment wordsTaughtCount when finishing teaching each word
    const taughtBump = activeRound.stage === 'teach' ? 1 : 0;

    if (hasMoreWordsInStage) {
      const nextProgress = earnNewStickers({
        ...progress,
        wordsTaughtCount: progress.wordsTaughtCount + taughtBump,
        activeRound: {
          ...activeRound,
          stageWordIndex: activeRound.stageWordIndex + 1,
        },
      }).next;
      setProgress(nextProgress);
      return;
    }

    // Finished all words for this stage -> advance to next stage in exact order with a fresh shuffle!
    const gamesPlayedNext =
      activeRound.stage !== 'test' && activeRound.stage !== 'teach'
        ? {
            ...progress.gamesPlayed,
            [activeRound.stage]: (progress.gamesPlayed[activeRound.stage] || 0) + 1,
          }
        : progress.gamesPlayed;

    if (curStageIdx < FULL_ROUND_STAGES.length - 1) {
      const nextStage = FULL_ROUND_STAGES[curStageIdx + 1].id;
      // Keep the exact same round words across Bubble Pop, Heart Detective, Tile Builder,
      // and Sentence Bridge — only shuffle their order for each new game stage!
      const baseIds =
        activeRound.focusIds.length > 0
          ? activeRound.focusIds
          : activeRound.teachIds.length > 0
            ? activeRound.teachIds
            : activeRound.knownIds;
      const shuffledIds = shuffle([...baseIds]);

      const nextProgress = earnNewStickers({
        ...progress,
        wordsTaughtCount: progress.wordsTaughtCount + taughtBump,
        gamesPlayed: gamesPlayedNext,
        activeRound: {
          ...activeRound,
          stage: nextStage,
          focusIds: shuffledIds,
          stageWordIndex: 0,
        },
      }).next;
      setProgress(nextProgress);
      return;
    }

    // Completed ALL stages of the full round -> advance SRS round counter so due intervals tick forward!
    const candidate: PlayerProgress = {
      ...progress,
      roundsCompleted: progress.roundsCompleted + 1,
      srsRoundCounter: (progress.srsRoundCounter || 0) + 1,
      bestStreak: Math.max(progress.bestStreak, roundBestStreak),
      gamesPlayed: gamesPlayedNext,
      activeRound: null,
    };
    const { next } = earnNewStickers(candidate);

    // Show every unopened earned sticker right on the Round Complete screen to click & reveal!
    const toReveal = [...next.pendingRevealIds];
    setSummaryStickerIds(toReveal);
    setProgress(next);

    playVictory(progress.muted);
    triggerBurst('victory', 0.5, 0.5);
    setView('round-complete');
  }, [activeRound, activeStageWordList.length, earnNewStickers, progress, roundBestStreak, triggerBurst]);

  // --- Free Play Standalone Mini-Game Round ---
  const startRound = useCallback(
    (gameId: MiniGameId, setOverride?: WordSetId | 'mixed') => {
      stopSpeech();
      let targetSet = setOverride ?? selectedSet;
      if (!isLevelUnlocked(targetSet, allWords, progress.wordsMastered)) {
        targetSet = findNextActiveSet(allWords, progress.wordsMastered);
      }
      if (!setOverride && targetSet !== 'mixed' && targetSet !== 'custom') {
        const curPool = getPoolForSet(targetSet);
        const allAtUnlockStars = curPool.every(
          (w) => (progress.wordsMastered[w.id]?.stars || 0) >= UNLOCK_NEXT_STARS
        );
        if (allAtUnlockStars) {
          targetSet = findNextActiveSet(allWords, progress.wordsMastered);
        }
      }
      setSelectedSet(targetSet);
      const pool = getPoolForSet(targetSet);

      const chosen = selectSrsWords(
        pool,
        progress,
        Math.min(FREE_PLAY_SIZE, unlockedWords.length),
        {
          minUnstarred: 3,
          maxMastered: 1,
          excludeIds: lastFreePlayIds,
          overflowPool: unlockedWords,
          masteredChance: 0.25,
        }
      );
      setLastFreePlayIds(chosen.map((w) => w.id));
      const distractorPool = pool.length >= 6 ? pool : unlockedWords;

      setActiveGame(gameId);
      setRoundWords(chosen);
      setRoundPool(distractorPool);
      setWordIndex(0);
      setRoundStars(0);
      setRoundStreak(0);
      setRoundBestStreak(0);
      setRoundFirstTryCount(0);
      setRoundTotalChecks(0);
      setSummaryStickerIds([]);
      setView('playing');
    },
    [allWords, getPoolForSet, lastFreePlayIds, progress, selectedSet, unlockedWords]
  );

  const handleWordResult = useCallback(
    (word: Word, firstTry: boolean, originX?: number, originY?: number) => {
      const earned = firstTry ? 2 : 1;
      setRoundStars((s) => s + earned);
      setRoundTotalChecks((t) => t + 1);
      if (firstTry) {
        setRoundFirstTryCount((c) => c + 1);
      }

      const nextStreak = firstTry ? roundStreak + 1 : 0;
      setRoundStreak(nextStreak);
      setRoundBestStreak((best) => Math.max(best, nextStreak));

      setProgress((prev) => {
        const nextAllTimeStreak = firstTry ? (prev.currentStreak || 0) + 1 : 0;
        return {
          ...prev,
          totalStars: prev.totalStars + earned,
          currentStreak: nextAllTimeStreak,
          bestStreak: Math.max(prev.bestStreak, nextAllTimeStreak, nextStreak),
          wordsMastered: {
            ...prev.wordsMastered,
            [word.id]: applyWordSrs(prev.wordsMastered[word.id], firstTry, prev.srsRoundCounter || 0),
          },
        };
      });

      triggerBurst('micro', originX, originY);
    },
    [roundStreak, triggerBurst]
  );

  const handleNextFreePlayWord = useCallback(() => {
    stopSpeech();
    if (wordIndex + 1 < roundWords.length) {
      setWordIndex((i) => i + 1);
      return;
    }

    const candidate: PlayerProgress = {
      ...progress,
      roundsCompleted: progress.roundsCompleted + 1,
      srsRoundCounter: (progress.srsRoundCounter || 0) + 1,
      bestStreak: Math.max(progress.bestStreak, roundBestStreak),
      gamesPlayed: {
        ...progress.gamesPlayed,
        [activeGame]: (progress.gamesPlayed[activeGame] || 0) + 1,
      },
    };
    const { next } = earnNewStickers(candidate);
    setSummaryStickerIds([...next.pendingRevealIds]);
    setProgress(next);

    playVictory(progress.muted);
    triggerBurst('victory', 0.5, 0.52);
    setView('summary');
  }, [activeGame, earnNewStickers, progress, roundBestStreak, roundWords.length, triggerBurst, wordIndex]);

  const handleAddCustomWord = (word: Word) => {
    setProgress((prev) => ({
      ...prev,
      customWords: [...prev.customWords, word],
    }));
  };

  const handleDeleteCustomWord = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      customWords: prev.customWords.filter((w) => w.id !== id),
    }));
  };

  const applyStudentSwitch = useCallback((nextProgress: PlayerProgress) => {
    stopSpeech();
    // Flush the outgoing student's latest profile only when switching to a DIFFERENT student
    const outgoingKey = progress.username.trim().toLowerCase();
    const incomingKey = nextProgress.username.trim().toLowerCase();
    if (hasSelectedStudent && outgoingKey.length > 0 && outgoingKey !== incomingKey) {
      saveProgress(progress);
    }
    // Persist the incoming / refreshed profile immediately so cross-browser refreshes overwrite old data
    saveProgress(nextProgress);
    setProgress(nextProgress);
    setHasSelectedStudent(true);
    setProfileEpoch((e) => e + 1);
    setSelectedSet(
      findNextActiveSet([...HEART_WORDS, ...nextProgress.customWords], nextProgress.wordsMastered)
    );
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
    setView('home');
  }, [hasSelectedStudent, progress]);

  const handleSwitchStudentClick = useCallback(() => {
    stopSpeech();
    if (hasSelectedStudent && progress.username.trim().length > 0) {
      saveProgress(progress);
    }
    setShowProfileModal(false);
    setHasSelectedStudent(false);
  }, [hasSelectedStudent, progress]);

  const handleResetWordBank = useCallback(() => {
    stopSpeech();
    setProgress((prev) => ({
      ...prev,
      wordsMastered: {},
      customWords: [],
      srsRoundCounter: 0,
      activeRound: null,
    }));
    setProfileEpoch((e) => e + 1);
    setSelectedSet(FIRST_LEVEL_ID);
    setTestWords([]);
    setTestKnown([]);
    setTestMissed([]);
    setRoundWords([]);
    setWordIndex(0);
    setLastFreePlayIds([]);
  }, []);

  const handleResetProgress = () => {
    const fresh = defaultProgress();
    applyStudentSwitch({ ...fresh, muted: progress.muted, showHeartHints: progress.showHeartHints });
  };

  const masteredCount = Object.values(progress.wordsMastered).filter((w) => w.stars >= MASTERY_STARS).length;
  const currentWord = roundWords[wordIndex];
  const activeGameMeta = MINI_GAMES.find((g) => g.id === activeGame) || MINI_GAMES[0];
  const isInActivity = view === 'playing' || view === 'full-round';
  const curRoundStageIdx = activeRound
    ? FULL_ROUND_STAGES.findIndex((s) => s.id === activeRound.stage)
    : 0;
  const nextRoundStage =
    activeRound && curRoundStageIdx < FULL_ROUND_STAGES.length - 1
      ? FULL_ROUND_STAGES[curRoundStageIdx + 1]
      : null;

  const getNextButtonLabel = () => {
    if (!activeRound) return 'Next Word';
    if (activeRound.stageWordIndex + 1 < activeStageWordList.length) {
      return 'Next Word';
    }
    if (nextRoundStage) return `Next Game: ${nextRoundStage.label}`;
    return 'Finish Round & Get Stickers';
  };

  if (!hasSelectedStudent) {
    return (
      <>
        <StudentSelectGate
          onSelectProfile={(p) =>
            applyStudentSwitch({
              ...p,
              muted: progress.muted,
              showHeartHints: progress.showHeartHints,
            })
          }
          onCreateStudent={(name) =>
            applyStudentSwitch({
              ...defaultProgress(name),
              muted: progress.muted,
              showHeartHints: progress.showHeartHints,
            })
          }
        />
        <OfflineIndicator />
      </>
    );
  }

  return (
    <div className="min-h-screen paper-grain flex flex-col text-ink">
      <CelebrationBurst trigger={burst} />
      <OfflineIndicator />
      {showProfileModal && (
        <PlayerCodeModal
          progress={progress}
          onClose={() => setShowProfileModal(false)}
          onUpdateUsername={(name) =>
            setProgress((prev) => ({ ...prev, username: name }))
          }
          onLoadProgress={(loaded) => applyStudentSwitch(loaded)}
          onNewStudent={(name) =>
            applyStudentSwitch({
              ...defaultProgress(name),
              muted: progress.muted,
              showHeartHints: progress.showHeartHints,
            })
          }
        />
      )}

      <AppHeader
        view={view}
        isInActivity={isInActivity}
        pendingStickerCount={progress.pendingRevealIds.length}
        onNavigate={(next: NavView) => {
          stopSpeech();
          setView(next);
        }}
        onStartRound={() => startFullRound()}
        onExit={() => {
          stopSpeech();
          setView('home');
        }}
      />

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-[1160px] mx-auto px-5 sm:px-8 py-8 sm:py-10">
        {view === 'home' && (
          <HomeView
            progress={progress}
            allWords={allWords}
            masteredCount={masteredCount}
            activeRound={activeRound}
            curRoundStageIdx={curRoundStageIdx}
            onStartFullRound={startFullRound}
            onOpenStickers={() => setView('stickers')}
            onResumeFullRound={() => setView('full-round')}
            onClearActiveRound={() =>
              setProgress((prev) => ({ ...prev, activeRound: null }))
            }
            onSwitchStudent={handleSwitchStudentClick}
            onOpenSaveCode={() => setShowProfileModal(true)}
            onToggleHeartHints={() =>
              setProgress((prev) => ({ ...prev, showHeartHints: !prev.showHeartHints }))
            }
            onToggleMuted={() => setProgress((prev) => ({ ...prev, muted: !prev.muted }))}
            onStartGame={startRound}
          />
        )}

        {/* --- FULL ORDERED ROUND (All 6 stages in order) --- */}
        {view === 'full-round' && activeRound && (
          <FullRoundView
            activeRound={activeRound}
            progress={progress}
            curRoundStageIdx={curRoundStageIdx}
            activeStageWordList={activeStageWordList}
            teachWordsList={teachWordsList}
            currentFocusWord={currentFocusWord}
            testWords={testWords}
            unlockedWords={unlockedWords}
            fullRoundDistractorPool={fullRoundDistractorPool}
            roundStars={roundStars}
            nextLabel={getNextButtonLabel()}
            onToggleHints={() =>
              setProgress((prev) => ({ ...prev, showHeartHints: !prev.showHeartHints }))
            }
            onToggleMuted={() => setProgress((prev) => ({ ...prev, muted: !prev.muted }))}
            onTestComplete={handleTestComplete}
            onAdvanceStep={advanceFullRoundStep}
            onWordResult={handleWordResult}
            onExit={() => {
              stopSpeech();
              setView('home');
            }}
          />
        )}

        {/* --- Brief Transition After Stage 1 (Test) --- */}
        {view === 'test-transition' && activeRound && (
          <TestTransitionView
            testKnown={testKnown}
            testMissed={testMissed}
            teachWordsList={teachWordsList}
            focusWordsList={focusWordsList}
            onContinue={() => setView('full-round')}
          />
        )}

        {/* --- Full Round Complete & Click-to-Reveal Mystery Stickers! --- */}
        {view === 'round-complete' && (
          <RoundSummaryView
            eyebrow="All 6 Games Complete!"
            title="Full Round Complete!"
            stars={roundStars}
            firstTry={`${roundFirstTryCount}/${Math.max(1, roundTotalChecks)}`}
            bestStreak={roundBestStreak}
            pendingStickerIds={summaryStickerIds}
            onRevealSticker={markStickerRevealed}
            primaryLabel="Play Another Round"
            onPrimaryAction={() => startFullRound()}
            onOpenStickers={() => setView('stickers')}
            onBackHome={() => setView('home')}
          />
        )}

        {/* --- Free Play Standalone Game View --- */}
        {view === 'playing' && currentWord && (
          <FreePlayView
            progress={progress}
            activeGame={activeGame}
            activeGameTitle={activeGameMeta.title}
            activeSetTitle={activeSetMeta.title}
            wordIndex={wordIndex}
            roundWords={roundWords}
            currentWord={currentWord}
            roundPool={roundPool}
            roundStars={roundStars}
            roundStreak={roundStreak}
            onToggleHints={() =>
              setProgress((prev) => ({ ...prev, showHeartHints: !prev.showHeartHints }))
            }
            onToggleMuted={() => setProgress((prev) => ({ ...prev, muted: !prev.muted }))}
            onWordResult={handleWordResult}
            onNextWord={handleNextFreePlayWord}
          />
        )}

        {/* --- Free Play Summary with Click-to-Reveal Mystery Stickers --- */}
        {view === 'summary' && (
          <RoundSummaryView
            eyebrow={`${activeGameMeta.title} · Round Complete`}
            title="Wonderful work!"
            stars={roundStars}
            firstTry={`${roundFirstTryCount}/${roundWords.length}`}
            bestStreak={roundBestStreak}
            pendingStickerIds={summaryStickerIds}
            onRevealSticker={markStickerRevealed}
            primaryLabel="Play Again"
            onPrimaryAction={() => startRound(activeGame)}
            onOpenStickers={() => setView('stickers')}
            onBackHome={() => setView('home')}
          />
        )}

        {view === 'words' && (
          <WordBankView
            key={`wb-${profileEpoch}-${progress.username.trim().toLowerCase() || 'guest'}`}
            progress={progress}
            onAddCustomWord={handleAddCustomWord}
            onDeleteCustomWord={handleDeleteCustomWord}
            onPracticeSet={(setId) => startFullRound(setId)}
            onResetWordBank={handleResetWordBank}
          />
        )}

        {view === 'stickers' && (
          <StickerBookView
            progress={progress}
            onResetProgress={handleResetProgress}
            onRevealSticker={markStickerRevealed}
          />
        )}
      </main>

      <footer className="border-t border-line mt-8">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
          <span>Heart Word Trail · Sight Word Practice</span>
          <span>Progress saves automatically in this browser.</span>
        </div>
      </footer>
    </div>
  );
}
