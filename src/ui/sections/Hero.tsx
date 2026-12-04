import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { profile, stats } from '../../content/profile';
import { scrollToId } from '../../lib/scroll';
import { useUI } from '../../lib/store';
import { Arrow, Shell } from './common';
import { SplitText } from '../motion/SplitText';
import { Scramble } from '../motion/Scramble';
import { Magnetic } from '../motion/Magnetic';
import { EASE_OUT, reducedMotion } from '../motion/env';

/** Counts a stat up from zero, keeping its zero padding and suffix ("02", "15+"). */
function CountUp({ value, play, delay }: { value: string; play: boolean; delay: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    const m = value.match(/^(\d+)(.*)$/);
    if (!el || !m || !play || reducedMotion()) return;
    const target = +m[1];
    const pad = m[1].length;
    let raf = 0;
    const t0 = performance.now() + delay * 1000;
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - t0) / 1400));
      const e = 1 - Math.pow(1 - p, 4);
      el.textContent = String(Math.round(target * e)).padStart(pad, '0') + m[2];
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    el.textContent = '0'.repeat(pad) + m[2];
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, play, delay]);
  return <span ref={ref}>{value}</span>;
}

export function Hero() {
  const ready = useUI((s) => s.sceneReady);
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 26 },
    animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 },
    transition: { duration: 1.1, ease: EASE_OUT, delay },
  });

  return (
    <section id="core" data-station="core" className="relative flex min-h-[115svh] flex-col" aria-labelledby="hero-name">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-ink/90 via-ink/50 to-transparent md:hidden" aria-hidden />
      <Shell className="relative flex flex-col pb-14 pt-28 sm:pb-16 lg:min-h-[100svh] lg:justify-end">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          {/* Identity block */}
          <div className="flex min-h-[calc(100svh-9rem)] max-w-xl flex-col justify-end lg:col-span-5 lg:block lg:min-h-0">
            <motion.p {...rise(0)} className="mb-3 font-sans text-2xl font-light italic text-bone/80 sm:text-3xl">
              Hello, I’m
            </motion.p>
            <SplitText as="h1" id="hero-name" text={'Sahithi\nReddy'} play={ready} delay={0.12} stagger={0.045} className="display text-[17vw] sm:text-8xl lg:text-[clamp(4.5rem,7vw,8.5rem)]" />
            <motion.p {...rise(0.55)} className="mt-5 flex items-center gap-2 font-mono text-sm uppercase tracking-[0.24em] text-accent">
              <Scramble text={profile.role} play={ready} delay={0.6} duration={1100} />
              <span className="inline-block h-4 w-[2px] animate-pulse bg-accent" aria-hidden />
            </motion.p>
            <motion.p {...rise(0.75)} className="mt-6 max-w-md text-[15px] leading-relaxed text-bone/80">
              {profile.tagline}
            </motion.p>
            <motion.p {...rise(0.85)} className="mt-2 hidden max-w-md text-[15px] leading-relaxed text-mute sm:block">
              B.Tech CSE (AI & ML) · machine learning, computer vision and applied NLP.
            </motion.p>
            <motion.div {...rise(0.95)} className="mt-8 flex flex-wrap gap-3">
              <Magnetic>
                <button onClick={() => scrollToId('lab')} className="btn-primary">
                  Enter the lab <Arrow />
                </button>
              </Magnetic>
              <Magnetic>
                <a href={profile.resume} download className="btn-ghost">
                  Résumé
                </a>
              </Magnetic>
            </motion.div>
          </div>

          {/* Right column: statement + stats (editorial) */}
          <div className="lg:col-span-3 lg:col-start-10">
            <motion.div {...rise(0.9)} className="mb-8 hidden items-start gap-4 lg:flex">
              <span className="mt-1 flex h-9 w-9 shrink-0 animate-[spin_12s_linear_infinite] items-center justify-center rounded-full border border-line text-accent">✦</span>
              <p className="text-sm leading-relaxed text-bone/75">Turning data into working intelligence.</p>
            </motion.div>
            <dl className="grid grid-cols-3 gap-4 lg:grid-cols-1 lg:gap-0">
              {stats.map((s, i) => (
                <motion.div
                  key={s.label}
                  {...rise(1 + i * 0.1)}
                  className="group flex flex-col gap-1 border-t border-line pt-3 transition-colors duration-500 hover:border-accent lg:flex-row lg:items-center lg:gap-5 lg:py-4"
                >
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="display text-4xl text-accent lg:w-20 lg:text-5xl">
                    <CountUp value={s.value} play={ready} delay={1 + i * 0.1} />
                  </dd>
                  <dd className="font-mono text-[10px] uppercase leading-snug tracking-[0.18em] text-mute transition-colors duration-500 group-hover:text-bone">
                    {s.label}
                  </dd>
                </motion.div>
              ))}
            </dl>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: ready ? 1 : 0 }}
          transition={{ duration: 1, delay: 1.4 }}
          className="mt-12 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.24em] text-dim"
        >
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" /> {profile.location}
          </span>
          <button onClick={() => scrollToId('identity')} className="group hidden items-center gap-3 hover:text-bone sm:flex" data-cursor="Scroll">
            Scroll to enter the facility
            <span className="relative h-8 w-px overflow-hidden bg-line">
              <span className="absolute inset-x-0 top-0 h-3 animate-[scrollcue_1.8s_cubic-bezier(0.76,0,0.24,1)_infinite] bg-accent" />
            </span>
          </button>
        </motion.div>
      </Shell>
    </section>
  );
}
