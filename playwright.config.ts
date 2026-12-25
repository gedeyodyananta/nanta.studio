import { defineConfig, devices } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

function findCachedBrowser(prefix: string, relativeExec: string): string | undefined {
  const localAppData = process.env.LOCALAPPDATA;
  if (!localAppData) return undefined;
  const cacheDir = path.join(localAppData, "ms-playwright");
  if (!fs.existsSync(cacheDir)) return undefined;
  const matches = fs
    .readdirSync(cacheDir)
    .filter((name) => name.startsWith(prefix))
    .sort()
    .reverse();
  for (const dir of matches) {
    const candidate = path.join(cacheDir, dir, relativeExec);
    if (fs.existsSync(candidate)) return candidate;
  }
  return undefined;
}

const chromeFallback = findCachedBrowser("chromium-", path.join("chrome-win64", "chrome.exe"));
const webkitFallback = findCachedBrowser("webkit-", "Playwright.exe");

export default defineConfig({
  testDir: "./tests",
  testMatch: /.*\.spec\.ts/,
  fullyParallel: true,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:4321",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        launchOptions: chromeFallback ? { executablePath: chromeFallback } : undefined,
      },
    },
    {
      name: "webkit",
      use: {
        ...devices["Desktop Safari"],
        launchOptions: webkitFallback ? { executablePath: webkitFallback } : undefined,
      },
    },
  ],
  webServer: {
    command: "corepack pnpm preview --host 127.0.0.1 --port 4321",
    url: "http://127.0.0.1:4321",
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
