import { useEffect, useMemo, useState } from 'react';
import { Volume2, Heart, Check, ArrowRight } from 'lucide-react';
import { Word, pickFreshSentence } from '../../data/words';
import { playCorrect, playTileTap, playWrong, speakText } from '../../utils/audio';
import { useSafeTimeout } from '../../hooks/useSafeTimeout';

interface GameProps {
  word: Word;
  pool: Word[];
  muted: boolean;
  showHeartHints: boolean;
  onResult: (word: Word, firstTry: boolean, originX?: number, originY?: number) => void;
  onNext: () => void;
  nextLabel?: string;
}

export function HeartDetectiveGame(props: GameProps) {
  return <HeartDetectiveGameInner key={props.word.id} {...props} />;
}

function HeartDetectiveGameInner({ word, muted, onResult, onNext, nextLabel = 'Next Word' }: GameProps) {
  const totalHeartsNeeded = word.parts.filter((p) => p.isHeart).length;
  const hasHearts = totalHeartsNeeded > 0;
  const [selected, setSelected] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [firstTry, setFirstTry] = useState(true);
  const [shakeIdx, setShakeIdx] = useState<number | null>(null);
  const { scheduleTimeout } = useSafeTimeout();
  const [feedback, setFeedback] = useState(() => {
    if (!hasHearts) {
      return 'Check each sound box. Does this word have any tricky hearts?';
    }
    return totalHeartsNeeded === 1
      ? 'Find 1 tricky letter box that breaks the sound rule!'
      : `Find ${totalHeartsNeeded} tricky letter boxes that break the sound rule!`;
  });

  const activeSentence = useMemo(() => pickFreshSentence(word), [word]);

  const directionsText = !hasHearts
    ? 'Tap Hear Word to listen. Say the sound for each box. If every box makes its normal sound, tap No Tricky Hearts!'
    : totalHeartsNeeded === 1
      ? 'Tap Hear Word to listen. Say each letter sound. Then tap the 1 tricky box that does not make its normal sound to put a red heart on it!'
      : `Tap Hear Word to listen. Say each letter sound. Then tap the ${totalHeartsNeeded} tricky boxes that do not make their normal sound to put red hearts on them!`;

  useEffect(() => {
    const t = window.setTimeout(() => speakText(word.word, muted, 0.8), 180);
    return () => window.clearTimeout(t);
  }, [word, muted]);

  const handleTap = (idx: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (solved || selected.includes(idx)) return;
    const part = word.parts[idx];
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = (rect.left + rect.width / 2) / window.innerWidth;
    const oy = (rect.top + rect.height / 2) / window.innerHeight;

    if (!hasHearts) {
      setSelected((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
      setFeedback(`"${part.text}" makes its normal sound!`);
      playTileTap(muted);
      speakText(part.text, muted, 0.82);
      return;
    }

    if (part.isHeart) {
      const next = [...selected, idx];
      setSelected(next);
      playTileTap(muted);
      if (next.length === totalHeartsNeeded) {
        setSolved(true);
        setFeedback('Great detective work! You stamped every tricky heart part!');
        playCorrect(muted);
        onResult(word, firstTry, ox, oy);
        scheduleTimeout(() => speakText(`${word.word}. ${word.tip}`, muted, 0.88), 260);
      } else {
        const left = totalHeartsNeeded - next.length;
        setFeedback(`Nice find! You found a heart part. Find ${left} more tricky ${left === 1 ? 'box' : 'boxes'}!`);
      }
    } else {
      setFirstTry(false);
      setShakeIdx(idx);
      setFeedback(`Good try! "${part.text}" makes its normal sound. Tap a different box that sounds surprising.`);
      playWrong(muted);
      scheduleTimeout(() => setShakeIdx(null), 420);
    }
  };

  const handleNoHearts = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (solved || hasHearts) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = (rect.left + rect.width / 2) / window.innerWidth;
    const oy = (rect.top + rect.height / 2) / window.innerHeight;
    setSelected(word.parts.map((_, idx) => idx));
    setSolved(true);
    setFeedback('Great detective work! Every box follows its normal sound!');
    playCorrect(muted);
    onResult(word, firstTry, ox, oy);
    scheduleTimeout(() => speakText(`${word.word}. ${word.tip}`, muted, 0.88), 260);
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
            {hasHearts ? (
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
            ) : (
              <li>
                If every box makes its normal sound, tap <strong>No Tricky Hearts!</strong>
              </li>
            )}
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
            {hasHearts
              ? `Hearts found: ${selected.length} / ${totalHeartsNeeded}`
              : solved
                ? 'No tricky hearts needed'
                : `Checked: ${selected.length} / ${word.parts.length}`}
          </span>
        </div>
        <p className="text-sm font-medium text-ink" role="status" aria-live="polite">
          {feedback}
        </p>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-8 sm:p-12 flex flex-col items-center gap-8">
        <p className="text-center text-base text-ink-muted max-w-lg">
          {activeSentence}
        </p>

        {/* Sound Part Cards */}
        <div className="flex flex-wrap items-end justify-center gap-3 sm:gap-5">
          {word.parts.map((part, idx) => {
            const isSelected = selected.includes(idx);
            const foundHeart = isSelected && part.isHeart;
            const checkedRegular = isSelected && !hasHearts;
            const shaking = shakeIdx === idx;
            return (
              <div key={`${part.text}-${idx}`} className="flex flex-col items-center gap-2">
                <div className="h-10 flex items-center justify-center">
                  {foundHeart ? (
                    <Heart
                      size={32}
                      className="text-heart fill-heart animate-heart-stamp"
                      aria-label="tricky heart stamped"
                    />
                  ) : checkedRegular ? (
                    <span
                      className="w-3.5 h-3.5 rounded-full bg-teal animate-pop-in"
                      aria-label="regular sound checked"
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
                    foundHeart
                      ? 'bg-heart-soft text-heart border-2 border-heart/50 wood-tile-heart'
                      : checkedRegular
                        ? 'bg-teal-soft/80 text-teal border-2 border-teal/50 wood-tile'
                        : shaking
                          ? 'bg-well text-ink border-2 border-ink-muted/40 animate-shake-gentle'
                          : 'bg-well/75 text-ink border-2 border-line wood-tile hover:-translate-y-1 hover:border-heart/45 cursor-pointer'
                  }`}
                >
                  {part.text}
                </button>
                <div className={`h-5 text-xs font-medium text-center ${checkedRegular ? 'text-teal' : 'text-heart'}`}>
                  {foundHeart && part.note
                    ? part.note
                    : checkedRegular
                      ? 'regular sound'
                      : !solved
                        ? hasHearts
                          ? 'Tap if tricky'
                          : 'Tap to check'
                        : ''}
                </div>
              </div>
            );
          })}
        </div>

        {!solved && !hasHearts && (
          <button
            type="button"
            onClick={handleNoHearts}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark transition-colors wood-tile-teal cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
          >
            <Check size={17} />
            No Tricky Hearts!
          </button>
        )}

        {solved && (
          <div className="bg-teal-soft/55 border border-teal/25 rounded-2xl px-6 py-5 flex flex-col items-center gap-3 text-center max-w-md w-full animate-pop-in">
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal">
              <Check size={17} />
              {hasHearts ? 'Heart Word Mapped!' : 'Every Sound Plays Fair!'}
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
