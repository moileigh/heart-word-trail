import { RotateCcw } from 'lucide-react';
import { mascotOwlImg } from '../assets/images';
import { StickerRevealPanel } from './StickerRevealPanel';

interface RoundSummaryViewProps {
  eyebrow: string;
  title: string;
  stars: number;
  firstTry: string;
  bestStreak: number;
  pendingStickerIds: string[];
  onRevealSticker: (id: string, originX: number, originY: number) => void;
  primaryLabel: string;
  onPrimaryAction: () => void;
  onOpenStickers: () => void;
  onBackHome: () => void;
}

export function RoundSummaryView({
  eyebrow,
  title,
  stars,
  firstTry,
  bestStreak,
  pendingStickerIds,
  onRevealSticker,
  primaryLabel,
  onPrimaryAction,
  onOpenStickers,
  onBackHome,
}: RoundSummaryViewProps) {
  return (
    <div className="max-w-2xl mx-auto rounded-3xl border border-line bg-surface p-8 sm:p-10 text-center flex flex-col items-center gap-6 animate-pop-in">
      <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-teal/30 bg-canvas">
        <img
          src={mascotOwlImg}
          alt="Celebrating owl mascot"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover animate-float-gentle"
        />
      </div>

      <div>
        <p className="text-sm font-medium text-teal">{eyebrow}</p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-ink">{title}</h1>
      </div>

      <div className="grid grid-cols-3 gap-4 w-full border-y border-line py-5 tabular-nums">
        <div className="flex flex-col gap-1">
          <span className="font-display text-3xl font-bold text-amber">+{stars}</span>
          <span className="text-xs text-ink-muted">Stars Earned</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-display text-3xl font-bold text-teal">{firstTry}</span>
          <span className="text-xs text-ink-muted">First Try</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-display text-3xl font-bold text-heart">{bestStreak}</span>
          <span className="text-xs text-ink-muted">Best Streak</span>
        </div>
      </div>

      {pendingStickerIds.length > 0 && (
        <StickerRevealPanel pendingIds={pendingStickerIds} onRevealOne={onRevealSticker} />
      )}

      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <button
          type="button"
          onClick={onPrimaryAction}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark transition-colors wood-tile-teal cursor-pointer"
        >
          <RotateCcw size={16} />
          {primaryLabel}
        </button>
        <button
          type="button"
          onClick={onOpenStickers}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-surface border border-line text-ink font-display font-semibold text-sm hover:bg-well transition-colors cursor-pointer"
        >
          Sticker Album
        </button>
        <button
          type="button"
          onClick={onBackHome}
          className="px-4 py-3 text-sm font-medium text-ink-muted hover:text-ink cursor-pointer"
        >
          Back Home
        </button>
      </div>
    </div>
  );
}
