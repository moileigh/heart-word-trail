import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  MASTERY_STARS,
  PlayerProgress,
  buildCustomWord,
  decodeSaveCode,
  defaultProgress,
  encodeSaveCode,
} from '../../data/stickers';
import { HEART_WORDS } from '../../data/words';
import { PlayerCodeModal } from '../PlayerCodeModal';

function masteredProgress(name: string, masteredWords: number): PlayerProgress {
  return {
    ...defaultProgress(name),
    roundsCompleted: 30,
    wordsMastered: Object.fromEntries(
      HEART_WORDS.slice(0, masteredWords).map((word) => [
        word.id,
        {
          attempts: MASTERY_STARS,
          correct: MASTERY_STARS,
          stars: MASTERY_STARS,
          box: MASTERY_STARS,
          lastSeenRound: 0,
          dueAfterRound: 0,
        },
      ]),
    ),
  };
}

function renderModal(progress: PlayerProgress, onLoadProgress = vi.fn()) {
  render(
    <PlayerCodeModal
      progress={progress}
      onClose={vi.fn()}
      onUpdateUsername={vi.fn()}
      onLoadProgress={onLoadProgress}
      onNewStudent={vi.fn()}
    />,
  );
  return { onLoadProgress };
}

describe('PlayerCodeModal', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('shows the compact 3-word code for small profiles', () => {
    const progress = defaultProgress('Ada');
    const code = encodeSaveCode(progress);
    renderModal(progress);

    expect(screen.getByRole('heading', { name: /student name & save code/i })).toBeInTheDocument();
    expect(screen.getByText('Your 3-word save code')).toBeInTheDocument();
    for (const word of code.split('-')) {
      expect(screen.getAllByText(word).length).toBeGreaterThan(0);
    }
    expect(screen.getByRole('button', { name: /copy code/i })).toBeInTheDocument();
  });

  it('remembers a same-device snapshot when opened', () => {
    const custom = buildCustomWord('magic', 'We did magic!', [0, 4]);
    const progress = { ...defaultProgress('Ada'), customWords: [custom] };
    const code = encodeSaveCode(progress);

    expect(window.localStorage.getItem('heart-word-trail-wordcodes-v1')).toBeNull();
    renderModal(progress);

    expect(decodeSaveCode(code)!.customWords).toEqual([custom]);
  });

  it('shows a 4-word code when progress outgrows the 3-word format', () => {
    const progress = masteredProgress('Ada', 30);
    const code = encodeSaveCode(progress);
    const words = code.split('-');
    expect(words).toHaveLength(4);

    renderModal(progress);

    expect(screen.getByText('Your 4-word save code')).toBeInTheDocument();
    for (const word of words) {
      expect(screen.getAllByText(word).length).toBeGreaterThan(0);
    }
    expect(screen.getByPlaceholderText('e.g. lamp pond gift')).toBeInTheDocument();
  });

  it('shows a 5-word code for very large profiles', () => {
    const progress = { ...masteredProgress('Ada', 30), roundsCompleted: 70 };
    const code = encodeSaveCode(progress);
    const words = code.split('-');
    expect(words).toHaveLength(5);

    renderModal(progress);

    expect(screen.getByText('Your 5-word save code')).toBeInTheDocument();
    for (const word of words) {
      expect(screen.getAllByText(word).length).toBeGreaterThan(0);
    }
  });

  it('loads progress from a manually retyped 4-word save code', async () => {
    const user = userEvent.setup();
    const current = defaultProgress('Ada');
    const incoming = masteredProgress('Mina', 30);
    const code = encodeSaveCode(incoming);
    // Simulate retyping the written words on another device: no local snapshot.
    window.localStorage.clear();
    const { onLoadProgress } = renderModal(current);

    fireEvent.change(screen.getByPlaceholderText('e.g. lamp pond gift'), {
      target: { value: code },
    });
    await user.click(screen.getByRole('button', { name: 'Refresh Profile' }));

    expect(onLoadProgress).toHaveBeenCalledTimes(1);
    const loaded = onLoadProgress.mock.calls[0][0] as PlayerProgress;
    expect(loaded.username).toBe('Ada');
    expect(loaded).not.toHaveProperty('totalStars');
    expect(loaded.roundsCompleted).toBe(incoming.roundsCompleted);
    expect(
      Object.values(loaded.wordsMastered).filter((word) => word.stars >= MASTERY_STARS),
    ).toHaveLength(30);
    expect(screen.getByText(/Refreshed "Ada" \(30 words mastered/)).toBeInTheDocument();
  });

  it('shows an error for an invalid save code', async () => {
    const user = userEvent.setup();
    const { onLoadProgress } = renderModal(defaultProgress('Ada'));

    await user.type(screen.getByPlaceholderText('e.g. lamp pond gift'), 'not a real code');
    await user.click(screen.getByRole('button', { name: 'Refresh Profile' }));

    expect(onLoadProgress).not.toHaveBeenCalled();
    expect(screen.getByText(/looks incomplete or has a typo/i)).toBeInTheDocument();
  });
});
