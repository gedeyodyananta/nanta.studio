export interface ContactLink {
  id: "github" | "linkedin" | "instagram" | "spotify" | "soundcloud";
  label: string;
  href: string | null;
  verified: boolean;
  displayValue: string;
}

/**
 * Confirmed social & music links.
 * SoundCloud stays hidden until an approved URL is supplied.
 */
export const spotifyProfileUrl = "https://open.spotify.com/user/31wndz4iatn2rm7euvxgncpbiyo4";

export const contactLinks: ContactLink[] = [
  {
    id: "github",
    label: "GitHub",
    href: "https://github.com/gedeyodyananta",
    verified: true,
    displayValue: "@gedeyodyananta",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/gedeyodyananta",
    verified: true,
    displayValue: "in/gedeyodyananta",
  },
  {
    id: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/gd.nanta_/",
    verified: true,
    displayValue: "@gd.nanta_",
  },
  {
    id: "spotify",
    label: "Spotify",
    href: spotifyProfileUrl,
    verified: true,
    displayValue: "Profile",
  },
  {
    id: "soundcloud",
    label: "SoundCloud",
    href: null,
    verified: false,
    displayValue: "URL pending",
  },
];

export const publicEmail: string | null = "gedeyodyananta14@gmail.com";
export const githubReposUrl = "https://github.com/gedeyodyananta?tab=repositories";

/**
 * Update this ISO date manually when portfolio content changes (not tied to every build).
 */
export const lastContentUpdated = "2026-12-25";
