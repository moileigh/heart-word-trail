let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(
  ctx: AudioContext,
  freq: number,
  duration: number,
  startOffset: number,
  type: OscillatorType = 'triangle',
  volume = 0.12,
  endFreq?: number
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  const start = ctx.currentTime + startOffset;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playTileTap(muted: boolean) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  tone(ctx, 420, 0.07, 0, 'triangle', 0.1, 290);
}

export function playBubblePop(muted: boolean) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  tone(ctx, 280, 0.09, 0, 'sine', 0.16, 860);
  tone(ctx, 640, 0.08, 0.03, 'triangle', 0.06, 1180);
}

export function playCorrect(muted: boolean) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  // Warm marimba triad
  tone(ctx, 523.25, 0.18, 0, 'triangle', 0.14);
  tone(ctx, 659.25, 0.18, 0.08, 'triangle', 0.14);
  tone(ctx, 783.99, 0.34, 0.16, 'triangle', 0.16);
}

export function playWrong(muted: boolean) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  // Soft gentle wooden boop
  tone(ctx, 260, 0.14, 0, 'sine', 0.1, 195);
}

export function playVictory(muted: boolean) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, idx) => {
    tone(ctx, f, idx === notes.length - 1 ? 0.55 : 0.16, idx * 0.1, 'triangle', 0.14);
  });
  tone(ctx, 1318.5, 0.45, 0.36, 'sine', 0.08);
}

export function playStickerUnlock(muted: boolean) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  const notes = [587.33, 739.99, 880, 1174.66];
  notes.forEach((f, idx) => {
    tone(ctx, f, 0.28, idx * 0.075, 'sine', 0.11);
  });
}

let cachedVoice: SpeechSynthesisVoice | null = null;

function pickFriendlyVoice(): SpeechSynthesisVoice | null {
  if (cachedVoice) return cachedVoice;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const preferred = ['Samantha', 'Karen', 'Google US English', 'Ava', 'Allison', 'Aria', 'Tessa'];
  for (const name of preferred) {
    const match = voices.find((v) => v.name.includes(name) && v.lang.startsWith('en'));
    if (match) {
      cachedVoice = match;
      return match;
    }
  }
  const enUs = voices.find((v) => v.lang === 'en-US') || voices.find((v) => v.lang.startsWith('en'));
  cachedVoice = enUs || null;
  return cachedVoice;
}

export function speakText(text: string, muted: boolean, rate = 0.85, onEnd?: () => void) {
  if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voice = pickFriendlyVoice();
    if (voice) utter.voice = voice;
    utter.lang = 'en-US';
    utter.rate = rate;
    utter.pitch = 1.04;
    if (onEnd) {
      utter.onend = onEnd;
      utter.onerror = onEnd;
    }
    window.speechSynthesis.speak(utter);
  } catch {
    if (onEnd) onEnd();
  }
}

export function stopSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}
