import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { gsap } from '../../lib/scroll';
import { reducedMotion } from './env';

interface Props {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
  id?: string;
  /** Start when true. If undefined, starts when scrolled into view. */
  play?: boolean;
  delay?: number;
  stagger?: number;
}

/**
 * Display headline whose characters rise out of a per-word mask.
 * Lines are split on "\n". Screen readers get the plain text.
 */
export function SplitText({ text, as = 'h2', className = '', id, play, delay = 0, stagger = 0.028 }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const lines = useMemo(() => text.split('\n').map((l) => l.split(' ')), [text]);

  useEffect(() => {
    if (play !== undefined || !ref.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting || e.boundingClientRect.top < 0) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [play]);

  const go = play ?? inView;

  // Hide before first paint so nothing flashes, then rise when it's time.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    const chars = el.querySelectorAll<HTMLElement>('.split-char');
    if (!go) {
      gsap.set(chars, { yPercent: 115 });
      return;
    }
    const tween = gsap.fromTo(chars, { yPercent: 115 }, { yPercent: 0, duration: 1.15, ease: 'expo.out', stagger, delay });
    return () => {
      tween.kill();
    };
  }, [go, delay, stagger]);

  let idx = 0;
  const Tag = as;
  return (
    <Tag ref={ref as React.Ref<HTMLHeadingElement>} id={id} className={className} aria-label={text.replace(/\n/g, ' ')}>
      {lines.map((words, li) => (
        <span key={li} className="block" aria-hidden>
          {words.map((w, wi) => (
            <span key={wi} className="split-word">
              {[...w].map((c) => (
                <span key={idx++} className="split-char">
                  {c}
                </span>
              ))}
              {wi < words.length - 1 && <span className="split-char">&nbsp;</span>}
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
}
