import type { ImageMetadata } from "astro";
import portraitImg from "../assets/personal/portrait.webp";
import fitnessImg from "../assets/personal/fitness.webp";
import natureImg from "../assets/personal/nature.webp";
import raindanceCoverImg from "../assets/personal/raindance-cover.webp";

import baliScenicHome from "../assets/projects/bali-scenic/01-home-hero.webp";
import baliScenicSekumpul from "../assets/projects/bali-scenic/02-sekumpul-destination.webp";
import baliScenicBooking from "../assets/projects/bali-scenic/03-booking-awaiting-payment.webp";
import baliScenicTicket from "../assets/projects/bali-scenic/04-confirmed-e-ticket.webp";
import baliScenicAdmin from "../assets/projects/bali-scenic/05-admin-analytics.webp";
import baliScenicMobileHome from "../assets/projects/bali-scenic/06-mobile-home.webp";
import baliScenicMobileSekumpul from "../assets/projects/bali-scenic/07-mobile-sekumpul.webp";
import baliScenicMobileTicket from "../assets/projects/bali-scenic/08-mobile-eticket.webp";

import atmosHero from "../assets/projects/atmos/01-weather-hero.png";
import atmosWeather from "../assets/projects/atmos/02-haze-aqi.png";
import atmosForecast from "../assets/projects/atmos/03-wind-sun.png";
import atmosSun from "../assets/projects/atmos/04-karhutla-leaderboard.png";
import atmosMobile from "../assets/projects/atmos/05-mobile-id.png";
import atmosMobilePollutants from "../assets/projects/atmos/06-mobile-pollutants.png";
import atmosMobileForecast from "../assets/projects/atmos/07-mobile-forecast.png";

import { spotifyProfileUrl } from "./site";

export interface CuratedPhoto {
  /** Vertical focal point shared by the project print and its enlarged view. */
  focusY?: number;
  src: string;
  width: number;
  height: number;
  /** Original Astro image metadata for responsive build-time resampling (srcset/sizes). */
  asset?: ImageMetadata;
  alt: { en: string; id: string };
  caption?: { en: string; id: string };
}

export interface SyncedLyricLine {
  timeMs: number;
  text: string;
}

export interface ListeningPick {
  title: string;
  artist: string;
  album?: string;
  platform: "Spotify" | "SoundCloud" | "YouTube Music" | "Apple Music" | "Link";
  url: string;
  spotifyUri?: string;
  embedUrl?: string;
  coverSrc?: string;
  /** Optional licensed/authorized timestamped lyrics. Leave omitted when unavailable. */
  lyrics?: SyncedLyricLine[];
}

/**
 * Approved personal WebP assets (EXIF/metadata stripped via sharp).
 */
export const personalPhotos: {
  portrait: CuratedPhoto;
  fitness: CuratedPhoto;
  nature: CuratedPhoto;
} = {
  portrait: {
    src: portraitImg.src,
    width: portraitImg.width,
    height: portraitImg.height,
    alt: {
      en: "Portrait of Gede Yodyananta smiling outdoors in front of a bamboo wall.",
      id: "Potret Gede Yodyananta tersenyum di depan dinding bambu.",
    },
  },
  fitness: {
    src: fitnessImg.src,
    width: fitnessImg.width,
    height: fitnessImg.height,
    alt: {
      en: "Gede Yodyananta taking a mirror photo at the gym.",
      id: "Gede Yodyananta berfoto di cermin gym.",
    },
  },
  nature: {
    src: natureImg.src,
    width: natureImg.width,
    height: natureImg.height,
    alt: {
      en: "Gede Yodyananta standing on a quiet Bali road at sunset with mountain silhouettes behind.",
      id: "Gede Yodyananta berdiri di pinggir jalan Bali saat senja dengan siluet pegunungan.",
    },
  },
};

/**
 * Beyond Code vinyl selection with official Spotify Embed loaded strictly on demand.
 */
export const currentlyListening: ListeningPick | null = {
  title: "Raindance",
  artist: "Dave & Tems",
  album: "The Boy Who Played the Harp",
  platform: "Spotify",
  url: spotifyProfileUrl,
  spotifyUri: "spotify:track:3oTuTpF1F3A7rEC6RKsMRz",
  embedUrl: "https://open.spotify.com/embed/track/3oTuTpF1F3A7rEC6RKsMRz?utm_source=generator",
  coverSrc: raindanceCoverImg.src,
};

/**
 * Curated Bali Scenic screenshots from the dedicated Nanta Studio Portfolio export.
 * Demo customer/admin records only; payments run in Midtrans Sandbox test mode.
 */
export const baliScenicPreviews: {
  desktop: CuratedPhoto | null;
  mobile: CuratedPhoto[];
} = {
  desktop: {
    src: baliScenicHome.src,
    focusY: 0,
    width: baliScenicHome.width,
    height: baliScenicHome.height,
    asset: baliScenicHome,
    alt: {
      en: "Bali Scenic desktop homepage featuring Kelingking Beach hero photography and Explore Destinations call to action.",
      id: "Beranda desktop Bali Scenic menampilkan foto Kelingking Beach dan tombol jelajahi destinasi.",
    },
  },
  mobile: [
    {
      src: baliScenicMobileHome.src,
      focusY: 100,
      width: baliScenicMobileHome.width,
      height: baliScenicMobileHome.height,
      asset: baliScenicMobileHome,
      alt: {
        en: "Bali Scenic mobile homepage with Kelingking Beach hero and Explore Destinations button.",
        id: "Beranda mobile Bali Scenic dengan foto Kelingking Beach dan tombol jelajahi destinasi.",
      },
      caption: {
        en: "Mobile homepage & hero",
        id: "Beranda & hero mobile",
      },
    },
    {
      src: baliScenicMobileSekumpul.src,
      focusY: 99,
      width: baliScenicMobileSekumpul.width,
      height: baliScenicMobileSekumpul.height,
      asset: baliScenicMobileSekumpul,
      alt: {
        en: "Bali Scenic mobile destination page for Air Terjun Sekumpul showing ticket price and availability.",
        id: "Halaman destinasi mobile Air Terjun Sekumpul menampilkan harga tiket dan ketersediaan.",
      },
      caption: {
        en: "Destination detail & pricing",
        id: "Detail destinasi & harga",
      },
    },
    {
      src: baliScenicMobileTicket.src,
      focusY: 0,
      width: baliScenicMobileTicket.width,
      height: baliScenicMobileTicket.height,
      asset: baliScenicMobileTicket,
      alt: {
        en: "Bali Scenic mobile confirmed entry ticket showing booking code BS-6333C741 and verified payment status.",
        id: "E-ticket mobile Bali Scenic dengan kode pemesanan BS-6333C741 dan status pembayaran terverifikasi.",
      },
      caption: {
        en: "Confirmed mobile e-ticket",
        id: "E-ticket mobile terkonfirmasi",
      },
    },
  ],
};

export const atmosPreviews: {
  desktop: CuratedPhoto | null;
  mobile: CuratedPhoto[];
} = {
  desktop: {
    src: atmosHero.src,
    width: atmosHero.width,
    height: atmosHero.height,
    asset: atmosHero,
    alt: {
      en: "ATMOS live desktop dashboard in English showing haze status, AQI 57 in Kuta Selatan, pollutant limits, 24-hour trend, and karhutla quick-add presets.",
      id: "Dashboard desktop ATMOS menampilkan status kabut asap, AQI 57 di Kuta Selatan, ambang polutan, tren 24 jam, dan preset kota rawan karhutla.",
    },
  },
  mobile: [
    {
      src: atmosMobile.src,
      width: atmosMobile.width,
      height: atmosMobile.height,
      asset: atmosMobile,
      alt: {
        en: "ATMOS mobile view showing haze status, AQI 57, and mask guidance.",
        id: "Tampilan mobile ATMOS menampilkan status kabut asap, AQI 57, dan saran masker.",
      },
      caption: {
        en: "Haze status & mask guidance",
        id: "Status kabut asap & saran masker",
      },
    },
    {
      src: atmosMobilePollutants.src,
      width: atmosMobilePollutants.width,
      height: atmosMobilePollutants.height,
      asset: atmosMobilePollutants,
      alt: {
        en: "ATMOS mobile view showing pollutant thresholds and 24-hour air trend.",
        id: "Tampilan mobile ATMOS menampilkan ambang polutan dan tren udara 24 jam.",
      },
      caption: {
        en: "Pollutants & 24-hour trend",
        id: "Polutan & tren udara 24 jam",
      },
    },
    {
      src: atmosMobileForecast.src,
      width: atmosMobileForecast.width,
      height: atmosMobileForecast.height,
      asset: atmosMobileForecast,
      alt: {
        en: "ATMOS mobile view showing 7-day forecast and 24-hour temperature chart.",
        id: "Tampilan mobile ATMOS menampilkan prakiraan 7 hari dan grafik suhu 24 jam.",
      },
      caption: {
        en: "7-day forecast & rain chart",
        id: "Prakiraan 7 hari & grafik hujan",
      },
    },
  ],
};

/**
 * Case study galleries: Bali Scenic uses 6 curated slots (slot 4 renders the 3-screen mobile triptych);
 * ATMOS uses 5 slots.
 */
export const baliScenicGalleryPhotos: Array<CuratedPhoto | null> = [
  {
    src: baliScenicHome.src,
    focusY: 0,
    width: baliScenicHome.width,
    height: baliScenicHome.height,
    asset: baliScenicHome,
    alt: {
      en: "Bali Scenic homepage featuring Kelingking Beach hero photography and bilingual navigation.",
      id: "Beranda Bali Scenic menampilkan foto utama Kelingking Beach dan navigasi dwibahasa.",
    },
  },
  {
    src: baliScenicSekumpul.src,
    focusY: 100,
    width: baliScenicSekumpul.width,
    height: baliScenicSekumpul.height,
    asset: baliScenicSekumpul,
    alt: {
      en: "Air Terjun Sekumpul destination page with ticket pricing, availability status, and booking trigger.",
      id: "Halaman detail Air Terjun Sekumpul dengan harga tiket, status ketersediaan, dan tombol pemesanan.",
    },
  },
  {
    src: baliScenicBooking.src,
    focusY: 78,
    width: baliScenicBooking.width,
    height: baliScenicBooking.height,
    asset: baliScenicBooking,
    alt: {
      en: "Booking status screen awaiting payment confirmation via Midtrans Snap in Sandbox mode.",
      id: "Halaman status pemesanan menunggu konfirmasi pembayaran melalui Midtrans Snap mode Sandbox.",
    },
  },
  {
    src: baliScenicTicket.src,
    focusY: 70,
    width: baliScenicTicket.width,
    height: baliScenicTicket.height,
    asset: baliScenicTicket,
    alt: {
      en: "Confirmed Bali Scenic entry ticket with booking code BS-6333C741 and verified Sandbox payment.",
      id: "E-ticket Bali Scenic terkonfirmasi dengan kode pemesanan BS-6333C741 dan pembayaran Sandbox terverifikasi.",
    },
  },
  {
    src: baliScenicMobileHome.src,
    focusY: 100,
    width: baliScenicMobileHome.width,
    height: baliScenicMobileHome.height,
    asset: baliScenicMobileHome,
    alt: {
      en: "Bali Scenic mobile homepage layout.",
      id: "Tampilan beranda mobile Bali Scenic.",
    },
  },
  {
    src: baliScenicAdmin.src,
    focusY: 0,
    width: baliScenicAdmin.width,
    height: baliScenicAdmin.height,
    asset: baliScenicAdmin,
    alt: {
      en: "Bali Scenic admin analytics dashboard showing bookings summary, revenue chart, and recent orders.",
      id: "Dashboard analitik admin Bali Scenic menampilkan ringkasan pemesanan, grafik pendapatan, dan pesanan terbaru.",
    },
  },
];

export const atmosGalleryPhotos: Array<CuratedPhoto | null> = [
  {
    src: atmosHero.src,
    width: atmosHero.width,
    height: atmosHero.height,
    asset: atmosHero,
    alt: {
      en: "ATMOS haze status hero, pollutant breakdown, 24-hour air trend, and karhutla presets.",
      id: "Status kabut asap ATMOS, rincian polutan, tren udara 24 jam, dan preset karhutla.",
    },
  },
  {
    src: atmosWeather.src,
    width: atmosWeather.width,
    height: atmosWeather.height,
    asset: atmosWeather,
    alt: {
      en: "ATMOS current weather panel showing 30.6°C light drizzle in Kuta Selatan, US AQI meter, and wind compass.",
      id: "Panel cuaca terkini ATMOS menampilkan 30,6°C gerimis ringan di Kuta Selatan, meter US AQI, dan kompas angin.",
    },
  },
  {
    src: atmosForecast.src,
    width: atmosForecast.width,
    height: atmosForecast.height,
    asset: atmosForecast,
    alt: {
      en: "ATMOS 7-day forecast bars, 24-hour temperature and rain chart, and downwind smoke direction.",
      id: "Prakiraan 7 hari ATMOS, grafik suhu dan hujan 24 jam, serta estimasi arah pergerakan asap.",
    },
  },
  {
    src: atmosSun.src,
    width: atmosSun.width,
    height: atmosSun.height,
    asset: atmosSun,
    alt: {
      en: "ATMOS atmospheric stats, sun arc panel, and saved location sidebar.",
      id: "Statistik atmosfer ATMOS, panel busur matahari, dan daftar lokasi tersimpan.",
    },
  },
  {
    src: atmosMobile.src,
    width: atmosMobile.width,
    height: atmosMobile.height,
    asset: atmosMobile,
    alt: {
      en: "ATMOS mobile layout showing haze guidance card.",
      id: "Tampilan mobile ATMOS menampilkan kartu panduan kabut asap.",
    },
  },
];
