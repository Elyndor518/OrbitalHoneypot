import { useEffect, useState, type RefObject } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';

interface SceneFullscreenButtonProps {
  targetRef: RefObject<HTMLDivElement | null>;
  accent?: 'teal' | 'amber';
  className?: string;
}

/**
 * Toggles fullscreen exploration for 3D scenes.
 * Uses the native Fullscreen API when supported, and falls back to an in-page
 * fixed-viewport mode so mobile browsers (such as iOS Safari) work seamlessly.
 */
export function SceneFullscreenButton({
  targetRef,
  accent = 'teal',
  className = 'top-2.5 right-2.5 sm:top-3 sm:right-3',
}: SceneFullscreenButtonProps) {
  const [expanded, setExpanded] = useState(false);
  const [nativeActive, setNativeActive] = useState(false);

  useEffect(() => {
    const onFullscreenChange = () => {
      const activeEl = document.fullscreenElement;
      const isHere = Boolean(activeEl && targetRef.current && activeEl === targetRef.current);
      setNativeActive(isHere);
      if (isHere) {
        setExpanded(true);
      } else if (!document.fullscreenElement) {
        setExpanded(false);
      }
      window.setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, [targetRef]);

  useEffect(() => {
    const el = targetRef.current;
    if (!el) return;

    if (expanded && !nativeActive) {
      el.classList.add('scene-pseudo-fullscreen');
      document.body.classList.add('overflow-hidden');
    } else {
      el.classList.remove('scene-pseudo-fullscreen');
      if (!expanded) {
        document.body.classList.remove('overflow-hidden');
      }
    }

    const t1 = window.setTimeout(() => window.dispatchEvent(new Event('resize')), 30);
    const t2 = window.setTimeout(() => window.dispatchEvent(new Event('resize')), 180);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      el.classList.remove('scene-pseudo-fullscreen');
      document.body.classList.remove('overflow-hidden');
    };
  }, [expanded, nativeActive, targetRef]);

  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !nativeActive) {
        setExpanded(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [expanded, nativeActive]);

  const toggle = async () => {
    const el = targetRef.current;
    if (!el) return;

    if (!expanded) {
      if (typeof el.requestFullscreen === 'function') {
        try {
          await el.requestFullscreen();
          return;
        } catch {
          // Fall back to CSS fullscreen below (e.g., iOS Safari or sandboxed iframe)
        }
      }
      setExpanded(true);
    } else {
      if (nativeActive && typeof document.exitFullscreen === 'function') {
        try {
          await document.exitFullscreen();
          return;
        } catch {
          // Fall back to clearing local state
        }
      }
      setExpanded(false);
    }
  };

  const colorClass =
    accent === 'amber'
      ? 'border-amber-700/70 bg-[#090d16]/90 text-amber-100 hover:bg-amber-950/90 active:bg-amber-600 active:text-slate-950'
      : 'border-teal-700/70 bg-[#07161b]/90 text-teal-100 hover:bg-teal-900/80 active:bg-teal-500 active:text-slate-950';

  return (
    <button
      type="button"
      onClick={toggle}
      onPointerDown={(e) => e.stopPropagation()}
      aria-label={expanded ? 'Quitter le plein écran' : 'Passer en plein écran'}
      title={expanded ? 'Quitter le plein écran' : 'Passer en plein écran'}
      className={`pointer-events-auto absolute z-30 inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-lg border shadow-lg transition-colors cursor-pointer touch-none select-none ${colorClass} ${className}`}
    >
      {expanded ? <Minimize2 className="h-4 w-4" aria-hidden="true" /> : <Maximize2 className="h-4 w-4" aria-hidden="true" />}
    </button>
  );
}
