import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { labs, type Lab } from '../../content/labs';
import { ui, useUI } from '../../lib/store';
import { ScrollTrigger, scrollToY } from '../../lib/scroll';
import { Arrow, ArrowUpRight, SectionLabel, Shell } from './common';
import { Dossier } from './Dossier';
import { SplitText } from '../motion/SplitText';
import { Magnetic } from '../motion/Magnetic';
import { Archive } from './Archive';

export function Labs({ is3D }: { is3D: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const active = useUI((s) => s.activeLab);
  const [open, setOpen] = useState<Lab | null>(null);
  const lab = labs[active];
  const bars = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (!track.current) return;
    const st = ScrollTrigger.create({
      trigger: track.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const pos = self.progress * labs.length;
        const idx = Math.min(labs.length - 1, Math.floor(pos));
        ui.set({ activeLab: idx });
        // Live progress line for the active project in the index.
        bars.current.forEach((b, i) => {
          if (b) b.style.transform = `scaleX(${i < idx ? 1 : i === idx ? Math.min(1, pos - idx) : 0})`;
        });
      },
    });
    return () => st.kill();
  }, []);

  const jump = (i: number) => {
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    scrollToY(top + ((i + 0.5) / labs.length) * span);
  };

  return (
    <section id="lab" data-station="lab" className="relative" aria-labelledby="lab-title">
      <div ref={track} style={{ height: `${labs.length * 55 + 100}svh` }} className="relative">
        <div className="sticky top-0 flex h-[100svh] items-end overflow-hidden pb-8 md:items-center md:pb-0">
          <div className="scrim-left pointer-events-none absolute inset-0 hidden md:block" aria-hidden />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[68%] bg-gradient-to-t from-ink via-ink/92 to-transparent md:hidden" aria-hidden />
          <Shell className="relative">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6 xl:col-span-5">
                <SectionLabel index={4}>Digital laboratory</SectionLabel>
                <h2 id="lab-title" className="sr-only">
                  Selected projects
                </h2>

                <AnimatePresence mode="wait">
                  <motion.article
                    key={lab.id}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
                    className="mt-8"
                    aria-live="polite"
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="display text-5xl text-accent sm:text-7xl">{String(active + 1).padStart(2, '0')}</span>
                      <span className="eyebrow">
                        {lab.code} · {lab.kicker}
                      </span>
                    </div>
                    <SplitText as="h3" text={lab.title} play delay={0.05} stagger={0.018} className="display mt-3 text-4xl sm:mt-4 sm:text-6xl" />
                    <p className="mt-4 line-clamp-3 max-w-lg text-sm leading-relaxed text-bone/80 sm:mt-5 sm:line-clamp-none sm:text-[15px]">{lab.overview}</p>
                    <div className="mt-6 flex flex-wrap gap-2">
                      {lab.stack.map((t, ti) => (
                        <span key={t} className={`chip ${ti >= 4 ? 'hidden sm:inline-flex' : ''}`}>
                          {t}
                        </span>
                      ))}
                    </div>
                    {lab.results && (
                      <dl className="mt-6 hidden flex-wrap gap-x-8 gap-y-3 sm:flex">
                        {lab.results.map((r) => (
                          <div key={r.label}>
                            <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-mute">{r.label}</dt>
                            <dd className="display mt-1 text-3xl">{r.value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
                      <Magnetic>
                        <button className="btn-primary" onClick={() => setOpen(lab)}>
                          Open dossier <Arrow />
                        </button>
                      </Magnetic>
                      <Magnetic>
                        <a className="btn-ghost" href={lab.github} target="_blank" rel="noopener noreferrer">
                          GitHub <ArrowUpRight />
                        </a>
                      </Magnetic>
                      {lab.live && (
                        <Magnetic>
                          <a className="btn-ghost" href={lab.live} target="_blank" rel="noopener noreferrer">
                            Live demo <ArrowUpRight />
                          </a>
                        </Magnetic>
                      )}
                    </div>
                  </motion.article>
                </AnimatePresence>
              </div>

              {/* Index */}
              <div className="hidden lg:col-span-3 lg:col-start-10 lg:flex lg:flex-col lg:justify-end">
                {!is3D && (
                  <div className="display mb-auto text-[9rem] leading-none text-bone/[0.05]" aria-hidden>
                    {lab.code.replace('LAB-', '')}
                  </div>
                )}
                <ol className="border-t border-line">
                  {labs.map((l, i) => (
                    <li key={l.id}>
                      <button
                        onClick={() => jump(i)}
                        className="group relative flex w-full items-center gap-4 border-b border-line py-2.5 text-left"
                        aria-current={i === active ? 'true' : undefined}
                      >
                        <span
                          ref={(el) => {
                            bars.current[i] = el;
                          }}
                          className="absolute -bottom-px left-0 h-px w-full origin-left bg-accent"
                          style={{ transform: 'scaleX(0)' }}
                          aria-hidden
                        />
                        <span className={`font-mono text-xs transition-colors ${i === active ? 'text-accent' : 'text-dim'}`}>{String(i + 1).padStart(2, '0')}</span>
                        <span
                          className={`flex-1 text-sm transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                            i === active ? 'translate-x-1 text-bone' : 'text-mute group-hover:translate-x-1 group-hover:text-bone'
                          }`}
                        >
                          {l.title}
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Mobile progress */}
            <div className="mt-10 flex gap-1.5 lg:hidden" aria-hidden>
              {labs.map((l, i) => (
                <span key={l.id} className={`h-0.5 flex-1 ${i === active ? 'bg-accent' : 'bg-line'}`} />
              ))}
            </div>
          </Shell>
        </div>
      </div>

      <Archive />
      <Dossier lab={open} onClose={() => setOpen(null)} />
    </section>
  );
}
