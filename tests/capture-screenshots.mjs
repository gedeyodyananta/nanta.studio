import { chromium } from "@playwright/test";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const DIST_DIR = path.resolve("dist");
const OUT_DIR = path.resolve("artifacts/screenshots/site");
fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".json": "application/json",
  ".xml": "application/xml",
};

function findCachedChrome() {
  const localAppData = process.env.LOCALAPPDATA;
  if (!localAppData) return undefined;
  const cacheDir = path.join(localAppData, "ms-playwright");
  if (!fs.existsSync(cacheDir)) return undefined;
  const matches = fs
    .readdirSync(cacheDir)
    .filter((name) => name.startsWith("chromium-"))
    .sort()
    .reverse();
  for (const dir of matches) {
    const candidate = path.join(cacheDir, dir, "chrome-win64", "chrome.exe");
    if (fs.existsSync(candidate)) return candidate;
  }
  return undefined;
}

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || "/", "http://127.0.0.1");
      const safePath = path
        .normalize(decodeURIComponent(reqUrl.pathname))
        .replace(/^(\.\.[/\\])+/, "");
      let filePath = path.join(DIST_DIR, safePath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, "index.html");
      } else if (!fs.existsSync(filePath) && fs.existsSync(path.join(filePath, "index.html"))) {
        filePath = path.join(filePath, "index.html");
      }
      if (!fs.existsSync(filePath)) {
        filePath = path.join(DIST_DIR, "404.html");
        res.statusCode = 404;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.setHeader("Content-Type", MIME[ext] || "application/octet-stream");
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function scrollSweep(page, step = 480) {
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= height; y += step) {
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(160);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(450);
}

const { server, baseUrl } = await startStaticServer();

try {
  const executablePath = findCachedChrome();
  const browser = await chromium.launch(executablePath ? { executablePath } : undefined);

  // Desktop EN Light
  const enLight = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    colorScheme: "light",
  });
  const p = await enLight.newPage();
  await p.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await p.mouse.move(1050, 520);
  await p.waitForTimeout(1050);
  await p.screenshot({ path: path.join(OUT_DIR, "en-light-desktop-hero.png") });
  await scrollSweep(p);
  await p.screenshot({ path: path.join(OUT_DIR, "en-light-desktop-full.png"), fullPage: true });

  // Case study EN Light
  await p.goto(`${baseUrl}/work/bali-scenic/`, { waitUntil: "networkidle" });
  await p.waitForTimeout(900);
  await scrollSweep(p);
  await p.screenshot({ path: path.join(OUT_DIR, "case-study-en-light-full.png"), fullPage: true });
  await enLight.close();

  // Desktop ID Dark
  const idDark = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    colorScheme: "dark",
  });
  const dp = await idDark.newPage();
  await dp.goto(`${baseUrl}/id/`, { waitUntil: "networkidle" });
  await dp.mouse.move(1080, 500);
  await dp.waitForTimeout(1050);
  await dp.screenshot({ path: path.join(OUT_DIR, "id-dark-desktop-hero.png") });
  await scrollSweep(dp);
  await dp.screenshot({ path: path.join(OUT_DIR, "id-dark-desktop-full.png"), fullPage: true });
  await idDark.close();

  // Tablet 768x1024 EN Light
  const tabCtx = await browser.newContext({
    viewport: { width: 768, height: 1024 },
    colorScheme: "light",
  });
  const tp = await tabCtx.newPage();
  await tp.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await tp.waitForTimeout(900);
  await tp.screenshot({ path: path.join(OUT_DIR, "en-light-tablet-hero.png") });
  await tabCtx.close();

  // Mobile 390x844 EN Light
  const mobCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    colorScheme: "light",
    isMobile: true,
    hasTouch: true,
  });
  const mp = await mobCtx.newPage();
  await mp.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await mp.waitForTimeout(1000);
  await mp.screenshot({ path: path.join(OUT_DIR, "en-light-mobile-hero.png") });
  await scrollSweep(mp, 420);
  await mp.screenshot({ path: path.join(OUT_DIR, "en-light-mobile-full.png"), fullPage: true });
  await mobCtx.close();

  await browser.close();
  console.log(`Site screenshots saved to ${OUT_DIR}`);
} finally {
  server.close();
}
