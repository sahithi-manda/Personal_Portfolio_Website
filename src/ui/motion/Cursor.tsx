import { useEffect, useRef, useState } from 'react';
import { gsap } from '../../lib/scroll';
import { finePointer, reducedMotion } from './env';

const INTERACTIVE = 'a, button, [role="button"], [data-cursor]';

/**
 * A precise dot plus a trailing ring. Over links and buttons the ring swells;
 * elements with data-cursor="Label" show that label inside it.
 * Mouse / trackpad only; the native cursor is restored everywhere else.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const [enabled] = useState(() => finePointer() && !reducedMotion());

  useEffect(() => {
    if (!enabled || !dot.current || !ring.current) return;
    const root = document.documentElement;
    root.classList.add('has-cursor');
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.08, ease: 'none' });
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.08, ease: 'none' });
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.55, ease: 'expo.out' });
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.55, ease: 'expo.out' });
    let shown = false;

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (!shown) {
        shown = true;
        gsap.to([dot.current, ring.current], { opacity: 1, duration: 0.3 });
      }
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
    };
    const over = (e: PointerEvent) => {
      const t = (e.target as Element | null)?.closest?.(INTERACTIVE) as HTMLElement | null;
      const text = t?.dataset.cursor ?? '';
      setLabel(text);
      gsap.to(ring.current, { scale: t ? (text ? 2.6 : 1.8) : 1, duration: 0.5, ease: 'expo.out' });
      gsap.to(ring.current, { backgroundColor: t ? 'rgba(61,130,255,0.14)' : 'rgba(61,130,255,0)', duration: 0.4 });
      gsap.to(dot.current, { scale: t ? 0 : 1, duration: 0.3 });
    };
    const leaveWindow = () => {
      shown = false;
      gsap.to([dot.current, ring.current], { opacity: 0, duration: 0.3 });
    };
    const down = () => gsap.to(ring.current, { scale: '-=0.25', duration: 0.15 });
    const up = () => gsap.to(ring.current, { scale: '+=0.25', duration: 0.3, ease: 'expo.out' });

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over);
    document.documentElement.addEventListener('pointerleave', leaveWindow);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    return () => {
      root.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      document.documentElement.removeEventListener('pointerleave', leaveWindow);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[150]">
      <div ref={ring} className="absolute left-0 top-0 -ml-5 -mt-5 flex h-10 w-10 items-center justify-center rounded-full border border-accent/70 opacity-0">
        <span className={`font-mono text-[5px] uppercase tracking-[0.2em] text-white transition-opacity duration-300 ${label ? 'opacity-100' : 'opacity-0'}`}>
          {label}
        </span>
      </div>
      <div ref={dot} className="absolute left-0 top-0 -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-accent opacity-0" />
    </div>
  );
}
