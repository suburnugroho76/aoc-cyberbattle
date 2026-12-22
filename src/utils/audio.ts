export type MusicMood = 'menu' | 'arena' | 'victory' | 'silent';

const LS_SOUND = 'aoc_v2_sound_enabled';
const LS_MUSIC = 'aoc_v2_music_enabled';

function readBoolPref(key: string, fallback: boolean): boolean {
  try {
    const raw = localStorage.getItem(key);
    if (raw === '0' || raw === 'false') return false;
    if (raw === '1' || raw === 'true') return true;
    return fallback;
  } catch {
    return fallback;
  }
}

function writeBoolPref(key: string, value: boolean) {
  try {
    localStorage.setItem(key, value ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let sfxGain: GainNode | null = null;
let musicGain: GainNode | null = null;
let musicFilter: BiquadFilterNode | null = null;
let noiseBuffer: AudioBuffer | null = null;

let soundEnabled = typeof window !== 'undefined' ? readBoolPref(LS_SOUND, true) : true;
let musicEnabled = typeof window !== 'undefined' ? readBoolPref(LS_MUSIC, true) : true;
let currentMood: MusicMood = 'menu';
let musicPaused = false;
let userInteracted = false;

let seqTimer: number | null = null;
let seqStep = 0;
let seqMoodRunning: MusicMood | null = null;
let duckRestoreTimer: number | null = null;

function targetMusicLevel(): number {
  if (!soundEnabled || !musicEnabled || currentMood === 'silent') return 0;
  if (musicPaused) return 0.08;
  if (currentMood === 'arena') return 0.24;
  if (currentMood === 'victory') return 0.2;
  return 0.2;
}

function targetFilterFreq(): number {
  if (currentMood === 'arena') return 2250;
  if (currentMood === 'victory') return 2600;
  return 1650;
}

function ensureGraph(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();

    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, audioCtx.currentTime);
    compressor.knee.setValueAtTime(18, audioCtx.currentTime);
    compressor.ratio.setValueAtTime(4, audioCtx.currentTime);
    compressor.attack.setValueAtTime(0.004, audioCtx.currentTime);
    compressor.release.setValueAtTime(0.18, audioCtx.currentTime);
    compressor.connect(audioCtx.destination);

    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(soundEnabled ? 0.95 : 0, audioCtx.currentTime);
    masterGain.connect(compressor);

    sfxGain = audioCtx.createGain();
    sfxGain.gain.setValueAtTime(0.9, audioCtx.currentTime);
    sfxGain.connect(masterGain);

    musicFilter = audioCtx.createBiquadFilter();
    musicFilter.type = 'lowpass';
    musicFilter.frequency.setValueAtTime(targetFilterFreq(), audioCtx.currentTime);
    musicFilter.Q.setValueAtTime(0.7, audioCtx.currentTime);
    musicFilter.connect(masterGain);

    musicGain = audioCtx.createGain();
    musicGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    musicGain.connect(musicFilter);

    // Pre-generate short white noise buffer for subtle percussive ticks
    const length = Math.floor(audioCtx.sampleRate * 0.08);
    noiseBuffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }
  return audioCtx;
}

function applyGainTargets(immediate = false) {
  if (!audioCtx || !masterGain || !musicGain || !musicFilter) return;
  const now = audioCtx.currentTime;
  const mTarget = soundEnabled ? 0.95 : 0.0001;
  const bgmTarget = Math.max(0.0001, targetMusicLevel());
  const freqTarget = targetFilterFreq();

  if (immediate) {
    masterGain.gain.setValueAtTime(mTarget, now);
    musicGain.gain.setValueAtTime(bgmTarget, now);
    musicFilter.frequency.setValueAtTime(freqTarget, now);
  } else {
    masterGain.gain.setTargetAtTime(mTarget, now, 0.04);
    musicGain.gain.setTargetAtTime(bgmTarget, now, 0.18);
    musicFilter.frequency.setTargetAtTime(freqTarget, now, 0.25);
  }
}

function duckMusic(durationMs = 550) {
  if (!audioCtx || !musicGain || !soundEnabled || !musicEnabled || currentMood === 'silent') return;
  const now = audioCtx.currentTime;
  musicGain.gain.setTargetAtTime(Math.max(0.04, targetMusicLevel() * 0.35), now, 0.03);
  if (duckRestoreTimer !== null) {
    window.clearTimeout(duckRestoreTimer);
  }
  duckRestoreTimer = window.setTimeout(() => {
    duckRestoreTimer = null;
    applyGainTargets(false);
  }, durationMs);
}

function playMusicNote(
  freq: number,
  type: OscillatorType,
  duration: number,
  volume: number,
  delay = 0,
  attack = 0.015
) {
  if (!audioCtx || !musicGain || audioCtx.state !== 'running') return;
  const start = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const env = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  env.gain.setValueAtTime(0.0001, start);
  env.gain.linearRampToValueAtTime(volume, start + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(env);
  env.connect(musicGain);
  osc.start(start);
  osc.stop(start + duration + 0.03);
}

function playPadChord(freqs: number[], duration: number, volume = 0.12) {
  freqs.forEach((f) => {
    playMusicNote(f, 'triangle', duration, volume, 0, 0.28);
  });
}

function playKick(volume = 0.34) {
  if (!audioCtx || !musicGain || audioCtx.state !== 'running') return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const env = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(128, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
  env.gain.setValueAtTime(volume, now);
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
  osc.connect(env);
  env.connect(musicGain);
  osc.start(now);
  osc.stop(now + 0.2);
}

function playHat(volume = 0.055) {
  if (!audioCtx || !musicGain || !noiseBuffer || audioCtx.state !== 'running') return;
  const now = audioCtx.currentTime;
  const src = audioCtx.createBufferSource();
  src.buffer = noiseBuffer;
  const hp = audioCtx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(5200, now);
  const env = audioCtx.createGain();
  env.gain.setValueAtTime(volume, now);
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
  src.connect(hp);
  hp.connect(env);
  env.connect(musicGain);
  src.start(now);
  src.stop(now + 0.055);
}

// Note frequency helpers (Hz)
const N = {
  A2: 110.0,
  Bb2: 116.54,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  Cs4: 277.18,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  Fs4: 369.99,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  Cs5: 554.37,
  D5: 587.33,
  E5: 659.25,
  Fs5: 739.99,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
};

const MENU_CHORDS = [
  { bass: N.D3, pad: [N.D4, N.Fs4, N.A4, N.Cs5], arp: [N.D4, N.Fs4, N.A4, N.Cs5, N.A4, N.Fs4, N.E5, N.A4] }, // Dmaj7
  { bass: N.B2, pad: [N.D4, N.Fs4, N.B4], arp: [N.B3, N.D4, N.Fs4, N.A4, N.Fs4, N.D4, N.B4, N.Fs4] }, // Bm7
  { bass: N.G3, pad: [N.B3, N.D4, N.G4, N.Fs4], arp: [N.G4, N.B4, N.D5, N.Fs5, N.D5, N.B4, N.A4, N.B4] }, // Gmaj7
  { bass: N.A2, pad: [N.Cs4, N.E4, N.A4], arp: [N.A4, N.Cs5, N.E5, N.Fs4, N.E5, N.Cs5, N.A4, N.E4] }, // A6
];

const ARENA_CHORDS = [
  { bass: N.D3, arp: [N.D4, N.F4, N.A4, N.F4, N.D5, N.A4, N.F4, N.A4] }, // Dm
  { bass: N.Bb2, arp: [N.Bb3, N.D4, N.F4, N.D4, N.Bb4, N.F4, N.D4, N.F4] }, // Bb
  { bass: N.F3, arp: [N.F4, N.A4, N.C4 * 2, N.A4, N.F5, N.C4 * 2, N.A4, N.F4] }, // F
  { bass: N.C3, arp: [N.C4, N.E4, N.G4, N.E4, N.C4 * 2, N.G4, N.E4, N.G4] }, // C
];

const VICTORY_CHORDS = [
  { bass: N.D3, pad: [N.D4, N.Fs4, N.A4], arp: [N.D5, N.Fs5, N.A5, N.Fs5, N.D5, N.A4, N.Fs5, N.A5] }, // D
  { bass: N.A2, pad: [N.Cs4, N.E4, N.A4], arp: [N.Cs5, N.E5, N.A5, N.E5, N.Cs5, N.A4, N.E5, N.A5] }, // A
  { bass: N.B2, pad: [N.D4, N.Fs4, N.B4], arp: [N.D5, N.Fs5, N.B4, N.Fs5, N.D5, N.B4, N.Fs5, N.D5] }, // Bm
  { bass: N.G3, pad: [N.B3, N.D4, N.G4], arp: [N.G4, N.B4, N.D5, N.G5, N.D5, N.B4, N.G5, N.A5] }, // G
];

function runStep() {
  if (!soundEnabled || !musicEnabled || currentMood === 'silent') return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const ctx = ensureGraph();
  if (!ctx || ctx.state !== 'running') return;

  const barIdx = Math.floor(seqStep / 8) % 4;
  const sub = seqStep % 8;

  if (currentMood === 'menu') {
    const c = MENU_CHORDS[barIdx];
    if (sub === 0) {
      playPadChord(c.pad, 2.75, 0.1);
      playMusicNote(c.bass, 'sine', 2.4, 0.24, 0, 0.08);
    }
    const arpFreq = c.arp[sub];
    if (arpFreq) {
      playMusicNote(arpFreq, 'sine', 0.65, sub % 2 === 0 ? 0.16 : 0.1, 0, 0.012);
    }
  } else if (currentMood === 'arena') {
    const c = ARENA_CHORDS[barIdx];
    // Focused quiz-show pulse
    if (sub === 0 || sub === 4) {
      playKick(musicPaused ? 0.12 : 0.3);
    }
    if (!musicPaused && (sub === 2 || sub === 6)) {
      playHat(0.05);
    }
    // Muted driving bass
    playMusicNote(
      sub % 2 === 0 ? c.bass : c.bass * 2,
      'triangle',
      0.22,
      sub % 2 === 0 ? 0.2 : 0.09,
      0,
      0.01
    );
    // Understated tension arpeggio
    const arpFreq = c.arp[sub];
    if (arpFreq && !musicPaused) {
      playMusicNote(arpFreq, 'triangle', 0.28, sub === 0 || sub === 4 ? 0.15 : 0.11, 0, 0.008);
    }
    if (sub === 0) {
      playPadChord([c.bass * 2, c.arp[1], c.arp[2]], 2.1, 0.065);
    }
  } else if (currentMood === 'victory') {
    const c = VICTORY_CHORDS[barIdx];
    if (sub === 0) {
      playPadChord(c.pad, 2.45, 0.12);
      playMusicNote(c.bass, 'sine', 2.1, 0.24, 0, 0.05);
    }
    const arpFreq = c.arp[sub];
    if (arpFreq) {
      playMusicNote(arpFreq, 'sine', 0.55, 0.14, 0, 0.01);
    }
  }

  seqStep = (seqStep + 1) % 32;
}

function getStepMs(mood: MusicMood): number {
  if (mood === 'arena') return 268; // ~112 BPM eighth notes
  if (mood === 'victory') return 312; // ~96 BPM eighth notes
  return 348; // ~86 BPM eighth notes
}

function stopSequencer() {
  if (seqTimer !== null) {
    window.clearInterval(seqTimer);
    seqTimer = null;
  }
  seqMoodRunning = null;
}

function syncSequencer() {
  if (typeof window === 'undefined') return;
  const shouldPlay =
    userInteracted &&
    soundEnabled &&
    musicEnabled &&
    currentMood !== 'silent' &&
    !(typeof document !== 'undefined' && document.hidden);

  if (!shouldPlay) {
    stopSequencer();
    applyGainTargets(false);
    return;
  }

  const ctx = ensureGraph();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  applyGainTargets(false);

  if (seqTimer !== null && seqMoodRunning === currentMood) {
    return;
  }

  stopSequencer();
  seqMoodRunning = currentMood;
  seqStep = 0;
  runStep();
  seqTimer = window.setInterval(runStep, getStepMs(currentMood));
}

export function unlockAudio() {
  if (typeof window === 'undefined') return;
  userInteracted = true;
  const ctx = ensureGraph();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx
      .resume()
      .then(() => {
        applyGainTargets(false);
        syncSequencer();
      })
      .catch(() => {});
  } else {
    applyGainTargets(false);
    syncSequencer();
  }
}

if (typeof window !== 'undefined') {
  const onGesture = () => {
    unlockAudio();
    if (audioCtx && audioCtx.state === 'running') {
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('touchstart', onGesture);
      window.removeEventListener('click', onGesture);
      window.removeEventListener('keydown', onGesture);
    }
  };
  window.addEventListener('pointerdown', onGesture, { passive: true });
  window.addEventListener('touchstart', onGesture, { passive: true });
  window.addEventListener('click', onGesture, { passive: true });
  window.addEventListener('keydown', onGesture, { passive: true });

  document.addEventListener('visibilitychange', () => {
    syncSequencer();
  });
}

function tone(
  freq: number,
  type: OscillatorType,
  duration: number,
  volume = 0.1,
  offsetSec = 0
) {
  if (!soundEnabled) return;
  try {
    if (!userInteracted) unlockAudio();
    const ctx = ensureGraph();
    if (!ctx || !sfxGain) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const start = ctx.currentTime + offsetSec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(sfxGain);
    osc.start(start);
    osc.stop(start + duration + 0.025);
  } catch {
    // ignore audio block errors
  }
}

export function setMusicMood(mood: MusicMood) {
  if (currentMood === mood) return;
  currentMood = mood;
  syncSequencer();
}

export function setMusicPaused(paused: boolean) {
  if (musicPaused === paused) return;
  musicPaused = paused;
  applyGainTargets(false);
}

export function setSoundEnabled(next: boolean) {
  soundEnabled = next;
  writeBoolPref(LS_SOUND, next);
  if (next) {
    unlockAudio();
  } else {
    syncSequencer();
  }
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setMusicEnabled(next: boolean) {
  musicEnabled = next;
  writeBoolPref(LS_MUSIC, next);
  if (next && soundEnabled) {
    unlockAudio();
  } else {
    syncSequencer();
  }
}

export function isMusicEnabled(): boolean {
  return musicEnabled;
}

export function getAudioState() {
  return {
    soundEnabled,
    musicEnabled,
    mood: currentMood,
    musicPaused,
    unlocked: userInteracted,
    ctxState: audioCtx?.state ?? 'none',
    seqRunning: seqTimer !== null,
  };
}

export const sfx = {
  buzzAlpha: () => {
    tone(293.66, 'triangle', 0.13, 0.16, 0);
    tone(440, 'triangle', 0.22, 0.14, 0.055);
  },
  buzzBravo: () => {
    tone(220, 'sawtooth', 0.12, 0.1, 0);
    tone(329.63, 'triangle', 0.22, 0.14, 0.055);
  },
  startGong: () => {
    duckMusic(950);
    tone(146.83, 'triangle', 0.5, 0.18, 0);
    tone(293.66, 'sine', 0.58, 0.14, 0.07);
    tone(440, 'triangle', 0.68, 0.12, 0.16);
  },
  tick: () => tone(784, 'sine', 0.055, 0.07, 0),
  correct: () => {
    duckMusic(550);
    tone(523.25, 'triangle', 0.13, 0.14, 0);
    tone(659.25, 'triangle', 0.15, 0.14, 0.08);
    tone(783.99, 'triangle', 0.28, 0.15, 0.165);
  },
  wrong: () => {
    duckMusic(550);
    tone(196, 'sawtooth', 0.18, 0.1, 0);
    tone(155.56, 'sawtooth', 0.28, 0.1, 0.11);
  },
  powerup: () => {
    tone(440, 'sine', 0.09, 0.1, 0);
    tone(659.25, 'sine', 0.13, 0.11, 0.055);
    tone(880, 'sine', 0.19, 0.11, 0.12);
  },
  chime: () => {
    tone(587.33, 'sine', 0.18, 0.1, 0);
    tone(880, 'sine', 0.26, 0.09, 0.06);
  },
  victory: () => {
    duckMusic(1200);
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
      tone(n, 'triangle', 0.36, 0.14, i * 0.115);
    });
  },
};
