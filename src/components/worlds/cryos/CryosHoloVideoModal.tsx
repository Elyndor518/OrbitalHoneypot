import { useEffect, useRef, useState } from 'react';
import { Film, Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';

export interface CryosHoloAct {
  start: number;
  end: number;
  label: string;
  title: string;
  narration: string;
  danger: boolean;
}

interface CryosHoloVideoModalProps {
  acts: CryosHoloAct[];
  duration: number;
  onClose: () => void;
}

function getActIndex(acts: CryosHoloAct[], t: number): number {
  for (let i = 0; i < acts.length; i++) {
    if (t < acts[i].end) return i;
  }
  return acts.length - 1;
}

export function CryosHoloVideoModal({ acts, duration, onClose }: CryosHoloVideoModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const timeRef = useRef(0);
  const playingRef = useRef(true);
  const lastSpokenActRef = useRef(-1);

  playingRef.current = playing;

  const actIdx = getActIndex(acts, currentTime);
  const activeAct = acts[actIdx] ?? acts[0];

  const speakAct = (idx: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      if (!voiceEnabled) return;
      const act = acts[idx];
      if (!act) return;
      const cleanText = `${act.title}. ${act.narration.replace(/[«»]/g, '')}`;
      const utter = new SpeechSynthesisUtterance(cleanText);
      utter.lang = 'fr-FR';
      utter.rate = 0.96;
      utter.pitch = act.danger ? 0.86 : 1.02;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore synthesis errors in restricted environments
    }
  };

  useEffect(() => {
    if (playing && voiceEnabled && lastSpokenActRef.current !== actIdx) {
      lastSpokenActRef.current = actIdx;
      speakAct(actIdx);
    }
    if (!playing || !voiceEnabled) {
      try {
        window.speechSynthesis?.cancel();
      } catch {
        // ignore
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actIdx, playing, voiceEnabled]);

  useEffect(() => {
    return () => {
      try {
        window.speechSynthesis?.cancel();
      } catch {
        // ignore
      }
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let uiAccum = 0;

    // Seeded starfield for deterministic cinematic motion
    const stars = Array.from({ length: 120 }, (_, i) => ({
      x: ((i * 197.3) % 1000) / 1000,
      y: ((i * 353.7) % 620) / 1000,
      r: 0.7 + (i % 4) * 0.45,
      p: i * 1.13,
    }));

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (playingRef.current) {
        timeRef.current += dt;
        if (timeRef.current >= duration) {
          timeRef.current = duration;
          playingRef.current = false;
          setPlaying(false);
        }
      }

      const t = timeRef.current;
      const idx = getActIndex(acts, t);
      const act = acts[idx] ?? acts[0];
      const localP = Math.max(0, Math.min(1, (t - act.start) / Math.max(0.1, act.end - act.start)));
      const W = canvas.width;
      const H = canvas.height;
      const cx = W * 0.5;

      // Background atmospheric gradient per act
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      if (idx === 0) {
        bg.addColorStop(0, '#041428');
        bg.addColorStop(0.55, '#0b2d52');
        bg.addColorStop(1, '#103c5e');
      } else if (idx === 1) {
        bg.addColorStop(0, '#061933');
        bg.addColorStop(0.5, '#0d3b66');
        bg.addColorStop(1, '#155078');
      } else if (idx === 2) {
        bg.addColorStop(0, '#140814');
        bg.addColorStop(0.5, '#2b0f1e');
        bg.addColorStop(1, '#3d1020');
      } else if (idx === 3) {
        bg.addColorStop(0, '#1a060b');
        bg.addColorStop(0.55, '#3b0e18');
        bg.addColorStop(1, '#180c18');
      } else {
        bg.addColorStop(0, '#030d1d');
        bg.addColorStop(0.6, '#08203a');
        bg.addColorStop(1, '#0b2d47');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Stars
      for (const s of stars) {
        const tw = 0.4 + 0.6 * Math.sin(t * 2.2 + s.p);
        ctx.fillStyle = act.danger
          ? `rgba(255, 190, 190, ${(tw * 0.55).toFixed(2)})`
          : `rgba(210, 240, 255, ${(tw * 0.85).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Twin Altaïr blue suns (faded during corruption)
      const sunAlpha = idx === 2 || idx === 3 ? 0.35 : 0.92;
      [
        { x: W * 0.28, y: H * 0.24, r: 28, c: '#7dd3fc' },
        { x: W * 0.34, y: H * 0.2, r: 16, c: '#bae6fd' },
      ].forEach((sun) => {
        const g = ctx.createRadialGradient(sun.x, sun.y, 2, sun.x, sun.y, sun.r * 2.8);
        g.addColorStop(0, idx >= 2 && idx <= 3 ? `rgba(248, 113, 113, ${sunAlpha})` : `rgba(186, 230, 253, ${sunAlpha})`);
        g.addColorStop(0.35, idx >= 2 && idx <= 3 ? `rgba(190, 18, 60, ${sunAlpha * 0.4})` : `rgba(56, 189, 248, ${sunAlpha * 0.45})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sun.x, sun.y, sun.r * 2.8, 0, Math.PI * 2);
        ctx.fill();
      });

      // Distant glacial mountain silhouette
      ctx.fillStyle = idx === 2 || idx === 3 ? '#1a0a12' : '#081d34';
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, H * 0.72);
      const peaks = [
        [0.12, 0.56],
        [0.24, 0.68],
        [0.36, 0.5],
        [0.5, 0.64],
        [0.64, 0.48],
        [0.78, 0.65],
        [0.9, 0.54],
        [1.0, 0.7],
      ];
      for (const [px, py] of peaks) {
        ctx.lineTo(px * W, py * H);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // Act-specific animated hologram storytelling visuals
      const groundY = H * 0.76;
      if (idx === 0) {
        // Act I: Warm thermal lake + first living frost dome growing
        const lakeG = ctx.createRadialGradient(cx, groundY + 14, 18, cx, groundY + 14, 210);
        lakeG.addColorStop(0, 'rgba(56, 189, 248, 0.78)');
        lakeG.addColorStop(0.6, 'rgba(14, 116, 144, 0.36)');
        lakeG.addColorStop(1, 'rgba(14, 116, 144, 0)');
        ctx.fillStyle = lakeG;
        ctx.beginPath();
        ctx.ellipse(cx, groundY + 18, 220, 42, 0, 0, Math.PI * 2);
        ctx.fill();

        const domeR = 40 + localP * 110;
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(cx, groundY + 4, domeR, Math.PI, 0, false);
        ctx.stroke();

        // Emerging breath wisps
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI + t * 0.4;
          const r = 30 + ((t * 42 + i * 28) % 130);
          ctx.fillStyle = `rgba(186, 230, 253, ${(1 - r / 160).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * r, groundY - Math.sin(ang) * r * 0.78, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (idx === 1) {
        // Act II: Flourishing spire city + luminous AI core VERBE-0
        for (let i = -5; i <= 5; i++) {
          const sx = cx + i * 44;
          const sh = (65 + Math.cos(i * 0.6) * 85) * Math.min(1, localP * 1.4 + 0.3);
          const sg = ctx.createLinearGradient(sx, groundY - sh, sx, groundY);
          sg.addColorStop(0, 'rgba(186, 230, 253, 0.92)');
          sg.addColorStop(1, 'rgba(14, 165, 233, 0.25)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.moveTo(sx - 10, groundY);
          ctx.lineTo(sx, groundY - sh);
          ctx.lineTo(sx + 10, groundY);
          ctx.closePath();
          ctx.fill();
        }
        // Rotating orbital rings + serene core VERBE-0
        ctx.save();
        ctx.translate(cx, H * 0.38);
        [68, 94].forEach((rr, ri) => {
          ctx.strokeStyle = ri === 0 ? 'rgba(103, 232, 249, 0.85)' : 'rgba(253, 230, 138, 0.55)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(0, 0, rr, rr * 0.34, t * (ri === 0 ? 0.6 : -0.45), 0, Math.PI * 2);
          ctx.stroke();
        });
        const cg = ctx.createRadialGradient(0, 0, 4, 0, 0, 32);
        cg.addColorStop(0, '#ecfeff');
        cg.addColorStop(0.5, '#22d3ee');
        cg.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(0, 0, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (idx === 2) {
        // Act III: Viral corruption transforming VERBE-0 into NÉANT-Ω
        ctx.save();
        ctx.translate(cx, H * 0.44);
        const pulse = 1 + Math.sin(t * 9) * 0.08;
        const cg = ctx.createRadialGradient(0, 0, 6, 0, 0, 74 * pulse);
        cg.addColorStop(0, localP > 0.45 ? '#fda4af' : '#bae6fd');
        cg.addColorStop(0.35, localP > 0.45 ? '#e11d48' : '#0284c7');
        cg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(0, 0, 74 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Viral tendrils infiltrating the ring
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2 + t * 0.7;
          const inner = 36;
          const outer = 72 + Math.sin(t * 6 + i) * 26;
          ctx.strokeStyle = i % 2 === 0 ? 'rgba(251, 113, 133, 0.85)' : 'rgba(244, 63, 94, 0.55)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
          ctx.lineTo(Math.cos(a + 0.14) * outer, Math.sin(a + 0.14) * outer);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(254, 205, 211, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 108, 38, t * 0.9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = '700 18px "JetBrains Mono", monospace';
        ctx.fillStyle = localP > 0.5 ? '#fda4af' : '#67e8f9';
        ctx.textAlign = 'center';
        ctx.fillText(localP > 0.5 ? 'NÉANT-Ω // CORROMPU' : 'VERBE-0 // INFECTION…', 0, 102);
        ctx.restore();
      } else if (idx === 3) {
        // Act IV: Orbital beams shattering the ice spires
        for (let i = -5; i <= 5; i++) {
          const sx = cx + i * 44;
          const baseH = 75 + Math.cos(i * 0.6) * 80;
          const collapse = Math.max(0.18, 1 - localP * (0.4 + Math.abs(i) * 0.08));
          const tilt = (i < 0 ? -1 : 1) * localP * 0.48;
          ctx.save();
          ctx.translate(sx, groundY);
          ctx.rotate(tilt);
          ctx.fillStyle = 'rgba(244, 63, 94, 0.55)';
          ctx.beginPath();
          ctx.moveTo(-9, 0);
          ctx.lineTo(0, -baseH * collapse);
          ctx.lineTo(9, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        // Orbital strike beams
        for (let b = 0; b < 3; b++) {
          const bx = cx + Math.sin(t * 1.4 + b * 2.1) * 195;
          const beamG = ctx.createLinearGradient(bx, 0, bx, groundY);
          beamG.addColorStop(0, 'rgba(255, 228, 230, 0.92)');
          beamG.addColorStop(0.5, 'rgba(244, 63, 94, 0.65)');
          beamG.addColorStop(1, 'rgba(251, 146, 60, 0.95)');
          ctx.fillStyle = beamG;
          ctx.fillRect(bx - 5, 0, 10, groundY);
          // Shockwave ring on impact
          const wr = 18 + ((t * 95 + b * 36) % 78);
          ctx.strokeStyle = `rgba(254, 215, 170, ${(1 - wr / 96).toFixed(2)})`;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.ellipse(bx, groundY, wr, wr * 0.25, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else {
        // Act V: Ghosts floating inside magnetic ice rings under gentle snowfall
        for (let i = -3; i <= 3; i++) {
          const gx = cx + i * 74 + Math.sin(t * 1.1 + i) * 10;
          const gy = groundY - 38 - Math.cos(t * 1.6 + i * 1.3) * 12;
          const gg = ctx.createRadialGradient(gx, gy - 14, 3, gx, gy, 34);
          gg.addColorStop(0, 'rgba(224, 242, 254, 0.92)');
          gg.addColorStop(0.5, 'rgba(103, 232, 249, 0.42)');
          gg.addColorStop(1, 'rgba(103, 232, 249, 0)');
          ctx.fillStyle = gg;
          ctx.beginPath();
          ctx.arc(gx, gy, 34, 0, Math.PI * 2);
          ctx.fill();
          // Graceful ghost silhouette
          ctx.fillStyle = 'rgba(207, 250, 254, 0.72)';
          ctx.beginPath();
          ctx.arc(gx, gy - 22, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(gx - 11, gy + 24);
          ctx.quadraticCurveTo(gx - 9, gy - 10, gx, gy - 14);
          ctx.quadraticCurveTo(gx + 9, gy - 10, gx + 11, gy + 24);
          ctx.closePath();
          ctx.fill();
        }
        // Drifting snowflakes
        for (let f = 0; f < 55; f++) {
          const fx = ((f * 137 + t * (16 + (f % 5) * 6)) % (W + 40)) - 20;
          const fy = ((f * 97 + t * (28 + (f % 4) * 8)) % (H + 20)) - 10;
          ctx.fillStyle = 'rgba(224, 242, 254, 0.65)';
          ctx.beginPath();
          ctx.arc(fx, fy, 1.2 + (f % 3) * 0.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Subtle holographic scanlines overlay
      ctx.fillStyle = 'rgba(0, 12, 26, 0.14)';
      for (let y = 0; y < H; y += 4) {
        ctx.fillRect(0, y, W, 1);
      }

      // Soft bottom vignette for subtitle legibility
      const vig = ctx.createLinearGradient(0, H * 0.72, 0, H);
      vig.addColorStop(0, 'rgba(3, 12, 24, 0)');
      vig.addColorStop(1, 'rgba(3, 12, 24, 0.85)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, H * 0.72, W, H * 0.28);

      uiAccum += dt;
      if (uiAccum > 0.1) {
        uiAccum = 0;
        setCurrentTime(timeRef.current);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [acts, duration]);

  const jumpToTime = (sec: number) => {
    const clamped = Math.max(0, Math.min(duration, sec));
    timeRef.current = clamped;
    setCurrentTime(clamped);
    const nextIdx = getActIndex(acts, clamped);
    lastSpokenActRef.current = nextIdx;
    if (playingRef.current) speakAct(nextIdx);
  };

  const togglePlay = () => {
    if (timeRef.current >= duration) {
      timeRef.current = 0;
      setCurrentTime(0);
      lastSpokenActRef.current = -1;
      setPlaying(true);
      return;
    }
    setPlaying((p) => !p);
  };

  const restart = () => {
    timeRef.current = 0;
    setCurrentTime(0);
    lastSpokenActRef.current = -1;
    setPlaying(true);
  };

  const pct = Math.min(100, (currentTime / duration) * 100);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Projection vidéo des Archives de Cryos"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020813]/92 p-3 sm:p-6"
    >
      <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-cyan-400/45 bg-[#07182b] shadow-2xl shadow-cyan-950/60">
        {/* Header bar */}
        <div className="flex items-center justify-between gap-3 border-b border-cyan-400/25 bg-[#061322] px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <Film className={`h-4 w-4 shrink-0 ${activeAct.danger ? 'text-rose-400' : 'text-cyan-300'}`} />
            <div className="min-w-0">
              <div className="truncate text-[10px] font-bold uppercase tracking-widest text-cyan-300/80">
                Archives Holographiques · {activeAct.label}
              </div>
              <div className="truncate text-sm font-bold text-white">{activeAct.title}</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setVoiceEnabled((v) => !v)}
              title={voiceEnabled ? 'Couper la voix off' : 'Activer la voix off'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-300/30 bg-[#0d253f] text-cyan-100 hover:bg-[#16385d] cursor-pointer"
            >
              {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer la vidéo"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-300/30 bg-[#0d253f] text-cyan-100 hover:bg-[#16385d] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Animated holographic video screen */}
        <div className="relative bg-[#030d19]">
          <canvas
            ref={canvasRef}
            width={960}
            height={420}
            className="block aspect-[16/7] w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 px-4 pb-3 sm:px-6">
            <p className="mx-auto max-w-2xl rounded-xl border border-white/10 bg-[#030c18]/80 px-4 py-2 text-center text-xs leading-relaxed text-sky-50 sm:text-sm">
              {activeAct.narration}
            </p>
          </div>
        </div>

        {/* Timeline & playback controls */}
        <div className="space-y-2.5 bg-[#061322] px-4 py-3">
          <div
            role="progressbar"
            aria-valuenow={Math.round(pct)}
            aria-valuemin={0}
            aria-valuemax={100}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              jumpToTime(frac * duration);
            }}
            className="relative h-2.5 w-full cursor-pointer overflow-hidden rounded-full bg-white/10"
          >
            <div
              className={`h-full transition-all duration-100 ${activeAct.danger ? 'bg-rose-400' : 'bg-cyan-300'}`}
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-300/45 bg-cyan-600/85 px-3 py-1.5 text-xs font-bold text-white hover:bg-cyan-500 cursor-pointer"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {playing ? 'Pause' : currentTime >= duration ? 'Revoir' : 'Lecture'}
              </button>
              <button
                type="button"
                onClick={restart}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300/30 bg-[#10263f] px-2.5 py-1.5 text-xs font-semibold text-sky-100 hover:bg-[#193b60] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Début
              </button>
              <span className="font-mono text-[11px] text-cyan-200/80 tabular-nums">
                {Math.floor(currentTime)}s / {duration}s
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {acts.map((a, i) => (
                <button
                  key={a.label}
                  type="button"
                  onClick={() => jumpToTime(a.start + 0.05)}
                  className={`rounded-md px-2 py-1 text-[10px] font-bold transition-colors cursor-pointer ${
                    i === actIdx
                      ? a.danger
                        ? 'bg-rose-500/80 text-white'
                        : 'bg-cyan-500/80 text-white'
                      : 'bg-white/5 text-sky-200/75 hover:bg-white/15'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
