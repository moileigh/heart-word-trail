import { useCallback, useEffect, useRef } from 'react';

/**
 * Schedules timeouts tied to a component's lifetime so pending callbacks are
 * cancelled on unmount. Intended for speech, feedback resets, and reveal delays.
 */
export function useSafeTimeout() {
  const timeoutIds = useRef<number[]>([]);

  const clearTimeouts = useCallback(() => {
    for (const id of timeoutIds.current) {
      window.clearTimeout(id);
    }
    timeoutIds.current = [];
  }, []);

  useEffect(() => clearTimeouts, [clearTimeouts]);

  const scheduleTimeout = useCallback((callback: () => void, delay: number) => {
    const id = window.setTimeout(() => {
      timeoutIds.current = timeoutIds.current.filter((existing) => existing !== id);
      callback();
    }, delay);
    timeoutIds.current.push(id);
    return id;
  }, []);

  return { scheduleTimeout, clearTimeouts };
}
