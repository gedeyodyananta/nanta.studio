# Nanta Studio

My bilingual personal portfolio, where I share the projects I build and what I learn along the way.

I'm Gede Yodyananta, a Tech Enthusiast & Builder and Software Engineering Technology student at Politeknik Negeri Bali. The site brings together selected work, project case studies, my background, and the tools I use.

**Live site:** [gedeyodyananta.pages.dev](https://gedeyodyananta.pages.dev)

## Features

- English and Indonesian versions.
- Editorial layouts with motion, responsive design, and light and dark themes.
- Detailed case studies with desktop and mobile project previews.
- A reusable project registry for adding future work.

## Selected work

| Project | Description |
| --- | --- |
| [Bali Scenic](https://gedeyodyananta.pages.dev/work/bali-scenic/) | University team project exploring online bookings for natural attractions in Bali. Payments use Midtrans Sandbox. |
| [ATMOS](https://gedeyodyananta.pages.dev/work/atmos/) | Weather and air-quality explorer developed during a one-day AI-assisted coding sprint. |

## Technology

Astro, TypeScript, Tailwind CSS, GSAP, Lucide, pnpm, and Playwright.

## Getting started

Use the Node.js version specified in `package.json` (22.23.4 or newer) and pnpm 12.30.1.

```sh
git clone https://github.com/gedeyodyananta/nanta.studio.git
cd nanta.studio
corepack pnpm install
corepack pnpm dev
```

Open the local URL printed by Astro.

## Testing

```sh
corepack pnpm verify
corepack pnpm exec playwright install chromium webkit
corepack pnpm test:e2e
```

`verify` runs Astro checks, formatting checks, and a static production build. Playwright uses the production preview for end-to-end browser testing.

## Deployment

Astro generates static output in `dist/`. The portfolio is hosted on Cloudflare Pages.

Project entries are managed in `src/data/projects.ts`. Experimental routes under `/explore/` are excluded from the production build.

