# CONTENT.md

Version 1.2 — Bilingual content specification & factual verification register

## Editorial Policy
Use natural, understated, human language. Do not invent achievements, credentials, projects, testimonials, statistics, favorite artists, or personal details. English is the default at `/`; Indonesian is a complete localized alternative at `/id/`. Keep translations natural rather than literal.

**Anti-Slop Copy Notes (v4.1.6):**
- **R-02 (Em dashes):** Previous v1.0 draft used em dashes (`—`) in page titles and section sub-labels. This revision replaces them with colons/pipes/commas in proposed UI copy. *(Owner decision requested if you prefer keeping `—` inside `<title>` tags under R-37.)*
- **R-15 (Generic CTAs):** Replaced generic `"Explore my work"` / `"Explore project"` with specific actions (`"See Bali Scenic"` / `"Read case study"`).
- **R-16 / R-36 (No buzzwords or fake claims):** Keep student identity honest; explicitly mark `Midtrans Sandbox` so it never reads as production payment processing.

## Identity (Owner-provided baseline)
- Name: Gede Yodyananta (Nanta)
- Public location: Bali, Indonesia
- Education: Software engineering student at Politeknik Negeri Bali (Teknologi Rekayasa Perangkat Lunak)
- Interests: technology, design, AI, fitness, music, nature
- Positioning: student exploring technology and creativity; no unsupported professional title.

## Navigation
| Key | EN | ID |
|---|---|---|
| home | Home | Beranda |
| work | Work | Proyek |
| about | About | Tentang |
| contact | Contact | Kontak |
| skip | Skip to content | Langsung ke konten |
| theme | Change theme | Ubah tema |
| language | Change language | Ubah bahasa |
| menu | Open menu | Buka menu |
| close | Close | Tutup |

## Hero
Proposed headline options (owner to confirm before Phase 3):
- **Baseline (existing):**
  - EN: `Always curious. Always evolving.`
  - ID: `Terus mencari tahu. Terus berkembang.`
- **Alternative A (more personal & grounded, less cliché):**
  - EN: `Building things while figuring it out.`
  - ID: `Membangun sambil terus belajar.`
- **Alternative B (editorial & Bali-rooted):**
  - EN: `Code, curiosity, and life from Bali.`
  - ID: `Kode, rasa ingin tahu, dan hidup dari Bali.`

Intro copy:
- **EN:** I'm Nanta, a software engineering student from Bali exploring technology, design, and life beyond the screen.
- **ID:** Aku Nanta, mahasiswa rekayasa perangkat lunak dari Bali yang tertarik dengan teknologi, desain, dan kehidupan di luar layar.

| Element | EN | ID |
|---|---|---|
| Primary anchor CTA | See Bali Scenic | Lihat Bali Scenic |
| Scroll cue | Scroll to explore | Gulir ke bawah |
| Sticker 1 | Stay curious | Tetap ingin tahu |
| Sticker 2 | Still learning | Masih belajar |
| Sticker 3 (optional) | Bali · WITA | Bali · WITA |
| Reset stickers control | Reset notes | Rapikan stiker |

## Selected Works
- **EN heading:** Things I've built.
- **ID heading:** Proyek yang kukerjakan.
- **Scope (owner direction):** Exactly **two** featured projects, followed by a subtle `"More on GitHub"` / `"Lainnya di GitHub"` link to `https://github.com/gedeyodyananta?tab=repositories`.
- **Explicitly excluded:** `linkvault-uts-pwbf` (LinkVault) and `portofolio-ukmcc2026` (previous UKM portfolio).

### 01 · Bali Scenic — Tourism Booking Platform (featured academic team project)
- **Source verified:** `gedeyodyananta/gedeyodyananta` profile README (repository itself is **private**).
- **EN summary:** Full-stack web application for booking Bali tourist destinations, built as a team project at Politeknik Negeri Bali.
- **ID summary:** Aplikasi web full-stack untuk pemesanan destinasi wisata Bali, dibangun sebagai proyek kelompok di Politeknik Negeri Bali.
- **Verified features:** destination catalog with availability management and cover photography; booking flow with Midtrans payment gateway, server-side reconciliation, and payment attempts log; review system with moderation, reporting, and voucher rewards; saved destinations and in-app customer notifications; scheduler-driven booking completion; admin analytics dashboard; 40+ PHPUnit feature tests.
- **Verified technology stack:** `PHP 8.2`, `Laravel 12`, `MySQL`, `Tailwind CSS v4`, `Vite`, `Midtrans Sandbox`. Keep `Midtrans Sandbox` explicit everywhere payments are mentioned (no live production transactions claimed).
- **Routes:** `/work/bali-scenic/` (EN), `/id/proyek/bali-scenic/` (ID).
- **Still verify with owner:** exact individual role wording (`Team Lead`), completion year, and redacted screenshots (5 slots).

### 02 · ATMOS — Weather & Haze Explorer (1-day CHAT sprint prototype)
- **Source verified:** `https://github.com/gedeyodyananta/atmos-weather` `README.md` & `package.json`, live demo `https://atmos-weather-azure.vercel.app`.
- **Context:** Functional prototype built during a one-day vibe coding sprint at CHAT (Creative Hub for App Talent), organised by the Ministry of Creative Economy (Ekraf) of the Republic of Indonesia. Explicitly framed as **not** an official government product.
- **EN summary:** Client-side weather and air-quality dashboard combining forecasts, US AQI, wildfire-haze (karhutla) indicators, and pollutant breakdowns from public Open-Meteo APIs.
- **ID summary:** Dashboard cuaca dan kualitas udara sisi klien yang menggabungkan prakiraan, US AQI, indikator kabut asap (karhutla), serta rincian polutan dari Open-Meteo API.
- **Verified features:** weather-aware hero styling with local SVG day/night illustrations; 24-hour native SVG temperature & rain chart, sun arc, and 16-point wind compass with estimated downwind smoke direction; US AQI, pollutant limits (PM2.5, PM10, CO, NO2, O3, visibility), 24-hour AQI/PM2.5 trend, and 3-hour best air window; karhutla quick-add presets (Palangkaraya, Pontianak, Pekanbaru, Jambi) and saved-location leaderboard (up to 20); Open-Meteo geocoding search, device geolocation, ID default / EN, °C/°F toggle, WhatsApp sharing; 18 test files / 108 passing Vitest + `linkedom` smoke tests.
- **Verified technology stack:** `JavaScript (ES Modules)`, `HTML5`, `CSS3`, `Open-Meteo APIs` (CC BY 4.0), `Vite 8` (`8.3.8`), `Vitest 5` (`5.1.1`), `linkedom` (`0.18.15`). Zero production dependencies; no backend, database, or API key.
- **Scope & honesty limits (from README):** informational only (not medical advice); US AQI (not European AQI); no maps, OpenStreetMap tiles, satellite hotspots, smoke-plume modelling, offline PWA, or browser E2E suite.
- **Routes:** `/work/atmos/` (EN), `/id/proyek/atmos/` (ID).
- **Still needed:** real desktop & mobile ATMOS screenshots (5 gallery slots).

## About
- **EN heading:** A little about me.
- **EN body:** I'm Gede Yodyananta, currently studying software engineering at Politeknik Negeri Bali. Working on Bali Scenic made me more interested in how software is designed, built, and improved. I'm still figuring out where I want to specialize, with a growing interest in software development, visual design, and artificial intelligence.
- **ID heading:** Sedikit tentangku.
- **ID body:** Aku Gede Yodyananta, saat ini menempuh pendidikan Teknologi Rekayasa Perangkat Lunak di Politeknik Negeri Bali. Mengerjakan Bali Scenic membuatku semakin tertarik dengan proses merancang, membangun, dan mengembangkan perangkat lunak. Saat ini aku masih mengeksplorasi bidang yang ingin kutekuni, terutama pengembangan software, desain visual, dan kecerdasan buatan.

## Beyond Code
- **EN heading:** Life beyond code.
- **EN body:** Away from my laptop, I enjoy working out, listening to music, and spending time outdoors.
- **ID heading:** Di luar dunia coding.
- **ID body:** Di luar aktivitas dengan laptop, aku menikmati latihan di gym, mendengarkan musik, dan menghabiskan waktu di alam.

| EN | ID | Required Asset | Status in Workspace |
|---|---|---|---|
| Music | Musik | Owner-approved Spotify/SoundCloud playlist or album links | **Missing** |
| Fitness | Fitness | Owner-approved personal photo(s) | **Missing** |
| Nature | Alam | Owner-approved nature photo(s) | **Missing** |

Hide unavailable items in production rather than inventing artists, albums, credits, or stock imagery.

## Contact
- **EN heading:** Let's connect.
- **EN body:** Have something interesting to share? Feel free to reach out.
- **ID heading:** Mari terhubung.
- **ID body:** Punya sesuatu yang menarik untuk dibicarakan? Jangan ragu untuk menghubungiku.

- **Public email:** `gedeyodyananta14@gmail.com` (**confirmed** for public display & copy button)
- **GitHub:** `https://github.com/gedeyodyananta` (**verified**; repos tab: `https://github.com/gedeyodyananta?tab=repositories`)
- **LinkedIn:** `https://www.linkedin.com/in/gedeyodyananta` (**confirmed active**)
- **Instagram:** `https://www.instagram.com/gd.nanta_/` (**verified**)
- **Spotify:** `https://open.spotify.com/user/31wndz4iatn2rm7euvxgncpbiyo4` (**confirmed active**)
- **SoundCloud:** **missing URL** (hidden in UI until supplied)
- **Availability:** open to internship opportunities (stated naturally in Contact body, no status badge).
- **Currently listening:** `Raindance` — `Dave & Tems` (linked to Spotify profile).
- **Academic status:** Politeknik Negeri Bali TRPL, `Semester 3` (auto-advancing via `src/data/academic.ts`, `Asia/Makassar`, capped at Semester 8).
- **Résumés:** `/cv/CV_Nanta_EN.pdf` (EN) & `/cv/CV_Nanta_ID.pdf` (ID).

## Metadata
| Field | EN | ID |
|---|---|---|
| Home title | `Gede Yodyananta: Personal Website` | `Gede Yodyananta: Situs Personal` |
| Description | Software engineering student from Bali exploring technology, design, and life beyond code. | Mahasiswa rekayasa perangkat lunak dari Bali yang mengeksplorasi teknologi, desain, dan kehidupan di luar coding. |
| Project title (if separate route added) | `Bali Scenic: Gede Yodyananta` | `Bali Scenic: Gede Yodyananta` |
| Project description | A university team project for discovering Bali's natural destinations and booking tickets online. | Proyek kelompok kuliah untuk menemukan destinasi wisata alam Bali dan memesan tiket secara online. |

Use verified production origin for canonical, Open Graph, and reciprocal `hreflang` URLs. Supply authentic approved social preview image (`og-image`) before release.

## Microcopy
| EN | ID |
|---|---|
| Back to top | Kembali ke atas |
| Back to work | Kembali ke proyek |
| View project | Lihat proyek |
| Open in new tab | Buka di tab baru |
| Page not found | Halaman tidak ditemukan |
| Return home | Kembali ke beranda |
| Copy email | Salin email |
| Email copied | Email disalin |
| Copy failed | Gagal menyalin |
| Local time in Bali | Waktu lokal di Bali |

## Asset & Fact Verification Status (Observed 2026-12-25)
Note: Earlier v1.0 draft noted the owner had checked off preparation items; however, **zero image/media assets exist in `D:\Project\NantaPortofolio`**. All items below remain **BLOCKED / UNVERIFIED** for release:
- [ ] Personal portrait photo (optional for About) — EXIF stripped, approved for public use
- [ ] Bali Scenic screenshots (final, redacted, high-res)
- [ ] Bali Scenic verified individual contributions, year, and tech stack
- [ ] Bali Scenic public repo or live demo URL (if any)
- [ ] Fitness photo(s) — EXIF stripped, approved
- [ ] Nature photo(s) — EXIF stripped, approved
- [ ] Spotify / SoundCloud approved links
- [ ] Public email address and consent to display
- [ ] Verified GitHub & Instagram URLs
- [ ] Approved social preview (`og:image`)
