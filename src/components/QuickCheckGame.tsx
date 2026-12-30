import { useEffect, useMemo, useState } from 'react';
import { Volume2, HelpCircle, Sparkles, Check, Compass } from 'lucide-react';
import { Word, pickFreshSentence, pickSafeDistractors, shuffle } from '../data/words';
import { SPELLING_REVIEW_STARS } from '../data/progressTypes';
import type { TestAnswer, TestAnswerMode, WordProgress } from '../data/progressTypes';
import { playCorrect, playTileTap, speakText } from '../utils/audio';
import { TestSpellingCheck } from './TestSpellingCheck';
import { mascotOwlImg } from '../assets/images';

interface QuickCheckGameProps {
  words: Word[];
  allPool: Word[];
  setTitle: string;
  muted: boolean;
  wordsMastered: Record<string, WordProgress>;
  onComplete: (answers: TestAnswer[]) => void;
  onExit: () => void;
}

export function QuickCheckGame({
  words,
  allPool,
  setTitle,
  muted,
  wordsMastered,
  onComplete,
  onExit,
}: QuickCheckGameProps) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<TestAnswer[]>([]);
  const [results, setResults] = useState<('correct' | 'practice')[]>([]);
  const [locked, setLocked] = useState(false);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [lastOutcome, setLastOutcome] = useState<'correct' | 'practice' | null>(null);

  const currentWord = words[index];
  const currentStars = currentWord ? wordsMastered[currentWord.id]?.stars || 0 : 0;
  const spellingMode = currentStars >= SPELLING_REVIEW_STARS;
  const activeSentence = useMemo(
    () => (currentWord ? pickFreshSentence(currentWord) : ''),
    [currentWord]
  );

  const choices = useMemo(() => {
    if (!currentWord) return [];
    const pool = allPool.length >= 6 ? allPool : words;
    const distractors = pickSafeDistractors(currentWord, pool, 3);
    return shuffle([currentWord, ...distractors]);
  }, [currentWord, allPool, words]);

  useEffect(() => {
    // Spelling mode plays the word itself inside TestSpellingCheck.
    if (!currentWord || spellingMode) return;
    const t = window.setTimeout(() => {
      speakText(currentWord.word, muted, 0.84);
    }, 200);
    return () => window.clearTimeout(t);
  }, [currentWord, muted, spellingMode]);

  const advance = (word: Word, correct: boolean, mode: TestAnswerMode) => {
    if (locked) return;
    setLocked(true);
    const nextAnswers: TestAnswer[] = [...answers, { word, correct, mode }];
    setAnswers(nextAnswers);
    setResults((prev) => [...prev, correct ? 'correct' : 'practice']);
    setLastOutcome(correct ? 'correct' : 'practice');

    window.setTimeout(() => {
      if (index + 1 < words.length) {
        setLocked(false);
        setPickedId(null);
        setLastOutcome(null);
        setIndex((i) => i + 1);
      } else {
        onComplete(nextAnswers);
      }
    }, correct ? 680 : 880);
  };

  const handlePick = (candidate: Word) => {
    if (locked || !currentWord) return;
    setPickedId(candidate.id);

    if (candidate.id === currentWord.id) {
      playCorrect(muted);
      advance(currentWord, true, 'recognize');
    } else {
      // Friendly, zero-stress miss: quietly add to the learn queue and keep moving
      playTileTap(muted);
      advance(currentWord, false, 'recognize');
    }
  };

  const handleNotSure = () => {
    if (locked || !currentWord) return;
    setPickedId('__skip__');
    playTileTap(muted);
    advance(currentWord, false, 'recognize');
  };

  if (!currentWord) return null;

  const knownCount = answers.filter((answer) => answer.correct).length;

  const missedCount = answers.length - knownCount;

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden border border-line bg-canvas shrink-0">
            <img
              src={mascotOwlImg}
              alt="Friendly owl guide"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl text-ink leading-tight">
              Fun Word Check
            </h1>
            <p className="text-xs text-ink-muted tabular-nums">
              {setTitle} · Word {index + 1} of {words.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm text-ink-muted tabular-nums">
          <span className="text-teal font-medium">Known {knownCount}</span>
          <span aria-hidden="true">·</span>
          <span className="text-heart font-medium">To learn {missedCount}</span>
          <span aria-hidden="true" className="text-line">|</span>
          <button
            type="button"
            onClick={onExit}
            className="text-sm font-medium text-ink-muted hover:text-ink cursor-pointer"
          >
            Back
          </button>
        </div>
      </div>

      {/* Stepping-Stone Check Trail */}
      <div className="flex items-center gap-2" aria-label="Word check progress">
        {words.map((w, idx) => {
          const res = results[idx];
          return (
            <div
              key={`${w.id}-${idx}`}
              className={`h-2.5 flex-1 rounded-full transition-colors duration-200 ${
                res === 'correct'
                  ? 'bg-teal'
                  : res === 'practice'
                    ? 'bg-heart/75'
                    : idx === index
                      ? 'bg-amber'
                      : 'bg-well'
              }`}
            />
          );
        })}
      </div>

      {/* Playful Quiz Card */}
      <div className="rounded-3xl border border-line bg-surface p-4 sm:p-11 flex flex-col items-center gap-5 sm:gap-7 text-center">
        {spellingMode ? (
          <TestSpellingCheck
            key={currentWord.id}
            word={currentWord}
            muted={muted}
            onResult={(correct) => advance(currentWord, correct, 'spell')}
          />
        ) : (
          <>
            <div className="flex flex-col items-center gap-3">
              <div className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted">
                <Compass size={16} className="text-teal" />
                Listen closely and tap the word you hear.
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => speakText(currentWord.word, muted, 0.8)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal text-white font-display font-semibold text-base hover:bg-teal-dark transition-colors wood-tile-teal cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
                >
                  <Volume2 size={20} />
                  Play Word
                </button>
                <button
                  type="button"
                  onClick={() => speakText(activeSentence, muted, 0.88)}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-well/70 text-ink font-medium text-sm hover:bg-well transition-colors cursor-pointer"
                >
                  <HelpCircle size={17} />
                  Hear Sentence
                </button>
              </div>
            </div>

            {/* 4 Stepping Stone Choices */}
            <div className="grid grid-cols-2 gap-3.5 sm:gap-4 w-full max-w-xl">
              {choices.map((candidate) => {
                const isPicked = pickedId === candidate.id;
                const isCorrect = candidate.id === currentWord.id;
                const sizeClass =
                  candidate.word.length >= 9
                    ? 'text-sm sm:text-3xl px-1 py-3'
                    : candidate.word.length >= 7
                      ? 'text-base sm:text-3xl px-1.5 py-3'
                      : candidate.word.length >= 5
                        ? 'text-xl sm:text-3xl px-2 py-3'
                        : 'text-3xl sm:text-4xl px-4 py-4';
                let toneClass =
                  'bg-[#F8F1E5] text-ink border-[#C9B390] wood-tile hover:-translate-y-1 hover:border-teal cursor-pointer';
                if (locked) {
                  if (isPicked && isCorrect) {
                    toneClass = 'bg-teal-soft text-teal border-teal animate-hop-tile';
                  } else if (isPicked && !isCorrect) {
                    toneClass = 'bg-heart-soft/80 text-heart border-heart/50';
                  } else {
                    toneClass = 'bg-well/40 text-ink-muted/50 border-line';
                  }
                }

                return (
                  <button
                    key={candidate.id}
                    type="button"
                    data-testid="test-choice"
                    disabled={locked}
                    onClick={() => handlePick(candidate)}
                    className={`min-h-[82px] sm:min-h-[94px] rounded-2xl border-2 font-reading font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal ${sizeClass} ${toneClass}`}
                  >
                    {candidate.word}
                  </button>
                );
              })}
            </div>

            {/* Stress-free skip / feedback */}
            <div className="min-h-[34px] flex items-center justify-center">
              {!locked ? (
                <button
                  type="button"
                  onClick={handleNotSure}
                  className="text-sm font-medium text-ink-muted hover:text-heart underline underline-offset-4 transition-colors cursor-pointer"
                >
                  Not sure yet — teach me this word
                </button>
              ) : lastOutcome === 'correct' ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal animate-pop-in">
                  <Check size={17} />
                  You know &ldquo;{currentWord.word}&rdquo;!
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-heart animate-pop-in">
                  <Sparkles size={16} />
                  We will teach &ldquo;{currentWord.word}&rdquo; next!
                </span>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
