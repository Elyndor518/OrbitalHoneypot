import { HISTORY_ERAS, type HistoryEra } from './eras';

/**
 * Spatialized procedural Web Audio synthesizer for HistoryShip3D.
 * Zero external audio files required; safely guards autoplay limits and cleans up cleanly.
 */
export class ShipAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private waveGain: GainNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private techTimer: number | null = null;
  private creakTimer: number | null = null;
  private muted = false;
  private currentEraIdx = 0;
  private atSea = false;
  private started = false;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      const target = muted ? 0.0001 : 0.48;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12);
    }
  }

  public ensureStarted() {
    if (this.started) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = this.muted ? 0.0001 : 0.48;
      master.connect(ctx.destination);
      this.masterGain = master;

      // Shared pink/brown-like noise buffer (3 seconds looping)
      const bufSize = ctx.sampleRate * 3;
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.04 * white) / 1.04;
        lastOut = data[i];
        data[i] *= 2.8;
      }

      // Ocean waves bed (lowpass noise, subtly stereo-panned)
      const waveSrc = ctx.createBufferSource();
      waveSrc.buffer = noiseBuf;
      waveSrc.loop = true;
      const waveFilter = ctx.createBiquadFilter();
      waveFilter.type = 'lowpass';
      waveFilter.frequency.value = 340;
      const waveGain = ctx.createGain();
      waveGain.gain.value = 0.09;
      waveSrc.connect(waveFilter);
      waveFilter.connect(waveGain);
      waveGain.connect(master);
      waveSrc.start();
      this.waveGain = waveGain;

      // Slow wave LFO modulation
      const waveLfo = ctx.createOscillator();
      waveLfo.frequency.value = 0.14;
      const waveLfoGain = ctx.createGain();
      waveLfoGain.gain.value = 110;
      waveLfo.connect(waveLfoGain);
      waveLfoGain.connect(waveFilter.frequency);
      waveLfo.start();

      // Sea wind (bandpass noise)
      const windSrc = ctx.createBufferSource();
      windSrc.buffer = noiseBuf;
      windSrc.loop = true;
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 540;
      windFilter.Q.value = 1.6;
      const windGain = ctx.createGain();
      windGain.gain.value = 0.03;
      windSrc.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(master);
      windSrc.start();
      this.windFilter = windFilter;
      this.windGain = windGain;

      // Engine / propulsion hum drone (adjusted smoothly per era)
      const engineOsc = ctx.createOscillator();
      engineOsc.type = 'sawtooth';
      engineOsc.frequency.value = 52;
      const engineFilter = ctx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 115;
      const engineGain = ctx.createGain();
      engineGain.gain.value = 0.0;
      engineOsc.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(master);
      engineOsc.start();
      this.engineOsc = engineOsc;
      this.engineGain = engineGain;

      // Periodic era-specific computing clicks/beeps/chimes
      this.techTimer = window.setInterval(() => {
        if (!this.atSea || this.muted) return;
        this.playTechTexturePulse();
      }, 1550);

      // Periodic subtle hull creak sound
      this.creakTimer = window.setInterval(() => {
        if (this.muted || Math.random() > 0.45) return;
        this.playHullCreak();
      }, 4200);

      this.started = true;
      this.updateEnvironment(this.currentEraIdx, this.atSea);
    } catch {
      // Autoplay or audio unsupported
    }
  }

  public updateEnvironment(eraIdx: number, atSea: boolean) {
    this.currentEraIdx = eraIdx;
    this.atSea = atSea;
    if (!this.ctx || !this.waveGain || !this.windGain || !this.windFilter || !this.engineOsc || !this.engineGain) {
      return;
    }
    const era: HistoryEra = HISTORY_ERAS[eraIdx] || HISTORY_ERAS[0];
    const now = this.ctx.currentTime;
    const seaFactor = atSea ? 1.0 : 0.48;

    this.waveGain.gain.setTargetAtTime(era.atmosphere.waveLevel * 0.2 * seaFactor, now, 0.7);
    this.windGain.gain.setTargetAtTime(era.atmosphere.windLevel * 0.14 * seaFactor, now, 0.7);
    this.windFilter.frequency.setTargetAtTime(380 + era.atmosphere.windLevel * 580, now, 0.9);

    // Engine profile per naval era
    if (!atSea) {
      this.engineGain.gain.setTargetAtTime(0.015, now, 0.5);
      this.engineOsc.frequency.setTargetAtTime(42, now, 0.5);
    } else if (era.audioProfile === 'sail' || era.audioProfile === 'galley') {
      this.engineGain.gain.setTargetAtTime(0.0, now, 0.6);
    } else if (era.audioProfile === 'steam') {
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.setTargetAtTime(34, now, 0.6);
      this.engineGain.gain.setTargetAtTime(0.055, now, 0.6);
    } else if (era.audioProfile === 'mainframe') {
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.setTargetAtTime(48, now, 0.6);
      this.engineGain.gain.setTargetAtTime(0.06, now, 0.6);
    } else if (era.audioProfile === 'crt') {
      this.engineOsc.type = 'triangle';
      this.engineOsc.frequency.setTargetAtTime(58, now, 0.5);
      this.engineGain.gain.setTargetAtTime(0.042, now, 0.5);
    } else if (era.audioProfile === 'web') {
      this.engineOsc.type = 'sine';
      this.engineOsc.frequency.setTargetAtTime(64, now, 0.5);
      this.engineGain.gain.setTargetAtTime(0.036, now, 0.5);
    } else {
      // Quantum futuristic smooth hum
      this.engineOsc.type = 'sine';
      this.engineOsc.frequency.setTargetAtTime(84, now, 0.6);
      this.engineGain.gain.setTargetAtTime(0.028, now, 0.6);
    }
  }

  private playHullCreak() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const era = HISTORY_ERAS[this.currentEraIdx];
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    const base = era.audioProfile === 'sail' || era.audioProfile === 'galley' ? 115 : 82;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 0.62, now + 0.55);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.022, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.65);
  }

  private playTechTexturePulse() {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const profile = HISTORY_ERAS[this.currentEraIdx]?.audioProfile || 'quantum';
    const panner = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    const out: AudioNode = panner || this.masterGain;
    if (panner) {
      panner.pan.value = (Math.random() - 0.5) * 0.9;
      panner.connect(this.masterGain);
    }

    if (profile === 'quantum') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      const f = notes[Math.floor(Math.random() * notes.length)];
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.028, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.6);
    } else if (profile === 'web') {
      // Soft modem/data blip pair
      [1180, 1460].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f + Math.random() * 140, now + idx * 0.07);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now + idx * 0.07);
        g.gain.exponentialRampToValueAtTime(0.018, now + idx * 0.07 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.07 + 0.08);
        osc.connect(g);
        g.connect(out);
        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.1);
      });
    } else if (profile === 'crt') {
      // Mechanical keyboard / disk seek click burst
      const clicks = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < clicks; i++) {
        const t = now + i * (0.06 + Math.random() * 0.05);
        const osc = ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(900 + Math.random() * 700, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.018, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.024);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.03);
      }
    } else if (profile === 'mainframe') {
      // Vacuum-tube relay beep & punch-card flutter
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420 + Math.floor(Math.random() * 4) * 110, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.03, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.16);
    } else if (profile === 'steam') {
      // Brass mechanical gear / escapement clack
      const t = now;
      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(260, t);
      osc.frequency.exponentialRampToValueAtTime(95, t + 0.045);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.026, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.06);
    } else if (profile === 'sail') {
      // Pascaline brass wheel click
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(620 + Math.random() * 180, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.018, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.04);
    } else {
      // Bronze Antikythera chime / oar dip
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(360 + Math.random() * 80, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.022, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.4);
    }
  }

  public playShipHorn(low = true) {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const freqs = low ? [72, 108, 144] : [110, 165, 220];
    const dur = low ? 2.4 : 1.35;
    const hornGain = ctx.createGain();
    hornGain.gain.setValueAtTime(0.0001, now);
    hornGain.gain.exponentialRampToValueAtTime(0.24, now + 0.25);
    hornGain.gain.exponentialRampToValueAtTime(0.19, now + dur * 0.65);
    hornGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(low ? 320 : 480, now);
    filter.connect(hornGain);
    hornGain.connect(this.masterGain);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime((idx - 1) * 6, now);
      const g = ctx.createGain();
      g.gain.value = idx === 0 ? 0.5 : 0.28;
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.08);
    });
  }

  public playEraTransitionWhoosh(eraIdx: number) {
    this.ensureStarted();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    // Resonant time-sweep chime
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const startF = 620 - eraIdx * 52;
    osc.frequency.setValueAtTime(startF * 1.45, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(120, startF * 0.68), now + 0.68);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.16, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.78);
  }

  public playThunderRumble() {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = 2.6;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.05 * w) / 1.05;
      d[i] = last * 3.0;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(160, now);
    lp.frequency.exponentialRampToValueAtTime(60, now + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.28, now + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    src.start(now);
  }

  public dispose() {
    if (this.techTimer !== null) window.clearInterval(this.techTimer);
    if (this.creakTimer !== null) window.clearInterval(this.creakTimer);
    this.techTimer = null;
    this.creakTimer = null;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.started = false;
  }
}
