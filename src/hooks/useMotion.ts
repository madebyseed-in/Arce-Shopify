import { useEffect } from 'react';

/**
 * Updates transform directly on the small handful of scroll-linked elements
 * inside requestAnimationFrame so scrolling never triggers a global :root
 * style recalculation across the DOM.
 */
export function useScrollChoreography(dependencyKey = '') {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('motion-booted');

    const progressBar = document.querySelector<HTMLElement>('.scroll-progress-bar');
    const heroMedia = document.querySelector<HTMLElement>('.parallax-hero-media');
    const driftMedia = Array.from(
      document.querySelectorAll<HTMLElement>('.parallax-drift-slow')
    );

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      if (progressBar) progressBar.style.transform = 'scaleX(0)';
      if (heroMedia) heroMedia.style.transform = 'none';
      driftMedia.forEach((el) => {
        el.style.transform = 'none';
      });
      return;
    }

    let rafId = 0;

    const update = () => {
      const y = window.scrollY;
      const docHeight = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, y / docHeight));

      if (progressBar) {
        progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      if (heroMedia && y < window.innerHeight * 1.3) {
        heroMedia.style.transform = `translate3d(0, ${(y * 0.14).toFixed(1)}px, 0) scale(1.04)`;
      }
      if (driftMedia.length) {
        const shift = Math.min(120, y * 0.04).toFixed(1);
        driftMedia.forEach((el) => {
          el.style.transform = `translate3d(0, ${shift}px, 0) scale(1.04)`;
        });
      }

      rafId = 0;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [dependencyKey]);
}

/**
 * Observes elements with [data-reveal] and adds .is-inview when they enter
 * the viewport, enabling pose-to-pose and staggered follow-through entrances.
 */
export function useScrollReveals(dependencyKey: string) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('motion-booted');

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const observed = new WeakSet<HTMLElement>();

    const revealImmediately = (el: HTMLElement) => {
      el.classList.add('is-inview');
    };

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      const revealAll = () => {
        document
          .querySelectorAll<HTMLElement>('[data-reveal]')
          .forEach(revealImmediately);
      };
      revealAll();

      if (typeof MutationObserver === 'undefined') return;
      const mo = new MutationObserver(revealAll);
      mo.observe(document.body, { childList: true, subtree: true });
      return () => mo.disconnect();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -16px 0px',
      }
    );

    const register = (el: HTMLElement, reset = false) => {
      if (reset) {
        el.classList.remove('is-inview');
      }
      if (el.classList.contains('is-inview') || observed.has(el)) return;

      const rect = el.getBoundingClientRect();
      // Reveal immediately if already inside or above the current viewport
      if (rect.top < window.innerHeight * 0.96 && rect.bottom >= 0) {
        el.classList.add('is-inview');
        observed.add(el);
      } else {
        observed.add(el);
        observer.observe(el);
      }
    };

    document
      .querySelectorAll<HTMLElement>('[data-reveal]')
      .forEach((el) => register(el, true));

    // Watch for lazy-loaded Suspense routes (AboutPage, ProductPage, etc.) mounting after effect runs
    const mutationObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (node.matches('[data-reveal]')) {
            register(node, false);
          }
          node.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
            register(el, false);
          });
        });
      }
    });

    mutationObserver.observe(document.body, { childList: true, subtree: true });

    // Safety sweep after initial paint / scroll-to-top settles
    const rafId = window.requestAnimationFrame(() => {
      document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-inview)').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.96 && rect.bottom >= 0) {
          el.classList.add('is-inview');
          observer.unobserve(el);
        }
      });
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      mutationObserver.disconnect();
      observer.disconnect();
    };
  }, [dependencyKey]);
}
