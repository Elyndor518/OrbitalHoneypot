import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, X } from 'lucide-react';

interface ObservatoryTelescopeModalProps {
  open: boolean;
  onClose: () => void;
}

const LEGEND_CHAPTERS: Array<{ title: string; body: string }> = [
  {
    title: 'I · Les deux étoiles de l’été',
    body: 'Bien au-delà de notre station, dans la nuit profonde de l’espace, brillent deux étoiles d’un éclat bleu-argenté : Véga, la Tisserande céleste de la constellation de la Lyre, et Altaïr, le Bouvier courageux de la constellation de l’Aigle.',
  },
  {
    title: 'II · L’amour interdit',
    body: 'Jadis, Véga tissait chaque jour des étoffes de nuages et de lumière dorée pour parer le firmament. Un soir où elle contempla les mondes d’en bas, elle rencontra Altaïr, un berger des comètes au cœur pur. Ils s’aimèrent aussitôt d’un amour si lumineux que le ciel entier en sembla suspendu.',
  },
  {
    title: 'III · Le Fleuve d’Argent',
    body: 'Oubliant leurs devoirs célestes, les nuages cessèrent d’être tissés et les astres perdirent leur cadence. Le Souverain des Cieux traça alors entre eux une immense rivière d’étoiles — la Voie lactée — condamnant Véga et Altaïr à veiller à jamais de chaque côté de ce fleuve d’argent.',
  },
  {
    title: 'IV · Le Pont des Pies',
    body: 'Émus par leurs larmes de lumière qui devenaient des étoiles filantes, des millions d’oiseaux célestes s’unissent une seule nuit par an, la septième nuit de la septième lune. Leurs ailes forment un pont scintillant au-dessus de la Voie lactée afin que Véga et Altaïr puissent enfin se retrouver.',
  },
  {
    title: 'V · La promesse éternelle',
    body: 'Ce soir encore, si tu diriges ce télescope vers le cœur de la nuit d’été, tu verras Véga et Altaïr se répondre à travers 14 années-lumière de silence. Car aucun gouffre spatial, aucune distance galactique ne peut éteindre une promesse écrite dans la lumière des étoiles.',
  },
];

export function ObservatoryTelescopeModal({ open, onClose }: ObservatoryTelescopeModalProps) {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Auto-scrolling legend strictly INSIDE the circular telescope eyepiece lens
  useEffect(() => {
    if (!open || !playing) return;
    let rafId = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const el = scrollRef.current;
      if (el && el.scrollTop + el.clientHeight < el.scrollHeight - 1) {
        el.scrollTop += 28 * speed * dt;
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [open, playing, speed]);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
      setPlaying(true);
    }
  }, [open]);

  // Animated circular optical eyepiece starfield with Véga, Altaïr, Milky Way & reticle
  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const stars = Array.from({ length: 160 }, (_, i) => ({
      x: ((i * 197.3) % 100) / 100,
      y: ((i * 113.7) % 100) / 100,
      r: 0.7 + (i % 4) * 0.55,
      tw: (i * 0.73) % (Math.PI * 2),
    }));

    let rafId = 0;
    let t = 0;
    let last = performance.now();
    const render = (now: number) => {
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now;
      t += dt;

      const w = canvas.width;
      const h = canvas.height;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const R = Math.min(w, h) * 0.5;

      ctx.fillStyle = '#020512';
      ctx.fillRect(0, 0, w, h);

      // Milky Way flowing river through the lens
      const mw = ctx.createLinearGradient(0, 0, w, h);
      mw.addColorStop(0, 'rgba(8,14,32,0)');
      mw.addColorStop(0.36, 'rgba(56,189,248,0.12)');
      mw.addColorStop(0.5, 'rgba(192,132,252,0.28)');
      mw.addColorStop(0.64, 'rgba(56,189,248,0.12)');
      mw.addColorStop(1, 'rgba(8,14,32,0)');
      ctx.fillStyle = mw;
      ctx.fillRect(0, 0, w, h);

      // Twinkling stars
      stars.forEach((s) => {
        const a = 0.35 + 0.6 * Math.abs(Math.sin(t * 1.4 + s.tw));
        ctx.fillStyle = `rgba(226,238,255,${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Golden Magpie Bridge arc connecting Véga & Altaïr
      const vx = w * 0.24;
      const vy = h * 0.28;
      const ax = w * 0.76;
      const ay = h * 0.72;
      ctx.strokeStyle = 'rgba(253,224,71,0.48)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 9]);
      ctx.lineDashOffset = -t * 16;
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.quadraticCurveTo(cx, h * 0.14, ax, ay);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw glowing Véga & Altaïr
      const drawHeroStar = (x: number, y: number, color: string, label: string) => {
        const glow = ctx.createRadialGradient(x, y, 2, x, y, 36 + Math.sin(t * 2.2) * 5);
        glow.addColorStop(0, '#ffffff');
        glow.addColorStop(0.28, color);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, y - 20);
      };
      drawHeroStar(vx, vy, '#7dd3fc', 'VÉGA');
      drawHeroStar(ax, ay, '#fde68a', 'ALTAÏR');

      // Delicate optical telescope reticle markings inside lens
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.88, 0, Math.PI * 2);
      ctx.moveTo(cx - R * 0.94, cy);
      ctx.lineTo(cx - R * 0.82, cy);
      ctx.moveTo(cx + R * 0.82, cy);
      ctx.lineTo(cx + R * 0.94, cy);
      ctx.moveTo(cx, cy - R * 0.94);
      ctx.lineTo(cx, cy - R * 0.82);
      ctx.moveTo(cx, cy + R * 0.82);
      ctx.lineTo(cx, cy + R * 0.94);
      ctx.stroke();

      // Optical glass edge vignette darkening
      const vig = ctx.createRadialGradient(cx, cy, R * 0.56, cx, cy, R);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(0.84, 'rgba(2,6,20,0.45)');
      vig.addColorStop(1, 'rgba(0,0,0,0.94)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Vue à l'intérieur du télescope : légende de Véga et Altaïr"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#01030a] p-3 sm:p-6"
    >
      {/* Close button tucked discreetly in corner of black eyepiece field */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Quitter l'oculaire"
        className="fixed right-4 top-4 z-50 inline-flex h-10 w-10 items-center justify-center rounded-full border border-amber-400/50 bg-[#070d1f] text-amber-200 hover:bg-amber-500/20 cursor-pointer"
      >
        <X className="h-5 w-5" />
      </button>

      {/* TRUE CIRCULAR TELESCOPE EYEPIECE LENS */}
      <div
        className="relative aspect-square w-[min(86vw,74dvh)] max-w-[680px] overflow-hidden rounded-full border-[10px] border-amber-700/80 shadow-[0_0_90px_rgba(56,189,248,0.22),inset_0_0_55px_rgba(0,0,0,0.95)] ring-4 ring-amber-400/35"
      >
        {/* Starfield canvas filling the circular optics */}
        <canvas
          ref={canvasRef}
          width={680}
          height={680}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Subtle cyan-amber optical sheen */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            boxShadow:
              'inset 0 0 80px rgba(0,0,0,0.88), inset 0 0 18px rgba(125,211,252,0.28)',
          }}
        />

        {/* Text scrolling directly INSIDE the circular lens — no card box outside! */}
        <div
          ref={scrollRef}
          className="relative z-10 h-full w-full overflow-y-auto px-[15%] py-[32%] text-center [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{
            maskImage:
              'linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)',
          }}
        >
          <div className="mb-12">
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-amber-300/90 drop-shadow">
              Ciel d’été · ×400
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-4xl font-extrabold text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
              Véga &amp; Altaïr
            </h2>
            <p className="mt-2 text-xs sm:text-sm italic text-sky-200 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
              Les deux amants séparés par le Fleuve d’Argent
            </p>
          </div>

          <div className="space-y-12">
            {LEGEND_CHAPTERS.map((ch) => (
              <div key={ch.title}>
                <h3 className="font-display text-sm sm:text-lg font-extrabold tracking-wide text-amber-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.98)]">
                  {ch.title}
                </h3>
                <p className="mt-3 text-sm sm:text-base font-medium leading-relaxed text-slate-50 drop-shadow-[0_2px_10px_rgba(0,0,0,0.98)]">
                  {ch.body}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-14 pb-20 text-xs sm:text-sm italic text-amber-200/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
            ✦ Observe le ciel du Sanctuaire Quantique… Altaïr y éclaire aussi une planète oubliée. ✦
          </p>
        </div>
      </div>

      {/* Minimal discrete eyepiece controls tucked neatly underneath the lens rim */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/45 bg-[#0b1224] px-3.5 py-1.5 text-xs font-bold text-amber-100 hover:bg-amber-500/20 cursor-pointer"
        >
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {playing ? 'Pause' : 'Lecture'}
        </button>
        <button
          type="button"
          onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))}
          className="rounded-full border border-slate-700 bg-[#0b1224] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
        >
          ×{speed}
        </button>
        <button
          type="button"
          onClick={() => {
            if (scrollRef.current) scrollRef.current.scrollTop = 0;
            setPlaying(true);
          }}
          className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-[#0b1224] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Relire
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full bg-amber-500/90 px-4 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-amber-400 cursor-pointer"
        >
          Quitter l’oculaire
        </button>
      </div>
    </div>
  );
}
