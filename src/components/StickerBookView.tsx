import { Lock, Check, RotateCcw, Gift } from 'lucide-react';
import { MASTERY_STARS, PlayerProgress, STICKERS } from '../data/stickers';
import { StickerArt } from './StickerArt';
import { stickerAlbumImg } from '../assets/images';

interface StickerBookViewProps {
  progress: PlayerProgress;
  onResetProgress: () => void;
  onRevealSticker: (id: string, originX: number, originY: number) => void;
}

export function StickerBookView({
  progress,
  onResetProgress,
  onRevealSticker,
}: StickerBookViewProps) {
  const masteredCount = Object.values(progress.wordsMastered).filter((w) => w.stars >= MASTERY_STARS).length;
  const revealedCount = progress.unlockedStickers.filter(
    (id) => !progress.pendingRevealIds.includes(id)
  ).length;

  return (
    <div className="flex flex-col gap-8 animate-slide-up">
      {/* Header Banner */}
      <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
        <div className="w-28 h-28 sm:w-32 sm:h-32 shrink-0 rounded-2xl overflow-hidden bg-canvas border border-line">
          <img
            src={stickerAlbumImg}
            alt="Golden star trophy and felt heart stickers"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-2 flex-1">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Sticker Album
          </h1>
          <p className="text-ink-muted max-w-lg">
            Complete full rounds, build streaks, and master heart words to earn mystery stickers. Tap any glowing pack to reveal what is inside.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center sm:justify-start gap-3 text-sm font-medium text-ink tabular-nums">
            <span>{revealedCount} / {STICKERS.length} revealed</span>
            {progress.pendingRevealIds.length > 0 && (
              <>
                <span aria-hidden="true" className="text-ink-muted/40">·</span>
                <span className="text-amber font-semibold">
                  {progress.pendingRevealIds.length} ready to open
                </span>
              </>
            )}
            <span aria-hidden="true" className="text-ink-muted/40">·</span>
            <span>{progress.totalStars} stars earned</span>
            <span aria-hidden="true" className="text-ink-muted/40">·</span>
            <span>{masteredCount} words mastered</span>
          </div>
        </div>
      </div>

      {/* Sticker Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {STICKERS.map((sticker) => {
          const unlocked = progress.unlockedStickers.includes(sticker.id);
          const pending = unlocked && progress.pendingRevealIds.includes(sticker.id);

          if (pending) {
            return (
              <button
                key={sticker.id}
                type="button"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  onRevealSticker(
                    sticker.id,
                    (rect.left + rect.width / 2) / window.innerWidth,
                    (rect.top + rect.height / 2) / window.innerHeight
                  );
                }}
                className="group rounded-2xl border-2 border-amber/60 bg-gradient-to-b from-[#FFF9EA] to-[#F7E0AC] wood-tile-amber p-5 flex flex-col items-center text-center gap-3 transition-transform duration-150 hover:scale-[1.03] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
              >
                <div className="w-20 h-20 rounded-2xl bg-surface/90 border border-amber/30 flex items-center justify-center text-amber group-hover:animate-hop-tile">
                  <Gift size={36} />
                </div>
                <div>
                  <h2 className="font-display font-bold text-base text-ink">
                    You earned a sticker!
                  </h2>
                  <p className="mt-1 text-xs font-semibold text-amber">
                    Click to reveal
                  </p>
                </div>
              </button>
            );
          }

          return (
            <div
              key={sticker.id}
              className={`rounded-2xl border p-5 flex flex-col items-center text-center gap-3 transition-transform duration-150 ${
                unlocked
                  ? 'bg-surface border-line hover:-translate-y-0.5'
                  : 'bg-well/45 border-dashed border-line'
              }`}
            >
              <div
                className={`w-20 h-20 rounded-2xl flex items-center justify-center ${
                  unlocked ? 'bg-canvas' : 'bg-well/70 border border-dashed border-line'
                }`}
              >
                {unlocked ? (
                  <StickerArt id={sticker.id} className="w-16 h-16" />
                ) : (
                  <span
                    className="font-display font-bold text-4xl text-ink-muted/60 select-none"
                    aria-label="Locked mystery sticker"
                  >
                    ?
                  </span>
                )}
              </div>
              <div>
                <h2 className="font-display font-semibold text-base text-ink">
                  {unlocked ? sticker.name : 'Mystery Sticker'}
                </h2>
                <div className="mt-1 inline-flex items-center gap-1 text-xs text-ink-muted">
                  {unlocked ? (
                    <>
                      <Check size={13} className="text-teal" />
                      <span className="text-teal font-medium">Collected</span>
                    </>
                  ) : (
                    <>
                      <Lock size={12} />
                      <span>{sticker.unlockLabel}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="pt-2 flex justify-end">
        <button
          type="button"
          onClick={onResetProgress}
          className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-heart transition-colors cursor-pointer"
        >
          <RotateCcw size={15} />
          Reset saved progress
        </button>
      </div>
    </div>
  );
}
