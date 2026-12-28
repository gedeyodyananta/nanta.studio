# ASSETS.md — Phase 4 Asset & Fact Verification Guide

Version 1.0 | Created 2026-12-25 | **Zero unverified or fabricated assets included**

Drop approved files into the exact paths below so Phase 4 integration can swap out every `DEV PLACEHOLDER` slot cleanly with Astro's build-time `<Image>` / `<Picture>` AVIF/WebP optimizer.

---

## 1. Before Adding Any Personal Photo
1. **Strip sensitive EXIF / GPS / device metadata** before copying into `src/assets/` (e.g., via ImageOptim, ExifTool `exiftool -all= <file>`, or macOS/Windows metadata removal tools).
2. Prefer original **JPEG/PNG/WebP** at **≥2× the target display width** (Astro automatically generates responsive WebP/AVIF sizes).
3. Avoid screenshots containing private emails, transaction IDs, phone numbers, real customer names, API keys, or admin credentials.

---

## 2. Image Asset Slots

### A. Personal Photos (`src/assets/personal/`)
| File Name | Used In | Target Aspect Ratio | Recommended Min Size | Notes |
|---|---|---|---|---|
| `portrait-hero.jpg` | Hero arch-crowned portrait (`HeroSection.astro`) | `4:5` | `1000 × 1250 px` | Subject framed slightly low-center so arch curve never crops head |
| `portrait-about.jpg` *(optional)* | About polaroid (`AboutSection.astro`) | `1:1.05` | `900 × 945 px` | Can reuse a cropped second photo or omit cleanly |
| `fitness-01.jpg` | Beyond Code — Fitness (`BeyondCodeSection.astro`) | `4:5` | `900 × 1125 px` | Omit section card if unavailable |
| `nature-01.jpg` | Beyond Code / Hero outdoors (`HeroSection.astro`, `BeyondCodeSection.astro`) | `4:3` | `1200 × 900 px` | Scenic Bali outdoor photo; GPS metadata stripped |
| `og-preview.jpg` | Social preview (`og:image`, `BaseLayout.astro`) | `1.91:1` | `1200 × 630 px` | Clean static card with `Nanta.` + subtle portrait/preview |

### B. Bali Scenic Redacted Screenshots (`src/assets/projects/bali-scenic/`)
Attached via `baliScenicPreviews` and `baliScenicGalleryPhotos` in `src/data/media.ts`.

| File Name | Used In | Target Aspect Ratio | Recommended Min Size | Redaction Check |
|---|---|---|---|---|
| `01-homepage.png` | Selected Work desktop, Case Study hero & gallery #1 | `16:10` | `1600 × 1000 px` | Public-facing homepage only |
| `02-catalog.png` | Case Study gallery #2 | `16:10` | `1440 × 900 px` | Cover photos & destination availability; no test/broken URLs |
| `03-reviews-saved.png` | Case Study gallery #3 | `16:10` | `1440 × 900 px` | Redact customer emails/names if visible |
| `04-booking-sandbox.png` | Selected Work mobile & Case Study gallery #4 | `16:10` or `9:15` | `1200px` wide | **Redact personal info & transaction IDs; label Midtrans Sandbox clearly** |
| `05-admin-analytics.png` | Case Study gallery #5 | `16:10` | `1440 × 900 px` | **Redact user emails, orders, credentials, and private admin data** |

### C. ATMOS Screenshots (`src/assets/projects/atmos/`)
Attached via `atmosPreviews` and `atmosGalleryPhotos` in `src/data/media.ts`.

| File Name | Used In | Target Aspect Ratio | Recommended Min Size | Notes |
|---|---|---|---|---|
| `01-weather-hero.png` | Selected Work desktop, Case Study hero & gallery #1 | `16:10` | `1600 × 1000 px` | Current conditions, weather-aware styling, local SVG art |
| `02-haze-aqi.png` | Case Study gallery #2 | `16:10` | `1440 × 900 px` | 24h SVG AQI bars, PM2.5 trend, best air window |
| `03-wind-sun.png` | Case Study gallery #3 | `16:10` | `1440 × 900 px` | 16-point wind compass with downwind smoke estimate & sun arc |
| `04-karhutla-leaderboard.png` | Case Study gallery #4 | `16:10` | `1440 × 900 px` | Palangkaraya / Pontianak / Pekanbaru / Jambi saved-location comparison |
| `05-mobile-id.png` | Selected Work mobile & Case Study gallery #5 | `9:15` or `16:10` | `1080px` wide | Responsive Indonesian default view with °C/°F controls |

---

## 3. Links, Facts & Copy To Confirm Before Publishing
| Item | Current Portfolio Value | Status / Needed From Owner |
|---|---|---|
| **Public email** | `gedeyodyananta14@gmail.com` | Confirmed active (copy button enabled) |
| **GitHub URL** | `https://github.com/gedeyodyananta` | Verified from profile README |
| **LinkedIn URL** | `https://www.linkedin.com/in/gedeyodyananta` | Confirmed active |
| **Instagram URL** | `https://www.instagram.com/gd.nanta_/` | Verified from profile README |
| **Spotify URL** | `https://open.spotify.com/user/31wndz4iatn2rm7euvxgncpbiyo4` | Confirmed active |
| **SoundCloud URL** | `null` (hidden) | Approved link or omit |
| **Current semester (PNB TRPL)** | `Semester 3` (auto via `src/data/academic.ts`, `Asia/Makassar`) | Never claims graduation automatically |
| **UKM & CHAT dates** | `2025 - 2026` (UKM), `November 2026` (CHAT) | Updated from supplied certificates |
| **Bilingual résumé PDFs** | `/cv/CV_Nanta_EN.pdf` & `/cv/CV_Nanta_ID.pdf` | Integrated, swaps automatically with active locale (`View Resume` / `Lihat CV`) |
| **Journey certificates** | `src/assets/certificates/certificate-ukm.webp` & `certificate-chat.webp` (`1586×1117`, EXIF/XMP/IPTC/ICC none) | **Owner-approved original unredacted display** (restored from `private-originals/certificates/`, preserving NIP, NIM, QR code, and signatures with zero image metadata). Archived originals remain untouched in gitignored `private-originals/certificates/`. Junior Computer & Alpha Creative pending (no placeholders). |
| **Currently listening pick** | `Raindance` (`Dave & Tems`) + album cover (`src/assets/personal/raindance-cover.webp`) | Official on-demand Spotify Embed (`3oTuTpF1F3A7rEC6RKsMRz`), blurred cover background, vinyl preserved |
| **Personal WebP photos** | `src/assets/personal/{portrait,fitness,nature}.webp` | Metadata stripped via `sharp`, static photos integrated (image trail removed) |
| **Bali Scenic screenshots** | Eight local WebP captures | Owner requested preservation for release. No EXIF or XMP detected. The screenshots show the academic booking and Midtrans Sandbox flow. |
| **Bali Scenic role** | `Team Lead` | Confirmed wording |
| **ATMOS screenshots** | 7 live English PNGs in `src/assets/projects/atmos/` | Integrated (desktop + 3 mobile triptych + gallery) |
| **Production domain** | `https://gedeyodyananta.runs-at.dev` | Claim subdomain on `runs-at.dev` & verify Cloudflare Pages CNAME |

### Workbench marks

Local `*-brand.svg` files retain upstream paths with theme-aware colors. The [GSAP wordmark](https://gsap.com/demo-assets/gsap-logo-green.svg) uses a responsive viewBox. The [MySQL dolphin and database](https://github.com/mysql/mysql-shell-plugins/blob/main/gui/frontend/src/assets/images/admin/mysql-logo.svg) comes from the MySQL Shell project. The [SQLite feather](https://sqlite.org/images/sqlite370_banner.svg) keeps the upstream path and uses the original blue palette. The [Figma brand kit](https://www.figma.com/using-the-figma-brand/) supplies the icon geometry with the classic five-color palette. The [Google Antigravity press kit](https://antigravity.google/press/) supplies the full-color symbol. Inline SVG IDs are scoped for the index and details panel. The marks identify their respective products.

---

## 4. Cleanup Checklist Once Real Assets Land
- Remove all `DEV PLACEHOLDER` tags and `.dev-slot` prototype banners.
- Remove `verify URL` tags and hide any unresolved social/music/email rows.
- Replace `og:type`/`twitter:card` with `summary_large_image` + verified `og:image`.
- Confirm `Midtrans Sandbox` remains explicit everywhere payments are mentioned.
- Re-run `corepack pnpm verify`, Playwright E2E, Lighthouse lab audit, and inspect real rendered photos on desktop & mobile in both themes/languages.
