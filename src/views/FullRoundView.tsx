import { ActivityHeader } from '../components/ActivityHeader';
import { QuickCheckGame } from '../components/QuickCheckGame';
import { TeachWordCard } from '../components/TeachWordCard';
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
  onToggleHints: () => void;
  onToggleMuted: () => void;
  onTestComplete: (answers: TestAnswer[]) => void;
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
  onToggleHints,
  onToggleMuted,
  onTestComplete,
  onAdvanceStep,
  onWordResult,
  onExit,
}: FullRoundViewProps) {
  return (
          <div className="flex flex-col gap-6">
            <ActivityHeader
              title={`Step ${curRoundStageIdx + 1} of 6: ${FULL_ROUND_STAGES[curRoundStageIdx].label}`}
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
                wordsMastered={progress.wordsMastered}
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
          </div>
  );
}
