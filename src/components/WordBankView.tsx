import { useState } from 'react';
import { Volume2, Star, Heart, Plus, Trash2, Play, Lock } from 'lucide-react';
import { HEART_WORDS, Word, WORD_SETS, WordSetId } from '../data/words';
import {
  MASTERY_STARS,
  ORDERED_LEVEL_IDS,
  PlayerProgress,
  UNLOCK_NEXT_STARS,
  buildCustomWord,
  getLevelUnlockProgress,
  getUnlockedLevelIndex,
  getUnlockedWords,
  isLevelUnlocked,
} from '../data/stickers';
import { speakText } from '../utils/audio';
import { HeartWordDisplay } from './HeartWordDisplay';

interface WordBankViewProps {
  progress: PlayerProgress;
  onAddCustomWord: (word: Word) => void;
  onDeleteCustomWord: (id: string) => void;
  onPracticeSet: (setId: WordSetId) => void;
  onResetWordBank: () => void;
}

export function WordBankView({
  progress,
  onAddCustomWord,
  onDeleteCustomWord,
  onPracticeSet,
  onResetWordBank,
}: WordBankViewProps) {
  const [filterSet, setFilterSet] = useState<WordSetId | 'all'>('all');
  const [selectedWord, setSelectedWord] = useState<Word | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [newWordText, setNewWordText] = useState('');
  const [newSentence, setNewSentence] = useState('');
  const [heartIndexes, setHeartIndexes] = useState<number[]>([]);

  const allWords = [...HEART_WORDS, ...progress.customWords];
  const unlockedWords = getUnlockedWords(allWords, progress.wordsMastered);
  const unlockedLevelIdx = getUnlockedLevelIndex(allWords, progress.wordsMastered);
  const visibleWords =
    filterSet === 'all' ? allWords : allWords.filter((w) => w.setId === filterSet);
  const filterUnlocked = filterSet === 'all' || isLevelUnlocked(filterSet, allWords, progress.wordsMastered);
  const lockedFilterIdx =
    !filterUnlocked && filterSet !== 'all' && filterSet !== 'custom'
      ? ORDERED_LEVEL_IDS.indexOf(filterSet)
      : -1;
  const lockedPrevLevelId =
    lockedFilterIdx > 0 ? ORDERED_LEVEL_IDS[lockedFilterIdx - 1] : null;
  const lockedPrevProgress =
    lockedPrevLevelId && lockedPrevLevelId !== 'custom'
      ? getLevelUnlockProgress(lockedPrevLevelId, allWords, progress.wordsMastered)
      : null;

  const toggleHeartIndex = (idx: number) => {
    setHeartIndexes((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newWordText.trim().toLowerCase().replace(/[^a-z]/g, '');
    if (cleaned.length < 2) return;
    const validHearts = heartIndexes.filter((i) => i < cleaned.length);
    const created = buildCustomWord(
      cleaned,
      newSentence,
      validHearts.length > 0 ? validHearts : [0]
    );
    onAddCustomWord(created);
    setNewWordText('');
    setNewSentence('');
    setHeartIndexes([]);
    setShowAddForm(false);
    setFilterSet('custom');
    setSelectedWord(created);
  };

  const cleanInputWord = newWordText.trim().toLowerCase().replace(/[^a-z]/g, '');

  return (
    <div className="flex flex-col gap-8 animate-slide-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Heart Word Bank
          </h1>
          <p className="mt-1.5 text-ink-muted max-w-xl">
            {progress.username
              ? `Showing stars and custom words for ${progress.username}. `
              : 'Each student can start their own fresh word bank under Name / Save Code. '}
            <span className="tabular-nums font-medium text-ink">
              {unlockedWords.length} of {allWords.length} words unlocked
            </span>{' '}
            in your practice pool. Tap any unlocked card to hear it aloud.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {confirmReset ? (
            <>
              <button
                type="button"
                onClick={() => {
                  onResetWordBank();
                  setSelectedWord(null);
                  setFilterSet('all');
                  setConfirmReset(false);
                }}
                className="px-3.5 py-2.5 rounded-xl bg-heart text-white font-display font-semibold text-sm hover:opacity-95 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2.5 text-sm font-medium text-ink-muted hover:text-ink cursor-pointer"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-3.5 py-2.5 rounded-xl bg-surface border border-line text-ink-muted text-sm font-medium hover:text-heart hover:border-heart/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset Word Bank
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark transition-colors wood-tile-teal whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus size={17} />
            Add Custom Word
          </button>
        </div>
      </div>

      {/* Add Custom Word Panel */}
      {showAddForm && (
        <form
          onSubmit={handleSaveCustom}
          className="rounded-2xl border border-line bg-surface p-6 flex flex-col gap-5 animate-pop-in"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
              Word to practice
              <input
                type="text"
                value={newWordText}
                onChange={(e) => {
                  setNewWordText(e.target.value);
                  setHeartIndexes([]);
                }}
                placeholder="e.g. could"
                maxLength={14}
                className="px-3.5 py-2.5 rounded-xl border border-line bg-canvas text-ink font-reading text-base focus:outline-2 focus:outline-teal"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
              Sentence (optional)
              <input
                type="text"
                value={newSentence}
                onChange={(e) => setNewSentence(e.target.value)}
                placeholder="e.g. We could bake cookies."
                className="px-3.5 py-2.5 rounded-xl border border-line bg-canvas text-ink font-reading text-base focus:outline-2 focus:outline-teal"
              />
            </label>
          </div>

          {cleanInputWord.length >= 2 && (
            <div className="flex flex-col gap-2">
              <span className="text-sm text-ink-muted">
                Tap the tricky letter(s) to place a heart above them:
              </span>
              <div className="flex flex-wrap gap-2">
                {cleanInputWord.split('').map((ch, idx) => {
                  const active = heartIndexes.includes(idx);
                  return (
                    <button
                      key={`${ch}-${idx}`}
                      type="button"
                      onClick={() => toggleHeartIndex(idx)}
                      className={`w-12 h-14 rounded-xl flex flex-col items-center justify-center border-2 font-reading font-bold text-xl transition-colors cursor-pointer ${
                        active
                          ? 'bg-heart-soft text-heart border-heart/50'
                          : 'bg-well text-ink border-line hover:border-heart/40'
                      }`}
                    >
                      <Heart
                        size={11}
                        className={active ? 'text-heart fill-heart mb-0.5' : 'text-transparent mb-0.5'}
                      />
                      {ch}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={cleanInputWord.length < 2}
              className="px-5 py-2.5 rounded-xl bg-teal text-white font-display font-semibold text-sm disabled:opacity-45 hover:bg-teal-dark transition-colors cursor-pointer"
            >
              Save Word
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2.5 text-sm font-medium text-ink-muted hover:text-ink cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-well rounded-xl">
          <button
            type="button"
            onClick={() => setFilterSet('all')}
            className={`px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filterSet === 'all' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
            }`}
          >
            All ({allWords.length})
          </button>
          {WORD_SETS.map((s, idx) => {
            const unlocked = idx <= unlockedLevelIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setFilterSet(s.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filterSet === s.id ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {!unlocked && <Lock size={13} className="text-ink-muted/70" />}
                Level {idx + 1}: {s.title}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setFilterSet('custom')}
            className={`px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filterSet === 'custom' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Custom ({progress.customWords.length})
          </button>
        </div>

        {filterSet !== 'all' && filterUnlocked && visibleWords.length > 0 && (
          <button
            type="button"
            onClick={() => onPracticeSet(filterSet)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play size={15} />
            Practice this level
          </button>
        )}
      </div>

      {/* Focused Spotlight Card */}
      {selectedWord && (
        <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 animate-pop-in">
          <div className="flex flex-col items-center sm:items-start gap-3">
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <span>
                {progress.wordsMastered[selectedWord.id]?.stars || 0} of {MASTERY_STARS} mastery stars
              </span>
            </div>
            <HeartWordDisplay word={selectedWord} size="lg" showNotes />
          </div>

          <div className="flex flex-col items-center sm:items-start gap-3 max-w-md text-center sm:text-left">
            <p className="text-lg font-reading text-ink">{selectedWord.sentences[0]}</p>
            <p className="text-sm text-ink-muted">{selectedWord.tip}</p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() =>
                  speakText(
                    `${selectedWord.word}. ${selectedWord.sentences[0] ?? ''}`,
                    progress.muted,
                    0.85,
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark transition-colors cursor-pointer"
              >
                <Volume2 size={16} />
                Read Aloud
              </button>
              {selectedWord.setId === 'custom' && (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteCustomWord(selectedWord.id);
                    setSelectedWord(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-heart hover:underline cursor-pointer"
                >
                  <Trash2 size={15} />
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Locked Level Unlock Progress Banner */}
      {!filterUnlocked && lockedPrevProgress && lockedFilterIdx > 0 && (
        <div className="rounded-2xl border border-line bg-surface p-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Lock size={15} className="text-ink-muted" />
              <span>
                Level {lockedFilterIdx + 1} joins your practice pool at 80% of Level {lockedFilterIdx}
              </span>
            </div>
            <span className="text-sm font-semibold text-teal tabular-nums">
              {lockedPrevProgress.ready} / {lockedPrevProgress.required} ready at {UNLOCK_NEXT_STARS}★
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-well overflow-hidden">
            <div
              className="h-full rounded-full bg-teal transition-all duration-300"
              style={{
                width: `${Math.min(
                  100,
                  lockedPrevProgress.required > 0
                    ? Math.round((lockedPrevProgress.ready / lockedPrevProgress.required) * 100)
                    : 100
                )}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Word Grid */}
      {visibleWords.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface/60 p-10 text-center text-ink-muted">
          No custom words yet. Click &ldquo;Add Custom Word&rdquo; above to add words from this week&rsquo;s list.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
          {visibleWords.map((w) => {
            const levelIdx = ORDERED_LEVEL_IDS.indexOf(
              w.setId as Exclude<WordSetId, 'custom'>
            );
            const wordLocked = w.setId !== 'custom' && levelIdx > unlockedLevelIdx;
            if (wordLocked) {
              const prevLevelId = levelIdx > 0 ? ORDERED_LEVEL_IDS[levelIdx - 1] : null;
              const prevProgress =
                prevLevelId && prevLevelId !== 'custom'
                  ? getLevelUnlockProgress(prevLevelId, allWords, progress.wordsMastered)
                  : null;
              return (
                <div
                  key={w.id}
                  className="rounded-2xl p-4 bg-well/50 border border-dashed border-line flex flex-col items-center justify-center gap-2 text-center min-h-[118px] text-ink-muted"
                >
                  <Lock size={20} className="opacity-65" />
                  <span className="text-xs font-semibold">
                    Level {levelIdx + 1} Locked
                  </span>
                  <span className="text-[11px] leading-tight tabular-nums">
                    {prevProgress
                      ? `${prevProgress.ready} / ${prevProgress.required} ready at ${UNLOCK_NEXT_STARS}★`
                      : `Get ${UNLOCK_NEXT_STARS}★ on Level ${levelIdx}`}
                  </span>
                </div>
              );
            }

            const stars = progress.wordsMastered[w.id]?.stars || 0;
            const active = selectedWord?.id === w.id;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => {
                  setSelectedWord(w);
                  speakText(w.word, progress.muted, 0.82);
                }}
                className={`rounded-2xl p-4 bg-surface border text-left flex flex-col justify-between gap-4 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal ${
                  active
                    ? 'border-teal shadow-sm -translate-y-0.5'
                    : 'border-line hover:border-teal/50 hover:-translate-y-0.5'
                }`}
              >
                <div className="flex items-center justify-center gap-0.5 text-xs text-ink-muted" aria-label={`${stars} of ${MASTERY_STARS} stars`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      size={12}
                      className={
                        n <= stars
                          ? 'text-amber fill-amber'
                          : 'text-line'
                      }
                    />
                  ))}
                </div>
                <div className="font-reading font-bold text-2xl text-ink text-center py-1">
                  {w.word}
                </div>
                <div className="text-xs text-heart text-center">
                  {w.parts.some((p) => p.isHeart) ? (
                    w.parts.filter((p) => p.isHeart).map((p) => p.text).join(' · ')
                  ) : (
                    <span className="text-teal">regular sounds</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
