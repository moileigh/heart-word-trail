import { useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, HelpCircle, Check, ArrowRight } from 'lucide-react';
import { Word, pickFreshSentence, pickSafeDistractors, shuffle } from '../../data/words';
import { playBubblePop, playCorrect, playWrong, speakText } from '../../utils/audio';
import { HeartWordDisplay } from '../HeartWordDisplay';
import { bubbleMeadowImg } from '../../assets/images';

interface GameProps {
  word: Word;
  pool: Word[];
  muted: boolean;
  showHeartHints: boolean;
  onResult: (word: Word, firstTry: boolean, originX?: number, originY?: number) => void;
  onNext: () => void;
  nextLabel?: string;
}

const BUBBLE_SLOTS = [
  { left: '20%', top: '27%', size: 'w-24 h-24 sm:w-32 sm:h-32', delay: '0s' },
  { left: '50%', top: '23%', size: 'w-26 h-26 sm:w-34 sm:h-34', delay: '0.6s' },
  { left: '80%', top: '29%', size: 'w-24 h-24 sm:w-32 sm:h-32', delay: '1.1s' },
  { left: '22%', top: '71%', size: 'w-26 h-26 sm:w-34 sm:h-34', delay: '0.3s' },
  { left: '52%', top: '76%', size: 'w-24 h-24 sm:w-32 sm:h-32', delay: '0.9s' },
  { left: '79%', top: '68%', size: 'w-24 h-24 sm:w-30 sm:h-30', delay: '1.4s' },
];

export function BubblePopGame(props: GameProps) {
  return <BubblePopGameInner key={props.word.id} {...props} />;
}

function BubblePopGameInner({
  word,
  pool,
  muted,
  showHeartHints,
  onResult,
  onNext,
  nextLabel = 'Next Word',
}: GameProps) {
  const [solved, setSolved] = useState(false);
  const [firstTry, setFirstTry] = useState(true);
  const [poppedId, setPoppedId] = useState<string | null>(null);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [showSentence, setShowSentence] = useState(false);
  const [feedback, setFeedback] = useState<string>('Listen to the word, then pop the matching bubble.');
  const fieldRef = useRef<HTMLDivElement | null>(null);

  const activeSentence = useMemo(() => pickFreshSentence(word), [word]);
  const options = useMemo(() => {
    const others = pickSafeDistractors(word, pool, 5);
    return shuffle([word, ...others]);
  }, [word, pool]);

  useEffect(() => {
    const t = window.setTimeout(() => speakText(word.word, muted, 0.8), 180);
    return () => window.clearTimeout(t);
  }, [word, muted]);

  const handlePop = (candidate: Word, e: React.MouseEvent<HTMLButtonElement>) => {
    if (solved) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = (rect.left + rect.width / 2) / window.innerWidth;
    const oy = (rect.top + rect.height / 2) / window.innerHeight;

    if (candidate.id === word.id) {
      setPoppedId(candidate.id);
      setSolved(true);
      setFeedback(`You popped "${word.word}"!`);
      playBubblePop(muted);
      window.setTimeout(() => playCorrect(muted), 100);
      onResult(word, firstTry, ox, oy);
      window.setTimeout(() => speakText(word.word, muted, 0.82), 260);
    } else {
      setFirstTry(false);
      setWrongId(candidate.id);
      setFeedback(`That bubble says "${candidate.word}". Try listening again.`);
      playWrong(muted);
      speakText(`That says ${candidate.word}`, muted, 0.9);
      window.setTimeout(() => setWrongId(null), 500);
    }
  };

  return (
    <div className="flex flex-col gap-5 animate-slide-up">
      {/* Prompt Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => speakText(word.word, muted, 0.78)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark transition-colors wood-tile-teal whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
          >
            <Volume2 size={18} />
            Hear Word
          </button>
          <button
            type="button"
            onClick={() => {
              setShowSentence(true);
              speakText(activeSentence, muted, 0.88);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface border border-line text-ink font-medium text-sm hover:bg-well/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
          >
            <HelpCircle size={17} />
            Sentence Clue
          </button>
        </div>
        <p className="text-sm text-ink-muted">{feedback}</p>
      </div>

      {showSentence && (
        <div className="px-4 py-3 rounded-xl bg-amber-soft/75 border border-amber/25 text-ink text-base animate-pop-in">
          {activeSentence.replace(new RegExp(`\\b${word.word}\\b`, 'i'), '_____')}
        </div>
      )}

      {/* Meadow Bubble Stage */}
      <div
        ref={fieldRef}
        data-testid="bubble-stage"
        className="relative w-full min-h-[360px] sm:min-h-[410px] rounded-2xl overflow-hidden border border-line bg-[#DDF0F2]"
      >
        <img
          src={bubbleMeadowImg}
          alt="Sunlit meadow with floating soap bubbles"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover scale-[1.08] opacity-55 pointer-events-none select-none"
        />
        <div className="relative z-10 w-full h-[360px] sm:h-[410px]">
          {options.map((candidate, idx) => {
            const slot = BUBBLE_SLOTS[idx % BUBBLE_SLOTS.length];
            const isPopped = poppedId === candidate.id;
            const isWrong = wrongId === candidate.id;
            const isDimmed = solved && !isPopped;
            return (
              <div
                key={candidate.id}
                style={{ left: slot.left, top: slot.top, animationDelay: slot.delay }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                  !solved ? 'animate-bubble-rise' : ''
                }`}
              >
                {isPopped && (
                  <span
                    aria-hidden="true"
                    className={`block rounded-full border-4 border-white/90 animate-ring-expand ${slot.size}`}
                  />
                )}
                {!isPopped && (
                  <button
                    type="button"
                    disabled={solved}
                    onClick={(e) => handlePop(candidate, e)}
                    data-testid="bubble-option"
                    className={`bubble-orb rounded-full flex items-center justify-center p-2 font-reading font-bold text-ink transition-transform duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal ${
                      slot.size
                    } ${
                      candidate.word.length >= 9
                        ? 'text-base sm:text-xl'
                        : candidate.word.length >= 7
                          ? 'text-lg sm:text-xl'
                          : candidate.word.length >= 5
                            ? 'text-xl sm:text-2xl'
                            : 'text-2xl sm:text-3xl'
                    } ${isWrong ? 'animate-shake-gentle border-heart' : 'hover:scale-108 active:scale-95'} ${
                      isDimmed ? 'opacity-30 scale-90' : 'opacity-100'
                    }`}
                  >
                    {candidate.word}
                  </button>
                )}
              </div>
            );
          })}

          {solved && (
            <div className="absolute inset-0 flex items-center justify-center p-3 sm:p-4">
              <div className="bg-surface/96 backdrop-blur-xs border border-line rounded-2xl px-4 py-5 sm:px-7 sm:py-6 shadow-lg flex flex-col items-center gap-4 text-center max-w-md w-full animate-pop-in">
                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal">
                  <Check size={17} />
                  Great reading!
                </div>
                <HeartWordDisplay word={word} size="lg" showNotes={showHeartHints} />
                <p className="text-sm text-ink-muted">{word.tip}</p>
                <button
                  type="button"
                  onClick={onNext}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark transition-colors wood-tile-teal cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
                >
                  {nextLabel}
                  <ArrowRight size={17} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
