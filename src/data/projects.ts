import type { Locale } from "../i18n/types";
import {
  atmosGalleryPhotos,
  atmosPreviews,
  baliScenicGalleryPhotos,
  baliScenicPreviews,
  type CuratedPhoto,
} from "./media";

export interface ProjectChapter {
  id: string;
  label: string;
  heading: string;
  body: string;
  note?: string;
}

export interface ProjectNarrativeRow {
  kicker: string;
  heading: string;
  body: string;
  note?: string;
  points?: string[];
}

export interface ProjectWorkflowColumn {
  label: string;
  title: string;
  steps: string[];
}

export interface ProjectWorkflowComparison {
  heading: string;
  intro: string;
  before: ProjectWorkflowColumn;
  after: ProjectWorkflowColumn;
  evidenceNote: string;
}

export interface ProjectUpcomingNote {
  label: string;
  heading: string;
  body: string;
}

export interface ProjectLocalizedContent {
  tagline: string;
  summary: string;
  badge: string;
  callout?: string;
  meta: Array<{ label: string; value: string }>;
  chapters: ProjectChapter[];
  narrativeRows: ProjectNarrativeRow[];
  workflowComparison?: ProjectWorkflowComparison;
  upcomingNote?: ProjectUpcomingNote;
  highlightsHeading: string;
  highlights: string[];
  stackHeading: string;
  stackDisclaimer?: string;
  galleryHeading: string;
  galleryNote: string;
  gallerySlots: Array<{ label: string; description: string }>;
  devDesktopLabel: string;
  devDesktopCaption: string;
  devMobileLabel: string;
  devMobileCaption: string;
  readCaseStudy: string;
  liveDemoLabel?: string;
  repoLabel?: string;
  privateRepoNote?: string;
  backToWork: string;
  nextCta: string;
}

export type ProjectThemeVariant = "editorial" | "telemetry";

export interface ProjectData {
  id: string;
  index: string;
  title: string;
  slug: Record<Locale, string>;
  featured: boolean;
  order: number;
  themeVariant: ProjectThemeVariant;
  year?: string;
  visibility: "private" | "public";
  repoUrl: string | null;
  demoUrl: string | null;
  stack: string[];
  previews: {
    desktop: CuratedPhoto | null;
    mobile: CuratedPhoto[];
  };
  galleryPhotos: Array<CuratedPhoto | null>;
  content: Record<Locale, ProjectLocalizedContent>;
}

/**
 * Scalable project registry. Add future projects here and mark `featured: true`
 * to display them on the homepage; non-featured entries appear automatically in
 * the expandable archive below Selected Work when present.
 */
export const projectRegistry: ProjectData[] = [
  {
    id: "bali-scenic",
    index: "01",
    title: "Bali Scenic",
    slug: {
      en: "/work/bali-scenic/",
      id: "/id/proyek/bali-scenic/",
    },
    featured: true,
    order: 1,
    themeVariant: "editorial",
    visibility: "public",
    repoUrl: "https://github.com/gedeyodyananta/baliscenic-pbl-3a2",
    demoUrl: null,
    stack: ["PHP 8.2", "Laravel 12", "MySQL", "Tailwind CSS v4", "Vite", "Midtrans Sandbox"],
    previews: baliScenicPreviews,
    galleryPhotos: baliScenicGalleryPhotos,
    content: {
      en: {
        tagline: "Tourism Booking Platform",
        badge: "University team project",
        summary:
          "A collaborative university web app at Politeknik Negeri Bali that evolved from manual approval and transfer screenshots into a bilingual booking flow with simulated Midtrans Snap Sandbox payments.",
        callout:
          "Payments use simulated Midtrans Snap Sandbox checkout with no real money. E-tickets are issued only after the simulated payment is verified.",
        meta: [
          { label: "Role", value: "Team Lead & Development Contributor" },
          { label: "Format", value: "Project-based learning team project" },
          { label: "Institution", value: "Politeknik Negeri Bali" },
          { label: "Repository", value: "Public" },
          { label: "Payments", value: "Simulated (Midtrans Sandbox)" },
        ],
        chapters: [
          {
            id: "overview",
            label: "Overview",
            heading: "From manual confirmation to automated checks.",
            body: "After our first presentation, lecturer feedback pushed the team to drop screenshot-based payment approval and build a clearer 3-step booking flow backed by Midtrans Snap Sandbox.",
          },
          {
            id: "features",
            label: "Features",
            heading: "Built for local and international visitors.",
            body: "Pairs bilingual English and Indonesian pages with paid natural attractions, a 24-hour payment deadline, saved destinations, moderated reviews with voucher rewards, notifications, and admin analytics.",
          },
          {
            id: "testing",
            label: "Testing",
            heading: "Core flows covered by automated checks.",
            body: "Documented on GitHub with 40+ PHPUnit feature tests covering core application workflows.",
          },
          {
            id: "stack",
            label: "Stack",
            heading: "Laravel 12 and Tailwind CSS v4 foundation.",
            body: "Server-rendered Blade views styled with Tailwind CSS v4, MySQL persistence, Vite asset bundling, and Midtrans Sandbox payment reconciliation.",
          },
        ],
        narrativeRows: [
          {
            kicker: "Starting point",
            heading: "Fragmented information and offline ticket queues.",
            body: "Planning a trip to Bali's natural attractions often means piecing together prices, locations, and opening details from separate places, then buying tickets directly on site. We started Bali Scenic as a Project-Based Learning (PBL) team project to bring destination info and online ticket booking into one reliable web flow.",
          },
          {
            kicker: "First presentation",
            heading: "An initial proposal built around manual approval.",
            body: "At our proposal and first presentation, we pitched the core concept with a manual workflow: visitors booked a ticket, uploaded a payment transfer screenshot, and waited for an admin to review and approve the order before receiving a ticket. It proved the idea on paper, yet it also exposed clear operational bottlenecks.",
          },
          {
            kicker: "Lecturer feedback",
            heading: "Five concrete notes that reshaped the product.",
            body: "After reviewing our first presentation, our lecturers gave focused direction that shifted how we scoped and built the platform:",
            points: [
              "Focus the catalog on paid natural attractions rather than trying to cover every free viewpoint.",
              "Define clear booking time limits so unpaid reservations do not stay open indefinitely.",
              "Use reliable, verifiable destination data instead of loose placeholder entries.",
              "Support both Indonesian and international visitors across navigation and content.",
              "Simplify the booking and payment flow so visitors spend fewer steps checking out.",
            ],
          },
          {
            kicker: "Key decisions",
            heading: "Why we replaced manual checks with Midtrans Snap Sandbox.",
            body: "Manual approval created friction on both sides: visitors waited without instant confirmation, and admins had to inspect transfer screenshots one by one. Moving to Midtrans Snap Sandbox let the server verify payment status automatically, record each payment attempt, and issue an official e-ticket only after confirmation. We also added a visible 24-hour payment deadline (seen in the checkout screen below) and reorganized booking into three clear steps: Booking, Payment, and E-ticket.",
            note: "All payments are simulated in Midtrans Snap Sandbox with no real money. E-tickets are issued only after the simulated payment is verified.",
          },
          {
            kicker: "Challenges",
            heading: "Balancing scope, bilingual clarity, and payment states.",
            body: "Tightening our scope around paid destinations required trimming ideas early and making trade-offs together. Keeping English and Indonesian copy consistent across destination details, checkout states, and admin moderation added extra maintenance, while handling pending or cancelled payment states forced us to think beyond the happy path. Automated PHPUnit feature tests (40+) helped catch regressions as the flow evolved.",
          },
          {
            kicker: "Team lead reflection",
            heading: "What leading the revision taught me.",
            body: "As project team leader, I learned that a working prototype is only the starting point. Translating lecturer feedback into clear priorities, keeping the team aligned on one simplified flow, and deciding what to improve first mattered as much as writing code. Checking the product from a visitor's perspective (can they tell if their payment is pending, expired, or verified?) sharpened how I approach software quality.",
          },
        ],
        workflowComparison: {
          heading: "How the booking workflow evolved",
          intro:
            "Side-by-side comparison between the original proposal flow and the revised build documented in the screenshots below.",
          before: {
            label: "Original workflow",
            title: "Manual admin verification",
            steps: [
              "Visitor submits a booking without a fixed payment deadline.",
              "Visitor transfers manually and uploads a payment screenshot.",
              "Admin inspects the screenshot and approves the order by hand.",
              "Confirmation is delayed until an admin completes the review.",
            ],
          },
          after: {
            label: "Revised workflow",
            title: "Simpler Midtrans Snap Sandbox flow",
            steps: [
              "3-step booking flow (Booking, Payment, E-ticket) with a 24-hour payment deadline.",
              "Visitor pays directly through Midtrans Snap Sandbox test checkout.",
              "Server verifies payment status automatically and logs each payment attempt.",
              "Verified orders generate an official e-ticket with download, print, and copy options.",
            ],
          },
          evidenceNote:
            "Note on visual evidence: earlier manual-approval screens are not archived in this repository, so the gallery below documents the revised build only.",
        },
        highlightsHeading: "Other improvements in the revised build",
        highlights: [
          "Bilingual Indonesian and English experience for local and international visitors",
          "Redesigned UI across landing, destination detail, checkout, e-ticket, and mobile views",
          "Moderated review system with reporting, moderation settings, audit logs, and voucher rewards",
          "Saved destinations (wishlist) and in-app customer notifications",
          "Scheduler-driven booking completion and admin sales analytics dashboard",
          "40+ PHPUnit feature tests covering core Laravel workflows",
        ],
        upcomingNote: {
          label: "Final presentation",
          heading: "Not presented yet.",
          body: "The final PBL presentation has not taken place yet. Actual lecturer feedback, Q&A notes, and post-presentation reflections will be added here once the session is complete.",
        },
        stackHeading: "Tech stack",
        galleryHeading: "Revised build screens",
        galleryNote:
          "Current screenshots tracing the revised visitor journey from landing page to Air Terjun Sekumpul, 24-hour Midtrans Snap Sandbox checkout, confirmed e-ticket, mobile views, and admin analytics.",
        gallerySlots: [
          {
            label: "Homepage",
            description:
              "Redesigned landing page featuring Kelingking Beach and the catalog entry point.",
          },
          {
            label: "Destination detail",
            description:
              "Air Terjun Sekumpul page showing ticket price (Rp 20.000), availability, wishlist toggle, and sign-in to book.",
          },
          {
            label: "Booking & Midtrans Sandbox",
            description:
              "Revised 3-step checkout showing the 24-hour payment deadline, pending status, and Midtrans Snap Sandbox action.",
          },
          {
            label: "Confirmed e-ticket",
            description:
              "Official entry pass (BS-6333C741) issued automatically after verified Sandbox payment, with download, print, and copy actions.",
          },
          {
            label: "Mobile views",
            description:
              "Homepage, Sekumpul detail, and confirmed entry ticket adapted for phone screens.",
          },
          {
            label: "Admin analytics dashboard",
            description:
              "Indonesian admin overview with bookings summary, daily chart, recent orders, and review moderation queue.",
          },
        ],
        devDesktopLabel: "Desktop preview",
        devDesktopCaption: "Bali Scenic homepage featuring Kelingking Beach",
        devMobileLabel: "Mobile preview",
        devMobileCaption: "Responsive Bali Scenic mobile screens",
        readCaseStudy: "Read case study",
        repoLabel: "GitHub repo",
        backToWork: "Back to work",
        nextCta: "Start a conversation",
      },
      id: {
        tagline: "Platform Pemesanan Wisata",
        badge: "Proyek tim kuliah",
        summary:
          "Proyek kolaboratif di Politeknik Negeri Bali yang berkembang dari konfirmasi manual dan unggah bukti transfer menjadi alur pemesanan dwibahasa dengan simulasi pembayaran Midtrans Snap Sandbox.",
        callout:
          "Pembayaran menggunakan simulasi Midtrans Snap Sandbox tanpa uang asli. E-ticket terbit hanya setelah pembayaran simulasi terverifikasi.",
        meta: [
          { label: "Peran", value: "Ketua Tim & Kontributor Pengembangan" },
          { label: "Jenis", value: "Proyek tim project-based learning" },
          { label: "Institusi", value: "Politeknik Negeri Bali" },
          { label: "Repositori", value: "Publik" },
          { label: "Pembayaran", value: "Simulasi (Midtrans Sandbox)" },
        ],
        chapters: [
          {
            id: "overview",
            label: "Gambaran",
            heading: "Dari konfirmasi manual ke verifikasi otomatis.",
            body: "Setelah presentasi awal, masukan dosen mendorong tim mengganti persetujuan bukti transfer manual dengan alur pemesanan 3 langkah berbasis Midtrans Snap Sandbox.",
          },
          {
            id: "features",
            label: "Fitur",
            heading: "Dirancang untuk wisatawan lokal dan mancanegara.",
            body: "Menghadirkan halaman dwibahasa Indonesia dan Inggris, destinasi alam berbayar, batas waktu bayar 24 jam, destinasi tersimpan, ulasan bermoderasi dengan hadiah voucher, notifikasi, dan analitik admin.",
          },
          {
            id: "testing",
            label: "Pengujian",
            heading: "Alur utama dijaga pengujian otomatis.",
            body: "Terdokumentasi di GitHub dengan 40+ feature test PHPUnit yang mencakup alur utama aplikasi.",
          },
          {
            id: "stack",
            label: "Teknologi",
            heading: "Fondasi Laravel 12 dan Tailwind CSS v4.",
            body: "Tampilan server-rendered dengan Tailwind CSS v4, database MySQL, bundling Vite, serta rekonsiliasi pembayaran Midtrans Sandbox.",
          },
        ],
        narrativeRows: [
          {
            kicker: "Titik awal",
            heading: "Informasi wisata yang tersebar dan pemesanan offline.",
            body: "Mencari informasi wisata alam di Bali sering mengharuskan pengunjung mengumpulkan harga tiket, lokasi, dan detail kunjungan dari berbagai sumber, lalu tetap membeli tiket secara offline di tempat. Kami memulai Bali Scenic sebagai proyek tim Project-Based Learning (PBL) untuk menyatukan informasi destinasi dan pemesanan tiket online dalam satu alur web.",
          },
          {
            kicker: "Presentasi awal",
            heading: "Proposal pertama yang masih mengandalkan alur manual.",
            body: "Pada proposal dan presentasi pertama, kami mengajukan konsep pemesanan manual: pengunjung memesan tiket, mengunggah tangkapan layar bukti transfer, lalu menunggu admin memeriksa dan menyetujui pesanan sebelum tiket diberikan. Alur ini membantu menjelaskan ide awal, tetapi juga memperlihatkan proses yang rawan terlambat dan tidak praktis.",
          },
          {
            kicker: "Masukan dosen",
            heading: "Lima catatan dosen yang mengubah arah pengembangan.",
            body: "Setelah meninjau presentasi pertama, dosen memberikan arahan spesifik yang langsung membentuk ulang cakupan dan pengalaman produk kami:",
            points: [
              "Berfokus pada destinasi wisata alam berbayar agar cakupan proyek lebih realistis.",
              "Menetapkan batas waktu pemesanan agar pesanan yang belum dibayar tidak menggantung.",
              "Menggunakan data destinasi yang tepercaya dan dapat dipertanggungjawabkan.",
              "Mendukung pengunjung Indonesia maupun internasional pada konten dan navigasi.",
              "Menyederhanakan alur pemesanan dan pembayaran agar proses checkout lebih ringkas.",
            ],
          },
          {
            kicker: "Keputusan utama",
            heading: "Mengganti verifikasi manual dengan Midtrans Snap Sandbox.",
            body: "Persetujuan manual menyulitkan kedua sisi: pengunjung tidak langsung mendapat kepastian, sementara admin harus mengecek bukti transfer satu per satu. Integrasi Midtrans Snap Sandbox memungkinkan server memverifikasi status pembayaran secara otomatis, mencatat setiap percobaan pembayaran, dan menerbitkan e-ticket hanya setelah pembayaran terkonfirmasi. Kami juga menampilkan batas waktu bayar 24 jam (terlihat pada layar checkout di bawah) dan merapikan proses menjadi 3 langkah jelas: Booking, Payment, dan E-ticket.",
            note: "Seluruh pembayaran disimulasikan melalui Midtrans Snap Sandbox tanpa uang asli. E-ticket terbit hanya setelah pembayaran simulasi terverifikasi.",
          },
          {
            kicker: "Tantangan",
            heading: "Menjaga cakupan, konsistensi dwibahasa, dan status pesanan.",
            body: "Memfokuskan produk pada destinasi berbayar membuat tim harus berani memangkas fitur yang kurang relevan sejak awal. Menjaga konsistensi teks Indonesia dan Inggris di halaman destinasi, status pembayaran, dan panel admin juga menambah pekerjaan perawatan. Selain itu, menangani kondisi pending dan pembatalan memaksa kami memikirkan skenario di luar alur berhasil saja. Lebih dari 40 feature test PHPUnit membantu menjaga alur inti tetap stabil saat revisi berjalan.",
          },
          {
            kicker: "Refleksi ketua tim",
            heading: "Hal yang kupelajari saat memimpin revisi.",
            body: "Sebagai ketua tim, aku belajar bahwa prototipe pertama baru langkah awal. Menerjemahkan masukan dosen menjadi prioritas kerja, menjaga tim tetap sepakat pada alur yang sederhana, dan memutuskan perbaikan mana yang paling berdampak sama pentingnya dengan menulis kode. Melihat aplikasi dari sudut pandang pengunjung (apakah status pembayaran pending, kedaluwarsa, atau terverifikasi mudah dipahami?) mengubah caraku menilai kualitas produk.",
          },
        ],
        workflowComparison: {
          heading: "Perubahan alur pemesanan",
          intro:
            "Perbandingan alur proposal awal dengan hasil revisi yang terdokumentasi pada tangkapan layar di bawah.",
          before: {
            label: "Alur awal",
            title: "Persetujuan admin secara manual",
            steps: [
              "Pengunjung mengirim pesanan tanpa batas waktu pembayaran yang jelas.",
              "Pengunjung mentransfer manual lalu mengunggah tangkapan layar bukti bayar.",
              "Admin memeriksa bukti transfer dan menyetujui pesanan satu per satu.",
              "Konfirmasi tiket tertunda sampai admin selesai melakukan verifikasi.",
            ],
          },
          after: {
            label: "Alur revisi",
            title: "Alur ringkas dengan Midtrans Snap Sandbox",
            steps: [
              "Pemesanan 3 langkah (Booking, Payment, E-ticket) dengan batas waktu bayar 24 jam.",
              "Pengunjung membayar lewat checkout uji coba Midtrans Snap Sandbox.",
              "Server memverifikasi status pembayaran otomatis dan mencatat riwayat percobaan bayar.",
              "Pesanan terverifikasi menghasilkan e-ticket resmi dengan opsi unduh, cetak, dan salin kode.",
            ],
          },
          evidenceNote:
            "Catatan bukti visual: tangkapan layar alur manual awal tidak tersimpan di repositori ini, sehingga galeri di bawah hanya menampilkan hasil revisi.",
        },
        highlightsHeading: "Penyempurnaan lainnya pada hasil revisi",
        highlights: [
          "Antarmuka dwibahasa Indonesia dan Inggris untuk pengunjung lokal dan internasional",
          "Desain ulang UI pada beranda, detail destinasi, checkout, e-ticket, dan tampilan mobile",
          "Sistem ulasan bermoderasi dengan pelaporan, pengaturan moderasi, log audit, dan hadiah voucher",
          "Destinasi tersimpan (wishlist) dan notifikasi pelanggan dalam aplikasi",
          "Penyelesaian pemesanan otomatis lewat scheduler dan dashboard analitik admin",
          "40+ feature test PHPUnit untuk alur utama aplikasi",
        ],
        upcomingNote: {
          label: "Presentasi akhir",
          heading: "Belum dilaksanakan.",
          body: "Presentasi akhir PBL belum berlangsung. Masukan langsung dari dosen, catatan tanya jawab, dan refleksi akhir akan ditambahkan di sini setelah sesi selesai.",
        },
        stackHeading: "Teknologi",
        galleryHeading: "Tampilan hasil revisi",
        galleryNote:
          "Tangkapan layar terbaru yang mengikuti alur pengunjung dari beranda, detail Air Terjun Sekumpul, checkout Midtrans Snap Sandbox dengan batas waktu 24 jam, e-ticket terkonfirmasi, tampilan mobile, hingga dashboard admin.",
        gallerySlots: [
          {
            label: "Beranda",
            description:
              "Desain ulang halaman utama dengan foto Kelingking Beach dan akses ke katalog wisata.",
          },
          {
            label: "Detail destinasi",
            description:
              "Halaman Air Terjun Sekumpul menampilkan harga tiket (Rp 20.000), status ketersediaan, tombol simpan, dan masuk untuk memesan.",
          },
          {
            label: "Pemesanan & Midtrans Sandbox",
            description:
              "Alur checkout 3 langkah revisi dengan batas waktu bayar 24 jam, status menunggu konfirmasi, dan tombol Midtrans Snap Sandbox.",
          },
          {
            label: "E-ticket terkonfirmasi",
            description:
              "Tiket masuk resmi (BS-6333C741) terbit otomatis setelah pembayaran Sandbox terverifikasi, lengkap dengan unduh, cetak, dan salin kode.",
          },
          {
            label: "Tampilan mobile",
            description:
              "Beranda, detail Sekumpul, dan e-ticket terkonfirmasi yang diadaptasi untuk layar ponsel.",
          },
          {
            label: "Dashboard analitik admin",
            description:
              "Ringkasan admin berbahasa Indonesia dengan statistik pesanan, grafik harian, pesanan terbaru, dan antrean moderasi ulasan.",
          },
        ],
        devDesktopLabel: "Pratinjau desktop",
        devDesktopCaption: "Beranda Bali Scenic dengan foto Kelingking Beach",
        devMobileLabel: "Pratinjau mobile",
        devMobileCaption: "Tampilan responsif Bali Scenic di layar ponsel",
        readCaseStudy: "Baca studi kasus",
        repoLabel: "Repo GitHub",
        backToWork: "Kembali ke proyek",
        nextCta: "Mulai percakapan",
      },
    },
  },
  {
    id: "atmos",
    index: "02",
    title: "ATMOS",
    slug: {
      en: "/work/atmos/",
      id: "/id/proyek/atmos/",
    },
    featured: true,
    order: 2,
    themeVariant: "telemetry",
    visibility: "public",
    repoUrl: "https://github.com/gedeyodyananta/atmos-weather",
    demoUrl: "https://atmos-weather-azure.vercel.app",
    stack: ["JavaScript (ES Modules)", "HTML5", "CSS3", "Open-Meteo APIs", "Vite 8", "Vitest 5"],
    previews: atmosPreviews,
    galleryPhotos: atmosGalleryPhotos,
    content: {
      en: {
        tagline: "Weather & Haze Explorer",
        badge: "1-Day CHAT Sprint · Ekraf",
        summary:
          "Forest fires in Kalimantan inspired ATMOS. It puts local weather and air quality side by side so you can compare cities and check when the air may clear.",
        callout:
          "An independent sprint prototype. ATMOS reports air quality and cannot locate fires.",
        meta: [
          { label: "Origin", value: "CHAT 1-Day Sprint (Ekraf)" },
          { label: "Architecture", value: "Client-side, no backend" },
          { label: "Data", value: "Open-Meteo (CC BY 4.0)" },
          { label: "Tests", value: "108 Vitest unit tests" },
          { label: "Languages", value: "ID default / EN" },
        ],
        chapters: [
          {
            id: "overview",
            label: "Overview",
            heading: "What if the air quality feed goes down?",
            body: "Weather and air quality load independently. If one request fails, the other panel still works. A dash marks missing readings so they can’t be mistaken for zero.",
          },
          {
            id: "haze",
            label: "Haze & AQI",
            heading: "Karhutla-region presets and lower-AQI window.",
            body: "Tracks US AQI, PM2.5, PM10, CO, NO2, and O3 against WHO reference limits, includes quick-add chips for Palangkaraya, Pontianak, Pekanbaru, and Jambi, and highlights the lowest 3-hour average AQI window from forecast data.",
          },
          {
            id: "visuals",
            label: "Data UI",
            heading: "Native SVG charts and local weather art.",
            body: "Draws 24-hour temperature and rain charts, AQI/PM2.5 trends, sun arc, 16-point wind compass with estimated downwind smoke direction, and day/night weather illustrations directly in SVG.",
          },
          {
            id: "stack",
            label: "Stack",
            heading: "Zero production dependencies.",
            body: "Plain ES Modules, HTML, and CSS bundled with Vite 8, with no framework runtime, backend, or API key required.",
          },
        ],
        narrativeRows: [
          {
            kicker: "Context",
            heading: "From brief to working app in a single day.",
            body: "Built during a one-day sprint at CHAT (Creative Hub for App Talent), organised by the Ministry of Creative Economy (Ekraf) of the Republic of Indonesia, and inspired by forest and land fires (karhutla) in Kalimantan. AI-assisted iteration accelerated exploration while grounding the result in live API data and repeatable unit tests.",
          },
          {
            kicker: "Weather & Haze",
            heading: "Built around Indonesian karhutla and haze monitoring.",
            body: "Presets for Palangkaraya, Pontianak, Pekanbaru and Jambi make regional comparisons faster. Alongside the current US AQI, a three-hour forecast window shows when readings may be lower.",
          },
          {
            kicker: "Resilience",
            heading: "Keeping the forecast available when one request fails.",
            body: "Forecast and air-quality requests run independently with 10-second timeouts, in-memory caching, and stale-request cancellation. Missing values show as a dash instead of zero, and up to 20 saved locations stay in localStorage.",
          },
          {
            kicker: "Scope",
            heading: "Focused and intentionally lightweight.",
            body: "Informational only, not medical advice, direct wildfire detection, or a guarantee of outdoor safety. Uses US AQI rather than European AQI, and intentionally skips heavy map tiles, satellite hotspot detection, and offline PWA caching so the app stays fast and easy to maintain.",
          },
        ],
        highlightsHeading: "Key features",
        highlights: [
          "Weather-aware hero styling with local SVG day/night weather illustrations",
          "24-hour native SVG temperature & rain chart, sun arc, and 16-point wind compass with downwind smoke estimate",
          "US AQI, pollutant limits (NO2, O3, visibility), 24-hour AQI/PM2.5 trend, and 3-hour best air window",
          "Karhutla quick-add presets (Palangkaraya, Pontianak, Pekanbaru, Jambi) and saved-location AQI leaderboard",
          "Open-Meteo geocoding search, device geolocation, bilingual ID/EN UI, °C/°F switch, and WhatsApp sharing",
          "18 test files / 108 passing Vitest unit & linkedom smoke tests with zero production dependencies",
        ],
        stackHeading: "Tech stack",
        stackDisclaimer: "Weather and air-quality data powered by Open-Meteo (CC BY 4.0).",
        galleryHeading: "Project gallery",
        galleryNote: "Live screenshots captured from atmos-weather-azure.vercel.app.",
        gallerySlots: [
          {
            label: "Haze status & trend",
            description:
              "Haze alert hero, pollutant thresholds, 24-hour air trend, and karhutla presets.",
          },
          {
            label: "Current weather & wind",
            description:
              "Kuta Selatan conditions, local SVG weather art, US AQI, and wind compass.",
          },
          {
            label: "7-day & 24-hour charts",
            description: "Weekly forecast bars, SVG temperature/rain chart, and smoke direction.",
          },
          {
            label: "Atmosphere & sun arc",
            description: "Humidity, pressure, UV, visibility, sun arc, and saved locations.",
          },
          {
            label: "Mobile views",
            description: "Haze guidance, pollutant thresholds, and 7-day forecast on mobile.",
          },
        ],
        devDesktopLabel: "Desktop preview",
        devDesktopCaption: "Live ATMOS dashboard (Kuta Selatan, Open-Meteo)",
        devMobileLabel: "Mobile preview",
        devMobileCaption: "Responsive ATMOS mobile view",
        readCaseStudy: "Read case study",
        liveDemoLabel: "Live demo",
        repoLabel: "GitHub repo",
        backToWork: "Back to work",
        nextCta: "Start a conversation",
      },
      id: {
        tagline: "Eksplorasi Cuaca & Kabut Asap",
        badge: "Sprint 1 Hari CHAT · Ekraf",
        summary:
          "Berangkat dari masalah kabut asap akibat karhutla di Kalimantan, ATMOS menyandingkan cuaca dan kualitas udara agar kamu bisa membandingkan kondisi antarkota.",
        callout:
          "Prototipe independen dari kegiatan CHAT. ATMOS menampilkan kualitas udara dan tidak mendeteksi titik api.",
        meta: [
          { label: "Asal", value: "Sprint 1 Hari CHAT (Ekraf)" },
          { label: "Arsitektur", value: "Sisi klien, tanpa backend" },
          { label: "Data", value: "Open-Meteo (CC BY 4.0)" },
          { label: "Pengujian", value: "108 Vitest unit tests" },
          { label: "Bahasa", value: "ID bawaan / EN" },
        ],
        chapters: [
          {
            id: "overview",
            label: "Gambaran",
            heading: "Bagaimana kalau data kualitas udara terputus?",
            body: "Cuaca dan kualitas udara dimuat secara terpisah. Kalau satu permintaan gagal, panel lainnya tetap berfungsi. Tanda pisah membedakan data yang kosong dari nilai nol.",
          },
          {
            id: "haze",
            label: "Asap & AQI",
            heading: "Preset wilayah karhutla dan jendela AQI terendah.",
            body: "Memantau US AQI, PM2.5, PM10, CO, NO2, dan O3, dilengkapi chip cepat untuk Palangkaraya, Pontianak, Pekanbaru, dan Jambi, serta penanda rata-rata AQI terendah selama 3 jam berturut-turut berdasarkan data prakiraan.",
          },
          {
            id: "visuals",
            label: "Visualisasi",
            heading: "Grafik SVG murni dan ilustrasi lokal.",
            body: "Menampilkan grafik suhu & peluang hujan 24 jam, tren AQI/PM2.5, busur matahari, kompas angin 16 arah dengan estimasi arah sebaran asap, serta ilustrasi cuaca siang/malam langsung dengan SVG.",
          },
          {
            id: "stack",
            label: "Teknologi",
            heading: "Nol dependensi produksi.",
            body: "Dibangun dengan ES Modules, HTML, dan CSS lewat Vite 8, tanpa runtime framework, backend, atau API key.",
          },
        ],
        narrativeRows: [
          {
            kicker: "Konteks",
            heading: "Satu hari untuk membuat prototipe.",
            body: "Dibangun pada sprint satu hari di CHAT (Creative Hub for App Talent), program Kementerian Ekonomi Kreatif (Ekraf) RI, dan terinspirasi dari kebakaran hutan dan lahan (karhutla) di Kalimantan. Iterasi berbantuan AI mempercepat eksplorasi sembari menjaga hasil tetap berpijak pada data API nyata dan pengujian berulang.",
          },
          {
            kicker: "Cuaca & Asap",
            heading: "Disesuaikan untuk pemantauan karhutla dan kabut asap.",
            body: "Pilihan cepat untuk Palangkaraya, Pontianak, Pekanbaru, dan Jambi memudahkan perbandingan antarkota. Di samping US AQI saat ini, prakiraan tiga jam menunjukkan kapan angkanya diperkirakan lebih rendah.",
          },
          {
            kicker: "Ketahanan",
            heading: "Saat salah satu sumber data terputus.",
            body: "Permintaan prakiraan dan kualitas udara berjalan terpisah dengan timeout 10 detik, cache memori, dan pembatalan permintaan lama. Nilai yang kosong ditampilkan sebagai tanda strip agar tidak dikira nol, dan hingga 20 lokasi tersimpan di localStorage.",
          },
          {
            kicker: "Cakupan",
            heading: "Ringan dan tetap fokus pada inti fitur.",
            body: "Bersifat informatif, bukan saran medis, bukan deteksi kebakaran hutan langsung, dan tidak menjamin keamanan aktivitas luar ruang. Menggunakan skala US AQI, serta sengaja tidak memuat peta berat, satelit hotspot, maupun PWA offline agar tetap ringan dan mudah dirawat.",
          },
        ],
        highlightsHeading: "Fitur utama",
        highlights: [
          "Tema hero adaptif sesuai cuaca dengan ilustrasi SVG lokal siang/malam",
          "Grafik suhu & hujan 24 jam SVG murni, busur matahari, dan kompas angin 16 arah dengan estimasi arah asap",
          "US AQI, batas polutan (NO2, O3, jarak pandang), tren AQI/PM2.5 24 jam, dan jendela udara terbaik 3 jam",
          "Chip preset karhutla (Palangkaraya, Pontianak, Pekanbaru, Jambi) dan peringkat AQI lokasi tersimpan",
          "Pencarian kota Open-Meteo, geolokasi perangkat, UI ID/EN, sakelar °C/°F, dan berbagi ke WhatsApp",
          "18 file tes / 108 unit test Vitest & smoke test linkedom tanpa dependensi produksi",
        ],
        stackHeading: "Teknologi",
        stackDisclaimer: "Data cuaca dan kualitas udara dari Open-Meteo (CC BY 4.0).",
        galleryHeading: "Galeri proyek",
        galleryNote: "Tangkapan layar langsung dari atmos-weather-azure.vercel.app.",
        gallerySlots: [
          {
            label: "Status asap & tren",
            description:
              "Hero status kabut asap, ambang polutan, tren udara 24 jam, dan preset karhutla.",
          },
          {
            label: "Cuaca terkini & angin",
            description: "Kondisi Kuta Selatan, ilustrasi SVG lokal, US AQI, dan kompas angin.",
          },
          {
            label: "Prakiraan 7 hari & grafik",
            description: "Batang prakiraan mingguan, grafik suhu/hujan SVG, dan arah asap.",
          },
          {
            label: "Atmosfer & matahari",
            description: "Kelembapan, tekanan, UV, jarak pandang, busur matahari, dan lokasi.",
          },
          {
            label: "Tampilan mobile",
            description: "Panduan kabut asap, ambang polutan, dan prakiraan 7 hari di mobile.",
          },
        ],
        devDesktopLabel: "Pratinjau desktop",
        devDesktopCaption: "Dashboard langsung ATMOS (Kuta Selatan, Open-Meteo)",
        devMobileLabel: "Pratinjau mobile",
        devMobileCaption: "Tampilan mobile responsif ATMOS",
        readCaseStudy: "Baca studi kasus",
        liveDemoLabel: "Demo langsung",
        repoLabel: "Repo GitHub",
        backToWork: "Kembali ke proyek",
        nextCta: "Mulai percakapan",
      },
    },
  },
];

export const featuredProjects: ProjectData[] = projectRegistry
  .filter((project) => project.featured)
  .sort((a, b) => a.order - b.order);

export const archiveProjects: ProjectData[] = projectRegistry
  .filter((project) => !project.featured)
  .sort((a, b) => a.order - b.order);

export function getProjectById(id: string): ProjectData {
  return projectRegistry.find((p) => p.id === id) ?? featuredProjects[0];
}
