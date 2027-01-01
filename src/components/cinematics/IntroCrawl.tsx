import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useQuest } from '../../context/QuestContext';

interface IntroAct {
  id: string;
  durationMs: number;
  kicker?: string;
  title?: string;
  body?: string;
  detail?: string;
  accent: string;
}

const INTRO_ACTS: IntroAct[] = [
  {
    id: 'cold-open',
    durationMs: 4200,
    title: 'Il y a bien longtemps, dans un datacenter très lointain…',
    accent: '#fbbf24',
  },
  {
    id: 'title',
    durationMs: 4400,
    kicker: 'Chapitre I',
    title: 'OrbitalHoneypot',
    detail: 'L’enquête des paquets perdus',
    accent: '#2dd4bf',
  },
  {
    id: 'alert',
    durationMs: 6200,
    kicker: 'Le mystère',
    title: 'Le réseau est en péril.',
    body: 'Des paquets disparaissent en plein transit, des certificats expirent à minuit et, derrière chaque panne, un serveur DNS ricane dans l’ombre.',
    accent: '#fbbf24',
  },
  {
    id: 'mission',
    durationMs: 6600,
    kicker: 'La piste',
    title: 'De la Terre aux confins du système solaire.',
    body: 'Trench-coat usé, loupe fidèle : remonte le signal à travers la visioconférence, la téléphonie IP, les réseaux, Google Workspace, Microsoft, la PKI et les postes de travail.',
    accent: '#38bdf8',
  },
  {
    id: 'departure',
    durationMs: 0,
    kicker: 'Dernier avertissement',
    title: 'Quant à la planète interdite, mieux vaut ne pas y mettre les pieds…',
    body: 'Prépare-toi, détective : la première piste t’attend sur Terre.',
    accent: '#f43f5e',
  },
];

interface Star {
  x: number;
  y: number;
  z: number;
  size: number;
  twinklePhase: number;
  hue: 'white' | 'blue' | 'amber' | 'teal';
}

const PLANET_STOPS = [
  { label: 'Terre', x: 0.22, y: 0.68, r: 9, color: '#38bdf8' },
  { label: 'Lune', x: 0.36, y: 0.54, r: 4.5, color: '#cbd5e1' },
  { label: 'Mars', x: 0.52, y: 0.44, r: 7, color: '#fb923c' },
  { label: 'Saturne', x: 0.68, y: 0.34, r: 8.5, color: '#fcd34d' },
  { label: 'Confins', x: 0.82, y: 0.26, r: 6, color: '#f43f5e' },
];

export function IntroCrawl() {
  const { introOpen, closeIntro, muted, toggleMute, playSound } = useQuest();
  const [actIndex, setActIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [warping, setWarping] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const actIndexRef = useRef(actIndex);
  const warpingRef = useRef(warping);
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const warpStartRef = useRef(0);
  const elapsedRef = useRef(0);
  const closeTimerRef = useRef<number>(0);

  actIndexRef.current = actIndex;
  warpingRef.current = warping;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const triggerLaunchToEarth = useCallback(() => {
    if (warpingRef.current) return;
    setWarping(true);
    warpingRef.current = true;
    warpStartRef.current = performance.now();
    playSound('launch');

    const delay = prefersReducedMotion ? 120 : 680;
    window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setActIndex(0);
      setProgress(0);
      setPaused(false);
      setWarping(false);
      warpingRef.current = false;
      closeIntro();
    }, delay);
  }, [closeIntro, playSound, prefersReducedMotion]);

  // Reset intro state whenever re-opened
  useEffect(() => {
    if (introOpen) {
      setActIndex(0);
      setProgress(0);
      setPaused(false);
      setWarping(false);
      elapsedRef.current = 0;
    }
    return () => {
      window.clearTimeout(closeTimerRef.current);
    };
  }, [introOpen]);

  // Advance act timer cleanly while respecting pause & final act hold
  useEffect(() => {
    if (!introOpen || paused || warping) return;
    const currentAct = INTRO_ACTS[actIndex];
    if (!currentAct || currentAct.durationMs <= 0) {
      setProgress(1);
      return;
    }

    let raf = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      elapsedRef.current += dt;
      const ratio = Math.min(1, elapsedRef.current / currentAct.durationMs);
      setProgress(ratio);

      if (ratio >= 1) {
        elapsedRef.current = 0;
        if (actIndex < INTRO_ACTS.length - 1) {
          setActIndex((prev) => prev + 1);
          setProgress(0);
        }
        return;
      }
      raf = window.requestAnimationFrame(step);
    };

    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [introOpen, actIndex, paused, warping]);

  const goToAct = useCallback((nextIdx: number) => {
    const clamped = Math.max(0, Math.min(INTRO_ACTS.length - 1, nextIdx));
    elapsedRef.current = 0;
    setActIndex(clamped);
    setProgress(clamped === INTRO_ACTS.length - 1 ? 1 : 0);
  }, []);

  // Keyboard shortcuts (Space, ArrowLeft, ArrowRight, Enter, Escape)
  useEffect(() => {
    if (!introOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowRight') {
        e.preventDefault();
        if (actIndexRef.current < INTRO_ACTS.length - 1) {
          goToAct(actIndexRef.current + 1);
        } else {
          triggerLaunchToEarth();
        }
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        goToAct(actIndexRef.current - 1);
      } else if (e.code === 'Space') {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.code === 'Escape') {
        e.preventDefault();
        triggerLaunchToEarth();
      } else if (e.code === 'Enter' && actIndexRef.current === INTRO_ACTS.length - 1) {
        e.preventDefault();
        triggerLaunchToEarth();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [introOpen, goToAct, triggerLaunchToEarth]);

  // Full-viewport 2D Canvas starfield, orbital arcs, roaming signal packet & hyperspace warp
  useEffect(() => {
    if (!introOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Deterministic seeded PRNG for balanced isotropic star distribution
    let seed = 133791;
    const rand = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    const starCount = width < 768 ? 160 : 280;
    const stars: Star[] = Array.from({ length: starCount }, () => {
      const pick = rand();
      return {
        x: (rand() - 0.5) * 2,
        y: (rand() - 0.5) * 2,
        z: 0.15 + rand() * 0.85,
        size: 0.7 + rand() * 1.9,
        twinklePhase: rand() * Math.PI * 2,
        hue: pick < 0.62 ? 'white' : pick < 0.78 ? 'blue' : pick < 0.91 ? 'teal' : 'amber',
      };
    });

    const starColor = (hue: Star['hue'], alpha: number) => {
      if (hue === 'blue') return `rgba(186, 230, 253, ${alpha})`;
      if (hue === 'teal') return `rgba(153, 246, 228, ${alpha})`;
      if (hue === 'amber') return `rgba(254, 240, 138, ${alpha})`;
      return `rgba(248, 250, 252, ${alpha})`;
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.tx = (e.clientX / Math.max(1, width) - 0.5) * 2;
      pointerRef.current.ty = (e.clientY / Math.max(1, height) - 0.5) * 2;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove);

    let raf = 0;
    let prev = performance.now();
    let time = 0;

    const renderFrame = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - prev) / 1000));
      prev = now;
      time += dt;

      const ptr = pointerRef.current;
      ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 4);
      ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 4);

      const currentIdx = actIndexRef.current;
      const isWarping = warpingRef.current;
      const warpT = isWarping ? Math.min(1, (now - warpStartRef.current) / 680) : 0;

      // Deep space atmosphere backdrop shifted subtly by act mood
      ctx.fillStyle = '#030811';
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5 - ptr.x * 26;
      const cy = height * 0.5 - ptr.y * 18;
      const glowRadius = Math.max(width, height) * 0.62;

      const nebula = ctx.createRadialGradient(
        cx,
        currentIdx === 4 ? height * 0.34 : cy,
        24,
        cx,
        cy,
        glowRadius
      );
      if (currentIdx === 4) {
        nebula.addColorStop(0, 'rgba(136, 19, 55, 0.24)');
        nebula.addColorStop(0.45, 'rgba(15, 23, 42, 0.28)');
        nebula.addColorStop(1, 'rgba(3, 8, 17, 0)');
      } else if (currentIdx === 1) {
        nebula.addColorStop(0, 'rgba(13, 148, 136, 0.22)');
        nebula.addColorStop(0.5, 'rgba(14, 116, 144, 0.12)');
        nebula.addColorStop(1, 'rgba(3, 8, 17, 0)');
      } else if (currentIdx === 3) {
        nebula.addColorStop(0, 'rgba(14, 116, 144, 0.20)');
        nebula.addColorStop(0.52, 'rgba(30, 58, 138, 0.14)');
        nebula.addColorStop(1, 'rgba(3, 8, 17, 0)');
      } else {
        nebula.addColorStop(0, 'rgba(217, 119, 6, 0.13)');
        nebula.addColorStop(0.48, 'rgba(15, 23, 42, 0.22)');
        nebula.addColorStop(1, 'rgba(3, 8, 17, 0)');
      }
      ctx.fillStyle = nebula;
      ctx.fillRect(0, 0, width, height);

      // Multi-layer stars with gentle drift (and crisp radial streaks during departure warp)
      const speed = prefersReducedMotion ? 0 : isWarping ? 2.4 + warpT * 8.5 : 0.045;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const prevZ = s.z;
        s.z -= dt * speed * (0.55 + (1 - s.z) * 0.65);
        if (s.z <= 0.04) {
          s.z = 1;
          s.x = (rand() - 0.5) * 2;
          s.y = (rand() - 0.5) * 2;
        }

        const k = 0.52 / s.z;
        const sx = cx + s.x * width * k * 0.55;
        const sy = cy + s.y * height * k * 0.55;
        const alpha =
          Math.min(1, (1 - s.z) * 1.35 + 0.2) *
          (prefersReducedMotion ? 0.85 : 0.72 + Math.sin(time * 2.1 + s.twinklePhase) * 0.28);

        if (sx < -40 || sx > width + 40 || sy < -40 || sy > height + 40) continue;

        if (isWarping && !prefersReducedMotion) {
          const pk = 0.52 / Math.min(1, prevZ + 0.045 + warpT * 0.18);
          const px = cx + s.x * width * pk * 0.55;
          const py = cy + s.y * height * pk * 0.55;
          ctx.strokeStyle = starColor(s.hue, Math.min(1, alpha * 0.95));
          ctx.lineWidth = Math.max(1, s.size * (1.2 - s.z * 0.5));
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        } else {
          const radius = Math.max(0.6, s.size * (1.35 - s.z * 0.75));
          ctx.fillStyle = starColor(s.hue, alpha);
          ctx.beginPath();
          ctx.arc(sx, sy, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Act-specific bespoke space-opera visuals (zero clutter, pure silhouette storytelling)
      ctx.save();
      const visualFade = isWarping ? Math.max(0, 1 - warpT * 2.2) : 1;
      ctx.globalAlpha = visualFade;

      if (currentIdx === 0) {
        // Cold open: Expanding radar/signal ring from center
        const maxRingR = Math.max(1, Math.min(width, height) * 0.42);
        const ringR = (((time * 90) % maxRingR) + maxRingR) % maxRingR;
        const ringAlpha = (1 - ringR / maxRingR) * 0.35;
        ctx.strokeStyle = `rgba(251, 191, 36, ${ringAlpha})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(1, 42 + ringR), 0, Math.PI * 2);
        ctx.stroke();
      } else if (currentIdx === 1) {
        // Title beat: Subtle precision orbital rings framing OrbitalHoneypot
        const baseR = Math.min(width, height) * 0.31;
        ctx.strokeStyle = 'rgba(45, 212, 191, 0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(cx, cy, baseR * 1.48, baseR * 0.46, -0.14, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(251, 191, 36, 0.16)';
        ctx.beginPath();
        ctx.ellipse(cx, cy, baseR * 1.18, baseR * 0.34, 0.2, 0, Math.PI * 2);
        ctx.stroke();

        // Single luminous travelling data packet along the outer ring
        const a = time * 0.85;
        const cosR = Math.cos(-0.14);
        const sinR = Math.sin(-0.14);
        const lx = Math.cos(a) * baseR * 1.48;
        const ly = Math.sin(a) * baseR * 0.46;
        const px = cx + lx * cosR - ly * sinR;
        const py = cy + lx * sinR + ly * cosR;
        const pGlow = ctx.createRadialGradient(px, py, 1, px, py, 18);
        pGlow.addColorStop(0, 'rgba(254, 243, 199, 1)');
        pGlow.addColorStop(0.3, 'rgba(45, 212, 191, 0.65)');
        pGlow.addColorStop(1, 'rgba(45, 212, 191, 0)');
        ctx.fillStyle = pGlow;
        ctx.beginPath();
        ctx.arc(px, py, 18, 0, Math.PI * 2);
        ctx.fill();
      } else if (currentIdx === 2) {
        // Alert beat: Drifting broken packet arc & glowing beacon nodes behind text
        const startX = width * 0.12 - ptr.x * 16;
        const startY = height * 0.72 - ptr.y * 10;
        const endX = width * 0.88 - ptr.x * 16;
        const endY = height * 0.26 - ptr.y * 10;
        const midX = width * 0.5;
        const midY = height * 0.22;

        ctx.setLineDash([7, 9]);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.22)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(midX, midY, endX, endY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Packet travelling halfway then breaking into soft amber sparks (lost packet!)
        const t = (time * 0.34) % 1;
        const inv = 1 - t;
        const bx = inv * inv * startX + 2 * inv * t * midX + t * t * endX;
        const by = inv * inv * startY + 2 * inv * t * midY + t * t * endY;
        const intact = t < 0.62;
        if (intact) {
          ctx.fillStyle = '#fde68a';
          ctx.beginPath();
          ctx.arc(bx, by, 4.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const scatter = (t - 0.62) / 0.38;
          for (let d = 0; d < 6; d++) {
            const ang = (d / 6) * Math.PI * 2 + 0.5;
            const dist = scatter * 48;
            ctx.fillStyle = `rgba(248, 113, 113, ${(1 - scatter) * 0.8})`;
            ctx.beginPath();
            ctx.arc(bx + Math.cos(ang) * dist, by + Math.sin(ang) * dist, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (currentIdx === 3) {
        // Mission beat: Illuminated solar itinerary arc connecting 5 worlds
        const pts = PLANET_STOPS.map((p) => ({
          ...p,
          px: width * p.x - ptr.x * 18,
          py: height * p.y - ptr.y * 12,
        }));

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        pts.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.px, p.py);
          else ctx.lineTo(p.px, p.py);
        });
        ctx.stroke();

        // Moving signal pulse along the route
        const segFloat = (time * 0.72) % (pts.length - 1);
        const segIdx = Math.floor(segFloat);
        const segT = segFloat - segIdx;
        const a = pts[segIdx];
        const b = pts[segIdx + 1];
        const sx = a.px + (b.px - a.px) * segT;
        const sy = a.py + (b.py - a.py) * segT;
        const pGlow = ctx.createRadialGradient(sx, sy, 1, sx, sy, 20);
        pGlow.addColorStop(0, 'rgba(255,255,255,0.95)');
        pGlow.addColorStop(0.4, 'rgba(56,189,248,0.55)');
        pGlow.addColorStop(1, 'rgba(56,189,248,0)');
        ctx.fillStyle = pGlow;
        ctx.beginPath();
        ctx.arc(sx, sy, 20, 0, Math.PI * 2);
        ctx.fill();

        pts.forEach((p, idx) => {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.px, p.py, p.r, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = 'rgba(248,250,252,0.35)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(p.px, p.py, p.r + 5, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
          ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(p.label, p.px, p.py + (idx % 2 === 0 ? p.r + 22 : -(p.r + 14)));
        });
      } else if (currentIdx === 4) {
        // Departure beat: Distant forbidden planet crimson horizon silhouette
        const planetR = Math.min(width, height) * 0.42;
        const py = height + planetR * 0.62 - ptr.y * 10;
        const px = cx;

        const rimGlow = ctx.createRadialGradient(px, py, planetR * 0.88, px, py, planetR * 1.18);
        rimGlow.addColorStop(0, 'rgba(244, 63, 94, 0.0)');
        rimGlow.addColorStop(0.5, 'rgba(244, 63, 94, 0.34)');
        rimGlow.addColorStop(0.75, 'rgba(251, 146, 60, 0.14)');
        rimGlow.addColorStop(1, 'rgba(244, 63, 94, 0)');
        ctx.fillStyle = rimGlow;
        ctx.beginPath();
        ctx.arc(px, py, planetR * 1.18, Math.PI, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#050810';
        ctx.beginPath();
        ctx.arc(px, py, planetR, Math.PI, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(251, 113, 133, 0.6)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(px, py, planetR, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
      }
      ctx.restore();

      if (isWarping) {
        ctx.fillStyle = `rgba(2, 6, 23, ${Math.pow(warpT, 1.8) * 0.92})`;
        ctx.fillRect(0, 0, width, height);
      }

      raf = window.requestAnimationFrame(renderFrame);
    };

    raf = window.requestAnimationFrame(renderFrame);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [introOpen, prefersReducedMotion]);

  if (!introOpen) return null;

  const act = INTRO_ACTS[actIndex];
  const isLastAct = actIndex === INTRO_ACTS.length - 1;

  return (
    <div
      id="intro"
      role="dialog"
      aria-modal="true"
      aria-label="Introduction d’OrbitalHoneypot"
      className={`fixed inset-0 z-50 overflow-hidden bg-[#030811] text-slate-100 select-none transition-opacity duration-500 ${
        warping ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block h-full w-full" />

      {/* Subtle vignette for reliable WCAG AA legibility across moving stars */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(3,8,17,0.1)_0%,rgba(3,8,17,0.68)_100%)]"
      />

      {/* Minimal top bar: Brand text & audio toggle */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
        <span className="font-display text-sm font-bold tracking-[0.18em] text-slate-200/80 whitespace-nowrap">
          OrbitalHoneypot
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Activer le son' : 'Couper le son'}
            title={muted ? 'Activer le son' : 'Couper le son'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700/70 bg-slate-950/60 text-slate-200 hover:border-slate-500 hover:text-white transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={triggerLaunchToEarth}
            className="min-h-[40px] px-3 text-sm font-medium text-slate-300 underline-offset-4 hover:text-white hover:underline transition-colors whitespace-nowrap cursor-pointer"
          >
            Passer l’intro
          </button>
        </div>
      </header>

      {/* Main Centered Story Stage */}
      <main className="relative z-10 flex h-[calc(100%-176px)] flex-col items-center justify-center px-6 text-center sm:px-10">
        <div
          key={act.id}
          className="intro-act-enter mx-auto flex max-w-3xl flex-col items-center"
        >
          {act.kicker && (
            <p className="mb-4 text-xs sm:text-sm font-medium tracking-[0.22em] text-slate-300/80">
              {act.kicker}
              <span aria-hidden="true" className="mx-2 text-slate-600">
                ·
              </span>
              <span className="font-mono tabular-nums text-slate-400">
                {String(actIndex + 1).padStart(2, '0')} / {String(INTRO_ACTS.length).padStart(2, '0')}
              </span>
            </p>
          )}

          {act.id === 'title' ? (
            <>
              <div
                aria-hidden="true"
                className="mb-6 h-px w-28 bg-gradient-to-r from-transparent via-teal-400/80 to-transparent"
              />
              <h1 className="font-display text-[clamp(3rem,10vw,6.8rem)] font-extrabold leading-none tracking-[0.14em] text-white intro-title-sheen">
                {act.title}
              </h1>
              <div
                aria-hidden="true"
                className="mt-6 mb-5 h-px w-28 bg-gradient-to-r from-transparent via-amber-300/80 to-transparent"
              />
              {act.detail && (
                <p className="text-[clamp(1.05rem,2.4vw,1.5rem)] font-medium tracking-[0.08em] text-amber-200/95">
                  {act.detail}
                </p>
              )}
            </>
          ) : act.id === 'cold-open' ? (
            <h1 className="max-w-2xl font-display text-[clamp(1.4rem,3.4vw,2.4rem)] font-semibold leading-snug tracking-wide text-teal-200">
              {act.title}
            </h1>
          ) : (
            <>
              <h1
                className="font-display text-[clamp(1.85rem,4.2vw,3.15rem)] font-bold leading-tight tracking-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                {act.title}
              </h1>
              {act.body && (
                <p className="mt-5 max-w-[60ch] text-[clamp(1rem,1.9vw,1.2rem)] leading-relaxed text-slate-200/90">
                  {act.body}
                </p>
              )}
            </>
          )}

          {isLastAct && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={triggerLaunchToEarth}
                className="min-h-[48px] rounded-lg bg-amber-400 px-8 py-3 text-base font-bold text-slate-950 shadow-lg shadow-amber-500/20 hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 transition-colors whitespace-nowrap cursor-pointer"
              >
                Commencer l’enquête
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Quiet Bottom Chapter Scrubber & Controls */}
      <footer className="relative z-10 mx-auto flex h-24 w-full max-w-3xl flex-col justify-center gap-3 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-10">
        {/* 5 hairline clickable chapter progress bars */}
        <div className="flex items-center gap-2" role="tablist" aria-label="Chapitres de l’introduction">
          {INTRO_ACTS.map((item, idx) => {
            const fillPct = idx < actIndex ? 100 : idx === actIndex ? Math.round(progress * 100) : 0;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === actIndex}
                aria-label={`Chapitre ${idx + 1} sur ${INTRO_ACTS.length}`}
                onClick={() => goToAct(idx)}
                className="group relative flex h-8 flex-1 items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400 rounded"
              >
                <span className="block h-[3px] w-full overflow-hidden rounded-full bg-slate-700/70 transition-colors group-hover:bg-slate-600">
                  <span
                    className="block h-full origin-left bg-amber-300 transition-transform duration-100 ease-linear"
                    style={{ transform: `scaleX(${fillPct / 100})` }}
                  />
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            disabled={isLastAct}
            className="inline-flex min-h-[44px] sm:min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-slate-300 hover:bg-slate-800/70 hover:text-white disabled:opacity-35 disabled:cursor-default transition-colors whitespace-nowrap cursor-pointer"
          >
            {paused ? <Play className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" /> : <Pause className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />}
            <span>{paused ? 'Reprendre' : 'Pause'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => goToAct(actIndex - 1)}
              disabled={actIndex === 0}
              aria-label="Chapitre précédent"
              className="inline-flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-lg border border-slate-700/70 bg-slate-950/60 text-slate-200 hover:border-slate-500 hover:text-white disabled:opacity-30 disabled:cursor-default transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => (isLastAct ? triggerLaunchToEarth() : goToAct(actIndex + 1))}
              aria-label={isLastAct ? 'Commencer le jeu' : 'Chapitre suivant'}
              className="inline-flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-lg border border-slate-700/70 bg-slate-950/60 text-slate-200 hover:border-slate-500 hover:text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
