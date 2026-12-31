import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { HEART_WORDS } from '../../data/words';
import type { Word } from '../../data/words';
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
    expect(screen.getByRole('status')).toHaveTextContent(/That bubble says/);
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

  it('handles regular words with no heart parts via No Tricky Hearts!', async () => {
    const user = userEvent.setup();
    const regularWord = HEART_WORDS.find((w) => w.parts.every((p) => !p.isHeart))!;
    const onResult = vi.fn();
    const onNext = vi.fn();
    render(
      <HeartDetectiveGame
        word={regularWord}
        pool={pool}
        muted
        showHeartHints
        onResult={onResult}
        onNext={onNext}
        nextLabel="Next Word"
      />,
    );

    expect(screen.queryByText(/find 0/i)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: regularWord.parts[0].text }));
    expect(
      screen.getByText(`"${regularWord.parts[0].text}" makes its normal sound!`),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /no tricky hearts!/i }));
    expect(onResult).toHaveBeenCalledWith(regularWord, true, expect.any(Number), expect.any(Number));
    expect(screen.getByText('Every Sound Plays Fair!')).toBeInTheDocument();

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

  it('does not offer a same-group word such as was for is', () => {
    const isWord = HEART_WORDS.find((candidate) => candidate.id === 'is')!;
    render(
      <SentenceBridgeGame
        word={isWord}
        pool={HEART_WORDS}
        muted
        showHeartHints
        onResult={vi.fn()}
        onNext={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'is' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'was' })).not.toBeInTheDocument();
  });

  it('renders safely with legacy custom words missing distractor groups', () => {
    const legacyCustom = {
      id: 'custom-magic',
      word: 'magic',
      setId: 'custom',
      parts: [{ text: 'magic', isHeart: true, note: 'tricky part' }],
      sentences: ['We did magic!'],
      tip: 'Practice this tricky part by heart!',
      distractorGroups: undefined,
    } as unknown as Word;

    render(
      <SentenceBridgeGame
        word={legacyCustom}
        pool={[legacyCustom, ...HEART_WORDS]}
        muted
        showHeartHints
        onResult={vi.fn()}
        onNext={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'magic' })).toBeInTheDocument();
  });

  it('uses non-calendar distractors for calendar words even with a calendar-only pool', () => {
    const calendarWords = HEART_WORDS.filter((candidate) => candidate.setId === 'set-10');
    const monday = calendarWords.find((candidate) => candidate.id === 'monday')!;
    render(
      <SentenceBridgeGame
        word={monday}
        pool={calendarWords}
        muted
        showHeartHints
        onResult={vi.fn()}
        onNext={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Monday' })).toBeInTheDocument();
    for (const other of calendarWords) {
      if (other.id === monday.id) continue;
      expect(screen.queryByRole('button', { name: other.word })).not.toBeInTheDocument();
    }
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
