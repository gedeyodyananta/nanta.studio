# Live GitHub Activity

Bagian **Live GitHub Activity** mengambil data publik untuk akun `gedeyodyananta` melalui Cloudflare Pages Function di `functions/api/github-activity.ts` (`GET /api/github-activity`).

## Data yang ditampilkan
- Contribution heatmap 1 tahun terakhir & total kontribusi publik (via GitHub GraphQL API).
- 3 aktivitas commit publik terbaru (via GitHub REST `events/public`).
- 3 repositori publik yang paling baru diperbarui (via GitHub REST `repos?type=owner&sort=updated`).
- Waktu sinkronisasi terakhir & tautan profil GitHub.

Repositori privat tidak pernah diambil maupun diekspos.

## Izin GitHub Token (minimum)
Buat **Fine-grained Personal Access Token** di GitHub (`Settings → Developer settings → Personal access tokens → Fine-grained tokens`):
- **Resource owner**: `gedeyodyananta`
- **Repository access**: `Public Repositories (read-only)`
- **Permissions**: tidak perlu izin write atau akses repositori privat. (Pembacaan kalender kontribusi publik via GraphQL membutuhkan autentikasi token.)

> Jangan pernah menyimpan `GITHUB_TOKEN` di source code, `.env` yang ter-commit, atau variable `PUBLIC_*` Astro.

## Konfigurasi Cloudflare Pages
1. Buka dashboard Cloudflare Pages proyek `nanta.studio`.
2. Masuk ke **Settings → Variables and Secrets → Environment variables**.
3. Tambahkan secret bernama `GITHUB_TOKEN` dengan nilai token di atas (atur sebagai **Secret / Encrypt** untuk **Production** dan opsional **Preview**).
4. Redeploy situs agar Pages Function aktif.

## Caching & Error States
- Respons sukses di-cache selama **30 menit** (`Cache-Control: public, max-age=1800, stale-while-revalidate=1800`, total jendela 60 menit).
- Saat token belum dikonfigurasi: mengembalikan `503` (`{ error: "unconfigured" }`), UI menampilkan status unavailable tanpa data palsu.
- Saat rate-limited tanpa cache: mengembalikan `429` (`Retry-After: 300`).
- Saat GitHub mengalami gangguan setelah pernah sinkron: mengembalikan snapshot terakhir dengan `stale: true` dan banner status cache.
- Saat tidak ada aktivitas: menampilkan empty state yang bersih.

## Pengujian Lokal
Tanpa `GITHUB_TOKEN`, jalankan pengujian terisolasi menggunakan fixture mock (`page.route("**/api/github-activity", ...)` di Playwright). Integrasi langsung terhadap API GitHub baru dianggap terverifikasi setelah `GITHUB_TOKEN` dikonfigurasi di Cloudflare Pages atau `wrangler pages dev` lokal.
