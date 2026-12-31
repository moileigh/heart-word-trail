import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ActivityHeader } from '../ActivityHeader';
import { AppHeader } from '../AppHeader';
import { HeartWordDisplay } from '../HeartWordDisplay';
import { OfflineIndicator } from '../OfflineIndicator';
import { RoundSummaryView } from '../RoundSummaryView';
import { STICKERS } from '../../data/stickers';
import { HEART_WORDS, Word } from '../../data/words';

const sampleWord: Word = {
  id: 'the',
  word: 'the',
  setId: 'set-1',
  parts: [
    { text: 'th', isHeart: false },
    { text: 'e', isHeart: true, note: 'says the vowel sound in up' },
  ],
  sentences: ['The cat sat.'],
  tip: 'Remember the tricky e.',
  distractorGroups: ['nominal'],
};

describe('AppHeader', () => {
  it('marks the active nav item and notifies navigation callbacks', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    const onStartRound = vi.fn();
    const onExit = vi.fn();
    render(
      <AppHeader
        view="home"
        isInActivity={false}
        pendingStickerCount={0}
        onNavigate={onNavigate}
        onStartRound={onStartRound}
        onExit={onExit}
      />,
    );

    const primary = screen.getByRole('navigation', { name: 'Primary' });
    expect(within(primary).getByRole('button', { name: 'Play' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await user.click(within(primary).getByRole('button', { name: 'Word Bank' }));
    expect(onNavigate).toHaveBeenCalledWith('words');

    await user.click(screen.getByRole('button', { name: 'Start Round' }));
    expect(onStartRound).toHaveBeenCalledTimes(1);
    expect(onExit).not.toHaveBeenCalled();
  });

  it('shows pending sticker count and switches to Exit while in an activity', async () => {
    const user = userEvent.setup();
    const onExit = vi.fn();
    const onStartRound = vi.fn();
    render(
      <AppHeader
        view="playing"
        isInActivity
        pendingStickerCount={2}
        onNavigate={vi.fn()}
        onStartRound={onStartRound}
        onExit={onExit}
      />,
    );

    const primary = screen.getByRole('navigation', { name: 'Primary' });
    expect(within(primary).getByRole('button', { name: 'Stickers (2)' })).toBeInTheDocument();
    expect(within(primary).getByRole('button', { name: 'Play' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.queryByRole('button', { name: 'Start Round' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Exit' }));
    expect(onExit).toHaveBeenCalledTimes(1);
    expect(onStartRound).not.toHaveBeenCalled();
  });
});

describe('ActivityHeader', () => {
  it('shows activity stats and toggles hints and sound', async () => {
    const user = userEvent.setup();
    const onToggleHints = vi.fn();
    const onToggleMuted = vi.fn();
    const { rerender } = render(
      <ActivityHeader
        title="Bubble Pop"
        subtitle="Early Trail · Word 1 of 6"
        stars={12}
        streak={4}
        muted={false}
        showHeartHints
        onToggleHints={onToggleHints}
        onToggleMuted={onToggleMuted}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Bubble Pop' })).toBeInTheDocument();
    expect(screen.getByText('Early Trail · Word 1 of 6')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('Streak 4')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Owl guide' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /hints/i }));
    await user.click(screen.getByRole('button', { name: 'Mute sound' }));
    expect(onToggleHints).toHaveBeenCalledTimes(1);
    expect(onToggleMuted).toHaveBeenCalledTimes(1);

    rerender(
      <ActivityHeader
        title="Bubble Pop"
        subtitle="Early Trail · Word 1 of 6"
        stars={12}
        muted
        showHeartHints={false}
        onToggleHints={onToggleHints}
        onToggleMuted={onToggleMuted}
      />,
    );
    expect(screen.getByRole('button', { name: 'Unmute sound' })).toBeInTheDocument();
    expect(screen.queryByText(/Streak/)).not.toBeInTheDocument();
  });
});

describe('RoundSummaryView', () => {
  it('renders round stats and wires all actions', async () => {
    const user = userEvent.setup();
    const onRevealSticker = vi.fn();
    const onPrimaryAction = vi.fn();
    const onOpenStickers = vi.fn();
    const onBackHome = vi.fn();
    const stickerId = STICKERS[0].id;
    render(
      <RoundSummaryView
        eyebrow="All 7 Stages Complete!"
        title="Full Round Complete!"
        stats={[
          { label: 'Mastery Stars', value: '+7', tone: 'amber' },
          { label: 'Test Correct', value: '3/5', tone: 'teal' },
          { label: 'Best Streak', value: '4', tone: 'heart' },
        ]}
        pendingStickerIds={[stickerId]}
        onRevealSticker={onRevealSticker}
        primaryLabel="Play Another Round"
        onPrimaryAction={onPrimaryAction}
        onOpenStickers={onOpenStickers}
        onBackHome={onBackHome}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Full Round Complete!' })).toBeInTheDocument();
    expect(screen.getByText('+7')).toBeInTheDocument();
    expect(screen.getByText('Mastery Stars')).toBeInTheDocument();
    expect(screen.getByText('3/5')).toBeInTheDocument();
    expect(screen.getByText('Test Correct')).toBeInTheDocument();
    expect(screen.getByText('Best Streak')).toBeInTheDocument();
    expect(screen.getByText('You earned a sticker!')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /tap to reveal/i }));
    expect(onRevealSticker).toHaveBeenCalledWith(stickerId, expect.any(Number), expect.any(Number));

    await user.click(screen.getByRole('button', { name: /play another round/i }));
    await user.click(screen.getByRole('button', { name: 'Sticker Album' }));
    await user.click(screen.getByRole('button', { name: 'Back Home' }));
    expect(onPrimaryAction).toHaveBeenCalledTimes(1);
    expect(onOpenStickers).toHaveBeenCalledTimes(1);
    expect(onBackHome).toHaveBeenCalledTimes(1);
  });

  it('hides the sticker panel when nothing is pending', () => {
    render(
      <RoundSummaryView
        eyebrow="Bubble Pop · Practice Complete"
        title="Wonderful work!"
        stats={[
          { label: 'First Try', value: '1/2', tone: 'teal' },
          { label: 'Words Practiced', value: '2', tone: 'heart' },
        ]}
        pendingStickerIds={[]}
        onRevealSticker={vi.fn()}
        primaryLabel="Play Again"
        onPrimaryAction={vi.fn()}
        onOpenStickers={vi.fn()}
        onBackHome={vi.fn()}
      />,
    );
    expect(screen.queryByText(/You earned a sticker/)).not.toBeInTheDocument();
    expect(screen.queryByText('Mastery Stars')).not.toBeInTheDocument();
    expect(screen.getByText('Words Practiced')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /play again/i })).toBeInTheDocument();
  });
});

describe('HeartWordDisplay', () => {
  it('renders word parts and shows notes only for visible heart parts', () => {
    const { rerender } = render(<HeartWordDisplay word={sampleWord} showNotes />);
    expect(screen.getByText('th')).toBeInTheDocument();
    expect(screen.getAllByText('e').length).toBeGreaterThan(0);
    expect(screen.getByText('says the vowel sound in up')).toBeInTheDocument();
    expect(screen.getByLabelText('tricky heart sound')).toBeInTheDocument();

    rerender(<HeartWordDisplay word={sampleWord} showNotes hideHearts />);
    expect(screen.queryByLabelText('tricky heart sound')).not.toBeInTheDocument();
    expect(screen.queryByText('says the vowel sound in up')).not.toBeInTheDocument();
  });

  it('uses a denser tile layout for long words and keeps notes separate from the tiles', () => {
    const longWord = HEART_WORDS.find((word) => word.id === 'wednesday')!;
    render(<HeartWordDisplay word={longWord} size="lg" showNotes />);

    expect(screen.getByText('W')).toBeInTheDocument();
    expect(screen.getAllByText('ay').length).toBeGreaterThan(0);
    expect(screen.getByText('says the sound at the start of zoo')).toBeInTheDocument();
    const root = screen.getByText('W').closest('[data-density]');
    expect(root).toHaveAttribute('data-density', 'dense');
  });
});

describe('OfflineIndicator', () => {
  it('shows a status only while offline', () => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    render(<OfflineIndicator />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
    fireEvent(window, new Event('offline'));
    expect(screen.getByRole('status')).toHaveTextContent(/offline mode/i);

    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    fireEvent(window, new Event('online'));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
