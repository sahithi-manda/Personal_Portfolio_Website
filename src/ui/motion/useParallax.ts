import { useEffect } from 'react';
import { gsap, ScrollTrigger } from '../../lib/scroll';
import { reducedMotion } from './env';

/** Elements with data-parallax="speed" drift against the scroll (scrubbed, GPU transforms only). */
export function useParallax() {
  useEffect(() => {
    if (reducedMotion()) return;
    const els = gsap.utils.toArray<HTMLElement>('[data-parallax]');
    const tweens = els.map((el) => {
      const speed = parseFloat(el.dataset.parallax || '0.3');
      return gsap.fromTo(
        el,
        { y: () => window.innerHeight * speed * 0.5 },
        {
          y: () => -window.innerHeight * speed * 0.5,
          ease: 'none',
          scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
        },
      );
    });
    ScrollTrigger.refresh();
    return () => tweens.forEach((t) => {
      t.scrollTrigger?.kill();
      t.kill();
    });
  }, []);
}
