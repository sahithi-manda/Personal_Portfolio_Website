import { useEffect, useMemo, useRef, useState } from 'react';
import { useGitHubProjects } from '../../hooks/useGitHubProjects';
import { labs } from '../../content/labs';
import type { PortfolioProject } from '../../types/project';
import { gsap } from '../../lib/scroll';
import { ArrowUpRight, Shell } from './common';
import { SplitText } from '../motion/SplitText';
import { finePointer, reducedMotion } from '../motion/env';

const norm = (u: string) => u.toLowerCase().replace(/\/+$/, '');
// README snippets can start with markdown ("> quote", "# heading", "**bold**").
const cleanText = (t: string) => t.replace(/^[\s>#*_-]+/, '').replace(/\*\*|__/g, '');

/** Deterministic pseudo-random sequence from a string, so each repo gets its own glyph. */
function seeded(key: string) {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** A small generative "signal" unique to each repository: a node graph plus a waveform. */
function Glyph({ seed }: { seed: string }) {
  const { nodes, edges, wave } = useMemo(() => {
    const r = seeded(seed);
    const nodes = Array.from({ length: 7 }, () => ({ x: 18 + r() * 204, y: 14 + r() * 62 }));
    const edges: [number, number][] = [];
    nodes.forEach((_, i) => {
      const j = (i + 1 + Math.floor(r() * 3)) % nodes.length;
      edges.push([i, j]);
    });
    const pts: string[] = [];
    for (let i = 0, y = 108; i < 41; i++) {
      y = Math.min(124, Math.max(92, y + (r() - 0.5) * 12));
      pts.push(`${8 + i * 5.6},${y.toFixed(1)}`);
    }
    return { nodes, edges, wave: pts.join(' ') };
  }, [seed]);
  return (
    <svg viewBox="0 0 240 132" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="archive-wave" x1="0" x2="1">
          <stop offset="0" stopColor="#3d82ff" stopOpacity="0.15" />
          <stop offset="1" stopColor="#3d82ff" stopOpacity="1" />
        </linearGradient>
      </defs>
      {edges.map(([a, b], i) => (
        <line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} stroke="rgba(233,237,240,0.18)" strokeWidth="1" />
      ))}
      {nodes.map((n, i) => (
        <circle key={i} cx={n.x} cy={n.y} r={i === 0 ? 3.5 : 2.2} fill={i === 0 ? '#3d82ff' : '#e9edf0'} opacity={i === 0 ? 1 : 0.7} />
      ))}
      <polyline points={wave} fill="none" stroke="url(#archive-wave)" strokeWidth="1.5" />
    </svg>
  );
}

/** Floating preview that trails the cursor over the list (fine pointers only). */
function Preview({ project, visible }: { project: PortfolioProject | null; visible: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'expo.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'expo.out' });
    const move = (e: PointerEvent) => {
      // Keep the card on screen near the right edge.
      const x = e.clientX + 28 + 260 > window.innerWidth ? e.clientX - 288 : e.clientX + 28;
      xTo(x);
      // Clamp vertically so the card never leaves the viewport.
      yTo(Math.min(window.innerHeight - 300, Math.max(16, e.clientY - 90)));
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);
  const on = visible && !!project;
  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[60] w-[260px]"
    >
      <div
        className="border border-accent/40 bg-ink/95 shadow-[0_30px_80px_-20px_rgba(61,130,255,0.45)] backdrop-blur-md"
        style={{
          opacity: on ? 1 : 0,
          transform: on ? 'scale(1) rotate(0deg)' : 'scale(0.85) rotate(-3deg)',
          transition: 'opacity 0.35s ease, transform 0.6s cubic-bezier(0.16,1,0.3,1)',
        }}
      >
        {project && (
          <>
            <div className="h-[140px] border-b border-line bg-[radial-gradient(circle_at_30%_20%,rgba(61,130,255,0.18),transparent_60%)] p-2">
              <Glyph seed={project.id} />
            </div>
            <div className="p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">{project.language ?? 'Repository'}</p>
              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-bone/80">{cleanText(project.description)}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {project.tech.slice(0, 4).map((t) => (
                  <span key={t} className="border border-line px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-mute">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** Every other public repository, kept in sync with GitHub, as an interactive index. */
export function Archive() {
  const { projects, syncSource } = useGitHubProjects();
  const featured = useMemo(() => new Set(labs.map((l) => norm(l.github))), []);
  const rest = useMemo(() => {
    const seen = new Set<string>();
    return projects.filter((p) => {
      const key = norm(p.github);
      if (featured.has(key) || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [projects, featured]);
  const [hover, setHover] = useState<PortfolioProject | null>(null);
  const [inList, setInList] = useState(false);
  const [interactive] = useState(() => finePointer() && !reducedMotion());

  return (
    <div className="relative bg-ink/85 py-24 backdrop-blur-[2px] sm:py-32">
      <Shell>
        <div className="flex flex-wrap items-end justify-between gap-4" data-reveal>
          <div>
            <p className="eyebrow">Archive</p>
            <SplitText as="h3" text="More experiments" className="display mt-3 text-5xl sm:text-7xl" />
          </div>
          <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-dim">
            <span className={`h-1.5 w-1.5 rounded-full ${syncSource === 'live' ? 'animate-pulse bg-accent' : 'bg-dim'}`} aria-hidden />
            {syncSource === 'live' ? 'Live from GitHub' : 'Synced from GitHub'} · {rest.length} repositories
          </span>
        </div>
        <ul className="mt-12 border-t border-line" onMouseEnter={() => setInList(true)} onMouseLeave={() => setInList(false)}>
          {rest.map((p, i) => (
            <li key={p.id} data-reveal>
              <a
                href={p.github}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="Code"
                onMouseEnter={() => setHover(p)}
                onFocus={() => setHover(p)}
                className="group relative grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 border-b border-line py-6 sm:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,0.8fr)_auto] sm:py-7"
              >
                {/* Electric underline sweep */}
                <span className="absolute -bottom-px left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" aria-hidden />
                <span className="font-mono text-xs text-dim transition-colors duration-300 group-hover:text-accent">
                  {String(labs.length + i + 1).padStart(2, '0')}
                </span>
                <span className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-3">
                  <span className="display block text-2xl text-bone/90 transition-colors duration-300 group-hover:text-white sm:text-4xl">{p.title}</span>
                  <span className="mt-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-mute sm:hidden">{p.tech.slice(0, 3).join(' · ')}</span>
                </span>
                <span className="hidden font-mono text-[10px] uppercase leading-relaxed tracking-[0.16em] text-mute transition-colors duration-300 group-hover:text-bone/80 sm:block">
                  {(p.language ? [p.language, ...p.tech.filter((t) => t !== p.language)] : p.tech).slice(0, 3).join(' · ')}
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-dim transition-all duration-500 group-hover:rotate-45 group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                  <ArrowUpRight />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Shell>
      {interactive && <Preview project={hover} visible={inList} />}
    </div>
  );
}
