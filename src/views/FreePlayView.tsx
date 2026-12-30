import { ActivityHeader } from '../components/ActivityHeader';
import { BubblePopGame } from '../components/games/BubblePopGame';
import { HeartDetectiveGame } from '../components/games/HeartDetectiveGame';
import { TileBuilderGame } from '../components/games/TileBuilderGame';
import { SentenceBridgeGame } from '../components/games/SentenceBridgeGame';
import type { MiniGameId, PlayerProgress } from '../data/stickers';
import type { Word } from '../data/words';

interface FreePlayViewProps {
  progress: PlayerProgress;
  activeGame: MiniGameId;
  activeGameTitle: string;
  activeSetTitle: string;
  wordIndex: number;
  roundWords: Word[];
  currentWord: Word;
  roundPool: Word[];
  roundStars: number;
  roundStreak: number;
  onToggleHints: () => void;
  onToggleMuted: () => void;
  onWordResult: (word: Word, firstTry: boolean, originX?: number, originY?: number) => void;
  onNextWord: () => void;
}

export function FreePlayView({
  progress,
  activeGame,
  activeGameTitle,
  activeSetTitle,
  wordIndex,
  roundWords,
  currentWord,
  roundPool,
  roundStars,
  roundStreak,
  onToggleHints,
  onToggleMuted,
  onWordResult,
  onNextWord,
}: FreePlayViewProps) {
  return (
          <div className="flex flex-col gap-6">
            <ActivityHeader
              title={activeGameTitle}
              subtitle={`${activeSetTitle} · Word ${wordIndex + 1} of ${roundWords.length}`}
              stars={roundStars}
              streak={roundStreak}
              muted={progress.muted}
              showHeartHints={progress.showHeartHints}
              onToggleHints={onToggleHints}
              onToggleMuted={onToggleMuted}
            />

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
                onResult={onWordResult}
                onNext={onNextWord}
              />
            )}
            {activeGame === 'tile-builder' && (
              <TileBuilderGame
                word={currentWord}
                pool={roundPool}
                muted={progress.muted}
                showHeartHints={progress.showHeartHints}
                onResult={onWordResult}
                onNext={onNextWord}
              />
            )}
            {activeGame === 'heart-detective' && (
              <HeartDetectiveGame
                word={currentWord}
                pool={roundPool}
                muted={progress.muted}
                showHeartHints={progress.showHeartHints}
                onResult={onWordResult}
                onNext={onNextWord}
              />
            )}
            {activeGame === 'sentence-bridge' && (
              <SentenceBridgeGame
                word={currentWord}
                pool={roundPool}
                muted={progress.muted}
                showHeartHints={progress.showHeartHints}
                onResult={onWordResult}
                onNext={onNextWord}
              />
            )}
          </div>
  );
}
