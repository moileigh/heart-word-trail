import { useEffect, useMemo, useState } from 'react';
import { Volume2, Heart, Check, ArrowRight } from 'lucide-react';
import { UfliWord, pickFreshSentence } from '../../data/ufliWords';
import { playCorrect, playTileTap, playWrong, speakText } from '../../utils/audio';

interface GameProps {
  word: UfliWord;
  pool: UfliWord[];
  muted: boolean;
  showHeartHints: boolean;
  onResult: (word: UfliWord, firstTry: boolean, originX?: number, originY?: number) => void;
  onNext: () => void;
  nextLabel?: string;
}

export function HeartDetectiveGame({ word, muted, onResult, onNext, nextLabel = 'Next Word' }: GameProps) {
  const [selected, setSelected] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [firstTry, setFirstTry] = useState(true);
  const [shakeIdx, setShakeIdx] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');

  const totalHeartsNeeded = word.parts.filter((p) => p.isHeart).length;
  const activeSentence = useMemo(() => pickFreshSentence(word), [word]);

  const directionsText =
    totalHeartsNeeded === 1
      ? 'Tap Hear Word to listen. Say each letter sound. Then tap the 1 tricky box that does not make its normal sound to put a red heart on it!'
      : `Tap Hear Word to listen. Say each letter sound. Then tap the ${totalHeartsNeeded} tricky boxes that do not make their normal sound to put red hearts on them!`;

  useEffect(() => {
    setSelected([]);
    setSolved(false);
    setFirstTry(true);
    setShakeIdx(null);
    setFeedback(
      totalHeartsNeeded === 1
        ? 'Find 1 tricky letter box that breaks the sound rule!'
        : `Find ${totalHeartsNeeded} tricky letter boxes that break the sound rule!`
    );
    const t = window.setTimeout(() => speakText(word.word, muted, 0.8), 180);
    return () => window.clearTimeout(t);
  }, [word, totalHeartsNeeded, muted]);

  const handleTap = (idx: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (solved || selected.includes(idx)) return;
    const part = word.parts[idx];
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = (rect.left + rect.width / 2) / window.innerWidth;
    const oy = (rect.top + rect.height / 2) / window.innerHeight;

    if (part.isHeart) {
      const next = [...selected, idx];
      setSelected(next);
      playTileTap(muted);
      if (next.length === totalHeartsNeeded) {
        setSolved(true);
        setFeedback('Great detective work! You stamped every tricky heart part!');
        playCorrect(muted);
        onResult(word, firstTry, ox, oy);
        window.setTimeout(() => speakText(`${word.word}. ${word.tip}`, muted, 0.88), 260);
      } else {
        const left = totalHeartsNeeded - next.length;
        setFeedback(`Nice find! You found a heart part. Find ${left} more tricky ${left === 1 ? 'box' : 'boxes'}!`);
      }
    } else {
      setFirstTry(false);
      setShakeIdx(idx);
      setFeedback(`Good try! "${part.text}" makes its normal sound. Tap a different box that sounds surprising.`);
      playWrong(muted);
      window.setTimeout(() => setShakeIdx(null), 420);
    }
  };

  return (
    <div className="flex flex-col gap-5 animate-slide-up">
      {/* Clear 2nd-grade Directions Card */}
      <div className="rounded-2xl border border-heart/25 bg-heart-soft/45 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="inline-flex items-center gap-1.5 font-display font-bold text-base text-ink">
            <Heart size={16} className="text-heart fill-heart shrink-0" />
            <span>How to play Heart Detective</span>
          </div>
          <ol className="text-sm text-ink leading-relaxed list-decimal list-inside space-y-0.5">
            <li>Tap <strong>Hear Word</strong> and listen carefully.</li>
            <li>Say the sound for each box below.</li>
            <li>
              Tap the{' '}
              <strong>
                {totalHeartsNeeded === 1
                  ? '1 tricky box'
                  : `${totalHeartsNeeded} tricky boxes`}
              </strong>{' '}
              that {totalHeartsNeeded === 1 ? 'does' : 'do'} <strong>not</strong> make{' '}
              {totalHeartsNeeded === 1 ? 'its' : 'their'} normal sound.
            </li>
          </ol>
        </div>
        <button
          type="button"
          onClick={() => speakText(directionsText, muted, 0.88)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-surface border border-heart/30 text-sm font-semibold text-heart hover:bg-heart-soft/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Volume2 size={15} />
          Read Directions
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => speakText(word.word, muted, 0.78)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark transition-colors wood-tile-teal whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
          >
            <Volume2 size={18} />
            Hear Word
          </button>
          <span className="text-sm font-medium text-ink-muted tabular-nums">
            Hearts found: {selected.length} / {totalHeartsNeeded}
          </span>
        </div>
        <p className="text-sm font-medium text-ink">{feedback}</p>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-8 sm:p-12 flex flex-col items-center gap-8">
        <p className="text-center text-base text-ink-muted max-w-lg">
          {activeSentence}
        </p>

        {/* Sound Part Cards */}
        <div className="flex flex-wrap items-end justify-center gap-3 sm:gap-5">
          {word.parts.map((part, idx) => {
            const found = selected.includes(idx);
            const shaking = shakeIdx === idx;
            return (
              <div key={`${part.text}-${idx}`} className="flex flex-col items-center gap-2">
                <div className="h-10 flex items-center justify-center">
                  {found ? (
                    <Heart
                      size={32}
                      className="text-heart fill-heart animate-heart-stamp"
                      aria-label="tricky heart stamped"
                    />
                  ) : (
                    <span className="w-8 h-8 rounded-full border-2 border-dashed border-line flex items-center justify-center text-xs text-ink-muted/70">
                      ?
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  disabled={solved}
                  onClick={(e) => handleTap(idx, e)}
                  className={`min-w-[84px] min-h-[84px] sm:min-w-[100px] px-5 py-5 rounded-2xl font-reading font-bold text-4xl sm:text-5xl transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heart ${
                    found
                      ? 'bg-heart-soft text-heart border-2 border-heart/50 wood-tile-heart'
                      : shaking
                        ? 'bg-well text-ink border-2 border-ink-muted/40 animate-shake-gentle'
                        : 'bg-well/75 text-ink border-2 border-line wood-tile hover:-translate-y-1 hover:border-heart/45 cursor-pointer'
                  }`}
                >
                  {part.text}
                </button>
                <div className="h-5 text-xs font-medium text-heart text-center">
                  {found && part.note ? part.note : !solved ? 'Tap if tricky' : ''}
                </div>
              </div>
            );
          })}
        </div>

        {solved && (
          <div className="bg-teal-soft/55 border border-teal/25 rounded-2xl px-6 py-5 flex flex-col items-center gap-3 text-center max-w-md w-full animate-pop-in">
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal">
              <Check size={17} />
              Heart Word Mapped!
            </div>
            <p className="text-sm text-ink">{word.tip}</p>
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
