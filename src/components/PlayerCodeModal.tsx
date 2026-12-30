import { useMemo, useState } from 'react';
import { X, Copy, Check, User, KeyRound, Trash2 } from 'lucide-react';
import {
  PlayerProgress,
  decodeSaveCode,
  encodeSaveCode,
  loadProfiles,
  removeProfile,
} from '../data/stickers';

interface PlayerCodeModalProps {
  progress: PlayerProgress;
  onClose: () => void;
  onUpdateUsername: (name: string) => void;
  onLoadProgress: (loaded: PlayerProgress) => void;
  onNewStudent: (name: string) => void;
}

export function PlayerCodeModal({
  progress,
  onClose,
  onUpdateUsername,
  onLoadProgress,
  onNewStudent,
}: PlayerCodeModalProps) {
  const [nameInput, setNameInput] = useState(progress.username);
  const [codeInput, setCodeInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [profilesVersion, setProfilesVersion] = useState(0);

  const saveCode = useMemo(() => encodeSaveCode(progress), [progress]);
  const isFullCode = saveCode.startsWith('HWT2-');
  const savedProfiles = useMemo(() => {
    void profilesVersion;
    return Object.entries(loadProfiles()).sort((a, b) =>
      (b[1].totalStars || 0) - (a[1].totalStars || 0)
    );
  }, [profilesVersion]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(saveCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatusMsg({ kind: 'err', text: 'Select the code box and copy it manually.' });
    }
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) return;
    const key = cleaned.toLowerCase();
    const currentKey = progress.username.trim().toLowerCase();
    const profiles = loadProfiles();

    // If they typed the name of a different existing saved student, switch to that student's own Word Bank
    if (profiles[key] && key !== currentKey) {
      onLoadProgress({
        ...profiles[key],
        muted: progress.muted,
        showHeartHints: progress.showHeartHints,
      });
      setNameInput(profiles[key].username);
      setProfilesVersion((v) => v + 1);
      setStatusMsg({
        kind: 'ok',
        text: `Switched to "${profiles[key].username}" with their own word bank.`,
      });
      return;
    }

    // If a student is already signed in and someone types a DIFFERENT new name,
    // start a fresh student profile so the word bank resets cleanly instead of copying 3-star words!
    if (currentKey && key !== currentKey) {
      onNewStudent(cleaned);
      setProfilesVersion((v) => v + 1);
      setStatusMsg({
        kind: 'ok',
        text: `Started a fresh word bank for "${cleaned}". Previous student was saved.`,
      });
      return;
    }

    onUpdateUsername(cleaned);
    setProfilesVersion((v) => v + 1);
    setStatusMsg({ kind: 'ok', text: `Saved profile name "${cleaned}" on this device.` });
  };

  const handleRenameCurrent = () => {
    const cleaned = nameInput.trim();
    if (!cleaned) return;
    onUpdateUsername(cleaned);
    setProfilesVersion((v) => v + 1);
    setStatusMsg({ kind: 'ok', text: `Renamed current profile to "${cleaned}".` });
  };

  const handleSwitchProfile = (profile: PlayerProgress) => {
    onLoadProgress({ ...profile, muted: progress.muted, showHeartHints: progress.showHeartHints });
    setNameInput(profile.username);
    setStatusMsg({
      kind: 'ok',
      text: `Loaded ${profile.username || 'player'} (${profile.totalStars} stars).`,
    });
  };

  const handleStartNew = () => {
    const cleaned = nameInput.trim();
    if (!cleaned) {
      setStatusMsg({ kind: 'err', text: 'Type a username first to start a fresh student profile.' });
      return;
    }
    onNewStudent(cleaned);
    setProfilesVersion((v) => v + 1);
    setStatusMsg({ kind: 'ok', text: `Started a fresh word bank and trail for "${cleaned}".` });
  };

  const typedKey = nameInput.trim().toLowerCase();
  const currentKey = progress.username.trim().toLowerCase();
  const isDifferentName = Boolean(currentKey && typedKey && typedKey !== currentKey);

  const handleImportCode = (e: React.FormEvent) => {
    e.preventDefault();
    const decoded = decodeSaveCode(codeInput);
    if (!decoded) {
      setStatusMsg({
        kind: 'err',
        text: 'That save code looks incomplete or has a typo. Double-check and try again.',
      });
      return;
    }
    const targetName =
      decoded.username.trim() ||
      progress.username.trim() ||
      nameInput.trim() ||
      'Student';
    const refreshed: PlayerProgress = {
      ...decoded,
      username: targetName,
      muted: progress.muted,
      showHeartHints: progress.showHeartHints,
    };
    onLoadProgress(refreshed);
    setNameInput(targetName);
    setCodeInput('');
    setProfilesVersion((v) => v + 1);
    setStatusMsg({
      kind: 'ok',
      text: `Refreshed "${targetName}" (${refreshed.totalStars} stars, ${refreshed.unlockedStickers.length} stickers)!`,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="player-code-title"
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-surface border border-line shadow-xl p-6 sm:p-8 flex flex-col gap-6 animate-pop-in">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="player-code-title" className="font-display text-2xl font-bold text-ink">
              Student Name &amp; Save Code
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Save progress by username on this device, or use your code on any computer.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-xl bg-well text-ink-muted hover:text-ink flex items-center justify-center cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {statusMsg && (
          <div
            className={`px-4 py-2.5 rounded-xl text-sm font-medium ${
              statusMsg.kind === 'ok'
                ? 'bg-teal-soft text-teal'
                : 'bg-heart-soft text-heart'
            }`}
          >
            {statusMsg.text}
          </div>
        )}

        {/* Section 1: Username */}
        <form onSubmit={handleSaveName} className="flex flex-col gap-3">
          <label className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
            <User size={16} className="text-teal" />
            Student username
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="e.g. Maya"
              maxLength={24}
              className="flex-1 min-w-[160px] px-3.5 py-2.5 rounded-xl border border-line bg-canvas text-ink font-reading text-base focus:outline-2 focus:outline-teal"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-teal text-white font-display font-semibold text-sm hover:bg-teal-dark transition-colors cursor-pointer"
            >
              {isDifferentName ? 'Switch / Start Fresh' : 'Save Name'}
            </button>
            <button
              type="button"
              onClick={handleStartNew}
              className="px-3.5 py-2.5 rounded-xl bg-well text-ink text-sm font-medium hover:bg-line/70 transition-colors cursor-pointer"
            >
              New Student
            </button>
          </div>
          {isDifferentName && (
            <p className="text-xs text-ink-muted">
              Switching saves &ldquo;{progress.username}&rdquo; and resets the word bank for &ldquo;{nameInput.trim()}&rdquo;.{' '}
              <button
                type="button"
                onClick={handleRenameCurrent}
                className="underline text-teal hover:text-teal-dark cursor-pointer"
              >
                Just rename &ldquo;{progress.username}&rdquo; instead
              </button>
            </p>
          )}
        </form>

        {/* Saved Profiles on this Device */}
        {savedProfiles.length > 0 && (
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-ink-muted">
              Saved students on this device
            </span>
            <div className="flex flex-wrap gap-2">
              {savedProfiles.map(([key, p]) => {
                const isCurrent = progress.username.trim().toLowerCase() === key;
                return (
                  <div
                    key={key}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm ${
                      isCurrent
                        ? 'bg-teal-soft border-teal/40 text-teal font-semibold'
                        : 'bg-canvas border-line text-ink'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSwitchProfile(p)}
                      className="cursor-pointer tabular-nums"
                    >
                      {p.username} · {p.totalStars}★
                    </button>
                    {!isCurrent && (
                      <button
                        type="button"
                        aria-label={`Remove ${p.username}`}
                        onClick={() => {
                          removeProfile(key);
                          setProfilesVersion((v) => v + 1);
                        }}
                        className="text-ink-muted hover:text-heart cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <hr className="border-line" />

        {/* Section 2: Copy Save Code */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
              <KeyRound size={16} className="text-amber" />
              {isFullCode ? 'Your full save code' : 'Your 3-word save code'}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal hover:underline cursor-pointer"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? 'Copied!' : 'Copy Code'}
            </button>
          </div>
          <div className="rounded-2xl border-2 border-amber/35 bg-amber-soft/60 px-4 py-4 flex flex-wrap items-center justify-center gap-3">
            {isFullCode ? (
              <code className="w-full px-4 py-3 rounded-xl bg-surface border border-amber/30 font-mono text-xs text-ink break-all select-all">
                {saveCode}
              </code>
            ) : (
              saveCode.split('-').map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  className="px-4 py-2 rounded-xl bg-surface border border-amber/30 font-reading font-bold text-2xl text-ink shadow-xs"
                >
                  {word}
                </span>
              ))
            )}
          </div>
          <p className="text-xs text-ink-muted">
            {isFullCode
              ? 'Copy this full save code to restore your exact stars, stickers, custom words, and progress on another computer or tablet.'
              : 'Write down these 3 easy words to pick up your stars, stickers, and progress on another computer or tablet.'}
          </p>
        </div>

        {/* Section 3: Load / Refresh with Save Code */}
        <form onSubmit={handleImportCode} className="flex flex-col gap-2.5">
          <label className="text-sm font-semibold text-ink">
            Load or refresh with a save code
          </label>
          <p className="text-xs text-ink-muted">
            {progress.username
              ? `Brought a code from another browser? Enter it here to refresh "${progress.username}" on this device.`
              : 'Enter a save code from another browser to restore your progress.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="e.g. lamp pond gift or HWT2-..."
              autoCapitalize="none"
              autoCorrect="off"
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-line bg-canvas text-base font-reading text-ink focus:outline-2 focus:outline-teal"
            />
            <button
              type="submit"
              disabled={!codeInput.trim()}
              className="px-4 py-2.5 rounded-xl bg-amber text-white font-display font-semibold text-sm disabled:opacity-45 hover:opacity-95 wood-tile-amber cursor-pointer whitespace-nowrap shrink-0"
            >
              {progress.username ? 'Refresh Profile' : 'Load Progress'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
