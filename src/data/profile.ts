import type { Locale } from "../i18n/types";
import { getSemesterNumber } from "./academic";
import certificateUkmImg from "../assets/certificates/certificate-ukm.webp";
import certificateChatImg from "../assets/certificates/certificate-chat.webp";

export interface JourneyCertificate {
  src: string;
  width: number;
  height: number;
  issueDate: Record<Locale, string>;
  title: Record<Locale, string>;
  alt: Record<Locale, string>;
  caption: Record<Locale, string>;
}

export interface JourneyEntry {
  id: string;
  /** Localized period. Keep null when unknown so the UI hides it instead of showing a placeholder. */
  period: Record<Locale, string> | null;
  title: Record<Locale, string>;
  organization: Record<Locale, string>;
  /** Keeps the live Asia/Makassar semester synced in the client */
  dynamicSemester?: boolean;
  detail: Record<Locale, string>;
  /** Optional verified certificate rendered directly inside this entry. */
  certificate?: JourneyCertificate;
}

export interface CredentialItem {
  id: string;
  title: Record<Locale, string>;
  issuer: string;
  date?: string;
  url?: string;
}

const initialSemester = getSemesterNumber();

/**
 * Education and verified experience sourced from CV_Nanta_Ready_EN.pdf, CV_Nanta_Ready_ID.pdf,
 * and supplied certificates for UKM Computer Club and CHAT.
 */
export const journeyEntries: JourneyEntry[] = [
  {
    id: "pnb",
    period: {
      en: "Sep 2025 - Present",
      id: "Sep 2025 - Sekarang",
    },
    title: {
      en: "Applied Bachelor's Degree in Software Engineering Technology",
      id: "Sarjana Terapan Teknologi Rekayasa Perangkat Lunak",
    },
    organization: {
      en: `Politeknik Negeri Bali, Semester ${initialSemester}`,
      id: `Politeknik Negeri Bali, Semester ${initialSemester}`,
    },
    dynamicSemester: true,
    detail: {
      en: "Studying web development, databases, and building software projects with a team.",
      id: "Belajar pengembangan web, basis data, dan membangun aplikasi bersama tim.",
    },
  },
  {
    id: "junior-computer",
    period: {
      en: "Jan 2025 - Mar 2025",
      id: "Jan 2025 - Mar 2025",
    },
    title: {
      en: "Network Engineering Intern",
      id: "Magang Teknik Jaringan",
    },
    organization: {
      en: "Junior Computer",
      id: "Junior Computer",
    },
    detail: {
      en: "Assisted with network setup, maintenance, security, and fixing connectivity issues.",
      id: "Membantu konfigurasi, pemeliharaan, keamanan jaringan, dan penanganan gangguan koneksi.",
    },
  },
  {
    id: "alpha-creative",
    period: {
      en: "Jan 2024 - Aug 2024",
      id: "Jan 2024 - Agu 2024",
    },
    title: {
      en: "Multimedia Intern",
      id: "Magang Multimedia",
    },
    organization: {
      en: "Alpha Creative",
      id: "Alpha Creative",
    },
    detail: {
      en: "Supported multimedia production, digital asset management, and visual content workflows.",
      id: "Membantu produksi multimedia, pengelolaan aset digital, dan pembuatan konten visual.",
    },
  },
  {
    id: "ukmcc",
    period: {
      en: "2025 - 2026",
      id: "2025 - 2026",
    },
    title: {
      en: "Web Development Division",
      id: "Divisi Web Development",
    },
    organization: {
      en: "UKM Computer Club, Politeknik Negeri Bali",
      id: "UKM Computer Club, Politeknik Negeri Bali",
    },
    detail: {
      en: "Learning and building responsive web pages with fellow students.",
      id: "Belajar dan mengerjakan halaman web responsif bareng teman-teman komunitas.",
    },
    certificate: {
      src: certificateUkmImg.src,
      width: certificateUkmImg.width,
      height: certificateUkmImg.height,
      issueDate: {
        en: "1 October 2026",
        id: "1 Oktober 2026",
      },
      title: {
        en: "UKM Computer Club Certificate",
        id: "Sertifikat UKM Computer Club",
      },
      alt: {
        en: "UKM Computer Club Politeknik Negeri Bali certificate awarded to Gede Yodyananta for Web Development Division, issued 1 October 2026.",
        id: "Sertifikat UKM Computer Club Politeknik Negeri Bali untuk Gede Yodyananta pada Divisi Web Development, diterbitkan 1 Oktober 2026.",
      },
      caption: {
        en: "UKM Computer Club, Web Development Division (2025 - 2026). Issued 1 October 2026.",
        id: "UKM Computer Club, Divisi Web Development (2025 - 2026). Diterbitkan 1 Oktober 2026.",
      },
    },
  },
  {
    id: "chat",
    period: {
      en: "November 2026",
      id: "November 2026",
    },
    title: {
      en: "Creative Hub for App Talent (CHAT)",
      id: "Creative Hub for App Talent (CHAT)",
    },
    organization: {
      en: "Ministry of Creative Economy",
      id: "Kementerian Ekonomi Kreatif",
    },
    detail: {
      en: "Built the ATMOS weather and air quality prototype during a one-day coding session.",
      id: "Membangun prototipe cuaca dan kualitas udara ATMOS dalam sesi coding satu hari.",
    },
    certificate: {
      src: certificateChatImg.src,
      width: certificateChatImg.width,
      height: certificateChatImg.height,
      issueDate: {
        en: "19 November 2026",
        id: "19 November 2026",
      },
      title: {
        en: "Creative Hub for App Talent (CHAT) Certificate",
        id: "Sertifikat Creative Hub for App Talent (CHAT)",
      },
      alt: {
        en: "Creative Hub for App Talent (CHAT) certificate from the Ministry of Creative Economy awarded to Gede Yodyananta, issued 19 November 2026.",
        id: "Sertifikat Creative Hub for App Talent (CHAT) dari Kementerian Ekonomi Kreatif untuk Gede Yodyananta, diterbitkan 19 November 2026.",
      },
      caption: {
        en: "Creative Hub for App Talent (CHAT), Ministry of Creative Economy (November 2026). Issued 19 November 2026.",
        id: "Creative Hub for App Talent (CHAT), Kementerian Ekonomi Kreatif (November 2026). Diterbitkan 19 November 2026.",
      },
    },
  },
];

/**
 * Bilingual PDF résumés stored in `public/cv/`.
 */
export const resumePdfs: Record<Locale, string> = {
  en: "/cv/CV_Nanta_EN.pdf",
  id: "/cv/CV_Nanta_ID.pdf",
};

/**
 * Certificates intentionally kept hidden until verified entries are supplied.
 */
export const credentials: CredentialItem[] = [];
