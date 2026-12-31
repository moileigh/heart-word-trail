import { ArrowRight } from 'lucide-react';
import { ActivityHeader } from '../components/ActivityHeader';
import { HeartWordDisplay } from '../components/HeartWordDisplay';
import { QuickCheckGame } from '../components/QuickCheckGame';
import { TeachWordCard } from '../components/TeachWordCard';
import { TestSpellingCheck } from '../components/TestSpellingCheck';
import { BubblePopGame } from '../components/games/BubblePopGame';
import { HeartDetectiveGame } from '../components/games/HeartDetectiveGame';
import { TileBuilderGame } from '../components/games/TileBuilderGame';
import { SentenceBridgeGame } from '../components/games/SentenceBridgeGame';
import { ActiveFullRound, PlayerProgress, TestAnswer } from '../data/stickers';
import { Word } from '../data/words';
import { FULL_ROUND_STAGES } from '../gameConfig';

interface FullRoundViewProps {
  activeRound: ActiveFullRound;
  progress: PlayerProgress;
  curRoundStageIdx: number;
  activeStageWordList: Word[];
  teachWordsList: Word[];
  currentFocusWord: Word | null;
  testWords: Word[];
  unlockedWords: Word[];
  fullRoundDistractorPool: Word[];
  roundStars: number;
  nextLabel: string;
  spellingCheckAnswered: { wordId: string; correct: boolean } | null;
  onToggleHints: () => void;
  onToggleMuted: () => void;
  onTestComplete: (answers: TestAnswer[]) => void;
  onSpellingCheckResult: (word: Word, correct: boolean) => void;
  onAdvanceStep: () => void;
  onWordResult: (word: Word, firstTry: boolean, originX?: number, originY?: number) => void;
  onExit: () => void;
}

export function FullRoundView({
  activeRound,
  progress,
  curRoundStageIdx,
  activeStageWordList,
  teachWordsList,
  currentFocusWord,
  testWords,
  unlockedWords,
  fullRoundDistractorPool,
  roundStars,
  nextLabel,
  spellingCheckAnswered,
  onToggleHints,
  onToggleMuted,
  onTestComplete,
  onSpellingCheckResult,
  onAdvanceStep,
  onWordResult,
  onExit,
}: FullRoundViewProps) {
  const spellingAnsweredCurrent =
    Boolean(currentFocusWord && spellingCheckAnswered?.wordId === currentFocusWord.id);
  const spellingWasCorrect = Boolean(spellingAnsweredCurrent && spellingCheckAnswered?.correct);
  return (
          <div className="flex flex-col gap-6">
            <ActivityHeader
              title={`Step ${curRoundStageIdx + 1} of ${FULL_ROUND_STAGES.length}: ${FULL_ROUND_STAGES[curRoundStageIdx].label}`}
              subtitle={
                activeRound.setTitle +
                (activeRound.stage !== 'test' && activeStageWordList.length > 0
                  ? ` · Word ${activeRound.stageWordIndex + 1} of ${activeStageWordList.length}`
                  : '')
              }
              stars={roundStars}
              streak={progress.currentStreak ?? 0}
              muted={progress.muted}
              showHeartHints={progress.showHeartHints}
              onToggleHints={onToggleHints}
              onToggleMuted={onToggleMuted}
            />

            {/* Stage Progress Track */}
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-xs font-medium">
              {FULL_ROUND_STAGES.map((st, idx) => {
                const skipped =
                  (st.id === 'teach' && activeRound.stage !== 'test' && teachWordsList.length === 0) ||
                  (st.id === 'spelling-check' &&
                    activeRound.stage !== 'test' &&
                    (activeRound.spellingCheckIds?.length ?? 0) === 0);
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
                onComplete={onTestComplete}
                onExit={onExit}
              />
            )}

            {activeRound.stage === 'teach' && currentFocusWord && (
              <TeachWordCard
                word={currentFocusWord}
                queuePosition={activeRound.stageWordIndex + 1}
                queueTotal={teachWordsList.length}
                muted={progress.muted}
                onReadyToPlay={onAdvanceStep}
              />
            )}

            {activeRound.stage === 'bubble-pop' && currentFocusWord && (
              <BubblePopGame
                word={currentFocusWord}
                pool={fullRoundDistractorPool}
                muted={progress.muted}
                showHeartHints={progress.showHeartHints}
                onResult={onWordResult}
                onNext={onAdvanceStep}
                nextLabel={nextLabel}
              />
            )}

            {activeRound.stage === 'heart-detective' && currentFocusWord && (
              <HeartDetectiveGame
                word={currentFocusWord}
                pool={fullRoundDistractorPool}
                muted={progress.muted}
                showHeartHints={progress.showHeartHints}
                onResult={onWordResult}
                onNext={onAdvanceStep}
                nextLabel={nextLabel}
              />
            )}

            {activeRound.stage === 'tile-builder' && currentFocusWord && (
              <TileBuilderGame
                word={currentFocusWord}
                pool={fullRoundDistractorPool}
                muted={progress.muted}
                showHeartHints={progress.showHeartHints}
                onResult={onWordResult}
                onNext={onAdvanceStep}
                nextLabel={nextLabel}
              />
            )}

            {activeRound.stage === 'sentence-bridge' && currentFocusWord && (
              <SentenceBridgeGame
                word={currentFocusWord}
                pool={fullRoundDistractorPool}
                muted={progress.muted}
                showHeartHints={progress.showHeartHints}
                onResult={onWordResult}
                onNext={onAdvanceStep}
                nextLabel={nextLabel}
              />
            )}

            {activeRound.stage === 'spelling-check' && currentFocusWord && (
              <div className="rounded-3xl border border-line bg-surface p-5 sm:p-11 flex flex-col items-center gap-6 text-center animate-slide-up">
                <p className="text-sm text-ink-muted max-w-md">
                  Final check — spell this word with no peeking to earn or keep its 5th star!
                </p>
                <TestSpellingCheck
                  key={currentFocusWord.id}
                  word={currentFocusWord}
                  muted={progress.muted}
                  onResult={(correct) => onSpellingCheckResult(currentFocusWord, correct)}
                />
                {spellingAnsweredCurrent && (
                  <div className="flex flex-col items-center gap-4 animate-pop-in">
                    {!spellingWasCorrect && (
                      <HeartWordDisplay word={currentFocusWord} size="md" showNotes />
                    )}
                    <button
                      type="button"
                      onClick={onAdvanceStep}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark transition-colors wood-tile-teal cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
                    >
                      {nextLabel}
                      <ArrowRight size={17} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
  );
}
