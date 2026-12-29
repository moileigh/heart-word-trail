import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface border border-line text-sm font-medium text-ink hover:border-teal hover:text-teal transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download size={15} />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface border border-line text-sm font-medium text-ink hover:border-teal hover:text-teal transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Share size={15} />
          Add to Home
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-3xl bg-surface border border-line p-6 shadow-xl flex flex-col gap-4 animate-pop-in">
              <div className="flex items-start justify-between gap-3">
                <h2 id="ios-install-title" className="font-display text-xl font-bold text-ink">
                  Add to Home Screen
                </h2>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close"
                  className="w-8 h-8 rounded-xl bg-well text-ink-muted hover:text-ink flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X size={16} />
                </button>
              </div>
              <ol className="text-sm text-ink leading-relaxed list-decimal list-inside space-y-1.5">
                <li>Tap the <strong>Share</strong> button in Safari.</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> to play full-screen anytime.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-1 w-full rounded-xl bg-teal py-2.5 text-sm font-display font-semibold text-white hover:bg-teal-dark wood-tile-teal cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
