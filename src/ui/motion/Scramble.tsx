import { useEffect, useRef, useState } from 'react';
import { reducedMotion } from './env';

const GLYPHS = '01<>/[]{}#*+=_ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Text that "decodes" from random glyphs into the final string, like a model
 * resolving its output. Plays when `play` turns true (or on view), and again
 * on hover when `hover` is set.
 */
export function Scramble({
  text,
  className = '',
  play,
  delay = 0,
  duration = 900,
  hover = false,
}: {
  text: string;
  className?: string;
  play?: boolean;
  delay?: number;
  duration?: number;
  hover?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [inView, setInView] = useState(false);
  const run = useRef<() => void>(() => {});

  useEffect(() => {
    let raf = 0;
    const el = ref.current;
    run.current = () => {
      if (!el || reducedMotion()) return;
      cancelAnimationFrame(raf);
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / duration);
        const settled = Math.floor(p * text.length);
        let out = '';
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          out += i < settled || ch === ' ' ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        el.textContent = out;
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    return () => {
      cancelAnimationFrame(raf);
    };
  }, [text, duration]);

  useEffect(() => {
    if (play !== undefined || !ref.current) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [play]);

  const go = play ?? inView;
  useEffect(() => {
    if (!go) return;
    const t = window.setTimeout(() => run.current(), delay * 1000);
    return () => clearTimeout(t);
  }, [go, delay]);

  return (
    <span
      ref={ref}
      className={className}
      aria-label={text}
      onMouseEnter={hover ? () => run.current() : undefined}
    >
      {text}
    </span>
  );
}
