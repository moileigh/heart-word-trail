import { useCallback, useEffect, useMemo, useState } from 'react';
import { Volume2, HelpCircle, Delete, RotateCcw, Check } from 'lucide-react';
import { Word, pickFreshSentence } from '../data/words';
import { playCorrect, playWrong, speakText } from '../utils/audio';
import { useLetterTiles } from '../hooks/useLetterTiles';

interface TestSpellingCheckProps {
  word: Word;
  muted: boolean;
  onResult: (correct: boolean) => void;
}

export function TestSpellingCheck(props: TestSpellingCheckProps) {
  return <TestSpellingCheckInner key={props.word.id} {...props} />;
}

function TestSpellingCheckInner({ word, muted, onResult }: TestSpellingCheckProps) {
  const activeSentence = useMemo(() => pickFreshSentence(word), [word]);
  const [done, setDone] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [feedback, setFeedback] = useState('Spell the word you hear. No peeking!');

  useEffect(() => {
    const t = window.setTimeout(() => speakText(word.word, muted, 0.8), 180);
    return () => window.clearTimeout(t);
  }, [word, muted]);

  const checkAttempt = useCallback(
    (attempt: string) => {
      const isCorrect = attempt === word.word.toLowerCase();
      setDone(true);
      setCorrect(isCorrect);
      if (isCorrect) {
        playCorrect(muted);
        setFeedback(`You spelled "${word.word}"!`);
      } else {
        playWrong(muted);
        setFeedback(`Not quite. We will practice "${word.word}" next.`);
      }
      onResult(isCorrect);
    },
    [muted, onResult, word.word]
  );

  const {
    tiles,
    placed,
    tileStyle: {
      slotSizeClass,
      slotGapClass,
      bankTileSizeClass,
      bankGapClass,
    },
    placeTile,
    removeSlot,
    handleBackspace,
    handleClear,
  } = useLetterTiles({ word, muted, disabled: done, onComplete: checkAttempt });

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => speakText(word.word, muted, 0.8)}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal text-white font-display font-semibold text-base hover:bg-teal-dark transition-colors wood-tile-teal cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
        >
          <Volume2 size={20} />
          Play Word
        </button>
        <button
          type="button"
          onClick={() => speakText(activeSentence, muted, 0.88)}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-well/70 text-ink font-medium text-sm hover:bg-well transition-colors cursor-pointer"
        >
          <HelpCircle size={17} />
          Hear Sentence
        </button>
      </div>

      <div className="flex flex-col items-center gap-2 text-sm font-medium text-ink-muted">
        <span className="inline-flex items-center gap-1.5 text-amber font-semibold">
          Spelling Check
        </span>
        <span>Spell the word you hear with the letter tiles. No peeking!</span>
      </div>

      <div className={`flex flex-nowrap items-end justify-center ${slotGapClass}`}>
        {placed.map((slotTile, idx) => (
          <button
            key={`slot-${idx}`}
            type="button"
            onClick={() => removeSlot(idx)}
            disabled={!slotTile || done}
            aria-label={slotTile ? `Remove letter ${slotTile.char}` : `Empty slot ${idx + 1}`}
            className={`${slotSizeClass} rounded-xl font-reading font-bold flex items-center justify-center transition-all duration-150 ${
              done
                ? correct
                  ? 'bg-teal-soft text-teal border-2 border-teal wood-tile'
                  : 'bg-heart-soft text-heart border-2 border-heart/50 wood-tile'
                : slotTile
                  ? 'bg-[#F8EFE2] text-ink border-2 border-[#CBB492] wood-tile cursor-pointer'
                  : 'bg-surface/65 border-2 border-dashed border-[#A8B5A2] text-transparent'
            }`}
          >
            {slotTile ? slotTile.char : '_'}
          </button>
        ))}
      </div>

      {!done ? (
        <div className="flex flex-col items-center gap-4 w-full">
          <div className={`flex flex-wrap items-center justify-center ${bankGapClass}`}>
            {tiles.map((tile) => (
              <button
                key={tile.id}
                type="button"
                disabled={tile.used}
                onClick={() => placeTile(tile.id)}
                className={`${bankTileSizeClass} rounded-xl font-reading font-bold flex items-center justify-center transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal ${
                  tile.used
                    ? 'bg-well/50 text-ink-muted/25 border border-line/60 scale-95 cursor-default'
                    : 'bg-[#F9EFE0] text-ink border border-[#C9B390] wood-tile hover:-translate-y-0.5 cursor-pointer'
                }`}
              >
                {tile.char}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-4 pt-1">
            <button
              type="button"
              onClick={handleBackspace}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
            >
              <Delete size={16} />
              Undo
            </button>
            <span aria-hidden="true" className="text-ink-muted/40">·</span>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
            >
              <RotateCcw size={15} />
              Clear
            </button>
          </div>
        </div>
      ) : null}
      <div
        className={
          done
            ? `inline-flex items-center gap-1.5 text-sm font-semibold animate-pop-in ${
                correct ? 'text-teal' : 'text-heart'
              }`
            : 'sr-only'
        }
        role="status"
        aria-live="polite"
      >
        {done && (
          <>
            {correct && <Check size={17} />}
            {feedback}
          </>
        )}
      </div>
    </div>
  );
}
