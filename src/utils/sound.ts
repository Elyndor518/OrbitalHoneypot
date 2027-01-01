let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playFeedbackTone(kind: 'ok' | 'ko' | 'win' | 'launch', muted: boolean): void {
  if (muted) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const playNote = (freq: number, start: number, duration: number, type: OscillatorType = 'sine', gain = 0.08) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.001, start);
      g.gain.exponentialRampToValueAtTime(gain, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    };

    if (kind === 'ok') {
      playNote(523.25, now, 0.12, 'triangle', 0.07);
      playNote(659.25, now + 0.08, 0.16, 'triangle', 0.07);
    } else if (kind === 'ko') {
      playNote(240, now, 0.16, 'sawtooth', 0.04);
      playNote(196, now + 0.1, 0.2, 'sawtooth', 0.04);
    } else if (kind === 'win') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        playNote(f, now + idx * 0.09, 0.24, 'triangle', 0.08);
      });
    } else if (kind === 'launch') {
      playNote(160, now, 0.35, 'sine', 0.06);
      playNote(320, now + 0.15, 0.35, 'triangle', 0.05);
    }
  } catch {
    // Ignore audio context restrictions
  }
}

export function startLaunchAudio(muted: boolean): {
  setThrust: (level: number) => void;
  stop: () => void;
} {
  if (muted) {
    return { setThrust: () => {}, stop: () => {} };
  }
  try {
    const ctx = getCtx();
    if (!ctx) return { setThrust: () => {}, stop: () => {} };

    // Filtered white-noise rocket engine roar
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 140;

    const gain = ctx.createGain();
    gain.gain.value = 0.0001;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    return {
      setThrust: (level: number) => {
        const now = ctx.currentTime;
        const clamped = Math.max(0, Math.min(1, level));
        gain.gain.setTargetAtTime(clamped * 0.09, now, 0.12);
        filter.frequency.setTargetAtTime(110 + clamped * 420, now, 0.15);
      },
      stop: () => {
        try {
          gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05);
          noise.stop(ctx.currentTime + 0.15);
        } catch {
          // ignore
        }
      },
    };
  } catch {
    return { setThrust: () => {}, stop: () => {} };
  }
}

