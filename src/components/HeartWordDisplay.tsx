import { Heart } from 'lucide-react';
import { UfliWord } from '../data/ufliWords';

interface HeartWordDisplayProps {
  word: UfliWord;
  size?: 'sm' | 'md' | 'lg';
  showNotes?: boolean;
  hideHearts?: boolean;
}

export function HeartWordDisplay({
  word,
  size = 'md',
  showNotes = false,
  hideHearts = false,
}: HeartWordDisplayProps) {
  const sizeClass =
    size === 'lg'
      ? 'text-5xl sm:text-6xl px-3.5 py-2 min-w-[58px]'
      : size === 'sm'
        ? 'text-2xl px-1.5 py-0.5 min-w-[26px]'
        : 'text-3xl sm:text-4xl px-2.5 py-1.5 min-w-[40px]';

  const heartSize = size === 'lg' ? 24 : size === 'sm' ? 12 : 16;

  return (
    <div className="inline-flex flex-wrap items-end justify-center gap-1.5">
      {word.parts.map((part, idx) => {
        const showHeart = part.isHeart && !hideHearts;
        return (
          <div key={`${part.text}-${idx}`} className="flex flex-col items-center">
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
                  className={size === 'lg' ? 'w-2.5 h-2.5 rounded-full bg-teal/35' : 'w-1.5 h-1.5 rounded-full bg-teal/35'}
                />
              )}
            </div>
            <span
              className={`font-reading font-bold tracking-wide text-center rounded-xl border-b-2 transition-colors ${sizeClass} ${
                showHeart
                  ? 'bg-heart-soft/80 text-heart border-heart/35'
                  : 'bg-well/70 text-ink border-line'
              }`}
            >
              {part.text}
            </span>
            {showNotes && showHeart && part.note && (
              <span className="mt-1.5 text-xs font-medium text-heart text-center max-w-[110px] leading-tight">
                {part.note}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
