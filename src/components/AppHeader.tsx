import { PWAInstallButton } from './PWAInstallButton';
import type { NavView, ViewMode } from '../appTypes';

interface AppHeaderProps {
  view: ViewMode;
  isInActivity: boolean;
  pendingStickerCount: number;
  onNavigate: (view: NavView) => void;
  onStartRound: () => void;
  onExit: () => void;
}

const NAV_ITEMS: { key: NavView; label: string }[] = [
  { key: 'home', label: 'Play' },
  { key: 'words', label: 'Word Bank' },
  { key: 'stickers', label: 'Stickers' },
];

function isHomeGroup(view: ViewMode): boolean {
  return (
    view === 'home' ||
    view === 'full-round' ||
    view === 'test-transition' ||
    view === 'round-complete' ||
    view === 'playing' ||
    view === 'summary'
  );
}

export function AppHeader({
  view,
  isInActivity,
  pendingStickerCount,
  onNavigate,
  onStartRound,
  onExit,
}: AppHeaderProps) {
  const items = NAV_ITEMS.map((item) => ({
    ...item,
    label:
      item.key === 'stickers' && pendingStickerCount > 0
        ? `Stickers (${pendingStickerCount})`
        : item.label,
    active: view === item.key || (item.key === 'home' && isHomeGroup(view)),
  }));

  return (
    <>
      {/* Top Bar Contract: exactly 3 zones separated by gap-8 */}
      <header className="print:hidden sticky top-0 z-30 bg-canvas/95 backdrop-blur-xs border-b border-line">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-lg font-bold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer"
          >
            Heart Word Trail
          </button>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-muted"
          >
            {items.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                aria-current={item.active ? 'page' : undefined}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  item.active ? 'text-ink border-teal' : 'border-transparent hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {!isInActivity && <PWAInstallButton />}
            {isInActivity ? (
              <button
                type="button"
                onClick={onExit}
                className="px-4 py-2 text-sm font-display font-semibold text-ink bg-surface border border-line rounded-xl hover:bg-well transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Exit
              </button>
            ) : (
              <button
                type="button"
                onClick={onStartRound}
                className="px-4 py-2 text-sm font-display font-semibold text-white bg-teal rounded-xl hover:bg-teal-dark transition-colors wood-tile-teal whitespace-nowrap shrink-0 cursor-pointer"
              >
                Start Round
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile compact nav row */}
      <nav
        aria-label="Mobile"
        className="print:hidden md:hidden border-b border-line bg-canvas px-4 py-2 flex items-center justify-around text-sm font-medium text-ink-muted"
      >
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => onNavigate(item.key)}
            aria-current={item.active ? 'page' : undefined}
            className={`px-2 py-1 border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
              item.active ? 'text-ink border-teal' : 'border-transparent'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </>
  );
}
