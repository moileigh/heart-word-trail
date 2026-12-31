import { useEffect, useMemo, useState } from 'react';
import { Volume2, Check, ArrowRight } from 'lucide-react';
import {
  Word,
  blankSentence,
  pickFreshSentence,
  pickSentenceDistractors,
  shuffle,
} from '../../data/words';
import { playCorrect, playWrong, speakText } from '../../utils/audio';
import { useSafeTimeout } from '../../hooks/useSafeTimeout';
import { HeartWordDisplay } from '../HeartWordDisplay';

interface GameProps {
  word: Word;
  pool: Word[];
  muted: boolean;
  showHeartHints: boolean;
  onResult: (word: Word, firstTry: boolean, originX?: number, originY?: number) => void;
  onNext: () => void;
  nextLabel?: string;
}

export function SentenceBridgeGame(props: GameProps) {
  return <SentenceBridgeGameInner key={props.word.id} {...props} />;
}

function SentenceBridgeGameInner({
  word,
  pool,
  muted,
  showHeartHints,
  onResult,
  onNext,
  nextLabel = 'Next Word',
}: GameProps) {
  const [solved, setSolved] = useState(false);
  const [firstTry, setFirstTry] = useState(true);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('Choose the stepping stone word that completes the sentence.');
  const { scheduleTimeout } = useSafeTimeout();

  const activeSentence = useMemo(() => pickFreshSentence(word), [word]);
  const { before, after } = useMemo(
    () => blankSentence(word, activeSentence),
    [word, activeSentence]
  );

  const choices = useMemo(() => {
    const distractors = pickSentenceDistractors(word, pool, 3);
    return shuffle([word, ...distractors]);
  }, [word, pool]);

  useEffect(() => {
    const spoken = `${before || ''} blank ${after || ''}`;
    const t = window.setTimeout(() => speakText(spoken, muted, 0.88), 200);
    return () => window.clearTimeout(t);
  }, [word, before, after, muted]);

  const handleChoose = (candidate: Word, e: React.MouseEvent<HTMLButtonElement>) => {
    if (solved) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = (rect.left + rect.width / 2) / window.innerWidth;
    const oy = (rect.top + rect.height / 2) / window.innerHeight;

    if (candidate.id === word.id) {
      setSolved(true);
      setFeedback('The bridge is complete!');
      playCorrect(muted);
      onResult(word, firstTry, ox, oy);
      scheduleTimeout(() => speakText(activeSentence, muted, 0.88), 260);
    } else {
      setFirstTry(false);
      setWrongId(candidate.id);
      setFeedback(`Try reading it with "${candidate.word}" — does it make sense?`);
      playWrong(muted);
      scheduleTimeout(() => setWrongId(null), 480);
    }
  };

  return (
    <div className="flex flex-col gap-5 animate-slide-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() =>
            speakText(
              solved ? activeSentence : `${before || ''} blank ${after || ''}`,
              muted,
              0.88
            )
          }
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark transition-colors wood-tile-teal whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
        >
          <Volume2 size={18} />
          Read Sentence
        </button>
        <p className="text-sm text-ink-muted" role="status" aria-live="polite">
          {feedback}
        </p>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-4 sm:p-12 flex flex-col items-center gap-6 sm:gap-9">
        {/* Storybook Sentence Bridge */}
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-4 text-2xl sm:text-4xl font-reading font-bold text-ink text-center leading-relaxed max-w-2xl">
          {before.trim() && <span>{before.trim()}</span>}
          <span
            className={`inline-flex items-center justify-center min-w-[110px] px-4 py-1.5 rounded-2xl border-2 transition-all duration-200 ${
              solved
                ? 'bg-teal-soft text-teal border-teal animate-hop-tile'
                : 'bg-amber-soft/70 text-amber border-dashed border-amber/60'
            }`}
          >
            {solved ? (before.trim() === '' ? word.word.charAt(0).toUpperCase() + word.word.slice(1) : word.word) : '?'}
          </span>
          {after.trim() && <span>{after.trim()}</span>}
        </div>

        {/* Stepping Stone Choices */}
        {!solved ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 w-full max-w-2xl">
            {choices.map((candidate) => {
              const isWrong = wrongId === candidate.id;
              const sizeClass =
                candidate.word.length >= 9
                  ? 'text-sm sm:text-xl px-1 py-2'
                  : candidate.word.length >= 7
                    ? 'text-base sm:text-2xl px-2 py-2.5'
                    : 'text-2xl px-4 py-3.5';
              return (
                <button
                  key={candidate.id}
                  type="button"
                  data-testid="sentence-choice"
                  onClick={(e) => handleChoose(candidate, e)}
                  className={`min-h-[68px] rounded-2xl font-reading font-bold border-2 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal cursor-pointer ${sizeClass} ${
                    isWrong
                      ? 'bg-heart-soft text-heart border-heart/50 animate-shake-gentle'
                      : 'bg-[#F5EFE2] text-ink border-[#C9B390] wood-tile hover:-translate-y-1 hover:border-teal'
                  }`}
                >
                  {candidate.word}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="bg-teal-soft/55 border border-teal/25 rounded-2xl px-6 py-5 flex flex-col items-center gap-3 text-center max-w-md w-full animate-pop-in">
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal">
              <Check size={17} />
              Wonderful sentence reading!
            </div>
            <HeartWordDisplay word={word} size="md" showNotes={showHeartHints} />
            <button
              type="button"
              onClick={onNext}
              className="mt-1 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark transition-colors wood-tile-teal cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
            >
              {nextLabel}
              <ArrowRight size={17} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
