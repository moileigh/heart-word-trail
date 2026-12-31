import { useState } from 'react';
import { Award, Lock, Check, RotateCcw, Gift, Sparkles } from 'lucide-react';
import {
  MASTERY_STARS,
  PlayerProgress,
  STICKERS,
  StickerDef,
  getGameCompletionStatus,
} from '../data/stickers';
import { StickerArt } from './StickerArt';
import { stickerAlbumImg } from '../assets/images';

type AlbumFilter = 'all' | 'earned' | 'shiny' | 'locked';

interface StickerBookViewProps {
  progress: PlayerProgress;
  onResetProgress: () => void;
  onRevealSticker: (id: string, originX: number, originY: number) => void;
  onOpenCertificate?: () => void;
}

interface StickerCardProps {
  sticker: StickerDef;
  progress: PlayerProgress;
  featured?: boolean;
  onRevealSticker: (id: string, originX: number, originY: number) => void;
}

function StickerCard({ sticker, progress, featured = false, onRevealSticker }: StickerCardProps) {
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
        type="button"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          onRevealSticker(
            sticker.id,
            (rect.left + rect.width / 2) / window.innerWidth,
            (rect.top + rect.height / 2) / window.innerHeight,
          );
        }}
        className={`group rounded-2xl border-2 p-5 flex items-center text-center gap-3 transition-transform duration-150 hover:scale-[1.03] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber ${
          featured ? 'flex-col sm:flex-row sm:text-left sm:gap-5 sm:px-7' : 'flex-col'
        } ${
          isGrandShiny
            ? 'sticker-grand-shiny'
            : isShiny
              ? 'sticker-shiny'
              : 'border-amber/60 bg-gradient-to-b from-[#FFF9EA] to-[#F7E0AC] wood-tile-amber'
        }`}
      >
        <div className="w-20 h-20 shrink-0 rounded-2xl bg-surface/90 border border-amber/30 flex items-center justify-center text-amber group-hover:animate-hop-tile">
          <Gift size={36} />
        </div>
        <div>
          <h3 className="font-display font-bold text-base text-ink">
            {isGrandShiny
              ? 'Grand shiny sticker!'
              : isShiny
                ? 'Shiny sticker earned!'
                : 'You earned a sticker!'}
          </h3>
          <p className="mt-1 text-xs font-semibold text-amber">Click to reveal</p>
        </div>
      </button>
    );
  }

  return (
    <div
      className={`rounded-2xl border p-5 flex items-center gap-3 transition-transform duration-150 ${
        featured
          ? 'flex-col sm:flex-row sm:text-left text-center sm:gap-5 sm:px-7'
          : 'flex-col text-center'
      } ${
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
        className={`relative z-10 shrink-0 rounded-2xl flex items-center justify-center ${
          featured ? 'w-22 h-22' : 'w-20 h-20'
        } ${
          unlocked
            ? isGrandShiny || isShiny
              ? 'bg-surface/85 border border-amber/35 shadow-xs'
              : 'bg-canvas'
            : 'bg-well/70 border border-dashed border-line'
        }`}
      >
        {unlocked ? (
          <StickerArt id={sticker.id} className={featured ? 'w-18 h-18' : 'w-16 h-16'} />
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

      <div
        className={`relative z-10 flex flex-col gap-1 flex-1 ${
          featured ? 'items-center sm:items-start w-full' : 'items-center w-full'
        }`}
      >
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

        <h3
          className={`font-display font-semibold text-ink leading-snug ${
            featured ? 'text-lg sm:text-xl' : 'text-base'
          }`}
        >
          {unlocked ? sticker.name : 'Mystery Sticker'}
        </h3>

        {unlocked ? (
          <div
            className={`mt-0.5 inline-flex items-start gap-1 text-xs text-ink-muted leading-snug ${
              featured ? 'justify-center sm:justify-start' : 'justify-center'
            }`}
          >
            <Check size={13} className="text-teal shrink-0 mt-0.5" />
            <span className="text-ink font-medium">{sticker.unlockLabel}</span>
          </div>
        ) : (
          <div
            className={`mt-0.5 w-full flex flex-col gap-2 ${
              featured ? 'items-center sm:items-start' : 'items-center'
            }`}
          >
            <div
              className={`inline-flex items-start gap-1 text-xs text-ink-muted leading-snug ${
                featured ? 'justify-center sm:justify-start' : 'justify-center'
              }`}
            >
              <Lock size={12} className="shrink-0 mt-0.5" />
              <span>{sticker.unlockLabel}</span>
            </div>
            <div className={`w-full flex flex-col gap-1 ${featured ? 'max-w-xs' : 'max-w-[156px]'}`}>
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
}

export function StickerBookView({
  progress,
  onResetProgress,
  onRevealSticker,
  onOpenCertificate,
}: StickerBookViewProps) {
  const [filter, setFilter] = useState<AlbumFilter>('all');

  const completion = getGameCompletionStatus(progress);
  const masteredCount = Object.values(progress.wordsMastered).filter(
    (w) => w.stars >= MASTERY_STARS,
  ).length;
  const revealedCount = progress.unlockedStickers.filter(
    (id) => !progress.pendingRevealIds.includes(id),
  ).length;
  const grandSticker = STICKERS.find((s) => s.rarity === 'grand-shiny');
  const levelShinyStickers = STICKERS.filter((s) => s.rarity === 'shiny');
  const baseStickers = STICKERS.filter((s) => !s.rarity);

  const earnedStickers = STICKERS.filter((s) => progress.unlockedStickers.includes(s.id));
  const shinyStickers = STICKERS.filter(
    (s) => s.rarity === 'shiny' || s.rarity === 'grand-shiny',
  );
  const lockedStickers = STICKERS.filter((s) => !progress.unlockedStickers.includes(s.id));
  const shinyUnlockedCount = shinyStickers.filter(
    (s) =>
      progress.unlockedStickers.includes(s.id) &&
      !progress.pendingRevealIds.includes(s.id),
  ).length;

  const filterTabs: { id: AlbumFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: STICKERS.length },
    { id: 'earned', label: 'Earned', count: earnedStickers.length },
    { id: 'shiny', label: 'Shiny', count: shinyStickers.length },
    { id: 'locked', label: 'Locked', count: lockedStickers.length },
  ];

  const renderShinyShelf = () => (
    <section
      aria-labelledby="shiny-shelf-heading"
      className="rounded-2xl border border-amber/40 bg-gradient-to-br from-[#FFFDF5] via-[#FFF6DE]/75 to-[#F3F8F6] p-5 sm:p-6 flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles size={19} className="text-amber" />
          <h2 id="shiny-shelf-heading" className="font-display text-xl font-bold text-ink">
            Shiny Trophy Shelf
          </h2>
        </div>
        <span className="text-xs font-medium text-ink-muted tabular-nums">
          {shinyUnlockedCount} / {shinyStickers.length} shiny revealed
        </span>
      </div>

      {grandSticker && (
        <StickerCard
          sticker={grandSticker}
          progress={progress}
          featured
          onRevealSticker={onRevealSticker}
        />
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {levelShinyStickers.map((sticker) => (
          <StickerCard
            key={sticker.id}
            sticker={sticker}
            progress={progress}
            onRevealSticker={onRevealSticker}
          />
        ))}
      </div>
    </section>
  );

  const visibleFiltered =
    filter === 'earned' ? earnedStickers : filter === 'locked' ? lockedStickers : [];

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
            Complete full rounds, build Test streaks, and earn 5 stars on heart words to unlock mystery and shiny stickers. Tap any glowing pack to reveal what is inside.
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
            <span>Best Test streak {progress.bestStreak}</span>
            <span aria-hidden="true" className="text-ink-muted/40">·</span>
            <span>{masteredCount} words mastered</span>
          </div>
          {!completion.complete && (
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted tabular-nums">
              <Award size={14} className="text-amber shrink-0" />
              <span>
                Printable certificate unlocks at {completion.wordsTotal}/{completion.wordsTotal} words at 5★ ({completion.wordsMastered} done) and {completion.stickersTotal}/{completion.stickersTotal} stickers ({completion.stickersCollected} earned).
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Printable Certificate Banner (Unlocked) */}
      {completion.complete && onOpenCertificate && (
        <section className="rounded-2xl border-2 sticker-grand-shiny p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="relative z-10 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-surface/90 border border-amber/40 text-amber flex items-center justify-center shrink-0">
              <Award size={26} />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg sm:text-xl text-ink">
                You mastered the entire trail!
              </h2>
              <p className="text-sm text-ink-muted">
                All {completion.wordsTotal} Heart Words at 5★ and all {completion.stickersTotal} stickers collected. Your printable certificate is ready.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenCertificate}
            className="relative z-10 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark transition-colors wood-tile-teal whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Award size={17} />
            View &amp; Print Certificate
          </button>
        </section>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div
          className="flex flex-wrap items-center gap-1 p-1 bg-well rounded-xl"
          role="tablist"
          aria-label="Filter stickers"
        >
          {filterTabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer ${
                  active ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Filtered Content */}
      {filter === 'all' && (
        <>
          {renderShinyShelf()}
          <section aria-labelledby="trail-stickers-heading" className="flex flex-col gap-4">
            <h2 id="trail-stickers-heading" className="font-display text-xl font-bold text-ink">
              Trail Stickers
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {baseStickers.map((sticker) => (
                <StickerCard
                  key={sticker.id}
                  sticker={sticker}
                  progress={progress}
                  onRevealSticker={onRevealSticker}
                />
              ))}
            </div>
          </section>
        </>
      )}

      {filter === 'shiny' && renderShinyShelf()}

      {(filter === 'earned' || filter === 'locked') &&
        (visibleFiltered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface/60 p-10 text-center text-ink-muted">
            {filter === 'earned'
              ? 'No stickers earned yet. Finish your first round to unlock a mystery pack!'
              : 'Amazing work! You have unlocked every sticker in the album!'}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {visibleFiltered.map((sticker) => (
              <StickerCard
                key={sticker.id}
                sticker={sticker}
                progress={progress}
                onRevealSticker={onRevealSticker}
              />
            ))}
          </div>
        ))}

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
