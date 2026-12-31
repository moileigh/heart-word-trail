import { useState } from 'react';
import { ArrowLeft, Award, Heart, Lock, Printer, Sparkles } from 'lucide-react';
import { PlayerProgress, getGameCompletionStatus } from '../data/stickers';
import { WORD_SETS } from '../data/words';
import { StickerArt } from './StickerArt';
import { mascotOwlImg } from '../assets/images';

interface CertificateViewProps {
  progress: PlayerProgress;
  onBack: () => void;
}

export function CertificateView({ progress, onBack }: CertificateViewProps) {
  const [nameInput, setNameInput] = useState(progress.username);
  const completion = getGameCompletionStatus(progress);
  const recipientName = nameInput.trim() || 'Super Reader';
  const todayLabel = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  if (!completion.complete) {
    return (
      <div className="max-w-2xl mx-auto flex flex-col gap-6 animate-slide-up">
        <button
          type="button"
          onClick={onBack}
          className="self-start inline-flex items-center gap-2 text-sm font-semibold text-ink-muted hover:text-ink transition-colors cursor-pointer"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <section className="rounded-3xl border border-dashed border-amber/60 bg-surface p-8 sm:p-10 text-center flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-soft text-amber flex items-center justify-center">
            <Lock size={30} />
          </div>
          <h1 className="font-display text-3xl font-bold text-ink">
            Certificate Locked
          </h1>
          <p className="text-ink-muted max-w-md leading-relaxed">
            Master every built-in Heart Word at 5★ and collect every sticker in the album to unlock your printable certificate.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-6 text-sm font-semibold text-ink tabular-nums">
            <span>
              {completion.wordsMastered} / {completion.wordsTotal} words at 5★
            </span>
            <span aria-hidden="true" className="text-ink-muted/40">·</span>
            <span>
              {completion.stickersCollected} / {completion.stickersTotal} stickers earned
            </span>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      {/* Screen-only action bar */}
      <div className="print:hidden rounded-2xl border border-line bg-surface p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 flex-1 min-w-[240px]">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-line bg-canvas text-sm font-display font-semibold text-ink hover:bg-well transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <label className="flex items-center gap-2.5 text-sm font-medium text-ink-muted flex-1 min-w-[220px] max-w-sm">
            <span className="whitespace-nowrap shrink-0">Name on certificate</span>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Super Reader"
              maxLength={48}
              className="w-full rounded-xl border border-line bg-canvas px-3 py-1.5 text-sm font-semibold text-ink focus:outline-none focus:border-teal focus:ring-2 focus:ring-teal/20"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark transition-colors wood-tile-teal whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Printer size={17} />
          Print Certificate
        </button>
      </div>

      {/* Printable Certificate Sheet */}
      <section
        aria-label="Printable Certificate of Mastery"
        className="certificate-sheet relative mx-auto w-full max-w-[960px] rounded-3xl border-[6px] border-teal bg-[#FFFDF8] p-4 sm:p-6 shadow-md print:shadow-none print:rounded-2xl"
      >
        <div className="relative rounded-2xl border-2 border-dashed border-amber/70 bg-gradient-to-b from-[#FFFFFF] via-[#FFFDF7] to-[#F4F9F7] px-6 py-8 sm:px-12 sm:py-10 print:px-10 print:py-7 flex flex-col items-center text-center gap-5 print:gap-4">
          {/* Corner accents */}
          <Heart
            aria-hidden="true"
            size={20}
            className="hidden sm:block print:block absolute top-4 left-4 text-heart/55 fill-heart/30"
          />
          <Sparkles
            aria-hidden="true"
            size={20}
            className="hidden sm:block print:block absolute top-4 right-4 text-amber/70"
          />
          <Sparkles
            aria-hidden="true"
            size={20}
            className="hidden sm:block print:block absolute bottom-4 left-4 text-amber/70"
          />
          <Heart
            aria-hidden="true"
            size={20}
            className="hidden sm:block print:block absolute bottom-4 right-4 text-heart/55 fill-heart/30"
          />

          {/* Header emblem row */}
          <div className="flex items-center justify-center gap-4 sm:gap-6">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden border-2 border-teal/35 bg-canvas shrink-0">
              <img
                src={mascotOwlImg}
                alt="Heart Word Trail owl mascot"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex flex-col items-center">
              <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-amber">
                <Award size={15} />
                <span>Heart Word Trail</span>
              </div>
              <p className="text-xs sm:text-sm text-ink-muted font-medium">
                Official Reading &amp; Spelling Achievement
              </p>
            </div>

            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 border-amber/50 bg-[#FFF9E8] flex items-center justify-center shrink-0">
              <StickerArt id="shiny-all-words" className="w-12 h-12 sm:w-14 sm:h-14" />
            </div>
          </div>

          {/* Title & recipient */}
          <div className="flex flex-col items-center gap-2 print:gap-1.5">
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-ink">
              Certificate of Mastery
            </h1>
            <p className="text-sm sm:text-base text-ink-muted mt-1">
              This award is proudly presented to
            </p>
            <div className="mt-1 px-8 pb-1.5 border-b-2 border-amber/80 min-w-[260px] max-w-full">
              <p
                data-testid="certificate-recipient"
                className="font-display text-3xl sm:text-5xl font-bold text-teal leading-tight break-words"
              >
                {recipientName}
              </p>
            </div>
          </div>

          {/* Achievement message */}
          <p className="max-w-2xl text-base sm:text-lg text-ink leading-relaxed">
            for mastering all{' '}
            <strong className="font-bold text-ink">{completion.wordsTotal} Heart Words</strong>{' '}
            at 5★ and collecting all{' '}
            <strong className="font-bold text-ink">{completion.stickersTotal} stickers</strong>{' '}
            across every level of the trail!
          </p>

          {/* Compact stats strip */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-y border-line/90 py-3 px-4 w-full max-w-2xl text-sm font-semibold text-ink tabular-nums">
            <span className="text-teal">
              {completion.wordsTotal} Words at 5★
            </span>
            <span aria-hidden="true" className="text-ink-muted/35">·</span>
            <span className="text-amber">
              {completion.stickersTotal} Stickers Earned
            </span>
            <span aria-hidden="true" className="text-ink-muted/35">·</span>
            <span className="text-ink">
              {WORD_SETS.length} Levels Mastered
            </span>
            <span aria-hidden="true" className="text-ink-muted/35">·</span>
            <span className="text-heart">
              Best Streak {progress.bestStreak}
            </span>
          </div>

          {/* All 10 Shiny Level Stars row */}
          <div className="flex flex-col items-center gap-2 w-full">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Level Stars Earned
            </span>
            <div className="grid grid-cols-5 sm:grid-cols-10 print:grid-cols-10 gap-2 sm:gap-2.5 w-full max-w-2xl">
              {WORD_SETS.map((set, index) => (
                <div
                  key={set.id}
                  title={set.title}
                  className="flex flex-col items-center gap-0.5 rounded-xl border border-amber/40 bg-[#FFFBF0] py-1.5 px-1"
                >
                  <StickerArt
                    id={`shiny-level-${set.id}`}
                    className="w-8 h-8 sm:w-9 sm:h-9 print:w-8 print:h-8"
                  />
                  <span className="text-[10px] font-bold text-ink-muted tabular-nums">
                    L{index + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Date & signature line */}
          <div className="mt-2 pt-3 w-full max-w-2xl grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-8 sm:gap-12 text-left">
            <div className="flex flex-col gap-1">
              <span className="border-b border-ink/45 pb-1 text-base font-semibold text-ink">
                {todayLabel}
              </span>
              <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                Date Earned
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="border-b border-ink/45 pb-1 text-base text-transparent select-none">
                Signature
              </span>
              <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                Parent / Teacher Signature
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
