import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { HEART_WORDS } from '../../data/words';
import { defaultProgress, PlayerProgress } from '../../data/stickers';
import { QuickCheckGame } from '../QuickCheckGame';
import { TestSpellingCheck } from '../TestSpellingCheck';

const theWord = HEART_WORDS.find((word) => word.word === 'the')!;

describe('QuickCheckGame', () => {
  it('uses the no-Peek spelling check for 4★ words', () => {
    const progress: PlayerProgress = {
      ...defaultProgress('Ada'),
      wordsMastered: {
        [theWord.id]: {
          attempts: 4,
          correct: 4,
          stars: 4,
          box: 4,
          lastSeenRound: 0,
          dueAfterRound: 0,
        },
      },
    };

    render(
      <QuickCheckGame
        words={[theWord]}
        allPool={HEART_WORDS}
        setTitle="Early Trail"
        muted
        wordsMastered={progress.wordsMastered}
        onComplete={vi.fn()}
        onExit={vi.fn()}
      />,
    );

    expect(screen.getByText('Spelling Check')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /peek/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/not sure yet/i)).not.toBeInTheDocument();
  });
});

describe('TestSpellingCheck', () => {
  it('reports a correct no-Peek spelling', async () => {
    const user = userEvent.setup();
    const onResult = vi.fn();
    render(<TestSpellingCheck word={theWord} muted onResult={onResult} />);

    await user.keyboard(theWord.word);

    expect(onResult).toHaveBeenCalledWith(true);
    expect(screen.getByText(`You spelled "${theWord.word}"!`)).toBeInTheDocument();
  });

  it('reports a misspelling without advancing mastery', async () => {
    const user = userEvent.setup();
    const onResult = vi.fn();
    render(<TestSpellingCheck word={theWord} muted onResult={onResult} />);

    await user.keyboard('het');

    expect(onResult).toHaveBeenCalledWith(false);
  });
});
