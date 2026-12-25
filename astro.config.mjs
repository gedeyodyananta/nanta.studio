import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Configurable site origin for canonical/hreflang/sitemap/robots.txt.
// Preferred custom domain (once claimed & verified): https://gedeyodyananta.runs-at.dev
// Fallback Cloudflare Pages domain (subject to availability): https://gedeyodyananta.pages.dev
const SITE_URL = (
  process.env.SITE_URL ||
  (process.env.CF_PAGES_BRANCH === "main"
    ? "https://gedeyodyananta.pages.dev"
    : process.env.CF_PAGES_URL) ||
  "https://gedeyodyananta.pages.dev"
).replace(/\/$/, "");

// Keeps /explore/* available during `astro dev` as visual references while
// stripping them from the static production output in `dist/`.
function excludeExplorationsFromBuild() {
  return {
    name: "exclude-explorations-from-build",
    hooks: {
      "astro:build:done": ({ dir }) => {
        const exploreDir = path.join(fileURLToPath(dir), "explore");
        if (fs.existsSync(exploreDir)) {
          fs.rmSync(exploreDir, { recursive: true, force: true });
        }
      },
    },
  };
}

export default defineConfig({
  site: SITE_URL,
  output: "static",
  trailingSlash: "always",
  i18n: {
    defaultLocale: "en",
    locales: ["en", "id"],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes("/explore/"),
      i18n: {
        defaultLocale: "en",
        locales: {
          en: "en",
          id: "id",
        },
      },
    }),
    excludeExplorationsFromBuild(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  build: {
    inlineStylesheets: "auto",
  },
});
