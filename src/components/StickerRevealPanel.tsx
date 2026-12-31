import { useState } from 'react';
import { Gift, Sparkles, Check, ArrowRight } from 'lucide-react';
import { STICKERS } from '../data/stickers';
import { useSafeTimeout } from '../hooks/useSafeTimeout';
import { StickerArt } from './StickerArt';

interface StickerRevealPanelProps {
  pendingIds: string[];
  onRevealOne: (id: string, originX: number, originY: number) => void;
  onAllOpened?: () => void;
}

export function StickerRevealPanel({
  pendingIds,
  onRevealOne,
  onAllOpened,
}: StickerRevealPanelProps) {
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const { scheduleTimeout } = useSafeTimeout();

  const handleOpen = (id: string, e: React.MouseEvent<HTMLButtonElement>) => {
    if (revealedIds.includes(id)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = (rect.left + rect.width / 2) / window.innerWidth;
    const oy = (rect.top + rect.height / 2) / window.innerHeight;

    setRevealedIds((prev) => {
      const next = [...prev, id];
      if (next.length >= pendingIds.length && onAllOpened) {
        scheduleTimeout(onAllOpened, 250);
      }
      return next;
    });
    onRevealOne(id, ox, oy);
  };

  if (pendingIds.length === 0) return null;

  const remaining = pendingIds.filter((id) => !revealedIds.includes(id)).length;

  return (
    <div className="w-full rounded-2xl bg-amber-soft/75 border border-amber/35 p-6 flex flex-col items-center gap-4">
      <div className="flex flex-col items-center gap-1 text-center">
        <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber">
          <Sparkles size={17} />
          {pendingIds.length === 1
            ? 'You earned a sticker!'
            : `You earned ${pendingIds.length} stickers!`}
        </div>
        <p className="text-xs text-ink-muted">
          {remaining > 0
            ? 'Click the mystery sticker pack to reveal what you got.'
            : 'All stickers added to your album!'}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4">
        {pendingIds.map((id) => {
          const meta = STICKERS.find((s) => s.id === id);
          if (!meta) return null;
          const isOpen = revealedIds.includes(id);
          const isShiny = meta.rarity === 'shiny';
          const isGrandShiny = meta.rarity === 'grand-shiny';

          if (!isOpen) {
            return (
              <button
                key={id}
                type="button"
                onClick={(e) => handleOpen(id, e)}
                className={`group w-36 min-h-40 rounded-2xl border-2 p-3 flex flex-col items-center justify-center gap-2 transition-transform duration-150 hover:scale-105 hover:-rotate-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber ${
                  isGrandShiny
                    ? 'sticker-grand-shiny'
                    : isShiny
                      ? 'sticker-shiny'
                      : 'bg-gradient-to-b from-[#FFF9EA] to-[#F7E0AC] border-amber/60 wood-tile-amber'
                }`}
              >
                <div className="w-14 h-14 rounded-2xl bg-surface/90 border border-amber/30 flex items-center justify-center text-amber group-hover:animate-hop-tile">
                  <Gift size={30} />
                </div>
                <span className="font-display font-bold text-sm text-ink">
                  Tap to Reveal
                </span>
                <span className={`text-[11px] font-medium ${isGrandShiny ? 'text-heart' : 'text-amber'}`}>
                  {isGrandShiny ? 'Grand Shiny!' : isShiny ? 'Shiny Sticker!' : 'Mystery Sticker'}
                </span>
              </button>
            );
          }

          return (
            <div
              key={id}
              className={`w-40 min-h-42 rounded-2xl border-2 p-3 flex flex-col items-center justify-center gap-2 shadow-sm animate-pop-in ${
                isGrandShiny
                  ? 'sticker-grand-shiny'
                  : isShiny
                    ? 'sticker-shiny'
                    : 'bg-surface border-teal/50'
              }`}
            >
              <div className="relative z-10 w-16 h-16 rounded-2xl bg-surface/90 flex items-center justify-center">
                <StickerArt id={id} className="w-14 h-14" />
              </div>
              <span className="relative z-10 font-display font-bold text-sm text-ink text-center leading-tight">
                {meta.name}
              </span>
              <span className="relative z-10 inline-flex items-start justify-center gap-1 text-[11px] font-medium text-ink-muted text-center leading-snug">
                <Check size={12} className="text-teal shrink-0 mt-0.5" />
                {meta.unlockLabel}
              </span>
            </div>
          );
        })}
      </div>

      {remaining === 0 && (
        <div className="inline-flex items-center gap-1 text-xs font-medium text-teal animate-pop-in">
          Saved in your Sticker Album
          <ArrowRight size={13} />
        </div>
      )}
    </div>
  );
}
