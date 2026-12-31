import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useSafeTimeout } from '../useSafeTimeout';

describe('useSafeTimeout', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('cancels pending callbacks when the component unmounts', () => {
    vi.useFakeTimers();
    const callback = vi.fn();
    const { result, unmount } = renderHook(() => useSafeTimeout());

    act(() => {
      result.current(callback, 500);
    });
    unmount();
    act(() => {
      vi.advanceTimersByTime(600);
    });

    expect(callback).not.toHaveBeenCalled();
  });

  it('runs callbacks that fire before unmount', () => {
    vi.useFakeTimers();
    const callback = vi.fn();
    const { result } = renderHook(() => useSafeTimeout());

    act(() => {
      result.current(callback, 250);
      vi.advanceTimersByTime(300);
    });

    expect(callback).toHaveBeenCalledTimes(1);
  });
});
