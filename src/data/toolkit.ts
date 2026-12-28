import htmlSvg from "../assets/icons/html.svg?raw";
import cssSvg from "../assets/icons/css.svg?raw";
import javascriptSvg from "../assets/icons/javascript.svg?raw";
import typescriptSvg from "../assets/icons/typescript.svg?raw";
import phpSvg from "../assets/icons/php.svg?raw";
import laravelSvg from "../assets/icons/laravel.svg?raw";
import astroSvg from "../assets/icons/astro.svg?raw";
import tailwindSvg from "../assets/icons/tailwind.svg?raw";
import gsapSvg from "../assets/icons/gsap-brand.svg?raw";
import mysqlSvg from "../assets/icons/mysql-brand.svg?raw";
import sqliteSvg from "../assets/icons/sqlite-brand.svg?raw";
import gitSvg from "../assets/icons/git.svg?raw";
import githubSvg from "../assets/icons/github.svg?raw";
import laragonSvg from "../assets/icons/laragon.svg?raw";
import dockerSvg from "../assets/icons/docker.svg?raw";
import vscodeSvg from "../assets/icons/vscode.svg?raw";
import figmaSvg from "../assets/icons/figma.svg?raw";
import drawioSvg from "../assets/icons/drawio.svg?raw";
import canvaSvg from "../assets/icons/canva.svg?raw";
import antigravitySvg from "../assets/icons/antigravity.svg?raw";
import copilotSvg from "../assets/icons/copilot.svg?raw";
import vercelSvg from "../assets/icons/vercel.svg?raw";
import cloudflareSvg from "../assets/icons/cloudflare.svg?raw";
import pythonSvg from "../assets/icons/python.svg?raw";

export type ToolkitCategory = "build" | "tools" | "ai" | "exploring";

export type ToolkitGroupId =
  | "languages"
  | "frameworks"
  | "databases"
  | "devTools"
  | "designDocs"
  | "buildDeploy"
  | "aiAssisted"
  | "exploring";

export type LucideIconName =
  "database" | "code" | "palette" | "sparkles" | "network" | "brain" | "bot";

export interface ToolkitItem {
  id: string;
  name: string;
  category: ToolkitCategory;
  group: ToolkitGroupId;
  /** Local inline SVG from official brand kits, simple-icons, or devicon (zero runtime CDNs) */
  svg?: string;
  /** Lucide fallback only for conceptual categories or tools without a compact official SVG mark */
  lucide?: LucideIconName;
  /** Hover/focus brand color tuned for light-theme readability */
  brandLight: string;
  /** Original brand hex (or readable equivalent for dark-theme surfaces) */
  brandDark: string;
}

/**
 * Confirmed toolkit split:
 * - Docker and Hermes Agent live under "exploring" per owner direction.
 * - Icons are stored locally in src/assets/icons/ (zero external CDNs).
 */
export const toolkitItems: ToolkitItem[] = [
  // Build — Languages
  {
    id: "html",
    name: "HTML",
    category: "build",
    group: "languages",
    svg: htmlSvg,
    brandLight: "#E34F26",
    brandDark: "#F16529",
  },
  {
    id: "css",
    name: "CSS",
    category: "build",
    group: "languages",
    svg: cssSvg,
    brandLight: "#663399",
    brandDark: "#A77AE0",
  },
  {
    id: "javascript",
    name: "JavaScript",
    category: "build",
    group: "languages",
    svg: javascriptSvg,
    brandLight: "#A68A00",
    brandDark: "#F7DF1E",
  },
  {
    id: "typescript",
    name: "TypeScript",
    category: "build",
    group: "languages",
    svg: typescriptSvg,
    brandLight: "#3178C6",
    brandDark: "#5A9CE6",
  },
  {
    id: "php",
    name: "PHP",
    category: "build",
    group: "languages",
    svg: phpSvg,
    brandLight: "#6267A4",
    brandDark: "#989CD6",
  },
  {
    id: "sql",
    name: "SQL",
    category: "build",
    group: "languages",
    lucide: "database",
    brandLight: "#336791",
    brandDark: "#6CA0D1",
  },

  // Build — Frameworks & Libraries
  {
    id: "laravel",
    name: "Laravel",
    category: "build",
    group: "frameworks",
    svg: laravelSvg,
    brandLight: "#E0261A",
    brandDark: "#FF4D42",
  },
  {
    id: "astro",
    name: "Astro",
    category: "build",
    group: "frameworks",
    svg: astroSvg,
    brandLight: "#9934D1",
    brandDark: "#C56BF2",
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    category: "build",
    group: "frameworks",
    svg: tailwindSvg,
    brandLight: "#0284A3",
    brandDark: "#22D3EE",
  },
  {
    id: "gsap",
    name: "GSAP",
    category: "build",
    group: "frameworks",
    svg: gsapSvg,
    brandLight: "#4E8200",
    brandDark: "#88CE02",
  },

  // Build — Databases
  {
    id: "mysql",
    name: "MySQL",
    category: "build",
    group: "databases",
    svg: mysqlSvg,
    brandLight: "#33668C",
    brandDark: "#66A3CC",
  },
  {
    id: "sqlite",
    name: "SQLite",
    category: "build",
    group: "databases",
    svg: sqliteSvg,
    brandLight: "#003B57",
    brandDark: "#5FB3DE",
  },

  // Tools — Development Tools
  {
    id: "vscode",
    name: "VS Code",
    category: "tools",
    group: "devTools",
    svg: vscodeSvg,
    brandLight: "#006BB3",
    brandDark: "#38BDF8",
  },
  {
    id: "git",
    name: "Git",
    category: "tools",
    group: "devTools",
    svg: gitSvg,
    brandLight: "#DF3427",
    brandDark: "#F45C4F",
  },
  {
    id: "github",
    name: "GitHub",
    category: "tools",
    group: "devTools",
    svg: githubSvg,
    brandLight: "#181717",
    brandDark: "#F5F3EE",
  },
  {
    id: "laragon",
    name: "Laragon",
    category: "tools",
    group: "devTools",
    svg: laragonSvg,
    brandLight: "#0E83CD",
    brandDark: "#3BA9F0",
  },

  // Tools — Design & Documentation
  {
    id: "figma",
    name: "Figma",
    category: "tools",
    group: "designDocs",
    svg: figmaSvg,
    brandLight: "#E04417",
    brandDark: "#F26942",
  },
  {
    id: "drawio",
    name: "Draw.io",
    category: "tools",
    group: "designDocs",
    svg: drawioSvg,
    brandLight: "#C46C00",
    brandDark: "#F59E0B",
  },
  {
    id: "canva",
    name: "Canva",
    category: "tools",
    group: "designDocs",
    svg: canvaSvg,
    brandLight: "#0097B2",
    brandDark: "#24C6DC",
  },

  // Tools — Build & Deployment (public presentation: Vercel & Cloudflare only; Vite stays in build tooling)
  {
    id: "vercel",
    name: "Vercel",
    category: "tools",
    group: "buildDeploy",
    svg: vercelSvg,
    brandLight: "#111111",
    brandDark: "#F5F3EE",
  },
  {
    id: "cloudflare",
    name: "Cloudflare",
    category: "tools",
    group: "buildDeploy",
    svg: cloudflareSvg,
    brandLight: "#D9660A",
    brandDark: "#F38020",
  },

  // AI — AI-assisted Development
  {
    id: "antigravity",
    name: "Antigravity",
    category: "ai",
    group: "aiAssisted",
    svg: antigravitySvg,
    brandLight: "#1A73E8",
    brandDark: "#8AB4F8",
  },
  {
    id: "copilot",
    name: "GitHub Copilot",
    category: "ai",
    group: "aiAssisted",
    svg: copilotSvg,
    brandLight: "#181717",
    brandDark: "#F5F3EE",
  },

  // Exploring (includes Docker & Hermes Agent per owner direction)
  {
    id: "python",
    name: "Python",
    category: "exploring",
    group: "exploring",
    svg: pythonSvg,
    brandLight: "#3776AB",
    brandDark: "#5A9FD4",
  },
  {
    id: "ml",
    name: "Machine Learning",
    category: "exploring",
    group: "exploring",
    lucide: "network",
    brandLight: "#4A5A2F",
    brandDark: "#A7B78A",
  },
  {
    id: "ai",
    name: "Artificial Intelligence",
    category: "exploring",
    group: "exploring",
    lucide: "brain",
    brandLight: "#4A5A2F",
    brandDark: "#A7B78A",
  },
  {
    id: "docker",
    name: "Docker",
    category: "exploring",
    group: "exploring",
    svg: dockerSvg,
    brandLight: "#2468E5",
    brandDark: "#60A5FA",
  },
  {
    id: "hermes-agent",
    name: "Hermes Agent",
    category: "exploring",
    group: "exploring",
    lucide: "bot",
    brandLight: "#4A5A2F",
    brandDark: "#A7B78A",
  },
];
