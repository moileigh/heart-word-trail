import { act, renderHook } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { defaultProgress } from '../../data/stickers';
import { useProgressPreferences } from '../useProgressPreferences';

describe('useProgressPreferences', () => {
  it('toggles heart hints and sound using the latest progress state', () => {
    const { result } = renderHook(() => {
      const [progress, setProgress] = useState(defaultProgress('Ada'));
      return { progress, ...useProgressPreferences(setProgress) };
    });

    act(() => {
      result.current.toggleHeartHints();
    });
    expect(result.current.progress.showHeartHints).toBe(false);

    act(() => {
      result.current.toggleMuted();
    });
    expect(result.current.progress.muted).toBe(true);
  });
});
