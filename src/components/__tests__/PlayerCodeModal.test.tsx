import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  MASTERY_STARS,
  PlayerProgress,
  defaultProgress,
  encodeSaveCode,
} from '../../data/stickers';
import { HEART_WORDS } from '../../data/words';
import { PlayerCodeModal } from '../PlayerCodeModal';

function masteredProgress(name: string, masteredWords: number): PlayerProgress {
  return {
    ...defaultProgress(name),
    totalStars: 1800,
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

  it('shows a full HWT2 code when progress outgrows the 3-word format', () => {
    const progress = masteredProgress('Ada', 30);
    const code = encodeSaveCode(progress);
    expect(code.startsWith('HWT2-')).toBe(true);

    renderModal(progress);

    expect(screen.getByText('Your full save code')).toBeInTheDocument();
    const codeElement = screen.getByText(code);
    expect(codeElement.tagName).toBe('CODE');
    expect(screen.getByPlaceholderText(/lamp pond gift or HWT2/i)).toBeInTheDocument();
  });

  it('loads progress from a pasted full save code', async () => {
    const user = userEvent.setup();
    const current = defaultProgress('Ada');
    const incoming = masteredProgress('Mina', 30);
    const code = encodeSaveCode(incoming);
    const { onLoadProgress } = renderModal(current);

    fireEvent.change(screen.getByPlaceholderText(/lamp pond gift or HWT2/i), {
      target: { value: code },
    });
    await user.click(screen.getByRole('button', { name: 'Refresh Profile' }));

    expect(onLoadProgress).toHaveBeenCalledTimes(1);
    const loaded = onLoadProgress.mock.calls[0][0] as PlayerProgress;
    expect(loaded.username).toBe('Mina');
    expect(loaded.totalStars).toBe(incoming.totalStars);
    expect(
      Object.values(loaded.wordsMastered).filter((word) => word.stars >= MASTERY_STARS),
    ).toHaveLength(30);
    expect(screen.getByText(/Refreshed "Mina"/)).toBeInTheDocument();
  });

  it('shows an error for an invalid save code', async () => {
    const user = userEvent.setup();
    const { onLoadProgress } = renderModal(defaultProgress('Ada'));

    await user.type(screen.getByPlaceholderText(/lamp pond gift or HWT2/i), 'not a real code');
    await user.click(screen.getByRole('button', { name: 'Refresh Profile' }));

    expect(onLoadProgress).not.toHaveBeenCalled();
    expect(screen.getByText(/looks incomplete or has a typo/i)).toBeInTheDocument();
  });
});
