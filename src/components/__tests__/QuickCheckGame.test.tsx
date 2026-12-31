import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { HEART_WORDS } from '../../data/words';
import { QuickCheckGame } from '../QuickCheckGame';
import { TestSpellingCheck } from '../TestSpellingCheck';

const theWord = HEART_WORDS.find((word) => word.word === 'the')!;

describe('QuickCheckGame', () => {
  it('uses easy multiple-choice recognition instead of spelling in the Test stage', () => {
    render(
      <QuickCheckGame
        words={[theWord]}
        allPool={HEART_WORDS}
        setTitle="Early Trail"
        muted
        onComplete={vi.fn()}
        onExit={vi.fn()}
      />,
    );

    expect(screen.queryByText('Spelling Check')).not.toBeInTheDocument();
    expect(screen.getAllByTestId('test-choice')).toHaveLength(4);
    expect(screen.getByText(/not sure yet/i)).toBeInTheDocument();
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
