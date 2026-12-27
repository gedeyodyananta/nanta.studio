import type { Locale } from "../i18n/types";

export type SetupDeviceId = "laptop" | "phone" | "keyboard" | "mouse" | "earphones";

export interface SetupItem {
  id: SetupDeviceId;
  category: Record<Locale, string>;
  name: string;
  shortcut: { href: string; label: Record<Locale, string> };
  /** Exact object-specific hit polygon in the 2496x1664 canvas coordinate space. */
  hitPolygon: string;
  /** Optional affiliate URL. Leave undefined until verified links are provided. */
  affiliateUrl?: string;
}

export const setupItems: SetupItem[] = [
  {
    id: "laptop",
    category: { en: "Workhorse", id: "Laptop" },
    shortcut: { href: "#work", label: { en: "See the projects", id: "Lihat proyek" } },
    name: "Axioo Hype 7 X8",
    hitPolygon: "1200,139 1566,751 1016,979 734,758 653,362",
  },
  {
    id: "phone",
    category: { en: "Daily driver", id: "Ponsel" },
    shortcut: { href: "#atmos", label: { en: "Explore ATMOS", id: "Jelajahi ATMOS" } },
    name: "iPhone 13 Pro",
    hitPolygon: "520,939 681,879 893,1039 903,1073 739,1133 530,973",
  },
  {
    id: "keyboard",
    category: { en: "Keystrokes", id: "Keyboard" },
    shortcut: { href: "#toolkit", label: { en: "Browse the toolkit", id: "Lihat toolkit" } },
    name: "AJAZZ x NACODEX AK820 Monochrome",
    hitPolygon: "1818,965 1234,1241 1045,1073 1057,1035 1619,796",
  },
  {
    id: "mouse",
    category: { en: "Pointer", id: "Mouse" },
    shortcut: {
      href: "#main-content",
      label: { en: "Rearrange the prints", id: "Atur ulang foto" },
    },
    name: "Rexus TP10",
    hitPolygon: "1773,788 1826,751 1926,754 1993,812 2023,885 1974,922 1901,920 1789,833",
  },
  {
    id: "earphones",
    category: { en: "Soundtrack", id: "Earphone" },
    shortcut: { href: "#music", label: { en: "See the track pick", id: "Lihat pilihan lagu" } },
    name: "TOZO AeroSound 3",
    hitPolygon: "1519,525 1624,469 1688,475 1812,589 1803,670 1728,705 1529,593",
  },
];

export const hasAffiliateLinks = setupItems.some((item) => Boolean(item.affiliateUrl));
