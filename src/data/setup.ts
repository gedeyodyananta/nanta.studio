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
    category: { en: "Laptop", id: "Laptop" },
    name: "Axioo Hype 7 X8",
  },
  {
    id: "phone",
    category: { en: "Phone", id: "Ponsel" },
    name: "iPhone 13 Pro",
  },
  {
    id: "keyboard",
    category: { en: "Keyboard", id: "Keyboard" },
    name: "AJAZZ x NACODEX AK820 Monochrome",
  },
  {
    id: "mouse",
    category: { en: "Mouse", id: "Mouse" },
    name: "Rexus TP10",
  },
  {
    id: "earphones",
    category: { en: "Earphones", id: "Earphone" },
    name: "TOZO AeroSound 3",
  },
];

export const hasAffiliateLinks = setupItems.some((item) => Boolean(item.affiliateUrl));
