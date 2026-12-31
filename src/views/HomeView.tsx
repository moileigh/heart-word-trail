import { ArrowRight, Award, Gift, Heart, KeyRound, User, Volume2, VolumeX } from 'lucide-react';
import {
  STICKERS,
  PlayerProgress,
  ActiveFullRound,
  MiniGameId,
  getGameCompletionStatus,
} from '../data/stickers';
import { Word } from '../data/words';
import { FULL_ROUND_STAGES, MINI_GAMES } from '../gameConfig';
import { heroWordTrailImg, mascotOwlImg } from '../assets/images';

interface HomeViewProps {
  progress: PlayerProgress;
  allWords: Word[];
  masteredCount: number;
  activeRound: ActiveFullRound | null;
  curRoundStageIdx: number;
  onStartFullRound: () => void;
  onOpenStickers: () => void;
  onOpenCertificate?: () => void;
  onResumeFullRound: () => void;
  onClearActiveRound: () => void;
  onSwitchStudent: () => void;
  onOpenSaveCode: () => void;
  onToggleHeartHints: () => void;
  onToggleMuted: () => void;
  onStartGame: (gameId: MiniGameId) => void;
}

export function HomeView({
  progress,
  allWords,
  masteredCount,
  activeRound,
  curRoundStageIdx,
  onStartFullRound,
  onOpenStickers,
  onOpenCertificate,
  onResumeFullRound,
  onClearActiveRound,
  onSwitchStudent,
  onOpenSaveCode,
  onToggleHeartHints,
  onToggleMuted,
  onStartGame,
}: HomeViewProps) {
  const completion = getGameCompletionStatus(progress);

  return (
          <div className="flex flex-col gap-10 animate-slide-up">
            {/* Hero Section */}
            <section className="relative rounded-3xl overflow-hidden border border-line bg-[#EEF2EB] min-h-[280px] sm:min-h-[330px] flex items-center">
              <img
                src={heroWordTrailImg}
                alt="Sunlit storybook garden stepping-stone trail"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-right"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#F6F7F4] via-[#F6F7F4]/92 to-[#F6F7F4]/10"
              />
              <div className="relative z-10 p-7 sm:p-11 max-w-xl flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl overflow-hidden border border-line bg-canvas shrink-0">
                    <img
                      src={mascotOwlImg}
                      alt="Friendly owl guide wearing a teal scarf"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-sm text-ink-muted">
                    {progress.username
                      ? `Welcome back, ${progress.username}`
                      : 'Heart Words'}
                  </p>
                </div>
                <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-ink leading-[1.08] [text-wrap:balance]">
                  Play a full round and unlock mystery stickers.
                </h1>
                <p className="text-base text-ink-muted max-w-md leading-relaxed">
                  Every round starts easy with listening, teaches new words, practices all 4 games, and finishes with a quick spelling check for 4★ and 5★ words.
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onStartFullRound()}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal text-white font-display font-semibold text-base hover:bg-teal-dark transition-colors wood-tile-teal whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Start Full Round
                    <ArrowRight size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenStickers()}
                    className="text-sm font-semibold text-ink hover:text-teal transition-colors underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Sticker Album ({progress.unlockedStickers.length}/{STICKERS.length})
                  </button>
                </div>
              </div>
            </section>

            {/* Printable Certificate Banner (Game Complete) */}
            {completion.complete && onOpenCertificate && (
              <section className="rounded-2xl border-2 sticker-grand-shiny p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                <div className="relative z-10 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-surface/90 border border-amber/40 text-amber flex items-center justify-center shrink-0">
                    <Award size={26} />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-lg text-ink">
                      Trail Complete! Print your certificate
                    </h2>
                    <p className="text-sm text-ink-muted">
                      You mastered all {completion.wordsTotal} Heart Words at 5★ and collected all {completion.stickersTotal} stickers!
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenCertificate}
                  className="relative z-10 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark transition-colors wood-tile-teal whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Award size={16} />
                  Print Certificate
                </button>
              </section>
            )}

            {/* Unopened Mystery Sticker Alert */}
            {progress.pendingRevealIds.length > 0 && (
              <section className="rounded-2xl border-2 border-amber/45 bg-amber-soft/65 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-surface border border-amber/30 text-amber flex items-center justify-center shrink-0">
                    <Gift size={24} />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-lg text-ink">
                      {progress.pendingRevealIds.length === 1
                        ? 'You earned a sticker!'
                        : `You earned ${progress.pendingRevealIds.length} stickers!`}
                    </h2>
                    <p className="text-sm text-ink-muted">
                      Open your Sticker Album to click and reveal what you got.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenStickers()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber text-white font-display font-semibold text-sm hover:opacity-95 wood-tile-amber cursor-pointer"
                >
                  Reveal Sticker
                  <ArrowRight size={16} />
                </button>
              </section>
            )}

            {/* Resume Active Full Round Banner */}
            {activeRound && activeRound.stage !== 'test' && (
              <section className="rounded-2xl border border-teal/35 bg-teal-soft/45 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-teal tabular-nums">
                    {activeRound.setTitle} · Step {curRoundStageIdx + 1} of {FULL_ROUND_STAGES.length} ({FULL_ROUND_STAGES[curRoundStageIdx].label})
                  </p>
                  <h2 className="font-display font-bold text-lg text-ink">
                    Continue your round in progress
                  </h2>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onResumeFullRound}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark wood-tile-teal cursor-pointer"
                  >
                    Continue Round
                    <ArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={onClearActiveRound}
                    className="text-sm text-ink-muted hover:text-ink cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </section>
            )}

            {/* Clean Progress Summary & Toolbar */}
            <section className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
              <div className="flex flex-wrap items-center gap-3 text-sm text-ink-muted tabular-nums">
                <span className="font-semibold text-ink">
                  {masteredCount} / {allWords.length} words mastered
                </span>
                <span aria-hidden="true">·</span>
                <span>{progress.unlockedStickers.length} / {STICKERS.length} stickers</span>
                <span aria-hidden="true">·</span>
                <span>Best Test streak {progress.bestStreak}</span>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onSwitchStudent}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <User size={15} />
                  {progress.username ? `${progress.username} · Switch Student` : 'Switch Student'}
                </button>
                <span aria-hidden="true" className="text-line">|</span>
                <button
                  type="button"
                  onClick={() => onOpenSaveCode}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <KeyRound size={15} />
                  Save Code
                </button>
                <span aria-hidden="true" className="text-line">|</span>
                <button
                  type="button"
                  onClick={onToggleHeartHints}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Heart
                    size={15}
                    className={progress.showHeartHints ? 'text-heart fill-heart' : 'text-ink-muted'}
                  />
                  {progress.showHeartHints ? 'Heart hints on' : 'Heart hints off'}
                </button>
                <span aria-hidden="true" className="text-line">|</span>
                <button
                  type="button"
                  onClick={onToggleMuted}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {progress.muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  {progress.muted ? 'Sound off' : 'Sound on'}
                </button>
              </div>
            </section>

            {/* 6-Stage Ordered Round Overview */}
            <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8 flex flex-col gap-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-ink">
                    Start easy, then build up to spelling
                  </h2>
                  <p className="text-sm text-ink-muted mt-1">
                    Missed words are taught first and practiced across every game. Words at 4★ or 5★ get a quick no-peek spelling check at the end before stickers unlock.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onStartFullRound()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark transition-colors wood-tile-teal cursor-pointer"
                >
                  Play Full Round
                  <ArrowRight size={16} />
                </button>
              </div>
              <ol className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 border-t border-line pt-5">
                {FULL_ROUND_STAGES.map((stage, idx) => (
                  <li
                    key={stage.id}
                    className="rounded-xl bg-well/55 border border-line/80 p-3.5 flex flex-col gap-1"
                  >
                    <span className="text-xs font-semibold text-teal tabular-nums">
                      Step {idx + 1}
                    </span>
                    <span className="font-display font-bold text-sm text-ink">
                      {stage.label}
                    </span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Step 3: Free Play Individual Mini-Games */}
            <section className="flex flex-col gap-4">
              <h2 className="font-display text-2xl font-bold text-ink">
                Or play a single game
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {MINI_GAMES.map((game) => {
                  const Icon = game.icon;
                  const plays = progress.gamesPlayed[game.id] || 0;
                  return (
                    <button
                      key={game.id}
                      type="button"
                      onClick={() => onStartGame(game.id)}
                      className="group text-left rounded-2xl bg-surface border border-line p-6 flex flex-col gap-4 transition-all duration-150 hover:border-teal hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="w-11 h-11 rounded-xl bg-teal-soft text-teal flex items-center justify-center shrink-0">
                          <Icon size={22} />
                        </div>
                        <span className="text-xs text-ink-muted tabular-nums">
                          {game.skill}
                          {plays > 0 ? ` · ${plays} played` : ''}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <h3 className="font-display text-xl font-bold text-ink">
                          {game.title}
                        </h3>
                        <p className="text-sm text-ink-muted leading-relaxed">
                          {game.description}
                        </p>
                      </div>
                      <div className="mt-auto pt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-teal">
                        Play {game.title}
                        <ArrowRight
                          size={16}
                          className="transition-transform duration-150 group-hover:translate-x-1"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
  );
}
