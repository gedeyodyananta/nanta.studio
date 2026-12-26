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

export interface ProjectLocalizedContent {
  tagline: string;
  summary: string;
  badge: string;
  callout?: string;
  meta: Array<{ label: string; value: string }>;
  chapters: ProjectChapter[];
  narrativeRows: Array<{ kicker: string; heading: string; body: string; note?: string }>;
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

export interface ProjectData {
  id: "bali-scenic" | "atmos";
  index: string;
  title: string;
  slug: Record<Locale, string>;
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
 * Only two featured projects (per owner direction):
 * 1. Bali Scenic — verified from gedeyodyananta/gedeyodyananta profile README (private repo).
 * 2. ATMOS — verified from gedeyodyananta/atmos-weather README.md & package.json.
 * LinkVault and portofolio-ukmcc2026 are intentionally excluded.
 */
export const featuredProjects: ProjectData[] = [
  {
    id: "bali-scenic",
    index: "01",
    title: "Bali Scenic",
    slug: {
      en: "/work/bali-scenic/",
      id: "/id/proyek/bali-scenic/",
    },
    visibility: "private",
    repoUrl: null,
    demoUrl: null,
    stack: ["PHP 8.2", "Laravel 12", "MySQL", "Tailwind CSS v4", "Vite", "Midtrans Sandbox"],
    previews: baliScenicPreviews,
    galleryPhotos: baliScenicGalleryPhotos,
    content: {
      en: {
        tagline: "Tourism Booking Platform",
        badge: "Project-Based Learning (PBL)",
        summary:
          "Full-stack web application for booking Bali tourist destinations, built as a collaborative Project-Based Learning (PBL) project at Politeknik Negeri Bali.",
        callout:
          "Payments use Midtrans Sandbox reconciliation (test mode only, no live production transactions).",
        meta: [
          { label: "Role", value: "Team Lead & Development Contributor" },
          { label: "Type", value: "Project-Based Learning (PBL)" },
          { label: "Institution", value: "Politeknik Negeri Bali" },
          { label: "Repository", value: "Private" },
          { label: "Payments", value: "Midtrans Sandbox" },
        ],
        chapters: [
          {
            id: "overview",
            label: "Overview",
            heading: "Destination discovery and online booking in one flow.",
            body: "Bali Scenic pairs a cover-photo destination catalog and availability management with a booking flow backed by Midtrans payment gateway reconciliation and payment attempts logging.",
          },
          {
            id: "features",
            label: "Features",
            heading: "Built beyond a simple ticket form.",
            body: "Includes customer reviews with moderation, reporting, and voucher rewards, saved destinations, in-app customer notifications, scheduler-driven booking completion, and an admin analytics dashboard.",
          },
          {
            id: "testing",
            label: "Testing",
            heading: "Backed by automated Laravel feature checks.",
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
            kicker: "Overview",
            heading: "Tourism booking built as a collaborative PBL product.",
            body: "Developed as a Project-Based Learning (PBL) team project at Politeknik Negeri Bali, where I served as team leader and contributed to development. Bali Scenic helps visitors browse natural destinations with availability tracking and cover photography, then complete ticket bookings online through a centralized platform.",
          },
          {
            kicker: "Payments",
            heading: "Midtrans integration with reconciliation logs.",
            body: "The booking flow integrates the Midtrans payment gateway with server-side reconciliation and a payment attempts log so transaction states stay traceable. Payments run in Sandbox mode.",
          },
          {
            kicker: "Operations",
            heading: "Reviews, notifications, and admin analytics.",
            body: "Beyond booking, the platform includes a review system with moderation, reporting, and voucher rewards, saved destinations, in-app customer notifications, scheduler-driven booking completion, and an admin analytics dashboard.",
          },
          {
            kicker: "Testing",
            heading: "40+ PHPUnit feature tests.",
            body: "Core application workflows are backed by more than 40 automated PHPUnit feature tests.",
          },
        ],
        highlightsHeading: "Key features",
        highlights: [
          "Destination catalog with availability management and cover photography",
          "Booking flow with Midtrans payment gateway, server-side reconciliation, and payment attempts log",
          "Review system with moderation, reporting, and voucher rewards",
          "Saved destinations and in-app customer notifications",
          "Scheduler-driven booking completion and admin analytics dashboard",
          "40+ PHPUnit feature tests",
        ],
        stackHeading: "Tech stack",
        galleryHeading: "Preview gallery",
        galleryNote: "Updated screenshots are coming soon.",
        gallerySlots: [
          {
            label: "Homepage",
            description: "Main landing page and destination entry point.",
          },
          {
            label: "Destination discovery",
            description: "Search and browse destinations across Bali.",
          },
          {
            label: "Destination catalog",
            description: "Cards with availability status and cover photos.",
          },
          {
            label: "Booking and Midtrans Sandbox",
            description: "Checkout flow in test mode with payment log.",
          },
          {
            label: "Admin dashboard",
            description: "Overview for bookings, ticket revenue, and reviews.",
          },
        ],
        devDesktopLabel: "Desktop preview",
        devDesktopCaption: "Screenshot coming soon",
        devMobileLabel: "Mobile preview",
        devMobileCaption: "Mobile view coming soon",
        readCaseStudy: "Read case study",
        privateRepoNote: "Source repository is private.",
        backToWork: "Back to work",
        nextCta: "Start a conversation",
      },
      id: {
        tagline: "Platform Pemesanan Wisata",
        badge: "Proyek Project-Based Learning (PBL)",
        summary:
          "Aplikasi web full-stack untuk pemesanan destinasi wisata Bali, dibangun sebagai Proyek Project-Based Learning (PBL) kolaboratif di Politeknik Negeri Bali.",
        callout:
          "Pembayaran menggunakan rekonsiliasi Midtrans Sandbox (mode uji coba, bukan transaksi produksi).",
        meta: [
          { label: "Peran", value: "Ketua Tim & Kontributor Pengembangan" },
          { label: "Jenis", value: "Proyek Project-Based Learning (PBL)" },
          { label: "Institusi", value: "Politeknik Negeri Bali" },
          { label: "Repositori", value: "Privat" },
          { label: "Pembayaran", value: "Midtrans Sandbox" },
        ],
        chapters: [
          {
            id: "overview",
            label: "Gambaran",
            heading: "Eksplorasi destinasi dan pemesanan dalam satu alur.",
            body: "Bali Scenic memadukan katalog destinasi dengan foto sampul dan manajemen ketersediaan bersama alur pemesanan terintegrasi Midtrans dengan rekonsiliasi sisi server serta log percobaan pembayaran.",
          },
          {
            id: "features",
            label: "Fitur",
            heading: "Lebih dari sekadar formulir tiket sederhana.",
            body: "Mencakup sistem ulasan dengan moderasi, pelaporan, dan hadiah voucher, destinasi tersimpan, notifikasi pelanggan dalam aplikasi, penyelesaian pemesanan otomatis lewat scheduler, serta dashboard analitik admin.",
          },
          {
            id: "testing",
            label: "Pengujian",
            heading: "Didukung pengujian fitur Laravel otomatis.",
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
            kicker: "Gambaran",
            heading: "Pemesanan wisata sebagai proyek PBL kolaboratif.",
            body: "Dikembangkan sebagai Proyek Project-Based Learning (PBL) kolaboratif di Politeknik Negeri Bali, dengan peranku sebagai ketua tim sekaligus kontributor pengembangan. Bali Scenic membantu pengunjung menjelajahi destinasi alam lengkap dengan ketersediaan dan foto sampul, lalu memesan tiket secara online dalam satu platform.",
          },
          {
            kicker: "Pembayaran",
            heading: "Integrasi Midtrans dengan log rekonsiliasi.",
            body: "Alur booking mengintegrasikan Midtrans dengan rekonsiliasi sisi server dan pencatatan percobaan pembayaran agar status transaksi tetap terlacak. Transaksi berjalan dalam mode Sandbox.",
          },
          {
            kicker: "Operasional",
            heading: "Ulasan, notifikasi, dan analitik admin.",
            body: "Selain pemesanan, platform ini menyediakan sistem ulasan bermoderasi dengan pelaporan dan hadiah voucher, destinasi tersimpan, notifikasi pelanggan dalam aplikasi, penyelesaian booking otomatis lewat scheduler, dan dashboard analitik admin.",
          },
          {
            kicker: "Pengujian",
            heading: "40+ PHPUnit feature tests.",
            body: "Alur utama aplikasi diuji melalui lebih dari 40 feature test PHPUnit otomatis.",
          },
        ],
        highlightsHeading: "Fitur utama",
        highlights: [
          "Katalog destinasi dengan manajemen ketersediaan dan foto sampul",
          "Alur pemesanan dengan Midtrans, rekonsiliasi sisi server, dan log percobaan pembayaran",
          "Sistem ulasan dengan moderasi, pelaporan, dan hadiah voucher",
          "Destinasi tersimpan dan notifikasi pelanggan dalam aplikasi",
          "Penyelesaian pemesanan berbasis scheduler dan dashboard analitik admin",
          "40+ PHPUnit feature tests",
        ],
        stackHeading: "Teknologi",
        galleryHeading: "Galeri pratinjau",
        galleryNote: "Tangkapan layar terbaru segera ditambahkan.",
        gallerySlots: [
          {
            label: "Beranda",
            description: "Halaman utama dan pintu masuk destinasi.",
          },
          {
            label: "Eksplorasi destinasi",
            description: "Pencarian dan daftar destinasi alam di Bali.",
          },
          {
            label: "Katalog destinasi",
            description: "Kartu dengan status ketersediaan dan foto sampul.",
          },
          {
            label: "Pemesanan dan Midtrans Sandbox",
            description: "Alur checkout mode uji coba dengan log pembayaran.",
          },
          {
            label: "Dashboard admin",
            description: "Ringkasan pemesanan, pendapatan tiket, dan ulasan.",
          },
        ],
        devDesktopLabel: "Pratinjau desktop",
        devDesktopCaption: "Tangkapan layar segera hadir",
        devMobileLabel: "Pratinjau mobile",
        devMobileCaption: "Tampilan mobile segera hadir",
        readCaseStudy: "Baca studi kasus",
        privateRepoNote: "Repositori sumber bersifat privat.",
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
          "Client-side weather and air-quality dashboard built during a one-day CHAT sprint and inspired by forest and land fires (karhutla) in Kalimantan. Combines forecasts, US AQI, haze indicators, and pollutant breakdowns from public Open-Meteo APIs.",
        callout:
          "Functional prototype built during a one-day CHAT sprint (Ministry of Creative Economy / Ekraf), not an official government product or direct wildfire-detection tool.",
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
            heading: "Weather and air quality in one scannable interface.",
            body: "Inspired by recurring forest and land fires (karhutla) in Kalimantan, ATMOS helps users monitor upcoming weather, haze indicators, and air quality from public API data. It does not perform direct wildfire detection or guarantee outdoor safety. Built with zero backend, database, API key, or production dependencies.",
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
            body: "Combines current WMO conditions, 24-hour and 7-day forecasts, US AQI, pollutant breakdowns (PM2.5, PM10, CO, NO2, O3), quick-add chips for Palangkaraya, Pontianak, Pekanbaru, and Jambi, an air-quality leaderboard across saved locations, and a 3-hour lower-AQI forecast window.",
          },
          {
            kicker: "Resilience",
            heading: "Local-first with isolated API failures.",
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
          "Dashboard cuaca dan kualitas udara sisi klien yang dibangun dalam sprint satu hari CHAT dan terinspirasi dari kebakaran hutan dan lahan (karhutla) di Kalimantan. Menggabungkan prakiraan cuaca, US AQI, indikator kabut asap, serta rincian polutan dari Open-Meteo API.",
        callout:
          "Prototipe fungsional yang dibangun dalam sprint satu hari CHAT (Kementerian Ekonomi Kreatif / Ekraf), bukan produk resmi pemerintah atau alat deteksi titik api langsung.",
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
            heading: "Cuaca dan kualitas udara dalam satu layar.",
            body: "Terinspirasi dari peristiwa kebakaran hutan dan lahan (karhutla) di Kalimantan, ATMOS membantu pengguna memantau prakiraan cuaca, indikator kabut asap, dan kualitas udara dari data API publik. Aplikasi ini tidak melakukan deteksi kebakaran langsung maupun menjamin keamanan aktivitas luar ruang. Dibangun tanpa backend, database, API key, atau dependensi produksi.",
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
            heading: "Dari brief menjadi aplikasi jalan dalam satu hari.",
            body: "Dibangun pada sprint satu hari di CHAT (Creative Hub for App Talent), program Kementerian Ekonomi Kreatif (Ekraf) RI, dan terinspirasi dari kebakaran hutan dan lahan (karhutla) di Kalimantan. Iterasi berbantuan AI mempercepat eksplorasi sembari menjaga hasil tetap berpijak pada data API nyata dan pengujian berulang.",
          },
          {
            kicker: "Cuaca & Asap",
            heading: "Disesuaikan untuk pemantauan karhutla dan kabut asap.",
            body: "Menggabungkan kondisi WMO terkini, prakiraan 24 jam dan 7 hari, US AQI, rincian polutan (PM2.5, PM10, CO, NO2, O3), chip cepat Palangkaraya, Pontianak, Pekanbaru, dan Jambi, peringkat kualitas udara antar lokasi tersimpan, dan jendela prakiraan AQI terendah 3 jam.",
          },
          {
            kicker: "Ketahanan",
            heading: "Lokal-utama dengan isolasi kegagalan API.",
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

export function getProjectById(id: ProjectData["id"]): ProjectData {
  return featuredProjects.find((p) => p.id === id) ?? featuredProjects[0];
}
