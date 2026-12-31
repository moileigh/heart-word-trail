import { useCallback } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { PlayerProgress } from '../data/progressTypes';

export function useProgressPreferences(
  setProgress: Dispatch<SetStateAction<PlayerProgress>>,
) {
  const toggleHeartHints = useCallback(() => {
    setProgress((prev) => ({ ...prev, showHeartHints: !prev.showHeartHints }));
  }, [setProgress]);

  const toggleMuted = useCallback(() => {
    setProgress((prev) => ({ ...prev, muted: !prev.muted }));
  }, [setProgress]);

  return { toggleHeartHints, toggleMuted };
}
