import { useEffect } from 'react';

/**
 * Dynamically sizes `.game-viewport` containers to fill the available browser
 * height based on the live viewport (`visualViewport` / `innerHeight`), the
 * container's actual top position, and any compact bar beneath it (e.g.
 * `AgentBottomBar`), so the header, 3D scene, and bottom controls remain
 * visible together at any browser window size or zoom level.
 */
export function useDynamicGameViewport(active: boolean) {
  useEffect(() => {
    if (!active || typeof window === 'undefined') return;

    let rafId = 0;
    let lastHeight = -1;
    let dispatchingSynthetic = false;
    let observedEl: HTMLElement | null = null;
    let observedHeader: Element | null = null;

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => schedule()) : null;

    const measure = () => {
      rafId = 0;
      if (
        document.fullscreenElement ||
        document.querySelector('.scene-pseudo-fullscreen')
      ) {
        return;
      }

      const vp = document.querySelector<HTMLElement>('.game-viewport');
      if (!vp) return;

      const header = document.querySelector('header');
      if (header && header !== observedHeader && ro) {
        if (observedHeader) ro.unobserve(observedHeader);
        observedHeader = header;
        ro.observe(header);
      }

      const parent = vp.parentElement;
      if (parent && parent !== observedEl && ro) {
        if (observedEl) ro.unobserve(observedEl);
        observedEl = parent;
        ro.observe(parent);
      }

      const viewportH = Math.round(window.visualViewport?.height || window.innerHeight);
      const viewportW = Math.round(window.visualViewport?.width || window.innerWidth);
      const rect = vp.getBoundingClientRect();
      const docTop = Math.max(0, Math.round(rect.top + window.scrollY));

      // Account for compact bars sitting immediately below `.game-viewport`
      let footerReserve = 0;
      let sibling = vp.nextElementSibling as HTMLElement | null;
      while (sibling) {
        const sRect = sibling.getBoundingClientRect();
        if (sRect.height > 0 && sRect.height <= 140) {
          const style = window.getComputedStyle(sibling);
          const mt = parseFloat(style.marginTop) || 0;
          const mb = parseFloat(style.marginBottom) || 0;
          footerReserve += sRect.height + mt + mb;
        }
        sibling = sibling.nextElementSibling as HTMLElement | null;
      }
      // Include parent vertical flex/space-y gap if there is a compact sibling bar
      if (footerReserve > 0 && parent) {
        const pStyle = window.getComputedStyle(parent);
        const rowGap = parseFloat(pStyle.rowGap) || 0;
        footerReserve += rowGap > 0 ? rowGap : 12;
      }

      const bottomBreath = viewportH < 520 ? 10 : 16;
      const available = Math.floor(viewportH - docTop - footerReserve - bottomBreath);

      const minH =
        viewportH < 520
          ? 240
          : viewportW < 640
            ? Math.max(300, Math.round(viewportH * 0.56))
            : Math.min(340, Math.max(260, Math.round(viewportH * 0.48)));

      const nextH = Math.max(minH, available);

      if (Math.abs(nextH - lastHeight) >= 2) {
        lastHeight = nextH;
        document.documentElement.style.setProperty('--game-viewport-h', `${nextH}px`);

        // Notify Three.js scenes listening to window `resize` so canvas aspect stays crisp
        dispatchingSynthetic = true;
        try {
          window.dispatchEvent(new Event('resize'));
        } finally {
          dispatchingSynthetic = false;
        }
      }
    };

    const schedule = () => {
      if (dispatchingSynthetic || rafId) return;
      rafId = window.requestAnimationFrame(measure);
    };

    const onResize = () => {
      if (dispatchingSynthetic) return;
      schedule();
    };

    const mo =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => schedule())
        : null;
    const mainEl = document.querySelector('main');
    if (mo && mainEl) {
      mo.observe(mainEl, { childList: true, subtree: true });
    }

    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    window.visualViewport?.addEventListener('resize', onResize);

    // Run immediately and once more after layout settles (fonts/images/HUD)
    schedule();
    const settleTimer = window.setTimeout(schedule, 180);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      window.visualViewport?.removeEventListener('resize', onResize);
      ro?.disconnect();
      mo?.disconnect();
    };
  }, [active]);
}
