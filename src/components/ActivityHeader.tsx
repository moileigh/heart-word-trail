import { Heart, Star, Volume2, VolumeX } from 'lucide-react';
import { mascotOwlImg } from '../assets/images';

interface ActivityHeaderProps {
  title: string;
  subtitle: string;
  stars?: number;
  streak?: number;
  muted: boolean;
  showHeartHints: boolean;
  onToggleHints: () => void;
  onToggleMuted: () => void;
}

export function ActivityHeader({
  title,
  subtitle,
  stars,
  streak,
  muted,
  showHeartHints,
  onToggleHints,
  onToggleMuted,
}: ActivityHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl overflow-hidden border border-line bg-canvas shrink-0">
          <img
            src={mascotOwlImg}
            alt="Owl guide"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          <h1 className="font-display font-bold text-xl text-ink leading-tight">{title}</h1>
          <p className="text-xs text-ink-muted tabular-nums">{subtitle}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-sm text-ink-muted tabular-nums">
        {stars !== undefined && (
          <span
            className="inline-flex items-center gap-1 text-amber font-medium"
            title="Mastery stars earned in the Test"
          >
            <Star size={16} className="fill-amber" />
            {stars}
          </span>
        )}
        {streak !== undefined && (
          <>
            <span aria-hidden="true" className="text-line">
              ·
            </span>
            <span className="text-ink-muted">Streak {streak}</span>
          </>
        )}
        <span aria-hidden="true" className="text-line">
          |
        </span>
        <button
          type="button"
          onClick={onToggleHints}
          title="Toggle heart hints"
          aria-pressed={showHeartHints}
          className="inline-flex items-center gap-1 text-ink-muted hover:text-ink cursor-pointer"
        >
          <Heart
            size={15}
            className={showHeartHints ? 'text-heart fill-heart' : 'text-ink-muted'}
          />
          Hints
        </button>
        <button
          type="button"
          onClick={onToggleMuted}
          aria-label={muted ? 'Unmute sound' : 'Mute sound'}
          className="inline-flex items-center gap-1 text-ink-muted hover:text-ink cursor-pointer"
        >
          {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
        </button>
      </div>
    </div>
  );
}
