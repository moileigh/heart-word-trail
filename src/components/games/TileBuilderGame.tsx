import { useCallback, useEffect, useMemo, useState } from 'react';
import { Volume2, Eye, RotateCcw, Delete, Heart, Check, ArrowRight } from 'lucide-react';
import { Word, pickFreshSentence, shuffle } from '../../data/words';
import { playCorrect, playTileTap, playWrong, speakText } from '../../utils/audio';
import { HeartWordDisplay } from '../HeartWordDisplay';
import { woodenBlocksImg } from '../../assets/images';

interface GameProps {
  word: Word;
  pool: Word[];
  muted: boolean;
  showHeartHints: boolean;
  onResult: (word: Word, firstTry: boolean, originX?: number, originY?: number) => void;
  onNext: () => void;
  nextLabel?: string;
}

interface TileItem {
  id: string;
  char: string;
  used: boolean;
}

const DECOY_LETTERS = ['a', 'e', 'i', 'o', 's', 't', 'n', 'r', 'l', 'd', 'h', 'w'];

export function TileBuilderGame(props: GameProps) {
  return <TileBuilderGameInner key={props.word.id} {...props} />;
}

function TileBuilderGameInner({
  word,
  muted,
  showHeartHints,
  onResult,
  onNext,
  nextLabel = 'Next Word',
}: GameProps) {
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

  const heartFlags = useMemo(() => {
    const flags: boolean[] = [];
    for (const part of word.parts) {
      for (let i = 0; i < part.text.length; i++) {
        flags.push(part.isHeart);
      }
    }
    return flags;
  }, [word.parts]);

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
  const [solved, setSolved] = useState(false);
  const [firstTry, setFirstTry] = useState(true);
  const [shakeBoard, setShakeBoard] = useState(false);
  const [peeking, setPeeking] = useState(false);
  const [feedback, setFeedback] = useState('Build the word with wooden letter tiles or your keyboard.');

  useEffect(() => {
    const t = window.setTimeout(() => speakText(word.word, muted, 0.8), 180);
    return () => window.clearTimeout(t);
  }, [word, muted]);

  const checkAttempt = useCallback(
    (nextPlaced: (TileItem | null)[]) => {
      if (nextPlaced.some((s) => s === null)) return;
      const attempt = nextPlaced.map((s) => s!.char).join('');
      if (attempt === word.word.toLowerCase()) {
        setSolved(true);
        setFeedback(`You spelled "${word.word}"!`);
        playCorrect(muted);
        onResult(word, firstTry, 0.5, 0.45);
        window.setTimeout(() => speakText(`${word.word}. ${activeSentence}`, muted, 0.86), 240);
      } else {
        setFirstTry(false);
        setShakeBoard(true);
        setFeedback('Not quite yet. Tap a letter to move it back, or use Peek.');
        playWrong(muted);
        window.setTimeout(() => {
          setShakeBoard(false);
        }, 420);
      }
    },
    [activeSentence, firstTry, muted, onResult, word]
  );

  const placeTile = useCallback(
    (tileId: string) => {
      if (solved) return;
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
    [checkAttempt, muted, placed, solved, tiles]
  );

  const removeSlot = useCallback(
    (slotIdx: number) => {
      if (solved) return;
      const tile = placed[slotIdx];
      if (!tile) return;
      playTileTap(muted);
      const nextPlaced = [...placed];
      nextPlaced[slotIdx] = null;
      const nextTiles = tiles.map((t) => (t.id === tile.id ? { ...t, used: false } : t));
      setPlaced(nextPlaced);
      setTiles(nextTiles);
    },
    [muted, placed, solved, tiles]
  );

  const handleBackspace = useCallback(() => {
    if (solved) return;
    let lastFilled = -1;
    for (let i = placed.length - 1; i >= 0; i--) {
      if (placed[i] !== null) {
        lastFilled = i;
        break;
      }
    }
    if (lastFilled !== -1) removeSlot(lastFilled);
  }, [placed, removeSlot, solved]);

  const handleClear = useCallback(() => {
    if (solved) return;
    playTileTap(muted);
    setPlaced(Array.from({ length: letters.length }, () => null));
    setTiles((prev) => prev.map((t) => ({ ...t, used: false })));
  }, [letters.length, muted, solved]);

  const handlePeek = () => {
    setPeeking(true);
    setFirstTry(false);
    speakText(word.word, muted, 0.78);
    window.setTimeout(() => setPeeking(false), 1600);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (solved && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onNext();
        return;
      }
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
  }, [handleBackspace, onNext, placeTile, solved, tiles]);

  return (
    <div className="flex flex-col gap-5 animate-slide-up">
      {/* Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => speakText(word.word, muted, 0.78)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark transition-colors wood-tile-teal whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
          >
            <Volume2 size={18} />
            Hear Word
          </button>
          <button
            type="button"
            onClick={handlePeek}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface border border-line text-ink font-medium text-sm hover:bg-well/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
          >
            <Eye size={17} />
            Peek
          </button>
          <button
            type="button"
            onClick={() => speakText(activeSentence, muted, 0.88)}
            className="px-3.5 py-2.5 text-sm font-medium text-teal hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Hear Sentence
          </button>
        </div>
        <p className="text-sm text-ink-muted">{feedback}</p>
      </div>

      {/* Wooden Craft Table Stage */}
      <div className="relative rounded-2xl border border-line bg-[#E6ECE1] p-3 sm:p-10 overflow-hidden">
        <img
          src={woodenBlocksImg}
          alt="Maple craft mat background"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-18 pointer-events-none select-none"
        />

        <div className="relative z-10 flex flex-col items-center gap-8">
          {/* Sentence context */}
          <p className="text-center text-base sm:text-lg text-ink max-w-xl">
            {solved
              ? activeSentence
              : activeSentence.replace(new RegExp(`\\b${word.word}\\b`, 'i'), '_____')}
          </p>

          {/* Peek hint overlay banner */}
          {peeking && !solved && (
            <div
              data-testid="peek-word"
              className="px-5 py-2 rounded-xl bg-surface border border-line shadow-sm font-reading font-bold text-2xl text-teal animate-pop-in"
            >
              {word.word}
            </div>
          )}

          {/* Elkonin Letter Slots */}
          <div
            className={`flex flex-nowrap items-end justify-center ${slotGapClass} ${
              shakeBoard ? 'animate-shake-gentle' : ''
            }`}
          >
            {placed.map((slotTile, idx) => {
              const isHeart = heartFlags[idx] && showHeartHints;
              return (
                <div key={`slot-${idx}`} className="flex flex-col items-center">
                  <div className="h-7 flex items-center justify-center">
                    {isHeart ? (
                      <Heart size={18} className="text-heart fill-heart" aria-label="tricky heart letter" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-teal/30" aria-hidden="true" />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSlot(idx)}
                    disabled={!slotTile || solved}
                    style={solved ? { animationDelay: `${idx * 70}ms` } : undefined}
                    aria-label={slotTile ? `Remove letter ${slotTile.char}` : `Empty slot ${idx + 1}`}
                    className={`${slotSizeClass} rounded-xl font-reading font-bold flex items-center justify-center transition-all duration-150 ${
                      solved
                        ? 'bg-surface text-teal border-2 border-teal wood-tile animate-hop-tile'
                        : slotTile
                          ? isHeart
                            ? 'bg-heart-soft text-heart border-2 border-heart/50 wood-tile cursor-pointer'
                            : 'bg-[#F8EFE2] text-ink border-2 border-[#CBB492] wood-tile cursor-pointer'
                          : 'bg-surface/65 border-2 border-dashed border-[#A8B5A2] text-transparent'
                    }`}
                  >
                    {slotTile ? slotTile.char : '_'}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Tile Bank or Solved Summary */}
          {!solved ? (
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
            <div className="bg-surface/96 border border-line rounded-2xl px-6 py-5 shadow-sm flex flex-col items-center gap-3 text-center animate-pop-in">
              <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal">
                <Check size={17} />
                Spelled perfectly!
              </div>
              <HeartWordDisplay word={word} size="md" showNotes />
              <p className="text-sm text-ink-muted max-w-md">{word.tip}</p>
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
    </div>
  );
}
