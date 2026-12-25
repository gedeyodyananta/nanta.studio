import { en } from "./en";
import { id } from "./id";
import type { Dictionary, Locale } from "./types";

const dictionaries: Record<Locale, Dictionary> = { en, id };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export function getHomePath(locale: Locale): string {
  return locale === "id" ? "/id/" : "/";
}

export function getCaseStudyPath(
  locale: Locale,
  project: "bali-scenic" | "atmos" = "bali-scenic"
): string {
  if (project === "atmos") {
    return locale === "id" ? "/id/proyek/atmos/" : "/work/atmos/";
  }
  return locale === "id" ? "/id/proyek/bali-scenic/" : "/work/bali-scenic/";
}

export function getAlternatePath(currentPath: string, targetLocale: Locale): string {
  const normalized = currentPath.endsWith("/") ? currentPath : `${currentPath}/`;
  if (normalized === "/work/bali-scenic/" || normalized === "/id/proyek/bali-scenic/") {
    return getCaseStudyPath(targetLocale, "bali-scenic");
  }
  if (normalized === "/work/atmos/" || normalized === "/id/proyek/atmos/") {
    return getCaseStudyPath(targetLocale, "atmos");
  }
  return getHomePath(targetLocale);
}
