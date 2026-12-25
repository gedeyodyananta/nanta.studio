# AGENTS.md

Version 1.2 — Personal portfolio engineering instructions

## Mission
Build an authentic, bilingual personal portfolio for Gede Yodyananta. Balance professional work and personal identity equally. Deliver a distinctive, experimental-first interactive experience with editorial, scrapbook and organic influences, not a generic developer template.

## Before implementation
- Read `docs/DESIGN.md`, `docs/CONTENT.md`, `docs/ARCHITECTURE.md`, and `docs/PLAN.md` (including the Decision Log & Checkpoint in `docs/PLAN.md`). Inspect the actual repository, git status, Node/package manager state, and available assets before editing.
- Treat the planning documents as a living baseline, not an unquestionable specification. Resolve contradictions with evidence and document material deviations so another agent (e.g., Codex / Astra Medium or Antigravity) can continue without redoing completed discovery.
- Inspect locally available Anti-Slop, RYUX, Graphify, and Playwright/browser tools before using them. Do not assume tools installed in one agent environment exist in another. Read actual skill instructions before use; use Graphify only when codebase complexity warrants it.
- Verify current stable dependency releases, peer dependencies, and Node engine constraints against official documentation and registries. Record pinned versions and rationale in `docs/ARCHITECTURE.md`.
- Inspect reference sites when accessible. Distinguish observed facts from inferred details. Never copy another designer's identity, assets, or layout wholesale.

## Creative direction and autonomy
- Act as a creative developer and engineering partner. Improve typography, composition, pacing, interaction, and responsive layouts when the baseline can be improved. Make reversible decisions independently; explain material deviations in the handoff.
- Avoid generic SaaS layouts, repeated rounded cards, decorative badges, gratuitous gradients, glassmorphism, stock imagery masquerading as personal photography, obstructive animation, and generic AI-written slogans.
- Use strong typography, deliberate asymmetry, meaningful whitespace, and authentic visual assets. Motion is a core creative medium, not an afterthought. Follow the declared dials in `docs/DESIGN.md` (`ENERGY 3 / RHYTHM 3 / MOTION 3`) and treat the 40/30/20/10 weighting as directional. Consult Codrops and verified open-source examples, verify licenses and attribution, adapt rather than copy, and justify dependencies. Preserve usability, performance, and reduced-motion alternatives.
- Preserve the professional/personal balance. Do not invent qualifications, work history, metrics, testimonials, interests, contact details, or project ownership. Present Bali Scenic as a university team project and verify individual contributions. Distinguish Midtrans Sandbox integration from production transactions.
- Use approved photos and links only. Missing assets must be omitted or clearly labeled as development-only placeholders; never ship fake content.

## Engineering rules
- Prefer static Astro output, TypeScript (pinned to 6.x until `@astrojs/check` and `typescript-eslint` support TS 7), CSS, and minimal client-side JavaScript. Add libraries only for concrete needs. Use shared components when they reduce actual duplication.
- Maintain strict typing, semantic HTML, consistent tokens, and accessible controls. Keep content separate from presentation. Avoid unnecessary React, backend, database, CMS, and authentication.
- Preserve English at `/` and Indonesian at `/id/`. Localize navigation, content, metadata, and accessible labels; keep explicit language URLs authoritative. Preserve section context when switching languages where practical.
- Respect system theme initially, persist explicit preference, prevent theme flash (with CSP-compatible hash or policy), and verify WCAG AA contrast in both themes. Ensure meaningful content remains available without JavaScript.
- Prefer `transform`/`opacity`/`clip-path` animations; support reduced motion, keyboard, and touch. Draggable decorations must be bounded, nonessential, touch-safe, and must not obscure content or interfere with scrolling. Avoid scroll hijacking and autoplay audio.
- Optimize responsive images and self-hosted OFL WOFF2 fonts. Strip sensitive image metadata (e.g., GPS EXIF) before publication. Keep secrets out of source control. Do not add analytics, paid services, or external data collection without approval.
- Use the selected package manager consistently and preserve its lockfile. Avoid unrelated refactors, dependency churn, and duplicate libraries.

## Workflow and token efficiency
1. Inspect relevant files, existing state, and current checkpoint in `docs/PLAN.md`.
2. Stop for owner approval after Phase 1 audit before initializing, installing dependencies, or writing app code. After approval, proceed autonomously on safe reversible work. Ask only for blocking inputs or approval for consequential actions.
3. Implement in coherent vertical slices. Reuse established components and tokens. Avoid repeating full discovery or regenerating unchanged assets.
4. Run focused checks after each slice; run the complete relevant suite before declaring a milestone ready. Diagnose failures rather than suppressing checks or weakening rules.
5. Verify actual rendered output in a browser. Iterate on visible problems rather than relying on source inspection alone.
6. Update the checkpoint in `docs/PLAN.md` at phase boundaries for cross-agent continuity. Report changes, evidence, limitations, and next steps concisely.

## Verification gates
- Run `astro check`, configured formatting/lint checks, production build, and Playwright tests (+ `@axe-core/playwright` and Lighthouse where available). Record actual measurements, not aspirational scores.
- Inspect motion in real time as well as static frames. Inspect desktop and mobile screenshots in both languages and themes. Cover widths 320, 375, 390, 430, 768, 1024, 1440, and 1920px. Test overflow, wrapping, layout stability, keyboard navigation, focus rings, touch, theme persistence, language links, reduced motion, no-JS readability, and missing assets.
- Check navigation, project links, contact links, metadata, canonical/hreflang, sitemap, `_headers`/`_redirects`, and production output. Verify zero unexpected console errors or failed asset requests. Distinguish emulation from real Safari/iOS device testing.
- Aim for WCAG 2.2 AA and the performance targets in `docs/DESIGN.md`. Document remaining manual checks and unavailable environments.
- Never claim a test passed, a screenshot was inspected, a deployment succeeded, or a dependency was verified without evidence.

## Repository and deployment safety
- Preserve existing user changes and unrelated files. Do not reset, force-push, overwrite assets, delete user files, or rewrite history without explicit approval.
- Do not commit, push, publish, configure external accounts, purchase services, or deploy production without user authorization.
- Verify Cloudflare free-tier terms and external-DNS custom-domain compatibility before deployment (note: `runs-at.dev` CNAME requires **Cloudflare Pages**, not Workers Custom Domains). Do not promise permanent free availability. Keep hosting independent of the owner's laptop.

## Handoff format
Summarize implementation and material design decisions; list actual checks and outcomes; identify remaining blockers, unverified assumptions, and known defects; provide relevant local file paths and screenshots; state git/deployment status accurately. Keep the report concise and actionable.
