import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="print:hidden fixed bottom-4 left-4 z-50 inline-flex items-center gap-2 rounded-xl bg-amber text-white px-3.5 py-2 text-xs font-semibold shadow-lg wood-tile-amber"
    >
      <WifiOff size={14} />
      Offline mode — progress still saves on this device
    </div>
  );
}
