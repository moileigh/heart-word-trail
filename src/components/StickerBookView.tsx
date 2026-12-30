import { Lock, Check, RotateCcw, Gift, Sparkles } from 'lucide-react';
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
  const masteredCount = Object.values(progress.wordsMastered).filter(
    (w) => w.stars >= MASTERY_STARS
  ).length;
  const revealedCount = progress.unlockedStickers.filter(
    (id) => !progress.pendingRevealIds.includes(id)
  ).length;
  const shinyUnlockedCount = STICKERS.filter(
    (s) =>
      (s.rarity === 'shiny' || s.rarity === 'grand-shiny') &&
      progress.unlockedStickers.includes(s.id) &&
      !progress.pendingRevealIds.includes(s.id)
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
            Complete full rounds, build streaks, and earn 5 stars on heart words to unlock mystery and shiny stickers. Tap any glowing pack to reveal what is inside.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center sm:justify-start gap-3 text-sm font-medium text-ink tabular-nums">
            <span>{revealedCount} / {STICKERS.length} revealed</span>
            {shinyUnlockedCount > 0 && (
              <>
                <span aria-hidden="true" className="text-ink-muted/40">·</span>
                <span className="inline-flex items-center gap-1 text-amber font-semibold">
                  <Sparkles size={14} />
                  {shinyUnlockedCount} shiny
                </span>
              </>
            )}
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
          const isShiny = sticker.rarity === 'shiny';
          const isGrandShiny = sticker.rarity === 'grand-shiny';
          const { current, target, unit } = sticker.getProgress(progress);
          const safeTarget = Math.max(1, target);
          const clampedCurrent = Math.min(current, safeTarget);
          const pct = Math.min(100, Math.round((clampedCurrent / safeTarget) * 100));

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
                className={`group rounded-2xl border-2 p-5 flex flex-col items-center text-center gap-3 transition-transform duration-150 hover:scale-[1.03] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber ${
                  isGrandShiny
                    ? 'sticker-grand-shiny'
                    : isShiny
                      ? 'sticker-shiny'
                      : 'border-amber/60 bg-gradient-to-b from-[#FFF9EA] to-[#F7E0AC] wood-tile-amber'
                }`}
              >
                <div className="w-20 h-20 rounded-2xl bg-surface/90 border border-amber/30 flex items-center justify-center text-amber group-hover:animate-hop-tile">
                  <Gift size={36} />
                </div>
                <div>
                  <h2 className="font-display font-bold text-base text-ink">
                    {isGrandShiny
                      ? 'Grand shiny sticker!'
                      : isShiny
                        ? 'Shiny sticker earned!'
                        : 'You earned a sticker!'}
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
                  ? isGrandShiny
                    ? 'sticker-grand-shiny hover:-translate-y-0.5'
                    : isShiny
                      ? 'sticker-shiny hover:-translate-y-0.5'
                      : 'bg-surface border-line hover:-translate-y-0.5'
                  : isGrandShiny
                    ? 'bg-gradient-to-br from-[#FFF9EE] via-[#FDF0F3] to-[#EEF6F4] border-dashed border-amber/70'
                    : isShiny
                      ? 'bg-[#FFFBF0] border-dashed border-amber/60'
                      : 'bg-well/45 border-dashed border-line'
              }`}
            >
              <div
                className={`relative z-10 w-20 h-20 rounded-2xl flex items-center justify-center ${
                  unlocked
                    ? isGrandShiny || isShiny
                      ? 'bg-surface/85 border border-amber/35 shadow-xs'
                      : 'bg-canvas'
                    : 'bg-well/70 border border-dashed border-line'
                }`}
              >
                {unlocked ? (
                  <StickerArt id={sticker.id} className="w-16 h-16" />
                ) : (
                  <span
                    className={`font-display font-bold text-4xl select-none ${
                      isGrandShiny || isShiny ? 'text-amber/70' : 'text-ink-muted/60'
                    }`}
                    aria-label="Locked mystery sticker"
                  >
                    ?
                  </span>
                )}
              </div>

              <div className="relative z-10 flex flex-col items-center gap-1 w-full">
                {(isShiny || isGrandShiny) && (
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold tracking-wide uppercase ${
                      isGrandShiny ? 'text-heart' : 'text-amber'
                    }`}
                  >
                    <Sparkles size={11} />
                    {isGrandShiny ? 'Grand Shiny' : 'Shiny Sticker'}
                  </span>
                )}

                <h2 className="font-display font-semibold text-base text-ink leading-snug">
                  {unlocked ? sticker.name : 'Mystery Sticker'}
                </h2>

                {unlocked ? (
                  <div className="mt-0.5 inline-flex items-start justify-center gap-1 text-xs text-ink-muted leading-snug">
                    <Check size={13} className="text-teal shrink-0 mt-0.5" />
                    <span className="text-ink font-medium">{sticker.unlockLabel}</span>
                  </div>
                ) : (
                  <div className="mt-0.5 w-full flex flex-col items-center gap-2">
                    <div className="inline-flex items-start justify-center gap-1 text-xs text-ink-muted leading-snug">
                      <Lock size={12} className="shrink-0 mt-0.5" />
                      <span>{sticker.unlockLabel}</span>
                    </div>
                    <div className="w-full max-w-[156px] flex flex-col gap-1">
                      <div
                        className="h-2 w-full rounded-full bg-well overflow-hidden border border-line/70"
                        role="progressbar"
                        aria-valuenow={clampedCurrent}
                        aria-valuemin={0}
                        aria-valuemax={safeTarget}
                        aria-label={`${sticker.unlockLabel}: ${clampedCurrent} of ${safeTarget}`}
                      >
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isGrandShiny
                              ? 'bg-gradient-to-r from-amber via-heart to-teal'
                              : isShiny
                                ? 'bg-amber'
                                : 'bg-teal'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-medium text-ink-muted tabular-nums">
                        {clampedCurrent} / {safeTarget}
                        {unit ? ` ${unit}` : ''}
                      </span>
                    </div>
                  </div>
                )}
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
