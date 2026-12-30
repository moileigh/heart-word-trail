import { Heart } from 'lucide-react';
import { Word } from '../data/words';

interface HeartWordDisplayProps {
  word: Word;
  size?: 'sm' | 'md' | 'lg';
  showNotes?: boolean;
  hideHearts?: boolean;
}

type Density = 'regular' | 'compact' | 'dense';

const TILE_SIZE_CLASS: Record<'sm' | 'md' | 'lg', Record<Density, string>> = {
  sm: {
    regular: 'text-2xl px-1.5 py-0.5 min-w-[26px]',
    compact: 'text-xl px-1.5 py-0.5 min-w-[22px]',
    dense: 'text-lg px-1 py-0.5 min-w-[18px]',
  },
  md: {
    regular: 'text-3xl sm:text-4xl px-2.5 py-1.5 min-w-[40px]',
    compact: 'text-2xl sm:text-3xl px-2 py-1 min-w-[30px]',
    dense: 'text-xl sm:text-2xl px-1.5 py-1 min-w-[24px]',
  },
  lg: {
    regular: 'text-5xl sm:text-6xl px-3.5 py-2 min-w-[58px]',
    compact: 'text-3xl sm:text-4xl px-2 py-1.5 min-w-[34px]',
    dense: 'text-2xl sm:text-3xl px-1.5 py-1 min-w-[26px]',
  },
};

const HEART_SIZE: Record<'sm' | 'md' | 'lg', Record<Density, number>> = {
  sm: { regular: 12, compact: 11, dense: 10 },
  md: { regular: 16, compact: 14, dense: 12 },
  lg: { regular: 24, compact: 20, dense: 18 },
};

function getDensity(word: Word): Density {
  const letterCount = word.word.length;
  const partCount = word.parts.length;
  if (letterCount >= 9 || partCount >= 7) return 'dense';
  if (letterCount >= 7 || partCount >= 5) return 'compact';
  return 'regular';
}

export function HeartWordDisplay({
  word,
  size = 'md',
  showNotes = false,
  hideHearts = false,
}: HeartWordDisplayProps) {
  const density = getDensity(word);
  const sizeClass = TILE_SIZE_CLASS[size][density];
  const heartSize = HEART_SIZE[size][density];
  const gapClass = density === 'dense' ? 'gap-1' : 'gap-1.5';
  const visibleNotes = word.parts.filter((part) => part.isHeart && part.note);

  return (
    <div
      className="inline-flex max-w-full flex-col items-center gap-2"
      data-density={density}
    >
      <div className={`flex max-w-full flex-nowrap items-end justify-center ${gapClass}`}>
        {word.parts.map((part, idx) => {
          const showHeart = part.isHeart && !hideHearts;
          return (
            <div key={`${part.text}-${idx}`} className="flex shrink-0 flex-col items-center">
              <div className="h-7 flex items-center justify-center">
                {showHeart ? (
                  <Heart
                    size={heartSize}
                    className="text-heart fill-heart"
                    aria-label="tricky heart sound"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className={
                      size === 'lg' && density === 'regular'
                        ? 'w-2.5 h-2.5 rounded-full bg-teal/35'
                        : 'w-1.5 h-1.5 rounded-full bg-teal/35'
                    }
                  />
                )}
              </div>
              <span
                data-testid="word-part"
                className={`font-reading font-bold tracking-wide text-center rounded-xl border-b-2 transition-colors ${sizeClass} ${
                  showHeart
                    ? 'bg-heart-soft/80 text-heart border-heart/35'
                    : 'bg-well/70 text-ink border-line'
                }`}
              >
                {part.text}
              </span>
            </div>
          );
        })}
      </div>
      {showNotes && !hideHearts && visibleNotes.length > 0 && (
        <div className="flex max-w-full flex-wrap items-baseline justify-center gap-x-3 gap-y-1">
          {visibleNotes.map((part, idx) => (
            <span
              key={`${part.text}-note-${idx}`}
              className="inline-flex items-baseline gap-1 text-xs font-medium text-heart leading-tight"
            >
              <span className="font-reading font-bold">{part.text}</span>
              <span>{part.note}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
