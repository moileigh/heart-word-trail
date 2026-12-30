import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { HEART_WORDS } from '../../data/words';
import { BubblePopGame } from '../games/BubblePopGame';
import { HeartDetectiveGame } from '../games/HeartDetectiveGame';
import { SentenceBridgeGame } from '../games/SentenceBridgeGame';
import { TileBuilderGame } from '../games/TileBuilderGame';

const word = HEART_WORDS.find((w) => w.parts.filter((p) => p.isHeart).length === 1)!;
const pool = HEART_WORDS;

describe('BubblePopGame', () => {
  it('pops the matching bubble, reports the result, and advances', async () => {
    const user = userEvent.setup();
    const onResult = vi.fn();
    const onNext = vi.fn();
    render(
      <BubblePopGame
        word={word}
        pool={pool}
        muted
        showHeartHints
        onResult={onResult}
        onNext={onNext}
        nextLabel="Next Game"
      />,
    );

    await user.click(screen.getByRole('button', { name: word.word }));

    expect(onResult).toHaveBeenCalledWith(word, true, expect.any(Number), expect.any(Number));
    expect(screen.getByText('Great reading!')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /next game/i }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('marks firstTry false after a wrong bubble', async () => {
    const user = userEvent.setup();
    const onResult = vi.fn();
    render(
      <BubblePopGame
        word={word}
        pool={pool}
        muted
        showHeartHints={false}
        onResult={onResult}
        onNext={vi.fn()}
      />,
    );

    const optionButtons = screen
      .getAllByRole('button')
      .filter((button) => pool.some((w) => w.word === button.textContent?.trim()));
    const wrong = optionButtons.find((button) => button.textContent?.trim() !== word.word)!;
    await user.click(wrong);
    await user.click(screen.getByRole('button', { name: word.word }));

    expect(onResult).toHaveBeenCalledWith(word, false, expect.any(Number), expect.any(Number));
  });
});

describe('HeartDetectiveGame', () => {
  it('stamps heart parts and advances after solving', async () => {
    const user = userEvent.setup();
    const onResult = vi.fn();
    const onNext = vi.fn();
    render(
      <HeartDetectiveGame
        word={word}
        pool={pool}
        muted
        showHeartHints
        onResult={onResult}
        onNext={onNext}
        nextLabel="Next Word"
      />,
    );

    const heartPart = word.parts.find((p) => p.isHeart)!;
    const plainPart = word.parts.find((p) => !p.isHeart)!;

    await user.click(screen.getByRole('button', { name: plainPart.text }));
    await user.click(screen.getByRole('button', { name: heartPart.text }));

    expect(onResult).toHaveBeenCalledWith(word, false, expect.any(Number), expect.any(Number));
    expect(screen.getByText('Heart Word Mapped!')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /next word/i }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });
});

describe('SentenceBridgeGame', () => {
  it('completes the sentence with the right word and advances', async () => {
    const user = userEvent.setup();
    const onResult = vi.fn();
    const onNext = vi.fn();
    render(
      <SentenceBridgeGame
        word={word}
        pool={pool}
        muted
        showHeartHints
        onResult={onResult}
        onNext={onNext}
      />,
    );

    await user.click(screen.getByRole('button', { name: word.word }));

    expect(onResult).toHaveBeenCalledWith(word, true, expect.any(Number), expect.any(Number));
    expect(screen.getByText('Wonderful sentence reading!')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /next word/i }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });
});

describe('TileBuilderGame', () => {
  it('accepts keyboard spelling and advances', async () => {
    const user = userEvent.setup();
    const onResult = vi.fn();
    const onNext = vi.fn();
    render(
      <TileBuilderGame
        word={word}
        pool={pool}
        muted
        showHeartHints
        onResult={onResult}
        onNext={onNext}
        nextLabel="Next Word"
      />,
    );

    await user.keyboard(word.word);

    expect(onResult).toHaveBeenCalledWith(word, true, 0.5, 0.45);
    expect(screen.getByText('Spelled perfectly!')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /next word/i }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });
});
