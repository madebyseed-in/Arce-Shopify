import { useEffect, useState } from 'react';

interface GooeyPreloaderProps {
  minDurationMs?: number;
  maxDurationMs?: number;
}

/**
 * Full-screen dark editorial preloader featuring an SVG gooey metaball cluster
 * that merges and orbits above a minimal progress bar while initial assets settle.
 * Uses a bounded wait so slow external hosts never block the page.
 */
const PRELOADER_SESSION_KEY = 'arce_preloader_seen_v1';

function hasSeenPreloader(): boolean {
  try {
    return typeof window !== 'undefined' && window.sessionStorage.getItem(PRELOADER_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markPreloaderSeen(): void {
  try {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(PRELOADER_SESSION_KEY, '1');
    }
  } catch {
    // Ignore restricted storage contexts
  }
}

export function GooeyPreloader({
  minDurationMs = 900,
  maxDurationMs = 8000,
}: GooeyPreloaderProps) {
  const [phase, setPhase] = useState<'loading' | 'exiting' | 'done'>(() =>
    hasSeenPreloader() ? 'done' : 'loading'
  );
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (phase === 'done' || hasSeenPreloader()) {
      setPhase('done');
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setProgress(100);
      markPreloaderSeen();
      const quickTimer = window.setTimeout(() => setPhase('done'), 160);
      return () => window.clearTimeout(quickTimer);
    }

    const startTime = performance.now();
    let exitTimer: number | null = null;
    let doneTimer: number | null = null;
    let settleTimer: number | null = null;
    let rafId: number | null = null;
    let cancelled = false;
    let dismissed = false;
    let current = 0;
    let target = 18;
    let isReady = false;

    const raiseTarget = (next: number) => {
      target = Math.max(target, Math.min(isReady ? 100 : 92, next));
    };

    const tick = () => {
      if (cancelled) return;
      if (!isReady) {
        // Gentle creep so the counter always feels alive while waiting on network assets
        const elapsed = performance.now() - startTime;
        const timeFloor = Math.min(82, (elapsed / 2600) * 82);
        raiseTarget(timeFloor);
      }

      const speed = isReady ? 0.24 : 0.09;
      current += (target - current) * speed;
      if (isReady && 100 - current < 0.6) current = 100;

      const rounded = Math.round(current);
      setProgress((prev) => (prev === rounded ? prev : rounded));

      if (isReady && current === 100 && !dismissed) {
        dismissed = true;
        const elapsed = performance.now() - startTime;
        const remaining = Math.max(120, minDurationMs - elapsed);
        exitTimer = window.setTimeout(() => {
          if (cancelled) return;
          markPreloaderSeen();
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

    const waitForWindowLoad = (): Promise<void> =>
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise((resolve) => {
            window.addEventListener('load', () => resolve(), { once: true });
          });

    const waitForFonts = (): Promise<void> => {
      if (typeof document.fonts?.ready?.then !== 'function') return Promise.resolve();
      return document.fonts.ready.then(() => undefined).catch(() => undefined);
    };

    const waitForCriticalImages = (): Promise<void> => {
      const vh = window.innerHeight || 900;
      const imgs = Array.from(document.querySelectorAll('img')).filter((img) => {
        if (img.loading !== 'lazy') return true;
        const rect = img.getBoundingClientRect();
        return rect.top < vh * 1.15 && rect.bottom > 0;
      });

      if (imgs.length === 0) return Promise.resolve();

      let loadedCount = 0;
      const total = imgs.length;

      const tasks = imgs.map(
        (img) =>
          new Promise<void>((resolve) => {
            const finish = () => {
              const bump = () => {
                loadedCount += 1;
                raiseTarget(55 + (loadedCount / total) * 37);
                resolve();
              };
              if (typeof img.decode === 'function' && img.naturalWidth > 0) {
                img.decode().catch(() => undefined).finally(bump);
              } else {
                bump();
              }
            };

            if (img.complete) {
              finish();
              return;
            }
            img.addEventListener('load', finish, { once: true });
            img.addEventListener('error', finish, { once: true });
          })
      );

      return Promise.all(tasks).then(() => undefined);
    };

    // Wait for window.load, web fonts, and a brief settle frame so React mounts above-the-fold images.
    void waitForWindowLoad().then(() => {
      if (cancelled) return;
      raiseTarget(45);
      settleTimer = window.setTimeout(() => {
        if (cancelled) return;
        Promise.all([
          waitForFonts().then(() => raiseTarget(58)),
          waitForCriticalImages(),
        ])
          .catch(() => undefined)
          .finally(() => {
            if (!cancelled) markReady();
          });
      }, 120);
    });

    // Hard safety cap so visitors are never trapped by a slow/broken external host
    const maxTimer = window.setTimeout(markReady, maxDurationMs);

    return () => {
      cancelled = true;
      window.clearTimeout(maxTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (settleTimer) window.clearTimeout(settleTimer);
      if (exitTimer) window.clearTimeout(exitTimer);
      if (doneTimer) window.clearTimeout(doneTimer);
    };
  }, [minDurationMs, maxDurationMs]);

  if (phase === 'done') return null;

  const formattedCount = `${String(progress).padStart(2, '0')}%`;

  return (
    <div
      className={`arce-preloader ${phase === 'exiting' ? 'is-exiting' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={`Loading ${formattedCount}`}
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

        <span className="arce-preloader__count font-mono tabular-nums" aria-hidden="true">
          {formattedCount}
        </span>

        <div className="arce-preloader__track" aria-hidden="true">
          <span
            className="arce-preloader__bar"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>
      </div>
    </div>
  );
}
