import { useEffect, useMemo, useState } from 'react';
import { Volume2, Heart, ArrowRight, Check, Sparkles } from 'lucide-react';
import { Word, pickFreshSentence } from '../data/words';
import { playCorrect, playTileTap, speakText } from '../utils/audio';

interface TeachWordCardProps {
  word: Word;
  queuePosition: number;
  queueTotal: number;
  muted: boolean;
  onReadyToPlay: () => void;
}

export function TeachWordCard(props: TeachWordCardProps) {
  return <TeachWordCardInner key={props.word.id} {...props} />;
}

function TeachWordCardInner({
  word,
  queuePosition,
  queueTotal,
  muted,
  onReadyToPlay,
}: TeachWordCardProps) {
  const [tappedParts, setTappedParts] = useState<number[]>([]);
  const [heardCount, setHeardCount] = useState(0);
  const [heardClicked, setHeardClicked] = useState(false);
  const [saidTogether, setSaidTogether] = useState(false);

  const allPartsTapped = tappedParts.length === word.parts.length;
  const allButtonsClicked = allPartsTapped && heardClicked && saidTogether;
  const activeSentence = useMemo(() => pickFreshSentence(word), [word]);

  const missingSteps: string[] = [];
  if (!allPartsTapped) {
    const left = word.parts.length - tappedParts.length;
    missingSteps.push(`${left} sound ${left === 1 ? 'box' : 'boxes'}`);
  }
  if (!heardClicked) missingSteps.push('Hear Word');
  if (!saidTogether) missingSteps.push('Say It Out Loud');

  useEffect(() => {
    const t = window.setTimeout(() => {
      speakText(`Let's learn the word ${word.word}. ${activeSentence}`, muted, 0.82);
    }, 220);
    return () => window.clearTimeout(t);
  }, [word, activeSentence, muted]);

  const handleTapPart = (idx: number) => {
    const part = word.parts[idx];
    const next = tappedParts.includes(idx) ? tappedParts : [...tappedParts, idx];
    setTappedParts(next);
    if (part.isHeart) {
      playCorrect(muted);
      speakText(
        `${part.text} is the tricky part. It ${part.note || 'makes a surprise sound'}.`,
        muted,
        0.86
      );
    } else {
      playTileTap(muted);
      speakText(part.text, muted, 0.82);
    }
  };

  const handleHearWord = () => {
    setHeardCount((c) => c + 1);
    setHeardClicked(true);
    speakText(word.word, muted, 0.78);
  };

  const handleSayTogether = () => {
    setSaidTogether(true);
    playCorrect(muted);
    speakText(`${word.word}!`, muted, 0.82);
  };

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      {/* Main Teach Stage */}
      <div className="rounded-3xl border border-line bg-surface p-7 sm:p-11 flex flex-col items-center gap-8 text-center">
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2 text-xs text-ink-muted tabular-nums">
            <span>New word {queuePosition} of {queueTotal}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
            Let&rsquo;s learn <span className="text-teal">&ldquo;{word.word}&rdquo;</span> first!
          </h1>
          <p className="text-sm sm:text-base text-ink-muted max-w-lg">
            Tap every sound box, then tap <strong>Hear Word</strong> and <strong>Say It Out Loud</strong> to unlock the games.
          </p>
        </div>

        {/* Interactive Tap-to-Map Heart Word Display */}
        <div className="flex flex-wrap items-end justify-center gap-3 sm:gap-5 py-2">
          {word.parts.map((part, idx) => {
            const revealed = tappedParts.includes(idx);
            const showHeart = revealed && part.isHeart;
            return (
              <div key={`${part.text}-${idx}`} className="flex flex-col items-center gap-2">
                <div className="h-10 flex items-center justify-center">
                  {showHeart ? (
                    <Heart
                      size={32}
                      className="text-heart fill-heart animate-heart-stamp"
                      aria-label="tricky heart sound"
                    />
                  ) : revealed ? (
                    <span className="w-3.5 h-3.5 rounded-full bg-teal animate-pop-in" aria-label="regular sound" />
                  ) : (
                    <span className="w-7 h-7 rounded-full border-2 border-dashed border-line text-xs text-ink-muted/60 flex items-center justify-center">
                      {idx + 1}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleTapPart(idx)}
                  className={`min-w-[82px] sm:min-w-[100px] px-5 py-5 rounded-2xl font-reading font-bold text-4xl sm:text-5xl border-2 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal ${
                    showHeart
                      ? 'bg-heart-soft text-heart border-heart/55 wood-tile-heart'
                      : revealed
                        ? 'bg-teal-soft/80 text-teal border-teal/55 wood-tile'
                        : 'bg-[#F8F1E5] text-ink border-[#C9B390] wood-tile hover:-translate-y-1'
                  }`}
                >
                  {part.text}
                </button>
                <div className="min-h-[20px] text-xs font-medium text-center max-w-[120px] leading-tight">
                  {showHeart && part.note ? (
                    <span className="text-heart">{part.note}</span>
                  ) : revealed ? (
                    <span className="text-teal">regular sound</span>
                  ) : (
                    <span className="text-ink-muted/70">tap me</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Memory Tip & Sentence */}
        <div className="w-full max-w-xl rounded-2xl bg-well/60 border border-line p-5 flex flex-col gap-2 text-center">
          <p className="text-lg sm:text-xl font-reading font-bold text-ink">
            &ldquo;{activeSentence}&rdquo;
          </p>
          <p className="text-sm text-ink-muted">
            {allPartsTapped
              ? word.tip
              : `${word.parts.some((p) => p.isHeart) ? 'Heart' : 'Sound'} tip unlocks when you tap all ${word.parts.length} sound boxes (${tappedParts.length}/${word.parts.length}).`}
          </p>
        </div>

        {/* Listen, Say It, & Ready Actions */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleHearWord}
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl border font-display font-semibold text-sm transition-colors cursor-pointer ${
                heardClicked
                  ? 'bg-teal-soft text-teal border-teal/40'
                  : 'bg-surface border-line text-ink hover:bg-well'
              }`}
            >
              {heardClicked ? <Check size={17} /> : <Volume2 size={18} />}
              Hear Word{heardCount > 0 ? ` (${heardCount})` : ''}
            </button>

            <button
              type="button"
              onClick={handleSayTogether}
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl font-display font-semibold text-sm border transition-colors cursor-pointer ${
                saidTogether
                  ? 'bg-heart-soft text-heart border-heart/40'
                  : 'bg-surface border-line text-ink hover:bg-well'
              }`}
            >
              {saidTogether ? <Check size={17} /> : <Sparkles size={17} />}
              {saidTogether ? 'I said it!' : 'Say It Out Loud'}
            </button>

            <button
              type="button"
              disabled={!allButtonsClicked}
              onClick={onReadyToPlay}
              className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-display font-semibold text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal ${
                allButtonsClicked
                  ? 'bg-teal text-white hover:bg-teal-dark wood-tile-teal cursor-pointer'
                  : 'bg-well text-ink-muted border border-line cursor-not-allowed opacity-75'
              }`}
            >
              Play Games with &ldquo;{word.word}&rdquo;
              <ArrowRight size={17} />
            </button>
          </div>
          {!allButtonsClicked && (
            <p className="text-xs text-ink-muted" role="status" aria-live="polite">
              To continue, tap: {missingSteps.join(', ')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
