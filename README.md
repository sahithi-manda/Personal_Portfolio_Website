# Sahithi Reddy · AI / ML Engineer

An interactive 3D portfolio: a single WebGL "research facility" the camera flies through as you scroll. Six stations, one per section:

| # | Station | 3D | Content |
|---|---|---|---|
| 01 | Core | Sahithi's avatar in front of the 3D wordmark, presenting a glass AI core (neural lattice, pulsing heart, orbital data streams) above her palm | Name, role, tagline, stats |
| 02 | Identity | Layered neural network; layers light up as you read | Bio, education, focus areas |
| 03 | Galaxy | Clickable constellation of skills grouped into systems | Each skill with the project/role/course that backs it |
| 04 | Laboratory | Pedestal under a volumetric spotlight, one purpose-made specimen per project | Nine featured projects + full dossiers, and a GitHub-synced archive index with a cursor-following preview |
| 05 | Timeline | Corridor of light gates the camera flies through | Internships, education, certifications |
| 06 | Signal | Machined titanium ring emitting pulses | Contact links |

On first visit in a session, an entry sequence plays: phrases vaporise left to right into ice-blue particles (“Hello, World.” → “Intelligence · Vision · Language.” → “Sahithi Reddy.”) while the 3D world loads. Click or press any key to skip; it is skipped entirely with *prefers-reduced-motion*.

## Design system

- **Colour:** obsidian `#05060a` with a single electric-blue accent `#3d82ff` (lighter `#8ab4ff` for small text, deep `#1e50e0` for the wordmark). Tokens live in `src/index.css` and `src/scene/palette.ts`.
- **Type:** Anton (display), Inter Tight (body), JetBrains Mono (labels).
- **Motion:** one easing curve (expo-out), transform/opacity only; everything degrades to static under *prefers-reduced-motion*.
- **Motion kit** (`src/ui/motion/`): `SplitText` (masked per-letter reveals), `Scramble` (labels decode like model output), `Magnetic` (cursor pull), `Cursor` (dot + ring with contextual labels, fine pointers only), `Marquee` (scroll-velocity type bands), `useParallax` (giant section numerals), `ScrollProgress` (progress line + section counter).
- **Opening:** vapor-text phrases, then an electric slash and a curtain split onto the hero, whose name, role and stats animate in sequence.

## Stack

React 19 · Vite · TypeScript · Three.js · React Three Fiber · Drei · @react-three/postprocessing · GSAP + ScrollTrigger · Lenis · Framer Motion · Tailwind CSS v4

## Structure

```text
src/
  content/          profile, experience, skills, labs (single source of truth for all copy)
  lib/
    store.ts        tiny shared store between DOM and WebGL (no re-renders for per-frame values)
    scroll.ts       Lenis smooth scroll, scroll → station mapping, ScrollTrigger
    quality.ts      WebGL detection, quality tier, reduced-motion, 3D on/off preference
  scene/            lazy-loaded WebGL world
    Scene.tsx       canvas, fog, performance monitor, post-processing
    CameraRig.tsx   camera flight between station keys, hold dolly, pointer parallax
    Facility.tsx    Lightformer studio environment, architecture, reflective floor, GPU dust
    rig.ts          station anchors and camera keys (desktop + compact)
    stations/       one component per station + project specimens
  ui/               header + station rail, loader, sections, dossier dialog
  hooks/, services/ GitHub auto-sync (unchanged behaviour)
```

## Editing content

All text lives in `src/content/`. Projects shown in the Laboratory are in `labs.ts`; list results only when they are in the repository's own output. Everything else on GitHub appears automatically in the archive (see *GitHub sync* below).

## Performance and accessibility

- The 3D world is a separate chunk; text renders first.
- Two quality tiers (`high` / `low`) chosen from device signals; the performance monitor lowers resolution if frame rate drops. Force one with `?tier=low` or `?tier=high`.
- Without WebGL, or with *prefers-reduced-motion*, the site uses a static poster background; visitors can switch 3D on or off from the header (remembered locally).
- All content is semantic HTML above the canvas: headings, lists, a native `<dialog>` for dossiers, keyboard-operable skill selection, skip link and focus styles.

## Run

```bash
npm install
npm run dev
npm run build
```

## GitHub sync

Public repositories under `VITE_GITHUB_USERNAME` (default `sahithi-manda`) appear in the archive automatically. Add a `portfolio.json` in a repository to customise it, or the topic `portfolio-hidden` to hide it. `VITE_GITHUB_TOKEN` is optional and raises the API rate limit.

## Credits

The face-scan point cloud in the Laboratory (LAB-01) uses the Lee Perry-Smith head scan by [Infinite Realities](https://www.infinite-realities.net), licensed [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
