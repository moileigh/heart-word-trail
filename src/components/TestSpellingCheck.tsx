import { useCallback, useEffect, useMemo, useState } from 'react';
import { Volume2, HelpCircle, Delete, RotateCcw, Check } from 'lucide-react';
import { Word, pickFreshSentence, shuffle } from '../data/words';
import { playCorrect, playTileTap, playWrong, speakText } from '../utils/audio';

interface TestSpellingCheckProps {
  word: Word;
  muted: boolean;
  onResult: (correct: boolean) => void;
}

interface TileItem {
  id: string;
  char: string;
  used: boolean;
}

const DECOY_LETTERS = ['a', 'e', 'i', 'o', 's', 't', 'n', 'r', 'l', 'd', 'h', 'w'];

export function TestSpellingCheck(props: TestSpellingCheckProps) {
  return <TestSpellingCheckInner key={props.word.id} {...props} />;
}

function TestSpellingCheckInner({ word, muted, onResult }: TestSpellingCheckProps) {
  const letters = useMemo(() => word.word.toLowerCase().split(''), [word.word]);
  const activeSentence = useMemo(() => pickFreshSentence(word), [word]);
  const density =
    letters.length >= 9
      ? 'dense'
      : letters.length >= 7
        ? 'compact'
        : letters.length >= 5
          ? 'medium'
          : 'regular';
  const slotSizeClass =
    density === 'dense'
      ? 'w-6 h-9 text-lg shrink-0'
      : density === 'compact'
        ? 'w-7 h-10 text-xl shrink-0'
        : density === 'medium'
          ? 'w-9 h-12 text-2xl shrink-0'
          : 'w-14 h-16 sm:w-16 sm:h-18 text-3xl shrink-0';
  const slotGapClass =
    density === 'regular'
      ? 'gap-2.5 sm:gap-3.5'
      : density === 'medium'
        ? 'gap-1.5'
        : 'gap-1';
  const bankTileSizeClass =
    density === 'dense'
      ? 'w-8 h-10 text-lg shrink-0'
      : density === 'regular'
        ? 'w-13 h-14 sm:w-15 sm:h-16 text-2xl sm:text-3xl shrink-0'
        : 'w-10 h-12 text-xl shrink-0';
  const bankGapClass =
    density === 'regular' ? 'gap-2.5 sm:gap-3' : density === 'medium' ? 'gap-1.5' : 'gap-1';

  const makeInitialTiles = useCallback((): TileItem[] => {
    const decoys = shuffle(DECOY_LETTERS.filter((c) => !letters.includes(c))).slice(
      0,
      letters.length <= 4 ? 2 : 3
    );
    const combined = [...letters, ...decoys];
    return shuffle(combined).map((char, idx) => ({
      id: `${word.id}-${char}-${idx}`,
      char,
      used: false,
    }));
  }, [letters, word.id]);

  const [tiles, setTiles] = useState<TileItem[]>(() => makeInitialTiles());
  const [placed, setPlaced] = useState<(TileItem | null)[]>(() =>
    Array.from({ length: letters.length }, () => null)
  );
  const [done, setDone] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [feedback, setFeedback] = useState('Spell the word you hear. No peeking!');

  useEffect(() => {
    const t = window.setTimeout(() => speakText(word.word, muted, 0.8), 180);
    return () => window.clearTimeout(t);
  }, [word, muted]);

  const checkAttempt = useCallback(
    (nextPlaced: (TileItem | null)[]) => {
      if (nextPlaced.some((s) => s === null)) return;
      const attempt = nextPlaced.map((s) => s!.char).join('');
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

  const placeTile = useCallback(
    (tileId: string) => {
      if (done) return;
      const nextSlot = placed.findIndex((s) => s === null);
      if (nextSlot === -1) return;
      const tile = tiles.find((t) => t.id === tileId && !t.used);
      if (!tile) return;

      playTileTap(muted);
      const nextTiles = tiles.map((t) => (t.id === tileId ? { ...t, used: true } : t));
      const nextPlaced = [...placed];
      nextPlaced[nextSlot] = { ...tile, used: true };
      setTiles(nextTiles);
      setPlaced(nextPlaced);
      checkAttempt(nextPlaced);
    },
    [checkAttempt, done, muted, placed, tiles]
  );

  const removeSlot = useCallback(
    (slotIdx: number) => {
      if (done) return;
      const tile = placed[slotIdx];
      if (!tile) return;
      playTileTap(muted);
      const nextPlaced = [...placed];
      nextPlaced[slotIdx] = null;
      const nextTiles = tiles.map((t) => (t.id === tile.id ? { ...t, used: false } : t));
      setPlaced(nextPlaced);
      setTiles(nextTiles);
    },
    [done, muted, placed, tiles]
  );

  const handleBackspace = useCallback(() => {
    if (done) return;
    let lastFilled = -1;
    for (let i = placed.length - 1; i >= 0; i--) {
      if (placed[i] !== null) {
        lastFilled = i;
        break;
      }
    }
    if (lastFilled !== -1) removeSlot(lastFilled);
  }, [done, placed, removeSlot]);

  const handleClear = useCallback(() => {
    if (done) return;
    playTileTap(muted);
    setPlaced(Array.from({ length: letters.length }, () => null));
    setTiles((prev) => prev.map((t) => ({ ...t, used: false })));
  }, [done, letters.length, muted]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (done) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
        return;
      }
      const key = e.key.toLowerCase();
      if (/^[a-z]$/.test(key)) {
        const match = tiles.find((t) => !t.used && t.char === key);
        if (match) {
          e.preventDefault();
          placeTile(match.id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [done, handleBackspace, placeTile, tiles]);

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
      ) : (
        <div
          className={`inline-flex items-center gap-1.5 text-sm font-semibold animate-pop-in ${
            correct ? 'text-teal' : 'text-heart'
          }`}
        >
          {correct && <Check size={17} />}
          {feedback}
        </div>
      )}
    </div>
  );
}
