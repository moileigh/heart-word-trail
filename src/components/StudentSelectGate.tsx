import { useMemo, useState } from 'react';
import { User, Plus, KeyRound, Trash2, ArrowRight, Lock } from 'lucide-react';
import {
  PlayerProgress,
  UNLOCK_NEXT_STARS,
  decodeSaveCode,
  getUnlockedLevelIndex,
  loadProfiles,
  masteredCount,
  removeProfile,
} from '../data/stickers';
import { HEART_WORDS } from '../data/words';
import { heroWordTrailImg, mascotOwlImg } from '../assets/images';
import { PWAInstallButton } from './PWAInstallButton';

interface StudentSelectGateProps {
  onSelectProfile: (profile: PlayerProgress) => void;
  onCreateStudent: (name: string) => void;
}

export function StudentSelectGate({
  onSelectProfile,
  onCreateStudent,
}: StudentSelectGateProps) {
  const [newName, setNewName] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [codeNameInput, setCodeNameInput] = useState('');
  const [showCodeBox, setShowCodeBox] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [profilesVersion, setProfilesVersion] = useState(0);

  const savedProfiles = useMemo(() => {
    void profilesVersion;
    return Object.entries(loadProfiles()).sort((a, b) =>
      a[1].username.localeCompare(b[1].username)
    );
  }, [profilesVersion]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newName.trim();
    if (!cleaned) {
      setErrorMsg('Please type a student name first.');
      return;
    }
    const existing = loadProfiles()[cleaned.toLowerCase()];
    if (existing) {
      setErrorMsg(null);
      onSelectProfile(existing);
      return;
    }
    setErrorMsg(null);
    onCreateStudent(cleaned);
  };

  const handleLoadCode = (e: React.FormEvent) => {
    e.preventDefault();
    const decoded = decodeSaveCode(codeInput);
    if (!decoded) {
      setErrorMsg('That save code looks incomplete or has a typo.');
      return;
    }
    setErrorMsg(null);
    const label =
      codeNameInput.trim() ||
      decoded.username.trim() ||
      newName.trim() ||
      'Student';
    onSelectProfile({ ...decoded, username: label });
  };

  return (
    <div className="min-h-screen paper-grain flex flex-col text-ink">
      <header className="border-b border-line bg-canvas/95">
        <div className="max-w-[960px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <span className="font-display text-lg font-bold tracking-tight text-ink">
            Heart Word Trail
          </span>
          <div className="flex items-center gap-3">
            <PWAInstallButton />
            <span className="hidden sm:inline-flex text-xs text-ink-muted items-center gap-1.5">
              <Lock size={13} />
              Pick a student to begin
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[960px] mx-auto px-5 sm:px-8 py-8 sm:py-12 flex flex-col gap-8">
        <section className="relative rounded-3xl overflow-hidden border border-line bg-[#EEF2EB] p-7 sm:p-10">
          <img
            src={heroWordTrailImg}
            alt="Sunlit storybook garden trail"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-right opacity-30 pointer-events-none select-none"
          />
          <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-teal/30 bg-canvas shrink-0">
              <img
                src={mascotOwlImg}
                alt="Friendly owl guide"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
                Who is playing today?
              </h1>
              <p className="mt-2 text-base text-ink-muted max-w-xl leading-relaxed">
                Pick your name below or start a new student profile. Every student begins on Level 1 with their own fresh word bank and unlocks new levels by earning {UNLOCK_NEXT_STARS} stars on every word.
              </p>
            </div>
          </div>
        </section>

        {errorMsg && (
          <div className="rounded-xl bg-heart-soft text-heart px-4 py-3 text-sm font-medium">
            {errorMsg}
          </div>
        )}

        {/* Saved Students Grid */}
        {savedProfiles.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="font-display text-xl font-bold text-ink">
              Choose your name
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {savedProfiles.map(([key, profile]) => {
                const levelNum =
                  getUnlockedLevelIndex([...HEART_WORDS, ...profile.customWords], profile.wordsMastered) + 1;
                return (
                  <div
                    key={key}
                    className="rounded-2xl border border-line bg-surface p-4 flex items-center justify-between gap-3 hover:border-teal transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProfile(profile)}
                      className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                    >
                      <div className="w-11 h-11 rounded-xl bg-teal-soft text-teal flex items-center justify-center shrink-0">
                        <User size={20} />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display font-bold text-lg text-ink truncate">
                          {profile.username}
                        </div>
                        <div className="text-xs text-ink-muted tabular-nums">
                          Level {levelNum} · {masteredCount(profile)} words mastered
                        </div>
                      </div>
                      <ArrowRight size={17} className="text-teal ml-auto shrink-0" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${profile.username}`}
                      onClick={() => {
                        removeProfile(key);
                        setProfilesVersion((v) => v + 1);
                      }}
                      className="p-2 text-ink-muted/60 hover:text-heart cursor-pointer shrink-0"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* New Student Form */}
        <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8 flex flex-col gap-5">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">
              {savedProfiles.length > 0 ? 'Or start a new student' : 'Start your word trail'}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Starts fresh on Level 1 with all later levels locked until you earn {UNLOCK_NEXT_STARS} stars on every word.
            </p>
          </div>
          <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                setErrorMsg(null);
              }}
              placeholder="Enter student name (e.g. Maya)"
              maxLength={24}
              className="flex-1 px-4 py-3 rounded-xl border border-line bg-canvas text-ink font-reading text-lg focus:outline-2 focus:outline-teal"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-teal text-white font-display font-semibold text-base hover:bg-teal-dark transition-colors wood-tile-teal whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus size={18} />
              Play as Student
            </button>
          </form>

          <div className="border-t border-line pt-4">
            {!showCodeBox ? (
              <button
                type="button"
                onClick={() => setShowCodeBox(true)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber hover:underline cursor-pointer"
              >
                <KeyRound size={15} />
                Have a save code?
              </button>
            ) : (
              <form onSubmit={handleLoadCode} className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-semibold text-ink inline-flex items-center gap-1.5">
                    <KeyRound size={15} className="text-amber" />
                    Load or refresh a student with a save code
                  </label>
                  <p className="text-xs text-ink-muted">
                    Coming from another browser? Type the 3 to 5 words from the save code and pick (or type) the student&apos;s name to update their old profile on this device.
                  </p>
                </div>

                {savedProfiles.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-ink-muted mr-1">Refresh profile:</span>
                    {savedProfiles.map(([key, p]) => {
                      const active = codeNameInput.trim().toLowerCase() === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setCodeNameInput(p.username)}
                          className={`px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                            active
                              ? 'bg-amber-soft border-amber text-ink font-semibold'
                              : 'bg-canvas border-line text-ink-muted hover:text-ink hover:border-amber/60'
                          }`}
                        >
                          {p.username}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={codeNameInput}
                    onChange={(e) => setCodeNameInput(e.target.value)}
                    placeholder="Student name (optional)"
                    maxLength={24}
                    className="sm:w-48 px-4 py-2.5 rounded-xl border border-line bg-canvas font-reading text-base text-ink focus:outline-2 focus:outline-amber"
                  />
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder="e.g. lamp pond gift"
                    autoCapitalize="none"
                    autoCorrect="off"
                    className="flex-1 px-4 py-2.5 rounded-xl border border-line bg-canvas font-reading text-base text-ink focus:outline-2 focus:outline-amber"
                  />
                  <button
                    type="submit"
                    disabled={!codeInput.trim()}
                    className="px-5 py-2.5 rounded-xl bg-amber text-white font-display font-semibold text-sm disabled:opacity-45 hover:opacity-95 wood-tile-amber cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {codeNameInput.trim() ? 'Refresh Profile' : 'Load Progress'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
