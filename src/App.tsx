import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Heart,
  Star,
  ArrowRight,
  RotateCcw,
  Sparkles,
  BookOpen,
  Blocks,
  Compass,
  Check,
  Gift,
  User,
  Lock,
  KeyRound,
} from 'lucide-react';
import { UFLI_WORDS, UfliWord, WORD_SETS, WordSetId } from './data/ufliWords';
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
  getUnlockedLevelIndex,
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
import { BubblePopGame } from './components/games/BubblePopGame';
import { TileBuilderGame } from './components/games/TileBuilderGame';
import { HeartDetectiveGame } from './components/games/HeartDetectiveGame';
import { SentenceBridgeGame } from './components/games/SentenceBridgeGame';
import { QuickCheckGame } from './components/QuickCheckGame';
import { TeachWordCard } from './components/TeachWordCard';
import { StickerRevealPanel } from './components/StickerRevealCard';
import { PlayerCodeModal } from './components/PlayerCodeModal';
import { StudentSelectGate } from './components/StudentSelectGate';
import { WordBankView } from './components/WordBankView';
import { StickerBookView } from './components/StickerBookView';
import { heroWordTrailImg, mascotOwlImg } from './assets/images';

type ViewMode =
  | 'home'
  | 'full-round'
  | 'test-transition'
  | 'round-complete'
  | 'playing'
  | 'summary'
  | 'words'
  | 'stickers'
  | 'help';

const FREE_PLAY_SIZE = 8;
const TEST_WORDS_PER_ROUND = 8;
const MAX_TEACH_WORDS_PER_ROUND = 4;
const GAME_WORDS_PER_STAGE = 6;

// Exact requested order for one full round:
const FULL_ROUND_STAGES: { id: RoundStageId; label: string }[] = [
  { id: 'test', label: 'Test' },
  { id: 'teach', label: 'Teach Words' },
  { id: 'bubble-pop', label: 'Bubble Pop' },
  { id: 'heart-detective', label: 'Heart Detective' },
  { id: 'tile-builder', label: 'Tile Builder' },
  { id: 'sentence-bridge', label: 'Sentence Bridge' },
];

const MINI_GAMES: {
  id: MiniGameId;
  title: string;
  skill: string;
  description: string;
  icon: typeof BookOpen;
}[] = [
  {
    id: 'bubble-pop',
    title: 'Bubble Pop',
    skill: 'Read & Listen',
    description: 'Hear the heart word aloud and pop the floating meadow bubble that matches it.',
    icon: Sparkles,
  },
  {
    id: 'heart-detective',
    title: 'Heart Detective',
    skill: 'Spot Tricky Parts',
    description: 'Tap the surprise letters that break the rule and stamp them with a red heart.',
    icon: Heart,
  },
  {
    id: 'tile-builder',
    title: 'Tile Builder',
    skill: 'Spell & Map',
    description: 'Snap wooden maple letter tiles into sound boxes using your mouse, touch, or keyboard.',
    icon: Blocks,
  },
  {
    id: 'sentence-bridge',
    title: 'Sentence Bridge',
    skill: 'Read in Context',
    description: 'Place the missing stepping stone word to complete each short storybook sentence.',
    icon: Compass,
  },
];

export default function App() {
  const [view, setView] = useState<ViewMode>('home');
  const [hasSelectedStudent, setHasSelectedStudent] = useState(false);
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [profileEpoch, setProfileEpoch] = useState(0);
  const [selectedSet, setSelectedSet] = useState<WordSetId | 'mixed'>(() => {
    const initial = loadProgress();
    return findNextActiveSet([...UFLI_WORDS, ...initial.customWords], initial.wordsMastered);
  });

  // Active full round test results snapshot
  const [testWords, setTestWords] = useState<UfliWord[]>([]);
  const [testKnown, setTestKnown] = useState<UfliWord[]>([]);
  const [testMissed, setTestMissed] = useState<UfliWord[]>([]);

  // Round stats (used by both full-round and free-play summary)
  const [roundStars, setRoundStars] = useState(0);
  const [roundStreak, setRoundStreak] = useState(0);
  const [roundBestStreak, setRoundBestStreak] = useState(0);
  const [roundFirstTryCount, setRoundFirstTryCount] = useState(0);
  const [roundTotalChecks, setRoundTotalChecks] = useState(0);
  const [summaryStickerIds, setSummaryStickerIds] = useState<string[]>([]);

  // Free play standalone round state
  const [activeGame, setActiveGame] = useState<MiniGameId>('bubble-pop');
  const [roundWords, setRoundWords] = useState<UfliWord[]>([]);
  const [roundPool, setRoundPool] = useState<UfliWord[]>([]);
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
    () => [...UFLI_WORDS, ...progress.customWords],
    [progress.customWords]
  );

  const unlockedLevelIdx = useMemo(
    () => getUnlockedLevelIndex(allWords, progress.wordsMastered),
    [allWords, progress.wordsMastered]
  );

  const unlockedWords = useMemo(
    () => getUnlockedWords(allWords, progress.wordsMastered),
    [allWords, progress.wordsMastered]
  );

  const wordById = useMemo(() => {
    const map = new Map<string, UfliWord>();
    for (const w of allWords) map.set(w.id, w);
    return map;
  }, [allWords]);

  const getPoolForSet = useCallback(
    (setId: WordSetId | 'mixed'): UfliWord[] => {
      if (setId === 'mixed') return unlockedWords;
      const matches = unlockedWords.filter((w) => w.setId === setId);
      if (matches.length > 0) return matches;
      return unlockedWords.filter((w) => w.setId === 'set-1');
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
    (known: UfliWord[], missed: UfliWord[]) => {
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

      const setPool = getPoolForSet(selectedSet);
      // Strictly never teach words that already have 5 stars!
      const teachWords = selectTeachCandidates(
        missed,
        known,
        setPool,
        updatedMastered,
        MAX_TEACH_WORDS_PER_ROUND
      );

      // Select initial mini-game batch with SRS:
      // at least 3 zero-star words (until none remain), plus due words & max 1 occasional 5-star word
      const updatedProgressSnapshot = {
        wordsMastered: updatedMastered,
        srsRoundCounter: currentRound,
      };
      const nextUnlockedWords = getUnlockedWords(allWords, updatedMastered);
      const mixedFocusWords = selectSrsWords(
        setPool,
        updatedProgressSnapshot,
        Math.min(GAME_WORDS_PER_STAGE, nextUnlockedWords.length),
        {
          minUnstarred: 3,
          maxMastered: 1,
          anchorIds: teachWords.map((w) => w.id),
          overflowPool: nextUnlockedWords,
          masteredChance: 0.25,
        }
      );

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
    [activeSetMeta.title, allWords, earnNewStickers, getPoolForSet, progress, selectedSet, triggerBurst]
  );

  const activeRound = progress.activeRound;
  const teachWordsList = useMemo(() => {
    if (!activeRound) return [];
    const ids = activeRound.teachIds || [];
    return ids
      .map((id) => wordById.get(id))
      .filter((w): w is UfliWord => Boolean(w));
  }, [activeRound, wordById]);

  const focusWordsList = useMemo(() => {
    if (!activeRound) return [];
    return activeRound.focusIds
      .map((id) => wordById.get(id))
      .filter((w): w is UfliWord => Boolean(w));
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

  const resumeFullRound = () => {
    if (!progress.activeRound) return;
    stopSpeech();
    if (progress.activeRound.stage === 'test') {
      startFullRound(progress.activeRound.setId as WordSetId | 'mixed');
      return;
    }
    setView('full-round');
  };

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
      const setPool = getPoolForSet(activeRound.setId as WordSetId | 'mixed');
      // Rotate words freshly between mini-game stages so Tile Builder & other stages stay varied,
      // while still enforcing >=3 zero-star words (until none remain) and max 1 occasional 3-star word.
      const isTransitioningFromGame = activeRound.stage !== 'test' && activeRound.stage !== 'teach';
      const rotatedFocus = selectSrsWords(
        setPool,
        progress,
        Math.min(GAME_WORDS_PER_STAGE, unlockedWords.length),
        {
          minUnstarred: 3,
          maxMastered: 1,
          excludeIds: isTransitioningFromGame ? activeRound.focusIds : [],
          anchorIds: isTransitioningFromGame ? [] : activeRound.teachIds,
          overflowPool: unlockedWords,
          masteredChance: 0.25,
        }
      );

      const nextProgress = earnNewStickers({
        ...progress,
        wordsTaughtCount: progress.wordsTaughtCount + taughtBump,
        gamesPlayed: gamesPlayedNext,
        activeRound: {
          ...activeRound,
          stage: nextStage,
          focusIds: rotatedFocus.map((w) => w.id),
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
  }, [activeRound, activeStageWordList.length, earnNewStickers, getPoolForSet, progress, roundBestStreak, triggerBurst, unlockedWords]);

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
    (word: UfliWord, firstTry: boolean, originX?: number, originY?: number) => {
      const earned = firstTry ? 2 : 1;
      setRoundStars((s) => s + earned);
      setRoundTotalChecks((t) => t + 1);
      if (firstTry) {
        setRoundFirstTryCount((c) => c + 1);
      }

      const nextStreak = firstTry ? roundStreak + 1 : 0;
      setRoundStreak(nextStreak);
      setRoundBestStreak((best) => Math.max(best, nextStreak));

      setProgress((prev) => ({
        ...prev,
        totalStars: prev.totalStars + earned,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
        wordsMastered: {
          ...prev.wordsMastered,
          [word.id]: applyWordSrs(prev.wordsMastered[word.id], firstTry, prev.srsRoundCounter || 0),
        },
      }));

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

  const handleAddCustomWord = (word: UfliWord) => {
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
    // Flush the outgoing student's latest profile before switching
    if (hasSelectedStudent && progress.username.trim().length > 0) {
      saveProgress(progress);
    }
    setProgress(nextProgress);
    setHasSelectedStudent(true);
    setProfileEpoch((e) => e + 1);
    setSelectedSet(
      findNextActiveSet([...UFLI_WORDS, ...nextProgress.customWords], nextProgress.wordsMastered)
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
    setSelectedSet('set-1');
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
    );
  }

  return (
    <div className="min-h-screen paper-grain flex flex-col text-ink">
      <CelebrationBurst trigger={burst} />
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

      {/* Top Bar Contract: exactly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-canvas/95 backdrop-blur-xs border-b border-line">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              setView('home');
            }}
            className="font-display text-lg font-bold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer"
          >
            Heart Word Trail
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-muted">
            {(
              [
                ['home', 'Play'],
                ['words', 'Word Bank'],
                ['stickers', progress.pendingRevealIds.length > 0 ? `Stickers (${progress.pendingRevealIds.length})` : 'Stickers'],
                ['help', 'Help'],
              ] as const
            ).map(([key, label]) => {
              const active =
                view === key ||
                (key === 'home' &&
                  (view === 'full-round' ||
                    view === 'test-transition' ||
                    view === 'round-complete' ||
                    view === 'playing' ||
                    view === 'summary'));
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setView(key);
                  }}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-ink border-teal' : 'border-transparent hover:text-ink'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            {isInActivity ? (
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  setView('home');
                }}
                className="px-4 py-2 text-sm font-display font-semibold text-ink bg-surface border border-line rounded-xl hover:bg-well transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Exit
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startFullRound()}
                className="px-4 py-2 text-sm font-display font-semibold text-white bg-teal rounded-xl hover:bg-teal-dark transition-colors wood-tile-teal whitespace-nowrap shrink-0 cursor-pointer"
              >
                Start Round
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile compact nav row */}
      <nav className="md:hidden border-b border-line bg-canvas px-4 py-2 flex items-center justify-around text-sm font-medium text-ink-muted">
        {(
          [
            ['home', 'Play'],
            ['words', 'Words'],
            ['stickers', progress.pendingRevealIds.length > 0 ? `Stickers (${progress.pendingRevealIds.length})` : 'Stickers'],
            ['help', 'Help'],
          ] as const
        ).map(([key, label]) => {
          const active =
            view === key ||
            (key === 'home' &&
              (view === 'full-round' ||
                view === 'test-transition' ||
                view === 'round-complete' ||
                view === 'playing' ||
                view === 'summary'));
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                stopSpeech();
                setView(key);
              }}
              className={`px-2 py-1 border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
                active ? 'text-ink border-teal' : 'border-transparent'
              }`}
            >
              {label}
            </button>
          );
        })}
      </nav>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-[1160px] mx-auto px-5 sm:px-8 py-8 sm:py-10">
        {view === 'home' && (
          <div className="flex flex-col gap-10 animate-slide-up">
            {/* Hero Section */}
            <section className="relative rounded-3xl overflow-hidden border border-line bg-[#EEF2EB] min-h-[280px] sm:min-h-[330px] flex items-center">
              <img
                src={heroWordTrailImg}
                alt="Sunlit storybook garden stepping-stone trail"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-right"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#F6F7F4] via-[#F6F7F4]/92 to-[#F6F7F4]/10"
              />
              <div className="relative z-10 p-7 sm:p-11 max-w-xl flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl overflow-hidden border border-line bg-canvas shrink-0">
                    <img
                      src={mascotOwlImg}
                      alt="Friendly owl guide wearing a teal scarf"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-sm text-ink-muted">
                    {progress.username
                      ? `Welcome back, ${progress.username}`
                      : 'UFLI Foundations Heart Words'}
                  </p>
                </div>
                <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-ink leading-[1.08] [text-wrap:balance]">
                  Play a full round and unlock mystery stickers.
                </h1>
                <p className="text-base text-ink-muted max-w-md leading-relaxed">
                  Every round runs all 6 games in order: Test, Teach New Words, Bubble Pop, Heart Detective, Tile Builder, and Sentence Bridge.
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => startFullRound()}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal text-white font-display font-semibold text-base hover:bg-teal-dark transition-colors wood-tile-teal whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Start Full Round
                    <ArrowRight size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setView('stickers')}
                    className="text-sm font-semibold text-ink hover:text-teal transition-colors underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Sticker Album ({progress.unlockedStickers.length}/{STICKERS.length})
                  </button>
                </div>
              </div>
            </section>

            {/* Unopened Mystery Sticker Alert */}
            {progress.pendingRevealIds.length > 0 && (
              <section className="rounded-2xl border-2 border-amber/45 bg-amber-soft/65 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-surface border border-amber/30 text-amber flex items-center justify-center shrink-0">
                    <Gift size={24} />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-lg text-ink">
                      {progress.pendingRevealIds.length === 1
                        ? 'You earned a sticker!'
                        : `You earned ${progress.pendingRevealIds.length} stickers!`}
                    </h2>
                    <p className="text-sm text-ink-muted">
                      Open your Sticker Album to click and reveal what you got.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setView('stickers')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber text-white font-display font-semibold text-sm hover:opacity-95 wood-tile-amber cursor-pointer"
                >
                  Reveal Sticker
                  <ArrowRight size={16} />
                </button>
              </section>
            )}

            {/* Resume Active Full Round Banner */}
            {activeRound && activeRound.stage !== 'test' && (
              <section className="rounded-2xl border border-teal/35 bg-teal-soft/45 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-teal tabular-nums">
                    {activeRound.setTitle} · Step {curRoundStageIdx + 1} of 6 ({FULL_ROUND_STAGES[curRoundStageIdx].label})
                  </p>
                  <h2 className="font-display font-bold text-lg text-ink">
                    Continue your round in progress
                  </h2>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={resumeFullRound}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark wood-tile-teal cursor-pointer"
                  >
                    Continue Round
                    <ArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setProgress((prev) => ({ ...prev, activeRound: null }))
                    }
                    className="text-sm text-ink-muted hover:text-ink cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </section>
            )}

            {/* Clean Progress Summary & Toolbar */}
            <section className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
              <div className="flex flex-wrap items-center gap-3 text-sm text-ink-muted tabular-nums">
                <span className="font-semibold text-ink">{progress.totalStars} stars</span>
                <span aria-hidden="true">·</span>
                <span>{masteredCount} / {allWords.length} words mastered</span>
                <span aria-hidden="true">·</span>
                <span>{progress.unlockedStickers.length} / {STICKERS.length} stickers</span>
                <span aria-hidden="true">·</span>
                <span>Best streak {progress.bestStreak}</span>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleSwitchStudentClick}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <User size={15} />
                  {progress.username ? `${progress.username} · Switch Student` : 'Switch Student'}
                </button>
                <span aria-hidden="true" className="text-line">|</span>
                <button
                  type="button"
                  onClick={() => setShowProfileModal(true)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <KeyRound size={15} />
                  Save Code
                </button>
                <span aria-hidden="true" className="text-line">|</span>
                <button
                  type="button"
                  onClick={() =>
                    setProgress((prev) => ({ ...prev, showHeartHints: !prev.showHeartHints }))
                  }
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Heart
                    size={15}
                    className={progress.showHeartHints ? 'text-heart fill-heart' : 'text-ink-muted'}
                  />
                  {progress.showHeartHints ? 'Heart hints on' : 'Heart hints off'}
                </button>
                <span aria-hidden="true" className="text-line">|</span>
                <button
                  type="button"
                  onClick={() => setProgress((prev) => ({ ...prev, muted: !prev.muted }))}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {progress.muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  {progress.muted ? 'Sound off' : 'Sound on'}
                </button>
              </div>
            </section>

            {/* Step 1: Pick a UFLI Word Set */}
            <section className="flex flex-col gap-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl font-bold text-ink">
                  1. Choose your word set
                </h2>
                <button
                  type="button"
                  onClick={() => startFullRound()}
                  className="text-sm font-semibold text-teal hover:underline cursor-pointer"
                >
                  Start {activeSetMeta.title} round →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {WORD_SETS.map((set, idx) => {
                  const unlocked = idx <= unlockedLevelIdx;
                  const selected = unlocked && selectedSet === set.id;
                  const wordsInSet = allWords.filter((w) => w.setId === set.id);
                  const twoStarInSet = wordsInSet.filter(
                    (w) => (progress.wordsMastered[w.id]?.stars || 0) >= UNLOCK_NEXT_STARS
                  ).length;
                  const doneInSet = wordsInSet.filter(
                    (w) => (progress.wordsMastered[w.id]?.stars || 0) >= MASTERY_STARS
                  ).length;
                  return (
                    <button
                      key={set.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => setSelectedSet(set.id)}
                      className={`text-left rounded-2xl p-4 border transition-all duration-150 flex flex-col gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal ${
                        !unlocked
                          ? 'bg-well/45 border-line/70 text-ink-muted cursor-not-allowed opacity-80'
                          : selected
                            ? 'bg-surface border-teal shadow-sm cursor-pointer'
                            : 'bg-surface/70 border-line hover:border-teal/45 cursor-pointer'
                      }`}
                    >
                      <span className="text-xs text-ink-muted inline-flex items-center justify-between gap-1">
                        <span>Level {idx + 1} · {set.lessons}</span>
                        {!unlocked && <Lock size={14} className="shrink-0" />}
                      </span>
                      <span className={`font-display font-bold text-lg ${unlocked ? 'text-ink' : 'text-ink-muted'}`}>
                        {set.title}
                      </span>
                      <span className="text-xs text-ink-muted tabular-nums">
                        {!unlocked
                          ? `Earn ${UNLOCK_NEXT_STARS}★ on every Level ${idx} word`
                          : doneInSet >= wordsInSet.length && wordsInSet.length > 0
                            ? `All ${wordsInSet.length} mastered (${MASTERY_STARS}★)`
                            : `${twoStarInSet}/${wordsInSet.length} at ${UNLOCK_NEXT_STARS}★+ · ${doneInSet} mastered`}
                      </span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  disabled={unlockedLevelIdx < 1}
                  onClick={() => setSelectedSet('mixed')}
                  className={`text-left rounded-2xl p-4 border transition-all duration-150 flex flex-col gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal ${
                    unlockedLevelIdx < 1
                      ? 'bg-well/45 border-line/70 text-ink-muted cursor-not-allowed opacity-80'
                      : selectedSet === 'mixed'
                        ? 'bg-surface border-teal shadow-sm cursor-pointer'
                        : 'bg-surface/70 border-line hover:border-teal/45 cursor-pointer'
                  }`}
                >
                  <span className="text-xs text-ink-muted inline-flex items-center justify-between gap-1">
                    <span>{unlockedLevelIdx >= 1 ? 'Unlocked levels' : 'Locked'}</span>
                    {unlockedLevelIdx < 1 && <Lock size={14} className="shrink-0" />}
                  </span>
                  <span className={`font-display font-bold text-lg ${unlockedLevelIdx >= 1 ? 'text-ink' : 'text-ink-muted'}`}>
                    Mixed Trail
                  </span>
                  <span className="text-xs text-ink-muted tabular-nums">
                    {unlockedLevelIdx >= 1
                      ? `${unlockedWords.length} unlocked words`
                      : 'Unlock Level 2 first'}
                  </span>
                </button>
              </div>
            </section>

            {/* Step 2: 6-Stage Ordered Round Overview */}
            <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8 flex flex-col gap-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-ink">
                    2. One round plays all 6 games in order
                  </h2>
                  <p className="text-sm text-ink-muted mt-1">
                    Missed words from the Test are taught first, then practiced in every game before you reveal new stickers.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => startFullRound()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark transition-colors wood-tile-teal cursor-pointer"
                >
                  Play Full Round
                  <ArrowRight size={16} />
                </button>
              </div>
              <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 border-t border-line pt-5">
                {FULL_ROUND_STAGES.map((stage, idx) => (
                  <li
                    key={stage.id}
                    className="rounded-xl bg-well/55 border border-line/80 p-3.5 flex flex-col gap-1"
                  >
                    <span className="text-xs font-semibold text-teal tabular-nums">
                      Step {idx + 1}
                    </span>
                    <span className="font-display font-bold text-sm text-ink">
                      {stage.label}
                    </span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Step 3: Free Play Individual Mini-Games */}
            <section className="flex flex-col gap-4">
              <h2 className="font-display text-2xl font-bold text-ink">
                Or play a single game
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {MINI_GAMES.map((game) => {
                  const Icon = game.icon;
                  const plays = progress.gamesPlayed[game.id] || 0;
                  return (
                    <button
                      key={game.id}
                      type="button"
                      onClick={() => startRound(game.id)}
                      className="group text-left rounded-2xl bg-surface border border-line p-6 flex flex-col gap-4 transition-all duration-150 hover:border-teal hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="w-11 h-11 rounded-xl bg-teal-soft text-teal flex items-center justify-center shrink-0">
                          <Icon size={22} />
                        </div>
                        <span className="text-xs text-ink-muted tabular-nums">
                          {game.skill}
                          {plays > 0 ? ` · ${plays} played` : ''}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <h3 className="font-display text-xl font-bold text-ink">
                          {game.title}
                        </h3>
                        <p className="text-sm text-ink-muted leading-relaxed">
                          {game.description}
                        </p>
                      </div>
                      <div className="mt-auto pt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-teal">
                        Play {game.title}
                        <ArrowRight
                          size={16}
                          className="transition-transform duration-150 group-hover:translate-x-1"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* --- FULL ORDERED ROUND (All 6 stages in order) --- */}
        {view === 'full-round' && activeRound && (
          <div className="flex flex-col gap-6">
            {/* Persistent 6-stage Round Header & Stepper */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl overflow-hidden border border-line bg-canvas shrink-0">
                  <img
                    src={mascotOwlImg}
                    alt="Owl guide"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h1 className="font-display font-bold text-xl text-ink leading-tight">
                    Step {curRoundStageIdx + 1} of 6: {FULL_ROUND_STAGES[curRoundStageIdx].label}
                  </h1>
                  <p className="text-xs text-ink-muted tabular-nums">
                    {activeRound.setTitle}
                    {activeRound.stage !== 'test' && activeStageWordList.length > 0
                      ? ` · Word ${activeRound.stageWordIndex + 1} of ${activeStageWordList.length}`
                      : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm text-ink-muted tabular-nums">
                <span className="inline-flex items-center gap-1 text-amber font-medium">
                  <Star size={16} className="fill-amber" />
                  {roundStars}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setProgress((prev) => ({ ...prev, showHeartHints: !prev.showHeartHints }))
                  }
                  className="inline-flex items-center gap-1 hover:text-ink cursor-pointer"
                >
                  <Heart
                    size={15}
                    className={progress.showHeartHints ? 'text-heart fill-heart' : 'text-ink-muted'}
                  />
                  Hints
                </button>
                <button
                  type="button"
                  onClick={() => setProgress((prev) => ({ ...prev, muted: !prev.muted }))}
                  className="hover:text-ink cursor-pointer"
                  aria-label={progress.muted ? 'Unmute sound' : 'Mute sound'}
                >
                  {progress.muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
                </button>
              </div>
            </div>

            {/* 6-Stage Progress Track */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-xs font-medium">
              {FULL_ROUND_STAGES.map((st, idx) => {
                const skipped =
                  st.id === 'teach' && activeRound.stage !== 'test' && teachWordsList.length === 0;
                const done = idx < curRoundStageIdx && !skipped;
                const active = idx === curRoundStageIdx;
                return (
                  <div key={st.id} className="flex flex-col gap-1">
                    <div
                      className={`h-2 rounded-full transition-colors ${
                        done ? 'bg-teal' : active ? 'bg-amber' : skipped ? 'bg-teal/35' : 'bg-well'
                      }`}
                    />
                    <span
                      className={`truncate ${
                        done
                          ? 'text-teal'
                          : active
                            ? 'text-ink font-semibold'
                            : skipped
                              ? 'text-ink-muted/70'
                              : 'text-ink-muted'
                      }`}
                    >
                      {done ? '✓ ' : skipped ? '— ' : ''}{st.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {activeRound.stage === 'test' && (
              <QuickCheckGame
                words={testWords}
                allPool={unlockedWords}
                setTitle={activeRound.setTitle}
                muted={progress.muted}
                onComplete={handleTestComplete}
                onExit={() => {
                  stopSpeech();
                  setView('home');
                }}
              />
            )}

            {activeRound.stage === 'teach' && currentFocusWord && (
              <TeachWordCard
                word={currentFocusWord}
                queuePosition={activeRound.stageWordIndex + 1}
                queueTotal={teachWordsList.length}
                muted={progress.muted}
                onReadyToPlay={advanceFullRoundStep}
              />
            )}

            {activeRound.stage === 'bubble-pop' && currentFocusWord && (
              <BubblePopGame
                word={currentFocusWord}
                pool={fullRoundDistractorPool}
                muted={progress.muted}
                showHeartHints={progress.showHeartHints}
                onResult={handleWordResult}
                onNext={advanceFullRoundStep}
                nextLabel={getNextButtonLabel()}
              />
            )}

            {activeRound.stage === 'heart-detective' && currentFocusWord && (
              <HeartDetectiveGame
                word={currentFocusWord}
                pool={fullRoundDistractorPool}
                muted={progress.muted}
                showHeartHints={progress.showHeartHints}
                onResult={handleWordResult}
                onNext={advanceFullRoundStep}
                nextLabel={getNextButtonLabel()}
              />
            )}

            {activeRound.stage === 'tile-builder' && currentFocusWord && (
              <TileBuilderGame
                word={currentFocusWord}
                pool={fullRoundDistractorPool}
                muted={progress.muted}
                showHeartHints={progress.showHeartHints}
                onResult={handleWordResult}
                onNext={advanceFullRoundStep}
                nextLabel={getNextButtonLabel()}
              />
            )}

            {activeRound.stage === 'sentence-bridge' && currentFocusWord && (
              <SentenceBridgeGame
                word={currentFocusWord}
                pool={fullRoundDistractorPool}
                muted={progress.muted}
                showHeartHints={progress.showHeartHints}
                onResult={handleWordResult}
                onNext={advanceFullRoundStep}
                nextLabel={getNextButtonLabel()}
              />
            )}
          </div>
        )}

        {/* --- Brief Transition After Stage 1 (Test) --- */}
        {view === 'test-transition' && activeRound && (
          <div className="max-w-2xl mx-auto rounded-3xl border border-line bg-surface p-8 sm:p-10 flex flex-col items-center text-center gap-7 animate-pop-in">
            <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-teal/30 bg-canvas">
              <img
                src={mascotOwlImg}
                alt="Owl mascot cheering"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover animate-float-gentle"
              />
            </div>

            <div>
              <p className="text-sm font-medium text-teal">
                {teachWordsList.length === 0
                  ? `Step 1 Complete · All ${MASTERY_STARS}-Star Words!`
                  : 'Step 1 Complete · Next: Teach Words'}
              </p>
              <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-ink">
                {teachWordsList.length === 0
                  ? `Every word in this set already has ${MASTERY_STARS} stars!`
                  : testMissed.length === 0
                    ? `You aced the test! Let's review ${teachWordsList.length} ${teachWordsList.length === 1 ? 'word' : 'words'} and play.`
                    : `Great try! Now let's learn ${teachWordsList.length} ${teachWordsList.length === 1 ? 'word' : 'words'} first.`}
              </h1>
            </div>

            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
              <div className="rounded-2xl bg-teal-soft/55 border border-teal/25 p-5 flex flex-col gap-3">
                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal tabular-nums">
                  <Check size={16} />
                  Already Know ({testKnown.length})
                </div>
                {testKnown.length === 0 ? (
                  <p className="text-sm text-ink-muted">We will practice every word together.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {testKnown.map((w) => (
                      <span
                        key={w.id}
                        className="px-3 py-1 rounded-lg bg-surface border border-teal/20 font-reading font-bold text-base text-ink"
                      >
                        {w.word}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-heart-soft/55 border border-heart/25 p-5 flex flex-col gap-3">
                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-heart tabular-nums">
                  <Heart size={15} className="fill-heart" />
                  Ready to Practice ({focusWordsList.length} words)
                </div>
                <p className="text-sm text-ink leading-relaxed">
                  {teachWordsList.length === 0
                    ? `We skipped teaching ${MASTERY_STARS}-star words — jump straight into the 4 games for a fun review!`
                    : testMissed.length === 0
                      ? `We picked ${teachWordsList.length} non-mastered ${teachWordsList.length === 1 ? 'word' : 'words'} to practice, then fresh words rotate across every mini-game.`
                      : `We will teach ${teachWordsList.length} tricky ${teachWordsList.length === 1 ? 'word' : 'words'} first, then rotate fresh sight words across all 4 mini-games.`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setView('full-round')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal text-white font-display font-semibold text-base hover:bg-teal-dark transition-colors wood-tile-teal cursor-pointer"
            >
              {teachWordsList.length === 0
                ? 'Start Step 3: Bubble Pop'
                : 'Start Step 2: Teach Words'}
              <ArrowRight size={18} />
            </button>
          </div>
        )}

        {/* --- Full Round Complete & Click-to-Reveal Mystery Stickers! --- */}
        {view === 'round-complete' && (
          <div className="max-w-2xl mx-auto rounded-3xl border border-line bg-surface p-8 sm:p-10 text-center flex flex-col items-center gap-6 animate-pop-in">
            <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-teal/30 bg-canvas">
              <img
                src={mascotOwlImg}
                alt="Celebrating owl mascot"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover animate-float-gentle"
              />
            </div>

            <div>
              <p className="text-sm font-medium text-teal">
                All 6 Games Complete!
              </p>
              <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-ink">
                Full Round Complete!
              </h1>
            </div>

            <div className="grid grid-cols-3 gap-4 w-full border-y border-line py-5 tabular-nums">
              <div className="flex flex-col gap-1">
                <span className="font-display text-3xl font-bold text-amber">+{roundStars}</span>
                <span className="text-xs text-ink-muted">Stars Earned</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-display text-3xl font-bold text-teal">
                  {roundFirstTryCount}/{Math.max(1, roundTotalChecks)}
                </span>
                <span className="text-xs text-ink-muted">First Try</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-display text-3xl font-bold text-heart">{roundBestStreak}</span>
                <span className="text-xs text-ink-muted">Best Streak</span>
              </div>
            </div>

            {summaryStickerIds.length > 0 && (
              <StickerRevealPanel
                pendingIds={summaryStickerIds}
                muted={progress.muted}
                onRevealOne={markStickerRevealed}
              />
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => startFullRound()}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark transition-colors wood-tile-teal cursor-pointer"
              >
                <RotateCcw size={16} />
                Play Another Round
              </button>
              <button
                type="button"
                onClick={() => setView('stickers')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-surface border border-line text-ink font-display font-semibold text-sm hover:bg-well transition-colors cursor-pointer"
              >
                Sticker Album
              </button>
              <button
                type="button"
                onClick={() => setView('home')}
                className="px-4 py-3 text-sm font-medium text-ink-muted hover:text-ink cursor-pointer"
              >
                Back Home
              </button>
            </div>
          </div>
        )}

        {/* --- Free Play Standalone Game View --- */}
        {view === 'playing' && currentWord && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl overflow-hidden border border-line bg-canvas shrink-0">
                  <img
                    src={mascotOwlImg}
                    alt="Owl guide"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h1 className="font-display font-bold text-xl text-ink leading-tight">
                    {activeGameMeta.title}
                  </h1>
                  <div className="text-xs text-ink-muted tabular-nums">
                    {activeSetMeta.title} · Word {wordIndex + 1} of {roundWords.length}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm font-medium tabular-nums">
                <span className="inline-flex items-center gap-1 text-amber">
                  <Star size={16} className="fill-amber" />
                  {roundStars}
                </span>
                <span aria-hidden="true" className="text-line">·</span>
                <span className="text-ink-muted">Streak {roundStreak}</span>
                <span aria-hidden="true" className="text-line">|</span>
                <button
                  type="button"
                  onClick={() =>
                    setProgress((prev) => ({ ...prev, showHeartHints: !prev.showHeartHints }))
                  }
                  className="inline-flex items-center gap-1 text-ink-muted hover:text-ink cursor-pointer"
                  title="Toggle heart hints"
                >
                  <Heart
                    size={15}
                    className={progress.showHeartHints ? 'text-heart fill-heart' : 'text-ink-muted'}
                  />
                  Hints
                </button>
                <button
                  type="button"
                  onClick={() => setProgress((prev) => ({ ...prev, muted: !prev.muted }))}
                  className="inline-flex items-center gap-1 text-ink-muted hover:text-ink cursor-pointer"
                  aria-label={progress.muted ? 'Unmute sound' : 'Mute sound'}
                >
                  {progress.muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2" aria-label="Round progress">
              {roundWords.map((w, idx) => (
                <div
                  key={`${w.id}-${idx}`}
                  className={`h-2 flex-1 rounded-full transition-colors duration-200 ${
                    idx < wordIndex
                      ? 'bg-teal'
                      : idx === wordIndex
                        ? 'bg-amber'
                        : 'bg-well'
                  }`}
                />
              ))}
            </div>

            {activeGame === 'bubble-pop' && (
              <BubblePopGame
                word={currentWord}
                pool={roundPool}
                muted={progress.muted}
                showHeartHints={progress.showHeartHints}
                onResult={handleWordResult}
                onNext={handleNextFreePlayWord}
              />
            )}
            {activeGame === 'tile-builder' && (
              <TileBuilderGame
                word={currentWord}
                pool={roundPool}
                muted={progress.muted}
                showHeartHints={progress.showHeartHints}
                onResult={handleWordResult}
                onNext={handleNextFreePlayWord}
              />
            )}
            {activeGame === 'heart-detective' && (
              <HeartDetectiveGame
                word={currentWord}
                pool={roundPool}
                muted={progress.muted}
                showHeartHints={progress.showHeartHints}
                onResult={handleWordResult}
                onNext={handleNextFreePlayWord}
              />
            )}
            {activeGame === 'sentence-bridge' && (
              <SentenceBridgeGame
                word={currentWord}
                pool={roundPool}
                muted={progress.muted}
                showHeartHints={progress.showHeartHints}
                onResult={handleWordResult}
                onNext={handleNextFreePlayWord}
              />
            )}
          </div>
        )}

        {/* --- Free Play Summary with Click-to-Reveal Mystery Stickers --- */}
        {view === 'summary' && (
          <div className="max-w-2xl mx-auto rounded-3xl border border-line bg-surface p-8 sm:p-10 text-center flex flex-col items-center gap-6 animate-pop-in">
            <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-teal/30 bg-canvas">
              <img
                src={mascotOwlImg}
                alt="Celebrating owl mascot"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover animate-float-gentle"
              />
            </div>

            <div>
              <p className="text-sm font-medium text-teal">
                {activeGameMeta.title} · Round Complete
              </p>
              <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-ink">
                Wonderful work!
              </h1>
            </div>

            <div className="grid grid-cols-3 gap-4 w-full border-y border-line py-5 tabular-nums">
              <div className="flex flex-col gap-1">
                <span className="font-display text-3xl font-bold text-amber">+{roundStars}</span>
                <span className="text-xs text-ink-muted">Stars Earned</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-display text-3xl font-bold text-teal">
                  {roundFirstTryCount}/{roundWords.length}
                </span>
                <span className="text-xs text-ink-muted">First Try</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-display text-3xl font-bold text-heart">{roundBestStreak}</span>
                <span className="text-xs text-ink-muted">Best Streak</span>
              </div>
            </div>

            {summaryStickerIds.length > 0 && (
              <StickerRevealPanel
                pendingIds={summaryStickerIds}
                muted={progress.muted}
                onRevealOne={markStickerRevealed}
              />
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => startRound(activeGame)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark transition-colors wood-tile-teal cursor-pointer"
              >
                <RotateCcw size={16} />
                Play Again
              </button>
              <button
                type="button"
                onClick={() => setView('stickers')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-surface border border-line text-ink font-display font-semibold text-sm hover:bg-well transition-colors cursor-pointer"
              >
                Sticker Album
              </button>
              <button
                type="button"
                onClick={() => setView('home')}
                className="px-4 py-3 text-sm font-medium text-ink-muted hover:text-ink cursor-pointer"
              >
                Back Home
              </button>
            </div>
          </div>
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

        {view === 'help' && (
          <div className="max-w-2xl flex flex-col gap-8 animate-slide-up">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
                How Heart Word Trail Works
              </h1>
              <p className="mt-2 text-ink-muted leading-relaxed">
                Each full round guides students through all 6 activities in order: Test, Teach New Words, Bubble Pop, Heart Detective, Tile Builder, and Sentence Bridge.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {FULL_ROUND_STAGES.map((st, i) => (
                <div key={st.id} className="rounded-2xl border border-line bg-surface p-5 flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-teal">0{i + 1}.</span>
                  <h2 className="font-display font-bold text-lg text-ink">{st.label}</h2>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-line bg-surface p-6 flex flex-col gap-2">
              <h2 className="font-display font-bold text-lg text-ink">Students, Levels, Save Codes &amp; Mystery Stickers</h2>
              <p className="text-sm text-ink-muted leading-relaxed">
                Every student picks their name to begin on Level 1 with their own fresh Word Bank. Earn {UNLOCK_NEXT_STARS} stars on every word in a level to unlock the next level and mix in harder words. Use &ldquo;Save Code&rdquo; to copy a simple 3-word CVCC save code for any device. There are {STICKERS.length} mystery stickers spaced out across rounds, streaks, taught words, and {MASTERY_STARS}-star mastered words.
              </p>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-line mt-8">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
          <span>Heart Word Trail · UFLI Sight Word Practice</span>
          <span>Progress saves automatically in this browser.</span>
        </div>
      </footer>
    </div>
  );
}
