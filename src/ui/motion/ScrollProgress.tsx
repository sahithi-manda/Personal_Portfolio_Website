import { useEffect, useRef } from 'react';
import { STATIONS, useUI } from '../../lib/store';

const NAMES = ['Core', 'Identity', 'Skills', 'Laboratory', 'Experience', 'Contact'];

/** A hairline progress bar along the right edge plus a "04 / 06" section counter. */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  const station = useUI((s) => s.station);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      if (bar.current) bar.current.style.transform = `scaleY(${p})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div aria-hidden data-ui="chrome" className="pointer-events-none fixed bottom-6 right-4 top-24 z-40 hidden w-24 lg:block xl:right-10">
      <div className="absolute bottom-10 right-0 top-0 w-px bg-line">
        <div ref={bar} className="h-full w-full origin-top bg-accent shadow-[0_0_10px_rgba(61,130,255,0.6)]" style={{ transform: 'scaleY(0)' }} />
      </div>
      <div className="absolute bottom-0 right-0 text-right font-mono text-[10px] uppercase tracking-[0.22em]">
        <span className="text-bone">{String(station + 1).padStart(2, '0')}</span>
        <span className="text-dim"> / {String(STATIONS.length).padStart(2, '0')}</span>
        <div className="mt-1 text-mute">{NAMES[station]}</div>
      </div>
    </div>
  );
}
