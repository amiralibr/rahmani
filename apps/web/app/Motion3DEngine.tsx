'use client';
import { useEffect } from 'react';

const TILT_SELECTOR = 'a.card,a.course-tile,a.service-card,.cards > a,.pro-kpi-card,.about-pillar,.sp-card,.hero-figure .arch,.area-strip li,.foot-logo-plate';
const REVEAL_SELECTOR = '.cards > *,.pro-kpi-grid > *,.about-grid > *,.sp-grid > *,.services-facts > div';

export default function Motion3DEngine() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const cleanups: Array<() => void> = [];

    if (fine && !reduced) {
      let activeEl: HTMLElement | null = null;
      let raf = 0;
      let lastX = 0, lastY = 0;

      const applyTilt = () => {
        raf = 0;
        if (!activeEl) return;
        const r = activeEl.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;
        const px = Math.max(0, Math.min(1, (lastX - r.left) / r.width));
        const py = Math.max(0, Math.min(1, (lastY - r.top) / r.height));
        activeEl.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        activeEl.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        activeEl.style.setProperty('--rx', ((0.5 - py) * 7).toFixed(2) + 'deg');
        activeEl.style.setProperty('--ry', ((px - 0.5) * 7).toFixed(2) + 'deg');
        activeEl.classList.add('is-tilting');
      };

      const resetEl = (el: HTMLElement | null) => {
        if (!el) return;
        el.classList.remove('is-tilting');
        el.style.removeProperty('--rx');
        el.style.removeProperty('--ry');
        el.style.removeProperty('--mx');
        el.style.removeProperty('--my');
      };

      const onMove = (e: PointerEvent) => {
        const target = (e.target as HTMLElement | null)?.closest?.(TILT_SELECTOR) as HTMLElement | null;
        if (target !== activeEl) {
          resetEl(activeEl);
          activeEl = target;
        }
        if (!activeEl) return;
        lastX = e.clientX;
        lastY = e.clientY;
        if (!raf) raf = window.requestAnimationFrame(applyTilt);
      };

      const onLeave = () => {
        if (raf) {
          window.cancelAnimationFrame(raf);
          raf = 0;
        }
        resetEl(activeEl);
        activeEl = null;
      };

      document.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('pointerleave', onLeave, { passive: true });
      window.addEventListener('blur', onLeave);
      cleanups.push(() => {
        if (raf) window.cancelAnimationFrame(raf);
        resetEl(activeEl);
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerleave', onLeave);
        window.removeEventListener('blur', onLeave);
      });
    }

    if (!reduced && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            entry.target.classList.add('pro-in');
            io.unobserve(entry.target);
          }
        }
      }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });

      const scan = () => {
        document.querySelectorAll(REVEAL_SELECTOR).forEach((el, i) => {
          const h = el as HTMLElement;
          if (h.dataset.proObserved) return;
          h.dataset.proObserved = '1';
          const rect = h.getBoundingClientRect();
          if (rect.top < window.innerHeight * 1.05) {
            h.classList.add('pro-in');
          } else {
            h.classList.add('pro-reveal');
            h.style.setProperty('--pro-delay', `${(i % 4) * 55}ms`);
            io.observe(h);
          }
        });
      };

      const timer = window.setTimeout(scan, 150);
      let moTimer = 0;
      const mo = new MutationObserver(() => {
        window.clearTimeout(moTimer);
        moTimer = window.setTimeout(scan, 250);
      });
      mo.observe(document.body, { childList: true, subtree: true });
      cleanups.push(() => {
        window.clearTimeout(timer);
        window.clearTimeout(moTimer);
        io.disconnect();
        mo.disconnect();
      });
    }

    return () => {
      for (const fn of cleanups) fn();
    };
  }, []);

  return null;
}
