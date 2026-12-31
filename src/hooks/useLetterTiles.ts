import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Word } from '../data/words';
import { shuffle } from '../data/words';
import { playTileTap } from '../utils/audio';

export interface TileItem {
  id: string;
  char: string;
  used: boolean;
}

export interface LetterTileStyle {
  density: 'regular' | 'medium' | 'compact' | 'dense';
  slotSizeClass: string;
  slotGapClass: string;
  bankTileSizeClass: string;
  bankGapClass: string;
}

export function getLetterTileStyle(letterCount: number): LetterTileStyle {
  const density =
    letterCount >= 9
      ? 'dense'
      : letterCount >= 7
        ? 'compact'
        : letterCount >= 5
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

  return { density, slotSizeClass, slotGapClass, bankTileSizeClass, bankGapClass };
}

const DECOY_LETTERS = ['a', 'e', 'i', 'o', 's', 't', 'n', 'r', 'l', 'd', 'h', 'w'];

interface UseLetterTilesOptions {
  word: Word;
  muted: boolean;
  disabled: boolean;
  onComplete: (attempt: string) => void;
}

export function useLetterTiles({ word, muted, disabled, onComplete }: UseLetterTilesOptions) {
  const letters = useMemo(() => word.word.toLowerCase().split(''), [word.word]);
  const tileStyle = useMemo(() => getLetterTileStyle(letters.length), [letters.length]);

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

  const placeTile = useCallback(
    (tileId: string) => {
      if (disabled) return;
      const nextSlot = placed.findIndex((slot) => slot === null);
      if (nextSlot === -1) return;
      const tile = tiles.find((candidate) => candidate.id === tileId && !candidate.used);
      if (!tile) return;

      playTileTap(muted);
      const nextTiles = tiles.map((candidate) =>
        candidate.id === tileId ? { ...candidate, used: true } : candidate
      );
      const nextPlaced = [...placed];
      nextPlaced[nextSlot] = { ...tile, used: true };
      setTiles(nextTiles);
      setPlaced(nextPlaced);

      if (nextPlaced.every((slot) => slot !== null)) {
        onComplete(nextPlaced.map((slot) => slot?.char ?? '').join(''));
      }
    },
    [disabled, muted, onComplete, placed, tiles]
  );

  const removeSlot = useCallback(
    (slotIdx: number) => {
      if (disabled) return;
      const tile = placed[slotIdx];
      if (!tile) return;

      playTileTap(muted);
      const nextPlaced = [...placed];
      nextPlaced[slotIdx] = null;
      const nextTiles = tiles.map((candidate) =>
        candidate.id === tile.id ? { ...candidate, used: false } : candidate
      );
      setPlaced(nextPlaced);
      setTiles(nextTiles);
    },
    [disabled, muted, placed, tiles]
  );

  const handleBackspace = useCallback(() => {
    if (disabled) return;
    let lastFilled = -1;
    for (let i = placed.length - 1; i >= 0; i--) {
      if (placed[i] !== null) {
        lastFilled = i;
        break;
      }
    }
    if (lastFilled !== -1) removeSlot(lastFilled);
  }, [disabled, placed, removeSlot]);

  const handleClear = useCallback(() => {
    if (disabled) return;
    playTileTap(muted);
    setPlaced(Array.from({ length: letters.length }, () => null));
    setTiles((prev) => prev.map((tile) => ({ ...tile, used: false })));
  }, [disabled, letters.length, muted]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (disabled) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
        return;
      }
      const key = e.key.toLowerCase();
      if (/^[a-z]$/.test(key)) {
        const match = tiles.find((tile) => !tile.used && tile.char === key);
        if (match) {
          e.preventDefault();
          placeTile(match.id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [disabled, handleBackspace, placeTile, tiles]);

  return {
    tiles,
    placed,
    tileStyle,
    placeTile,
    removeSlot,
    handleBackspace,
    handleClear,
  };
}
