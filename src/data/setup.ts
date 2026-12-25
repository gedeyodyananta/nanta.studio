import type { Locale } from "../i18n/types";

export interface SetupItem {
  id: string;
  category: Record<Locale, string>;
  name: string;
  /** Optional affiliate URL. Leave undefined until verified links are provided. */
  affiliateUrl?: string;
}

export const setupItems: SetupItem[] = [
  {
    id: "laptop",
    category: { en: "Workhorse", id: "Workhorse" },
    name: "Axioo Hype 7 X8",
  },
  {
    id: "phone",
    category: { en: "Daily driver", id: "Daily driver" },
    name: "iPhone 13 Pro",
  },
  {
    id: "keyboard",
    category: { en: "Keystrokes", id: "Keystrokes" },
    name: "AJAZZ x NACODEX AK820 Monochrome",
  },
  {
    id: "mouse",
    category: { en: "Pointer", id: "Pointer" },
    name: "Rexus TP10",
  },
  {
    id: "earphones",
    category: { en: "Soundtrack", id: "Soundtrack" },
    name: "TOZO AeroSound 3",
  },
];

export const hasAffiliateLinks = setupItems.some((item) => Boolean(item.affiliateUrl));
