import { useCallback, useEffect, useMemo, useState } from 'react';
import { FIRST_LEVEL_ID, HEART_WORDS, Word, WORD_SETS, WordSetId } from './data/words';
import {
  MASTERY_STARS,
  PlayerProgress,
  STICKERS,
  defaultProgress,
  findNextActiveSet,
  getUnlockedWords,
  loadProgress,
  saveProgress,
} from './data/stickers';
import { playStickerUnlock, speakText, stopSpeech } from './utils/audio';
import { CelebrationBurst, BurstTrigger } from './components/CelebrationBurst';
import { AppHeader } from './components/AppHeader';
import { RoundSummaryView } from './components/RoundSummaryView';
import type { NavView, ViewMode } from './appTypes';
import { FULL_ROUND_STAGES, MINI_GAMES } from './gameConfig';
import { HomeView } from './views/HomeView';
import { FullRoundView } from './views/FullRoundView';
import { TestTransitionView } from './views/TestTransitionView';
import { FreePlayView } from './views/FreePlayView';
import { useRoundEngine } from './hooks/useRoundEngine';
import { PlayerCodeModal } from './components/PlayerCodeModal';
import { StudentSelectGate } from './components/StudentSelectGate';
import { WordBankView } from './components/WordBankView';
import { StickerBookView } from './components/StickerBookView';
import { CertificateView } from './components/CertificateView';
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

  const [burst, setBurst] = useState<BurstTrigger | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [certificateBackView, setCertificateBackView] = useState<'home' | 'stickers'>('stickers');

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

  const {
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
    currentWord,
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
  } = useRoundEngine({
    progress,
    setProgress,
    selectedSet,
    setSelectedSet,
    allWords,
    unlockedWords,
    triggerBurst,
    setView,
  });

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

  const activeRound = progress.activeRound;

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
    resetRoundState();
    setView('home');
  }, [hasSelectedStudent, progress, resetRoundState]);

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
    resetRoundState();
  }, [resetRoundState]);

  const handleResetProgress = () => {
    const fresh = defaultProgress();
    applyStudentSwitch({ ...fresh, muted: progress.muted, showHeartHints: progress.showHeartHints });
  };

  const masteredCount = Object.values(progress.wordsMastered).filter((w) => w.stars >= MASTERY_STARS).length;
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
    if (
      nextRoundStage?.id === 'spelling-check' &&
      (activeRound.spellingCheckIds?.length ?? 0) === 0
    ) {
      return 'Finish Round & Get Stickers';
    }
    if (nextRoundStage) return `Next: ${nextRoundStage.label}`;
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
      <main className="flex-1 w-full max-w-[1160px] mx-auto px-5 sm:px-8 py-8 sm:py-10 print:p-0 print:max-w-none">
        {view === 'home' && (
          <HomeView
            progress={progress}
            allWords={allWords}
            masteredCount={masteredCount}
            activeRound={activeRound}
            curRoundStageIdx={curRoundStageIdx}
            onStartFullRound={startFullRound}
            onOpenStickers={() => setView('stickers')}
            onOpenCertificate={() => {
              stopSpeech();
              setCertificateBackView('home');
              setView('certificate');
            }}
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
            spellingCheckAnswered={spellingCheckAnswered}
            onToggleHints={() =>
              setProgress((prev) => ({ ...prev, showHeartHints: !prev.showHeartHints }))
            }
            onToggleMuted={() => setProgress((prev) => ({ ...prev, muted: !prev.muted }))}
            onTestComplete={handleTestComplete}
            onSpellingCheckResult={handleSpellingCheckResult}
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
            spellingCheckCount={spellingCheckWordsList.length}
            onContinue={() => setView('full-round')}
          />
        )}

        {/* --- Full Round Complete & Click-to-Reveal Mystery Stickers! --- */}
        {view === 'round-complete' && (
          <RoundSummaryView
            eyebrow="Round Complete!"
            title="Full Round Complete!"
            stats={[
              { label: 'Mastery Stars', value: `+${roundStars}`, tone: 'amber' },
              {
                label: 'Test Correct',
                value: `${roundFirstTryCount}/${Math.max(1, roundTotalChecks)}`,
                tone: 'teal',
              },
              { label: 'Best Streak', value: String(progress.bestStreak), tone: 'heart' },
            ]}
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
            eyebrow={`${activeGameMeta.title} · Practice Complete`}
            title="Wonderful work!"
            stats={[
              {
                label: 'First Try',
                value: `${roundFirstTryCount}/${Math.max(1, roundTotalChecks)}`,
                tone: 'teal',
              },
              { label: 'Words Practiced', value: String(roundWords.length), tone: 'heart' },
            ]}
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
            onOpenCertificate={() => {
              stopSpeech();
              setCertificateBackView('stickers');
              setView('certificate');
            }}
          />
        )}

        {view === 'certificate' && (
          <CertificateView
            progress={progress}
            onBack={() => setView(certificateBackView)}
          />
        )}
      </main>

      <footer className="print:hidden border-t border-line mt-8">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
          <span>Heart Word Trail · Sight Word Practice</span>
          <span>Progress saves automatically in this browser.</span>
        </div>
      </footer>
    </div>
  );
}
