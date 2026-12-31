import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CertificateView } from '../CertificateView';
import { StickerBookView } from '../StickerBookView';
import { HomeView } from '../../views/HomeView';
import {
  MASTERY_STARS,
  PlayerProgress,
  STICKERS,
  defaultProgress,
} from '../../data/stickers';
import { HEART_WORDS, WORD_SETS } from '../../data/words';

function completedProgress(username = 'Maya'): PlayerProgress {
  return {
    ...defaultProgress(username),
    bestStreak: 42,
    wordsMastered: Object.fromEntries(
      HEART_WORDS.map((word) => [
        word.id,
        { attempts: MASTERY_STARS, correct: MASTERY_STARS, stars: MASTERY_STARS, box: 5 },
      ]),
    ),
    unlockedStickers: STICKERS.map((s) => s.id),
  };
}

describe('CertificateView', () => {
  it('shows a locked card with progress when the game is not complete yet', async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    render(<CertificateView progress={defaultProgress('Maya')} onBack={onBack} />);

    expect(screen.getByText('Certificate Locked')).toBeInTheDocument();
    expect(screen.getByText(`0 / ${HEART_WORDS.length} words at 5★`)).toBeInTheDocument();
    expect(screen.getByText(`0 / ${STICKERS.length} stickers earned`)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /print certificate/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /back/i }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('renders recipient, counts, all level stars, edits name, and calls window.print()', async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});

    try {
      render(<CertificateView progress={completedProgress('Maya')} onBack={onBack} />);

      expect(screen.getByRole('heading', { name: 'Certificate of Mastery' })).toBeInTheDocument();
      expect(screen.getByTestId('certificate-recipient')).toHaveTextContent('Maya');
      expect(screen.getByText(`${HEART_WORDS.length} Words at 5★`)).toBeInTheDocument();
      expect(screen.getByText(`${STICKERS.length} Stickers Earned`)).toBeInTheDocument();
      expect(screen.getByText(`${WORD_SETS.length} Levels Mastered`)).toBeInTheDocument();
      expect(screen.getByText('Best Streak 42')).toBeInTheDocument();
      expect(screen.getByText(`L${WORD_SETS.length}`)).toBeInTheDocument();

      const input = screen.getByLabelText(/name on certificate/i);
      await user.clear(input);
      expect(screen.getByTestId('certificate-recipient')).toHaveTextContent('Super Reader');

      await user.type(input, 'Maya Lin');
      expect(screen.getByTestId('certificate-recipient')).toHaveTextContent('Maya Lin');

      await user.click(screen.getByRole('button', { name: /print certificate/i }));
      expect(printSpy).toHaveBeenCalledTimes(1);

      await user.click(screen.getByRole('button', { name: /back/i }));
      expect(onBack).toHaveBeenCalledTimes(1);
    } finally {
      printSpy.mockRestore();
    }
  });
});

describe('certificate entry points', () => {
  it('shows certificate button in StickerBookView only when complete', async () => {
    const user = userEvent.setup();
    const onOpenCertificate = vi.fn();

    const { rerender } = render(
      <StickerBookView
        progress={defaultProgress('Maya')}
        onResetProgress={vi.fn()}
        onRevealSticker={vi.fn()}
        onOpenCertificate={onOpenCertificate}
      />,
    );

    expect(
      screen.queryByRole('button', { name: /view & print certificate/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/printable certificate unlocks/i)).toBeInTheDocument();

    rerender(
      <StickerBookView
        progress={completedProgress('Maya')}
        onResetProgress={vi.fn()}
        onRevealSticker={vi.fn()}
        onOpenCertificate={onOpenCertificate}
      />,
    );

    await user.click(screen.getByRole('button', { name: /view & print certificate/i }));
    expect(onOpenCertificate).toHaveBeenCalledTimes(1);
  });

  it('shows certificate banner on HomeView only when complete', async () => {
    const user = userEvent.setup();
    const onOpenCertificate = vi.fn();
    const baseProps = {
      allWords: HEART_WORDS,
      activeRound: null,
      curRoundStageIdx: 0,
      onStartFullRound: vi.fn(),
      onOpenStickers: vi.fn(),
      onOpenCertificate,
      onResumeFullRound: vi.fn(),
      onClearActiveRound: vi.fn(),
      onSwitchStudent: vi.fn(),
      onOpenSaveCode: vi.fn(),
      onToggleHeartHints: vi.fn(),
      onToggleMuted: vi.fn(),
      onStartGame: vi.fn(),
    };

    const { rerender } = render(
      <HomeView {...baseProps} progress={defaultProgress('Maya')} masteredCount={0} />,
    );
    expect(screen.queryByRole('button', { name: /print certificate/i })).not.toBeInTheDocument();

    rerender(
      <HomeView
        {...baseProps}
        progress={completedProgress('Maya')}
        masteredCount={HEART_WORDS.length}
      />,
    );
    await user.click(screen.getByRole('button', { name: /print certificate/i }));
    expect(onOpenCertificate).toHaveBeenCalledTimes(1);
  });
});
