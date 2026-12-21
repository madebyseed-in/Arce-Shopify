import { useEffect, useRef, useState } from 'react';

interface GooeyPreloaderProps {
  minDurationMs?: number;
  maxDurationMs?: number;
}

/**
 * Full-screen dark editorial preloader featuring an SVG gooey metaball cluster
 * that merges and orbits above a tabular-nums progress counter and bar.
 * Eagerly triggers and waits for hero and homepage product images so visitors
 * never see a blank hero or unloaded products while scrolling.
 * Updates DOM nodes via refs during progress animation so React never
 * re-renders on every frame.
 */
export function GooeyPreloader({
  minDurationMs = 900,
  maxDurationMs = 10000,
}: GooeyPreloaderProps) {
  const [phase, setPhase] = useState<'loading' | 'exiting' | 'done'>('loading');
  const countRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (phase === 'done') return;

    const setVisualProgress = (value: number) => {
      const clamped = Math.max(0, Math.min(100, value));
      const rounded = Math.round(clamped);
      const label = `${String(rounded).padStart(2, '0')}%`;
      if (countRef.current && countRef.current.textContent !== label) {
        countRef.current.textContent = label;
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${(clamped / 100).toFixed(4)})`;
      }
      if (statusRef.current) {
        statusRef.current.setAttribute('aria-label', `Loading ${label}`);
      }
    };

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setVisualProgress(100);
      const quickTimer = window.setTimeout(() => setPhase('done'), 160);
      return () => window.clearTimeout(quickTimer);
    }

    const startTime = performance.now();
    let exitTimer: number | null = null;
    let doneTimer: number | null = null;
    let settleTimer: number | null = null;
    let fontTimer: number | null = null;
    let rafId: number | null = null;
    let cancelled = false;
    let dismissed = false;
    let isReady = false;
    let current = 0;
    let target = 16;
    let lastRendered = -1;

    const raiseTarget = (next: number) => {
      target = Math.max(target, Math.min(isReady ? 100 : 94, next));
    };

    const tick = () => {
      if (cancelled) return;
      if (!isReady) {
        const elapsed = performance.now() - startTime;
        raiseTarget(Math.min(78, (elapsed / 3200) * 78));
      }

      const speed = isReady ? 0.24 : 0.09;
      current += (target - current) * speed;
      if (isReady && 100 - current < 0.6) current = 100;

      const rounded = Math.round(current);
      if (rounded !== lastRendered) {
        lastRendered = rounded;
        setVisualProgress(current);
      }

      if (isReady && current === 100 && !dismissed) {
        dismissed = true;
        const elapsed = performance.now() - startTime;
        const remaining = Math.max(120, minDurationMs - elapsed);
        exitTimer = window.setTimeout(() => {
          if (cancelled) return;
          setPhase('exiting');
          doneTimer = window.setTimeout(() => {
            if (!cancelled) setPhase('done');
          }, 620);
        }, remaining);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    const markReady = () => {
      if (cancelled || isReady) return;
      isReady = true;
      target = 100;
    };

    const waitForFonts = (): Promise<void> => {
      if (typeof document.fonts?.ready?.then !== 'function') return Promise.resolve();
      const timeout = new Promise<void>((resolve) => {
        fontTimer = window.setTimeout(resolve, 2000);
      });
      return Promise.race([
        document.fonts.ready.then(() => undefined).catch(() => undefined),
        timeout,
      ]);
    };

    const waitForPageImages = (): Promise<void> => {
      const imgs = Array.from(document.querySelectorAll('img'));
      if (imgs.length === 0) return Promise.resolve();

      // Switch lazy homepage/product images to eager so they download behind the preloader
      // instead of appearing blank while scrolling.
      imgs.forEach((img) => {
        if (img.loading === 'lazy') {
          img.loading = 'eager';
        }
      });

      let loadedCount = 0;
      const total = imgs.length;

      const tasks = imgs.map(
        (img) =>
          new Promise<void>((resolve) => {
            let settled = false;
            const finish = () => {
              if (settled) return;
              settled = true;
              const bump = () => {
                loadedCount += 1;
                raiseTarget(30 + (loadedCount / total) * 64);
                resolve();
              };
              if (typeof img.decode === 'function' && img.naturalWidth > 0) {
                img.decode().catch(() => undefined).finally(bump);
              } else {
                bump();
              }
            };

            if (img.complete && img.naturalWidth > 0) {
              finish();
              return;
            }
            if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) {
              // Error or not yet started after switching loading='eager' — allow one short grace check
              img.addEventListener('load', finish, { once: true });
              img.addEventListener('error', finish, { once: true });
              window.setTimeout(finish, 1800);
              return;
            }
            img.addEventListener('load', finish, { once: true });
            img.addEventListener('error', finish, { once: true });
          })
      );

      return Promise.all(tasks).then(() => undefined);
    };

    const waitForWindowLoad = (): Promise<void> =>
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise((resolve) => {
            window.addEventListener('load', () => resolve(), { once: true });
          });

    // Brief settle so React renders the homepage hero and product card images before we track them.
    settleTimer = window.setTimeout(() => {
      if (cancelled) return;
      Promise.all([
        waitForWindowLoad().then(() => raiseTarget(35)),
        waitForFonts(),
        waitForPageImages(),
      ])
        .catch(() => undefined)
        .finally(() => {
          if (!cancelled) markReady();
        });
    }, 80);

    // Hard safety cap so visitors are never trapped by a slow or unreachable external host.
    const maxTimer = window.setTimeout(markReady, maxDurationMs);

    return () => {
      cancelled = true;
      window.clearTimeout(maxTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (settleTimer) window.clearTimeout(settleTimer);
      if (fontTimer) window.clearTimeout(fontTimer);
      if (exitTimer) window.clearTimeout(exitTimer);
      if (doneTimer) window.clearTimeout(doneTimer);
    };
  }, [minDurationMs, maxDurationMs]);

  if (phase === 'done') return null;

  return (
    <div
      ref={statusRef}
      className={`arce-preloader ${phase === 'exiting' ? 'is-exiting' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading 00%"
    >
      {/* Hidden SVG filter producing the organic liquid gooey merge effect */}
      <svg className="arce-preloader__defs" aria-hidden="true">
        <defs>
          <filter id="arce-gooey-filter">
            <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feBlend in="SourceGraphic" in2="goo" />
          </filter>
        </defs>
      </svg>

      <div className="arce-preloader__content">
        <div className="arce-preloader__goo-stage" aria-hidden="true">
          <span className="arce-goo-orb arce-goo-orb--center" />
          <span className="arce-goo-orb arce-goo-orb--left" />
          <span className="arce-goo-orb arce-goo-orb--right" />
        </div>

        <span ref={countRef} className="arce-preloader__count font-mono tabular-nums" aria-hidden="true">
          00%
        </span>

        <div className="arce-preloader__track" aria-hidden="true">
          <span ref={barRef} className="arce-preloader__bar" />
        </div>
      </div>
    </div>
  );
}
