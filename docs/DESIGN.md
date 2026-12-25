# Nanta: Design Direction

Version 1.3 — **Approved Concept D (Hybrid Studio) integrated site-wide** (2026-12-25).

## Approved Identity Hierarchy
- **Global Navbar:** lowercase **`n.`** monogram (olive period) paired with a compact inline SVG pair of **expressive pointer-tracking eyes** (`36×18`, GSAP `quickTo`, natural randomized blinking, resets to neutral on `mouseleave`/`blur`, static neutral on touch devices and `prefers-reduced-motion: reduce`).
- **Hero Primary Identity:** monumental **`Nanta.`** (foreground lower-left on desktop, crisp top anchor on mobile). No oversized `GEDE` backdrop, no motivational slogan dominating the hero.
- **Full Name (`Gede Yodyananta`):** reserved prominently for the **About** section heading, metadata, marquee copy, and footer credit.

## Design Read & Dials
> Reading this as: personal experimental portfolio for peers, recruiters, and creative collaborators, in a Hybrid Studio (Playful Experimental + Editorial Minimalism + Digital Scrapbook + Organic Design) style, dial `ENERGY 3 / RHYTHM 3 / MOTION 3`.

- **Approved Hero Composition (Concept D — Hybrid Studio):** Open free-canvas studio desk (zero boxed playground widgets, zero paired SaaS pill buttons). Asymmetric constellation of clickable, momentum-draggable prints (`Outdoors` / `Alam`, **arch-crowned** `Portrait · 4:5`, `Bali Scenic` team project preview), olive `Always curious.` / `Tetap ingin tahu.` note, live `Bali` WITA clock pill, subtle fine-pointer depth parallax (on wrapper divs separate from `Draggable`), `Tidy desk` / `Rapikan meja` reset control, and a **seamless infinite bottom marquee ribbon** with accessible `PAUSE`/`PLAY` (`JEDA`/`PUTAR`) button.
- **Site-Wide Extension:**
  - **Selected Work:** Taped tilted dual-frame Bali Scenic diorama (`clip-path` scroll reveal + parallax mobile frame), taped `Academic Team Project` stamp, underlined editorial chapter tabs (`Overview · Challenge · Approach · My role · Stack`), explicit `Midtrans Sandbox` note, and dedicated `/work/bali-scenic/` + `/id/proyek/bali-scenic/` routes.
  - **About:** `Gede Yodyananta.` anchor paired with a distinct square taped polaroid frame (`PNB · TRPL`) and ruled native `<details>` margin notes (no skill bars).
  - **Beyond Code:** Asymmetric open-table scrapbook spread (spinning vinyl `Music` sleeve, tall `Fitness` print, arch-softened parallax `Nature` frame).
  - **Contact:** Monumental `Let's connect.` / `Mari terhubung.` closing poster, inverted high-contrast live `WITA` clock poster (`#bccaa2` on dark light-mode pill, `#495437` on light dark-mode pill), magnetic links (`gsap.quickTo`, fine pointer only), and hairline-ruled social index.
  - **Case Study:** Monumental `Bali Scenic.` hero, taped metadata slip, scroll-linked reading progress hairline, taped `AI-assisted workflow` callout, and staggered asymmetric 5-slot redacted gallery.
- **Dev References Preserved:** `/explore/concept-a/` through `/explore/concept-d/` stay available during `astro dev` but are **automatically stripped from `dist/` and excluded from `sitemap-0.xml`** during `astro build`.

## Intent
Create an authentic personal website for Gede Yodyananta (Nanta), a software engineering student at Politeknik Negeri Bali exploring technology, design, and AI. Balance professional work and personal identity equally. Interests: fitness, music, and nature. Do not invent achievements, metrics, testimonials, or established job titles. Use only approved personal assets and public contact details.

## Art Direction & Creative Weighting
Directional blend (flexible guide, not quotas):
- **40% Playful Experimental:** Kinetic type, physics-based draggable stickers, magnetic link pulls, organic clip-path reveals, interactive case-study diorama.
- **30% Editorial Minimalism:** Strong typographic scale, generous structural whitespace, crisp hairline rules, calm neutral surfaces.
- **20% Digital Scrapbook:** Slightly tilted photo frames (`-3°` to `+2°`) that straighten on hover/focus, SVG masking-tape strips, handwritten-style margin annotations, tactile paper/stamp motifs.
- **10% Organic Design:** Earthy Bali botanical tones, subtle hand-drawn contour/topographic SVG strokes drawn on scroll (`DrawSVGPlugin`), natural spring easing.

**Identity Motif:** *"Field notes from Bali"* — a tactile studio desk meets personal sketchbook. Subtle organic contour lines, taped photographic prints, and small tossable stamps connect every section without turning the page into a cluttered collage or static newspaper.

**Conceptual References (Observed vs Inferred):**
- **Dodi Ramadan (`dodiramadan.framer.website`):** Confirmed via search summary as a designer/video-editor portfolio centered on brand identity, visual clarity, and motion storytelling. Treated strictly as a conceptual reference for balancing creative visuals and storytelling, not a visual template. *(Direct browser render was not available in this session; inspect visually once browser/Playwright is active.)*
- **Codrops (`tympanus.net/codrops/`):** Reference for SVG clip-path scroll reveals, text-mask choreography, and interactive layouts (typically MIT-licensed demos; verify each repo's license before adapting).
- **GSAP (`gsap.com`):** Primary motion engine (all plugins now free under GSAP's Standard "no charge" license).
- **React Bits / Aceternity UI / Magic UI:** Inspiration catalog for micro-interaction ideas only. Do NOT pull React or copy Aceternity's proprietary/restricted free-tier code into this Astro site. Re-implement selected interaction ideas cleanly in Astro + CSS + GSAP.

## Themes & Verified Contrast
Support light and dark themes from day one. Default to `prefers-color-scheme`, persist explicit selection in `localStorage`, initialize before first paint (CSP-compatible) to prevent flash.

| Token | Light | Ratio vs `#F5F3EE` | Dark | Ratio vs `#181A17` | Usage Rule |
|---|---|---|---|---|---|
| `--bg` | `#F5F3EE` | — | `#181A17` | — | Primary warm paper / dark moss canvas |
| `--surface` | `#ECE9E1` | 1.09:1 | `#222520` | 1.11:1 | Subtle elevation / scrapbook backing only |
| `--text-primary` | `#181818` | **16.01:1** (AAA) | `#F5F3EE` | **15.79:1** (AAA) | Headlines, body, active controls |
| `--text-secondary` | `#62655D` | **5.35:1** (AA) | `#B5B7AD` | **8.63:1** (AA+) | Supporting copy, captions, metadata |
| `--accent` | **`#596543`** *(adjusted from `#687451`)* | **5.62:1** (AA) | `#A7B78A` | **8.16:1** (AA+) | Links, active states, focus rings, key marks |
| `--accent-ink` | `#F5F3EE` | **5.62:1** (AA on `#596543`) | `#181A17` | **8.16:1** (AA+ on `#A7B78A`) | Text on solid accent fills |
| `--border` | `#D6D3CC` | 1.35:1 (decorative only) | `#353831` | 1.47:1 (decorative only) | Hairline dividers only, never focus rings |
| `--sand` | `#B5A48C` | 2.19:1 (**fail text**) | `#B5A48C` | 7.22:1 (AA) | Tape/sticker decorative accent only in light mode |

> **Why `#596543` replaces `#687451` (R-25):** Verified contrast of `#687451` on `#F5F3EE` was exactly **4.50:1**, leaving zero margin against anti-aliasing or WCAG AA rounding. `#596543` preserves the exact olive/botanical identity while raising contrast to **5.62:1**.

> **Focus & UI Boundaries (WCAG 1.4.11):** Never rely on `--border` (`1.35:1` / `1.47:1`) to indicate interactive boundaries or focus. Use `2px solid var(--accent)` (offset `3px`) or `--text-primary` for keyboard focus rings.

## Typography
Self-hosted variable WOFF2 via `@fontsource-variable/*` (all verified **OFL-1.1**):
- **Display:** `Bricolage Grotesque` — optical-size variable grotesque with warm, slightly quirky letterforms that suit a playful-editorial voice far better than sterile tech sans fonts.
- **Body:** `Manrope` — calm, geometric-humanist readability across English and Indonesian prose.
- **Metadata / Index labels:** **Decision flag (antislop R-06):** `Geist Mono` is listed as a common AI-default mono pick. Either:
  - *(Option A — recommended)* Drop mono entirely for headings/labels and use `Manrope` with `tabular-nums` + small organic weight/color shifts, reserving a subtle mono only for live WITA clock / coordinates (`IBM Plex Mono` or `DM Mono`).
  - *(Option B)* Keep `Geist Mono` strictly for timestamps, tech indices, and case-study metadata (max `12–14px`, never large headings) with written rationale: neutral tabular legibility alongside Bricolage's expressive display voice.

Fluid sizing (`clamp()`):
- Hero display: `clamp(3rem, 9.5vw, 9rem)` (tight tracking `-0.035em`, line-height `0.94`)
- Section heading: `clamp(2rem, 5.2vw, 4.5rem)`
- Subheading: `clamp(1.25rem, 2.2vw, 2rem)`
- Body: `clamp(1rem, 1.05vw, 1.125rem)` (max measure `62ch`)
- Metadata: `0.75rem–0.875rem`

Test Indonesian expansion (often 10–20% longer than English), kerning, and line breaks at all widths.

## Information Architecture & Signature Interactions
Single-page initial release (navigation: `Home`, `Work`, `About`, `Contact`, plus theme & EN/ID controls). Optional upgrade: add a dedicated `/work/bali-scenic/` + `/id/proyek/bali-scenic/` case study route once full gallery screenshots arrive, connected with smooth View Transitions.

1. **Hero — Living Typographic Desk:**
   - Full-height asymmetric display typography (`SplitText` masked line/character reveal, ~800ms, accessible DOM preserved).
   - Concise identity line + clear single primary anchor CTA (`See Bali Scenic` / `Lihat Bali Scenic` — avoids generic "Explore", per antislop R-15).
   - **2–4 original draggable scrapbook objects** (`GSAP Draggable + InertiaPlugin`): tactile Bali stamp, tiny compass/leaf SVG doodle, student-note tag ("Stay curious" / "Tetap ingin tahu"). Bounded to hero stage, tossable with momentum, touch-safe (`touch-action` configured so vertical scroll never jams), plus subtle reset control once moved.
   - Subtle organic topographic/leaf contour stroke drawn once on load via `DrawSVGPlugin`.
2. **Selected Work — Bali Scenic Interactive Diorama:**
   - Distinct from hero: editorial band with asymmetric layered composition.
   - Primary project image revealed through an organic SVG `clip-path` mask on scroll (`ScrollTrigger`).
   - Secondary authentic screenshots float slightly at varied depth ratios as user scrolls (subtle parallax, transform-only).
   - Interactive **chapter tabs** (`Overview` · `Challenge` · `Approach` · `My Role` · `Stack`) so visitors explore depth without a wall of resume text. Clearly mark **Midtrans Sandbox** (no fabricated metrics or live-payment claims).
3. **About — Asymmetric Editorial Split + Margin Notes:**
   - Human, first-person journey as a student at Politeknik Negeri Bali.
   - Optional approved portrait in a slightly tilted taped scrapbook frame (omitted cleanly until approved).
   - Interactive margin note toggles (click/tap/keyboard) sharing honest reflections on design and AI-assisted learning. Zero skill bars or percentages.
4. **Beyond Code — Digital Scrapbook Wall:**
   - Non-uniform organic collage for **Music**, **Fitness**, and **Nature** (distinct sizing and slight rotations `-3°` to `+2°`, straightening smoothly on hover/focus).
   - Music items link directly to verified Spotify/SoundCloud playlists (no autoplay audio).
   - Strictly omit any tile whose real approved asset is missing; never display fake stock photos or placeholder tiles in production.
5. **Contact — Kinetic Closing Poster:**
   - Bold oversized closing phrase (`Let's talk.` / `Mari ngobrol.` or approved copy).
   - Magnetic pointer pull on primary links (`gsap.quickTo`, desktop fine-pointer only).
   - Live local time readout (`Bali · WITA / UTC+8`) updated via lightweight client script (no API calls).
   - One-click **Copy email** button with accessible status feedback (only rendered once real email is approved). No contact form backend.

## Localization
English at `/`, Indonesian at `/id/`. Native Astro i18n routing. Localize nav, headings, case study, accessible labels, `<title>`, meta descriptions, `og:locale`, canonical URLs, and reciprocal `hreflang` (+ `x-default`). Language switch preserves active `#section` hash where feasible. Explicit URLs always override stored preference.

## Motion Architecture & Guardrails
- **Engine:** CSS transitions for simple hover/focus/state changes + **GSAP 3.15.1** (`ScrollTrigger`, `Draggable`, `InertiaPlugin`, `SplitText`, `DrawSVGPlugin`, `Flip`). Keep native scrolling by default; evaluate Lenis only if a concrete scroll-scrub feel issue warrants it.
- **Theme switch:** Optional radial `document.startViewTransition` clip-path reveal originating from the toggle button, with instant CSS fallback for unsupported browsers and reduced motion.
- **Performance:** Animate only `transform`, `opacity`, and GPU-safe `clip-path`. Lazy-load non-hero animation modules on visibility/idle where practical. Clean up listeners/ScrollTriggers on unmount.
- **Safety & A11y:** Zero scroll hijacking, zero blocking preloaders, zero obstructive custom cursors, zero autoplay audio. Under `prefers-reduced-motion: reduce`, disable parallax, inertia, SplitText choreography, and transition wipes; show final readable states immediately. Core content stays 100% visible with JavaScript disabled.

## Responsive Design
Mobile-first, tested for iOS Safari / Instagram in-app browser viewport dynamics (`100svh`, not brittle `100vh`). Desktop 12-column, mobile 4-column asymmetric rhythm. Draggable stickers shrink or dock cleanly on narrow screens (`320–430px`) with explicit non-blocking touch zones. Verify widths: `320, 375, 390, 430, 768, 1024, 1440, 1920px`. Minimum tap target `44×44px` on all interactive controls.

## Accessibility & Performance Targets
- Target **WCAG 2.2 AA**: semantic landmarks, one `h1`, no skipped heading levels, `cursor: pointer` on enabled controls, visible `2px` accent focus indicators, `alt` text describing real visuals, keyboard operable tabs/menu/copy/reset, no hover-only essential content.
- Targets (not measured claims): **LCP ≤ 2.5s**, **INP ≤ 200ms**, **CLS ≤ 0.1**, **mobile Lighthouse Performance ≥ 95**. Always distinguish lab measurements from field CWV data.
- LCP hero assets never `loading="lazy"`. Every `<img>` carries explicit `width` and `height` or `aspect-ratio`.

## Pending Inputs
See `docs/CONTENT.md` and `docs/PLAN.md` for the full blocker checklist (personal photos, Bali Scenic screenshots, verified contributions, public email, social URLs, music links, hero headline confirmation, mono font choice).
