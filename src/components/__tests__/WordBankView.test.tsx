import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { defaultProgress } from '../../data/stickers';
import { buildCustomWord, Word } from '../../data/words';
import { WordBankView } from '../WordBankView';

describe('WordBankView', () => {
  it('adds a custom word with a selected heart letter', async () => {
    const user = userEvent.setup();
    const onAddCustomWord = vi.fn();
    render(
      <WordBankView
        progress={defaultProgress('Ada')}
        onAddCustomWord={onAddCustomWord}
        onDeleteCustomWord={vi.fn()}
        onPracticeSet={vi.fn()}
        onResetWordBank={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: /add custom word/i }));
    await user.type(screen.getByLabelText(/word to practice/i), 'could');
    await user.type(screen.getByLabelText(/sentence/i), 'We could bake cookies.');
    await user.click(screen.getByRole('button', { name: 'o' }));
    await user.click(screen.getByRole('button', { name: /save word/i }));

    expect(onAddCustomWord).toHaveBeenCalledTimes(1);
    const created = onAddCustomWord.mock.calls[0][0] as Word;
    expect(created).toMatchObject({
      word: 'could',
      setId: 'custom',
      sentences: ['We could bake cookies.'],
    });
    expect(created.parts.filter((part) => part.isHeart).map((part) => part.text)).toEqual(['o']);
  });

  it('practices an unlocked level and confirms a word bank reset', async () => {
    const user = userEvent.setup();
    const onPracticeSet = vi.fn();
    const onResetWordBank = vi.fn();
    render(
      <WordBankView
        progress={defaultProgress('Ada')}
        onAddCustomWord={vi.fn()}
        onDeleteCustomWord={vi.fn()}
        onPracticeSet={onPracticeSet}
        onResetWordBank={onResetWordBank}
      />,
    );

    await user.click(screen.getByRole('button', { name: /level 1:/i }));
    await user.click(screen.getByRole('button', { name: /practice this level/i }));
    expect(onPracticeSet).toHaveBeenCalledWith('set-1');

    await user.click(screen.getByRole('button', { name: /reset word bank/i }));
    expect(onResetWordBank).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: /confirm reset/i }));
    expect(onResetWordBank).toHaveBeenCalledTimes(1);
  });

  it('shows custom words and lets the student remove one', async () => {
    const user = userEvent.setup();
    const custom = buildCustomWord('magic', 'We did magic!', [0, 4]);
    const onDeleteCustomWord = vi.fn();
    render(
      <WordBankView
        progress={{ ...defaultProgress('Ada'), customWords: [custom] }}
        onAddCustomWord={vi.fn()}
        onDeleteCustomWord={onDeleteCustomWord}
        onPracticeSet={vi.fn()}
        onResetWordBank={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: /custom \(1\)/i }));
    await user.click(screen.getByRole('button', { name: /magic/i }));
    await user.click(screen.getByRole('button', { name: /remove/i }));

    expect(onDeleteCustomWord).toHaveBeenCalledWith(custom.id);
  });

  it('shows partial 80% unlock progress on locked level tabs and cards', async () => {
    const user = userEvent.setup();
    const level1Words = (await import('../../data/words')).HEART_WORDS.filter(
      (w) => w.setId === 'set-1',
    );
    const wordsMastered = Object.fromEntries(
      level1Words.slice(0, 5).map((w) => [
        w.id,
        { attempts: 2, correct: 2, stars: 2, box: 2 },
      ]),
    );
    render(
      <WordBankView
        progress={{ ...defaultProgress('Ada'), wordsMastered }}
        onAddCustomWord={vi.fn()}
        onDeleteCustomWord={vi.fn()}
        onPracticeSet={vi.fn()}
        onResetWordBank={vi.fn()}
      />,
    );

    expect(screen.getByText(/11 of \d+ words unlocked/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /level 2:/i }));
    expect(screen.getByText(/level 2 joins your practice pool at 80% of level 1/i)).toBeInTheDocument();
    expect(screen.getAllByText(/5 \/ 8 ready at 2★/i).length).toBeGreaterThan(0);
  });
});
