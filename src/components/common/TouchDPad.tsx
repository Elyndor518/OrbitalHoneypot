import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Minus, Plus } from 'lucide-react';

export interface TouchDPadProps {
  onHold: (code: string, active: boolean) => void;
  leftLabel?: string;
  rightLabel?: string;
  upLabel?: string;
  downLabel?: string;
  showUpDown?: boolean;
  onZoomInHold?: (active: boolean) => void;
  onZoomOutHold?: (active: boolean) => void;
  accent?: 'teal' | 'amber';
  className?: string;
}

interface HoldButtonProps {
  label: string;
  onActiveChange: (active: boolean) => void;
  btnClass: string;
  activeBtnClass: string;
  children: ReactNode;
}

function HoldButton({ label, onActiveChange, btnClass, activeBtnClass, children }: HoldButtonProps) {
  const activePointersRef = useRef<Set<number>>(new Set());
  const [pressed, setPressed] = useState(false);

  const syncPressed = () => {
    const isActive = activePointersRef.current.size > 0;
    setPressed(isActive);
    onActiveChange(isActive);
  };

  const startHold = (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    activePointersRef.current.add(e.pointerId);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unsupported
    }
    syncPressed();
  };

  const stopHold = (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    activePointersRef.current.delete(e.pointerId);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
    syncPressed();
  };

  const releaseAll = () => {
    if (activePointersRef.current.size === 0) return;
    activePointersRef.current.clear();
    syncPressed();
  };

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onPointerDown={startHold}
      onPointerUp={stopHold}
      onPointerCancel={stopHold}
      onLostPointerCapture={releaseAll}
      onContextMenu={(e) => e.preventDefault()}
      className={`touch-none select-none flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-lg border transition-transform duration-75 cursor-pointer ${
        pressed ? `${activeBtnClass} scale-95` : btnClass
      }`}
    >
      {children}
    </button>
  );
}

export function TouchDPad({
  onHold,
  leftLabel = 'Tourner à gauche',
  rightLabel = 'Tourner à droite',
  upLabel = 'Avancer',
  downLabel = 'Reculer',
  showUpDown = true,
  onZoomInHold,
  onZoomOutHold,
  accent = 'teal',
  className = 'bottom-14 left-2.5 sm:bottom-4 sm:left-4',
}: TouchDPadProps) {
  const shellClass =
    accent === 'amber'
      ? 'border-amber-700/65 bg-[#090d16]/88'
      : 'border-teal-700/70 bg-[#07161b]/88';
  const btnClass =
    accent === 'amber'
      ? 'border-amber-700/50 bg-slate-900/95 text-slate-100 hover:bg-slate-800'
      : 'border-teal-700/60 bg-[#0b2228]/95 text-teal-100 hover:bg-teal-900/60';
  const activeBtnClass =
    accent === 'amber'
      ? 'border-amber-300 bg-amber-500 text-slate-950 shadow-inner'
      : 'border-teal-300 bg-teal-400 text-slate-950 shadow-inner';

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
      className={`pointer-events-auto absolute z-20 flex items-end gap-1 rounded-xl border p-1.5 shadow-xl touch-none select-none ${shellClass} ${className}`}
    >
      {showUpDown ? (
        <div className="grid grid-cols-3 gap-1">
          <div aria-hidden="true" />
          <HoldButton
            label={upLabel}
            onActiveChange={(a) => onHold('ArrowUp', a)}
            btnClass={btnClass}
            activeBtnClass={activeBtnClass}
          >
            <ArrowUp className="h-4 w-4" />
          </HoldButton>
          <div aria-hidden="true" />
          <HoldButton
            label={leftLabel}
            onActiveChange={(a) => onHold('ArrowLeft', a)}
            btnClass={btnClass}
            activeBtnClass={activeBtnClass}
          >
            <ArrowLeft className="h-4 w-4" />
          </HoldButton>
          <HoldButton
            label={downLabel}
            onActiveChange={(a) => onHold('ArrowDown', a)}
            btnClass={btnClass}
            activeBtnClass={activeBtnClass}
          >
            <ArrowDown className="h-4 w-4" />
          </HoldButton>
          <HoldButton
            label={rightLabel}
            onActiveChange={(a) => onHold('ArrowRight', a)}
            btnClass={btnClass}
            activeBtnClass={activeBtnClass}
          >
            <ArrowRight className="h-4 w-4" />
          </HoldButton>
        </div>
      ) : (
        <div className="flex items-center gap-1">
          <HoldButton
            label={leftLabel}
            onActiveChange={(a) => onHold('ArrowLeft', a)}
            btnClass={btnClass}
            activeBtnClass={activeBtnClass}
          >
            <ArrowLeft className="h-4 w-4" />
          </HoldButton>
          <HoldButton
            label={rightLabel}
            onActiveChange={(a) => onHold('ArrowRight', a)}
            btnClass={btnClass}
            activeBtnClass={activeBtnClass}
          >
            <ArrowRight className="h-4 w-4" />
          </HoldButton>
        </div>
      )}

      {(onZoomInHold || onZoomOutHold) && (
        <div className="ml-0.5 flex flex-col gap-1 border-l border-teal-800/70 pl-1.5">
          {onZoomInHold && (
            <HoldButton
              label="Zoomer"
              onActiveChange={onZoomInHold}
              btnClass={btnClass}
              activeBtnClass={activeBtnClass}
            >
              <Plus className="h-4 w-4" />
            </HoldButton>
          )}
          {onZoomOutHold && (
            <HoldButton
              label="Dézoomer"
              onActiveChange={onZoomOutHold}
              btnClass={btnClass}
              activeBtnClass={activeBtnClass}
            >
              <Minus className="h-4 w-4" />
            </HoldButton>
          )}
        </div>
      )}
    </div>
  );
}
