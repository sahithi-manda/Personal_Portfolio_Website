import { useEffect, useRef } from 'react';
import { reducedMotion } from './env';

/**
 * A full-bleed band of huge display type that drifts on its own and speeds up
 * (and reverses) with scroll velocity. Words alternate filled / outlined.
 */
export function Marquee({ items, speed = 40, reverse = false }: { items: string[]; speed?: number; reverse?: boolean }) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el || reducedMotion()) return;
    let x = 0;
    let last = performance.now();
    let lastY = window.scrollY;
    let boost = 0;
    let flow = 1;
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      boost += (dy - boost) * 0.12;
      if (dy !== 0) flow = dy > 0 ? 1 : -1; // follows the scroll direction
      if (visible) {
        const dir = reverse ? -1 : 1;
        x += dir * flow * speed * (1 + Math.min(Math.abs(boost), 80) * 0.08) * dt;
        const half = el.scrollWidth / 2;
        if (half > 0) x = ((x % half) + half) % half;
        el.style.transform = `translate3d(${-x}px,0,0) skewX(${Math.max(-7, Math.min(7, -boost * 0.2))}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [speed, reverse]);

  const row = (key: string) => (
    <div key={key} className="flex shrink-0 items-center" aria-hidden={key !== 'a'}>
      {items.map((w, i) => (
        <span key={i} className="flex items-center">
          <span className={`display px-6 text-[13vw] leading-none sm:text-[9vw] ${i % 2 ? 'outline-text' : 'text-bone/90'}`}>{w}</span>
          <span className="text-[4vw] text-accent sm:text-[2.6vw]" aria-hidden>
            ✦
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="relative z-10 overflow-hidden border-y border-line bg-ink/60 py-6 backdrop-blur-[2px]" role="presentation">
      <div ref={track} className="flex w-max will-change-transform">
        {row('a')}
        {row('b')}
      </div>
    </div>
  );
}
