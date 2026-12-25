# Portfolio Architecture

Version 1.2 — Verified Phase 1 technical audit (2026-12-25). Re-verify before Phase 2 install only if time has passed.

## 1. Architecture and Scope
Static-first Astro portfolio with progressive enhancement, English (`/`) and Indonesian (`/id/`), persistent light/dark themes, interactive Bali Scenic showcase (optionally expandable to a dedicated static route once screenshots arrive), personal scrapbook section, and verified contact links. Zero backend, database, CMS, authentication, payments, analytics, or paid services in v1. Core content remains readable with JavaScript disabled. Hosting is independent of the owner's laptop.

## 2. Verified Environment Snapshot (2026-12-25, Windows)
| Item | Observed State | Notes for Phase 2 |
|---|---|---|
| Repository | **Not a git repo** (no `.git` dir) | Initialize git in Phase 2 only with owner approval |
| Workspace contents | 5 markdown files only (`AGENTS.md`, `docs/*.md`) | Zero source code, `package.json`, or media assets |
| Node.js | `v24.14.1` | Meets Astro 7 (`>=22.23.4`), Wrangler, Lighthouse; **2 patches below `eslint-plugin-astro` (`^24.16.0`)** |
| npm / Corepack | `npm 11.11.0`, `corepack 0.34.6` | `pnpm` **not installed globally**; enable via Corepack or install explicitly |
| Git / Python / uv | `git 2.55.0`, `python 3.10.6`, `uv 0.13.17` | Ready |
| `gh` / `wrangler` | Not installed globally | Optional; install `wrangler` locally only if CLI deploy is chosen |
| Playwright cache | `chromium-1255`, `chromium-1259`, `webkit-2388` (+ headless shells) | No Firefox binary cached yet; `@playwright/test` not installed yet |
| Desktop browser | Brave (`C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe`) | Chrome/Edge/Firefox standard paths not present |
| Antigravity skills | `antislop` v4.1.6 (+5 sub-skills, global mode `during`), `ryux` v2.24.8 (with local CLI bin), `graphify` (`graphifyy v0.9.110` via uv), `browser-testing-with-devtools` | No MCP config (`mcp_config.json` / `mcp.json`) configured for Chrome DevTools or Playwright MCP |

## 3. Verified Technology Stack & Dependency Pinning
All versions and licenses verified directly against the npm registry on **2026-12-25**:

| Package | Latest Stable | Recommended Pin | License | Node / Peer Constraint | Decision & Rationale |
|---|---|---|---|---|---|
| `astro` | `7.5.3` | `^7.5.3` | MIT | `>=22.23.4` (bundles Vite `^8.4.2`, Zod `^4.6.7`) | Core static site generator + built-in i18n + image pipeline |
| `@astrojs/check` | `0.9.12` | `^0.9.12` | MIT | **Peer: `typescript ^5 \|\| ^6`** | Template/type checking |
| `typescript` | `7.1.2` | **`^6.0.3` (CRITICAL PIN)** | Apache-2.0 | `>=16.20.0` | **Do NOT install TS 7.x yet.** TS 7 moved the compiler to Go without full JS compiler API compatibility, breaking `@astrojs/check` and `typescript-eslint`. |
| `@astrojs/sitemap` | `3.7.8` | `^3.7.8` | MIT | — | Build-time bilingual sitemap generation |
| `tailwindcss` + `@tailwindcss/vite` | `4.3.5` | `^4.3.5` | MIT | Peer: `vite ^5.2 \|\| ^6 \|\| ^7 \|\| ^8` | Official Vite integration (replaces legacy `@astrojs/tailwind`) |
| `gsap` | `3.15.1` | `^3.15.1` | Standard "no charge" license | — | **All plugins are now 100% free** post-Webflow acquisition (`ScrollTrigger`, `Draggable`, `InertiaPlugin`, `SplitText`, `DrawSVGPlugin`, `Flip`). Only restriction: no competing visual no-code animation builder. |
| `@fontsource-variable/bricolage-grotesque` | `5.3.2` | `^5.3.2` | OFL-1.1 | — | Self-hosted variable display font |
| `@fontsource-variable/manrope` | `5.3.2` | `^5.3.2` | OFL-1.1 | — | Self-hosted variable body font |
| `@fontsource-variable/geist-mono` | `5.3.1` | Optional (see R-06 note) | OFL-1.1 | — | Re-evaluate vs `DM Mono` / `IBM Plex Mono` / no mono |
| `sharp` | `0.35.6` | `^0.35.6` | Apache-2.0 | `>=20.9.0` | Astro build-time responsive image optimization (AVIF/WebP) |
| `@playwright/test` | `1.66.1` | `^1.66.1` | Apache-2.0 | `>=20` | E2E, responsive, screenshot, and motion testing |
| `@axe-core/playwright` | `4.14.1` | `^4.14.1` | MPL-2.0 | `>=22.12.0` | Automated WCAG accessibility checks |
| `prettier` + `prettier-plugin-astro` | `3.10.3` / `1.1.2` | `^3.10.3` / `^1.1.2` | MIT | `>=22.12.0` | Formatting |
| `eslint` + `eslint-plugin-astro` | `10.17.0` / `3.2.3` | **Conditional** | MIT | **`eslint-plugin-astro` requires Node `^22.22.3 \|\| ^24.16.0 \|\| >=26.3.0`** | Upgrade local Node 24 LTS to `>=24.16.0` before adding `eslint-plugin-astro`, or rely on `astro check` + Prettier first |
| `lighthouse` | `13.9.1` | `^13.9.1` (optional / npx) | Apache-2.0 | `>=22.19` | Lab performance auditing |
| `lenis` | `1.3.32` | **Deferred (optional)** | MIT | — | Native scroll first; add only if scroll-scrubbing prototype demonstrates clear benefit |
| `lucide` | `1.96.0` | **Removed / avoid** | ISC | — | Replace with 5–6 bespoke inline SVG icons matching organic/scrapbook voice (lighter bundle + antislop R-04 compliance) |
| `pnpm` | `12.30.1` | Pin via `packageManager` | MIT | `>=18` | Check Corepack compatibility or install `pnpm` before Phase 2 |

**Rejected frameworks / libraries:** React, Next.js, Framer Motion (`motion`), Three.js, Laravel, Docker, `@astrojs/tailwind`. Inspiration libraries `reactbits.dev` (MIT + Commons Clause), `magicui.design` (MIT free tier), and `ui.aceternity.com` (restricted/proprietary free terms) are React-based and will **not** be imported.

## 4. Proposed Repository Structure
```text
public/
  _headers                 # Security & immutable cache headers (Cloudflare Pages/Assets)
  _redirects               # Redirect rules if needed
  icons/                   # Favicon / manifest icons (approved)
src/
  assets/
    personal/              # Approved EXIF-stripped personal photos
    projects/bali-scenic/  # Approved redacted screenshots
  components/
    layout/                # Header, Footer, SkipLink, ThemeToggle, LangSwitch
    sections/              # Hero, SelectedWork, About, BeyondCode, Contact
    ui/                    # Bespoke inline SVGs, Sticker, ScrapbookFrame, BaliClock
  data/
    projects.ts            # Typed Bali Scenic metadata & gallery entries
  i18n/
    en.ts
    id.ts
    utils.ts               # Key parity typing & anchor-preserving href helper
  layouts/
    BaseLayout.astro       # Shared HTML shell, head meta, hreflang, theme init
  pages/
    index.astro            # EN (/)
    id/index.astro         # ID (/id/)
    404.astro              # Localized fallback / EN 404
    id/404.astro           # Optional ID 404 (verify routing behavior)
  scripts/
    theme.ts               # System pref, localStorage persistence, View Transition reveal
    motion/                # GSAP modules (hero, work, scrapbook, magnetic, clock)
  styles/
    tokens.css             # Semantic color, spacing, radius, z-index tokens
    typography.css         # Fontsource imports + fluid type scale
    global.css             # Tailwind v4 @import + base accessible focus/cursor rules
tests/                     # Playwright + axe-core specs
docs/                      # DESIGN, CONTENT, ARCHITECTURE, PLAN
AGENTS.md
astro.config.mjs
package.json
pnpm-lock.yaml
```
Avoid empty placeholder directories and speculative abstractions. Add `src/pages/work/bali-scenic.astro` + `src/pages/id/proyek/bali-scenic.astro` only if owner opts for dedicated case-study routes.

## 5. Internationalization, Themes, & CSP
- **i18n:** Astro native `i18n` with `defaultLocale: "en"`, `locales: ["en", "id"]`, `routing: { prefixDefaultLocale: false }`. Reciprocal `hreflang` (`en`, `id`, `x-default`). TypeScript enforces identical translation key shapes across `en.ts` and `id.ts`. Switching languages preserves active `#hash`.
- **Theme Init:** Tiny inline script in `<head>` reads `localStorage` (with `try/catch`) or `prefers-color-scheme` and sets `data-theme` before first paint.
- **CSP Compatibility:** Because the inline theme-init script runs before paint, **do not ship a strict `script-src 'self'` CSP that breaks it**. Generate and pin the script's SHA-256 hash in `public/_headers` (and verify zero CSP console errors in Playwright!).

## 6. Motion & Asset Pipeline
- Use GSAP 3.15.1 modules imported client-side with `gsap.matchMedia()` for automatic `(prefers-reduced-motion: no-preference)` gating and desktop/mobile tuning, plus full teardown hygiene.
- Register only the plugins actually used (`ScrollTrigger`, `Draggable`, `InertiaPlugin`, `SplitText`, `DrawSVGPlugin`) so Vite/Rolldown tree-shakes cleanly.
- Strip EXIF/location metadata from all personal images before adding them to `src/assets/`. Use Astro `<Image>` / `<Picture>` for AVIF/WebP + responsive `srcset` + intrinsic dimensions. Never lazy-load the hero LCP image.

## 7. Hosting & Deployment (REVISED: Cloudflare Pages Primary)
**Critical correction from v1.1:**
- **Cloudflare Workers Custom Domains** require the domain DNS zone to be hosted on **Cloudflare nameservers** — external DNS CNAME records are **not** supported for Workers Custom Domains.
- **Cloudflare Pages Custom Domains** **DO** support external DNS subdomains via **CNAME** (`gedeyodyananta.runs-at.dev` → `<project>.pages.dev`), and `runs-at.dev`'s official documentation explicitly targets **Cloudflare Pages**!

| Aspect | **Cloudflare Pages (Primary)** | Cloudflare Workers Static Assets (Fallback) |
|---|---|---|
| Static requests / bandwidth | Unlimited (subject to Cloudflare terms) | Unlimited (static asset hits don't count toward 100k/day Worker quota) |
| File limits | 20,000 files, 25 MiB max/file | 20,000 files, 25 MiB max/file |
| Build quota | **500 builds/month** (Git-connected) | Local/CI via Wrangler |
| External `runs-at.dev` CNAME | **YES (supported)** | **NO (requires Cloudflare-managed zone or SaaS)** |
| Preview deployments | Built-in Git previews | Built-in Worker preview URLs |

- **Fallback:** Use Cloudflare Workers Static Assets (or `*.pages.dev` / `*.workers.dev`) only if `gedeyodyananta.runs-at.dev` is unavailable or owner moves a custom domain to Cloudflare DNS.
- Add `X-Robots-Tag: noindex` on preview environments where practical. No permanent-free guarantees; no paid add-ons without approval.

## 8. Cross-Agent Tooling & Verification
- **Anti-Slop (`antislop` v4.1.6):** Active globally in `during` mode (`%APPDATA%\antislop\settings.json`). Run the 4-block Delivery Gate at end of implementation phases.
- **RYUX (`ryux` v2.24.8):** Installed locally with CLI binary (`node C:\Users\gedey\.gemini\config\skills\ryux\bin\dist\cli\index.js scan <url>` — requires Playwright). Note: RYUX MCP is not configured.
- **Graphify (`graphifyy v0.9.110`):** Available via `uv tool`, **not recommended** until the repo grows substantial code complexity.
- **Browser Testing:** No MCP browser tool is currently connected in Antigravity. Use `@playwright/test` + cached Chromium/WebKit binaries (or install Firefox if desired) for automated screenshots, motion checks, responsive widths (`320, 375, 390, 430, 768, 1024, 1440, 1920px`), and `@axe-core/playwright`.
- Keep all test commands environment-agnostic inside `package.json` scripts so Codex (Astra Medium) can run the exact same checks without Antigravity-specific paths.
