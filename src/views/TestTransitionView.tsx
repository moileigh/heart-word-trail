import { ArrowRight, Check, Heart } from 'lucide-react';
import { MASTERY_STARS } from '../data/stickers';
import { Word } from '../data/words';
import { mascotOwlImg } from '../assets/images';

interface TestTransitionViewProps {
  testKnown: Word[];
  testMissed: Word[];
  teachWordsList: Word[];
  focusWordsList: Word[];
  spellingCheckCount?: number;
  onContinue: () => void;
}

export function TestTransitionView({
  testKnown,
  testMissed,
  teachWordsList,
  focusWordsList,
  spellingCheckCount = 0,
  onContinue,
}: TestTransitionViewProps) {
  return (
          <div className="max-w-2xl mx-auto rounded-3xl border border-line bg-surface p-8 sm:p-10 flex flex-col items-center text-center gap-7 animate-pop-in">
            <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-teal/30 bg-canvas">
              <img
                src={mascotOwlImg}
                alt="Owl mascot cheering"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover animate-float-gentle"
              />
            </div>

            <div>
              <p className="text-sm font-medium text-teal">
                {teachWordsList.length === 0
                  ? `Step 1 Complete · All ${MASTERY_STARS}-Star Words!`
                  : 'Step 1 Complete · Next: Teach Words'}
              </p>
              <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-ink">
                {teachWordsList.length === 0
                  ? `Every word in this set already has ${MASTERY_STARS} stars!`
                  : testMissed.length === 0
                    ? `You aced the test! Let's review ${teachWordsList.length} ${teachWordsList.length === 1 ? 'word' : 'words'} and play.`
                    : `Great try! Now let's learn ${teachWordsList.length} ${teachWordsList.length === 1 ? 'word' : 'words'} first.`}
              </h1>
            </div>

            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
              <div className="rounded-2xl bg-teal-soft/55 border border-teal/25 p-5 flex flex-col gap-3">
                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal tabular-nums">
                  <Check size={16} />
                  Already Know ({testKnown.length})
                </div>
                {testKnown.length === 0 ? (
                  <p className="text-sm text-ink-muted">We will practice every word together.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {testKnown.map((w) => (
                      <span
                        key={w.id}
                        className="px-3 py-1 rounded-lg bg-surface border border-teal/20 font-reading font-bold text-base text-ink"
                      >
                        {w.word}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-heart-soft/55 border border-heart/25 p-5 flex flex-col gap-3">
                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-heart tabular-nums">
                  <Heart size={15} className="fill-heart" />
                  Ready to Practice ({focusWordsList.length} words)
                </div>
                <p className="text-sm text-ink leading-relaxed">
                  {teachWordsList.length === 0
                    ? `We skipped teaching ${MASTERY_STARS}-star words — jump straight into the 4 games for a fun review!`
                    : testMissed.length === 0
                      ? `We picked ${teachWordsList.length} non-mastered ${teachWordsList.length === 1 ? 'word' : 'words'} to practice, then fresh words rotate across every mini-game.`
                      : `We will teach ${teachWordsList.length} tricky ${teachWordsList.length === 1 ? 'word' : 'words'} first, then rotate fresh sight words across all 4 mini-games.`}
                </p>
                {spellingCheckCount > 0 && (
                  <p className="text-xs font-medium text-amber">
                    Plus {spellingCheckCount} quick no-peek spelling{' '}
                    {spellingCheckCount === 1 ? 'check' : 'checks'} at the end!
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onContinue}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal text-white font-display font-semibold text-base hover:bg-teal-dark transition-colors wood-tile-teal cursor-pointer"
            >
              {teachWordsList.length === 0
                ? 'Start Step 3: Bubble Pop'
                : 'Start Step 2: Teach Words'}
              <ArrowRight size={18} />
            </button>
          </div>
  );
}
