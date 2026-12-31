import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Layers } from 'lucide-react';

interface Sg1ElevatorOverlayProps {
  direction: 'down' | 'up' | null;
  onArrived: () => void;
}

/**
 * Modern panoramic glass-and-titanium magnetic levitation elevator transition
 * connecting Titan's surface pavilion (0 m) and the underground SG1 Control Room (-120 m).
 */
export function Sg1ElevatorOverlay({ direction, onArrived }: Sg1ElevatorOverlayProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!direction) {
      setProgress(0);
      return;
    }
    let rafId = 0;
    const duration = 2600;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setProgress(p);
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        onArrived();
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [direction, onArrived]);

  if (!direction) return null;

  const eased = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
  const depth = direction === 'down' ? Math.round(eased * 120) : Math.round((1 - eased) * 120);
  const surfaceMix = 1 - depth / 120; // 1 = bright Titan amber sky, 0 = deep subterranean sapphire shaft
  const speed = Math.round(Math.sin(progress * Math.PI) * 68);
  const doorClose = Math.min(1, progress / 0.14);
  const doorReopen = progress > 0.86 ? (progress - 0.86) / 0.14 : 0;
  const glassSlide = Math.max(0, doorClose - doorReopen) * 50;

  const phaseLabel =
    progress < 0.16
      ? 'Étanchéité sas magnétique'
      : progress > 0.84
        ? direction === 'down'
          ? 'Arrivée · Salle de contrôle SG1'
          : 'Arrivée · Pavillon Surface Titan'
        : 'Lévitation magnétique active';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ascenseur Maglev SG1"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#030712]"
    >
      {/* Dynamic depth gradient outside the panoramic glass shaft (amber sky at 0 m -> cyan-obsidian deep underground) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `linear-gradient(180deg, rgba(${Math.round(12 + surfaceMix * 175)}, ${Math.round(24 + surfaceMix * 110)}, ${Math.round(52 + surfaceMix * 28)}, 1) 0%, #061326 55%, #030712 100%)`,
        }}
      />

      {/* Parallax high-speed magnetic guideway struts rushing vertically past the cabin */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(34,211,238,0.55) 0px, rgba(34,211,238,0.55) 3px, rgba(15,23,42,0.0) 3px, rgba(15,23,42,0.0) 84px)',
          backgroundPositionY: `${(direction === 'down' ? -eased : eased) * 1450}px`,
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(251,191,36,0.45) 0px, rgba(251,191,36,0.45) 2px, transparent 2px, transparent 180px)',
          backgroundPositionY: `${(direction === 'down' ? -eased : eased) * 900}px`,
        }}
      />

      {/* Vertical glowing titanium maglev rails framing left & right panoramic windows */}
      <div className="pointer-events-none absolute inset-y-0 left-[12%] w-1.5 bg-gradient-to-b from-cyan-400/20 via-cyan-300/90 to-amber-400/30" />
      <div className="pointer-events-none absolute inset-y-0 right-[12%] w-1.5 bg-gradient-to-b from-cyan-400/20 via-cyan-300/90 to-amber-400/30" />
      <div className="pointer-events-none absolute inset-y-0 left-[12.6%] w-4 bg-[#0a1324]/75" />
      <div className="pointer-events-none absolute inset-y-0 right-[12.6%] w-4 bg-[#0a1324]/75" />

      {/* Sleek smoked-glass sliding cabin doors with luminous cyan optical seals */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 border-r-2 border-cyan-300/90"
        style={{
          width: `${glassSlide}%`,
          background:
            'linear-gradient(90deg, rgba(8,14,28,0.88) 0%, rgba(12,24,46,0.52) 78%, rgba(34,211,238,0.16) 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 border-l-2 border-cyan-300/90"
        style={{
          width: `${glassSlide}%`,
          background:
            'linear-gradient(270deg, rgba(8,14,28,0.88) 0%, rgba(12,24,46,0.52) 78%, rgba(34,211,238,0.16) 100%)',
        }}
      />

      {/* Sleek modern holographic cabin telemetry HUD */}
      <div className="relative z-10 flex w-[min(460px,92vw)] items-stretch gap-4 rounded-2xl border border-cyan-400/60 bg-[#050d1d]/92 p-5 shadow-2xl">
        {/* Live vertical shaft position gauge */}
        <div className="flex flex-col items-center justify-between py-1">
          <span className="font-mono text-[10px] font-bold text-amber-300">0 m</span>
          <div className="relative my-2 h-28 w-2 rounded-full bg-slate-800 border border-slate-700/80">
            <div
              className="absolute inset-x-0 bottom-0 rounded-full bg-gradient-to-t from-cyan-500 to-amber-400"
              style={{ height: `${Math.round(surfaceMix * 100)}%` }}
            />
            <div
              className="absolute left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-white bg-cyan-400 shadow-lg"
              style={{ bottom: `calc(${Math.round(surfaceMix * 100)}% - 7px)` }}
            />
          </div>
          <span className="font-mono text-[10px] font-bold text-cyan-300">-120</span>
        </div>

        {/* Main readout */}
        <div className="flex-1 text-left">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/50 bg-cyan-950/70 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-cyan-200">
            {direction === 'down' ? <ArrowDown className="h-3 w-3" /> : <ArrowUp className="h-3 w-3" />}
            Ascenseur Maglev SG1
          </div>

          <div className="mt-3 flex items-baseline gap-3">
            <div className="font-mono text-4xl font-extrabold tabular-nums text-white">
              -{depth}
              <span className="ml-1 text-lg font-bold text-cyan-300">m</span>
            </div>
            <div className="rounded-lg border border-slate-700 bg-slate-900/90 px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-amber-300">
              {speed} m/s
            </div>
          </div>

          <div className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-cyan-200">
            <Layers className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            <span>{phaseLabel}</span>
          </div>

          <div className="mt-2 text-[11px] text-slate-300">
            {direction === 'down'
              ? 'Surface extérieure de Titan → Salle de contrôle SG1'
              : 'Salle de contrôle SG1 → Pavillon Surface de Titan'}
          </div>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800/90">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-300 to-amber-400"
              style={{ width: `${Math.round(eased * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
