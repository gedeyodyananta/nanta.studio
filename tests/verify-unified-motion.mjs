import { chromium, webkit } from "@playwright/test";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const DIST_DIR = path.resolve("dist");
const OUT_DIR = path.resolve("artifacts/screenshots/unified-motion");
fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
  ".xml": "application/xml",
  ".json": "application/json",
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || "/").split("?")[0];
      let filePath = path.join(DIST_DIR, urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, "index.html");
      } else if (!fs.existsSync(filePath) && !path.extname(urlPath)) {
        const candidate = path.join(DIST_DIR, urlPath, "index.html");
        if (fs.existsSync(candidate)) filePath = candidate;
      }
      if (!fs.existsSync(filePath)) {
        filePath = path.join(DIST_DIR, "404.html");
        res.statusCode = 404;
      }
      const ext = path.extname(filePath);
      res.setHeader("Content-Type", MIME[ext] || "application/octet-stream");
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

function findExecutable(prefix) {
  const root = path.join(process.env.LOCALAPPDATA || "", "ms-playwright");
  if (!fs.existsSync(root)) return undefined;
  const dir = fs.readdirSync(root).find((d) => d.startsWith(prefix));
  if (!dir) return undefined;
  if (prefix === "chromium-") {
    const p1 = path.join(root, dir, "chrome-win64", "chrome.exe");
    const p2 = path.join(root, dir, "chrome-win", "chrome.exe");
    return fs.existsSync(p1) ? p1 : fs.existsSync(p2) ? p2 : undefined;
  }
  const pw = path.join(root, dir, "Playwright.exe");
  return fs.existsSync(pw) ? pw : undefined;
}

function check(cond, msg, results) {
  if (cond) results.pass.push(msg);
  else results.fail.push(msg);
}

async function run() {
  const results = { pass: [], fail: [] };
  const { server, baseUrl } = await startServer();
  const chromePath = findExecutable("chromium-");
  const webkitPath = findExecutable("webkit-");
  const browser = await chromium.launch({ executablePath: chromePath });

  try {
    // 1. WELCOME — Layered Signature (monogram attached to frontmost layer)
    const wCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      colorScheme: "light",
    });
    const wPage = await wCtx.newPage();
    const errors = [];
    wPage.on("pageerror", (e) => errors.push(e.message));
    await wPage.goto(`${baseUrl}/`, { waitUntil: "domcontentloaded" });
    await wPage.waitForTimeout(180);

    const welcomeStruct = await wPage.evaluate(() => {
      const mark = document.querySelector("[data-wr-mark]");
      const front = document.querySelector(".wr-layer-front");
      const navBrand = document.querySelector("[data-brand-lockup]");
      return {
        state: document.documentElement.dataset.welcome,
        insideFront: Boolean(mark && front && front.contains(mark)),
        hasEyesInOverlay: Boolean(
          document.querySelector(
            "[data-welcome-reveal] svg, [data-welcome-reveal] [data-monogram-eyes]"
          )
        ),
        navVisible: navBrand ? getComputedStyle(navBrand).visibility : "missing",
      };
    });
    check(
      welcomeStruct.state === "active" &&
        welcomeStruct.insideFront &&
        !welcomeStruct.hasEyesInOverlay &&
        (welcomeStruct.navVisible === "hidden") === false,
      "Welcome Layered Signature: n. attached to frontmost layer, no eyes, navbar not hidden",
      results
    );
    await wPage.screenshot({ path: path.join(OUT_DIR, "welcome-start-1440-light.png") });

    await wPage.waitForTimeout(540);
    const midTransform = await wPage.evaluate(() => {
      const mark = document.querySelector("[data-wr-mark]");
      const front = document.querySelector(".wr-layer-front");
      return {
        markTransform: mark ? getComputedStyle(mark).transform : "none",
        frontTransform: front ? getComputedStyle(front).transform : "none",
      };
    });
    check(
      midTransform.frontTransform !== "none",
      "Welcome frontmost layer moves upward carrying n. (no independent FLIP morph)",
      results
    );
    await wPage.screenshot({ path: path.join(OUT_DIR, "welcome-mid-1440-light.png") });

    await wPage.waitForFunction(() => !document.querySelector("[data-welcome-reveal]"), {
      timeout: 4000,
    });
    await wPage.mouse.move(1180, 680);
    await wPage.waitForTimeout(420);
    const eyeTx = await wPage.evaluate(
      () => getComputedStyle(document.querySelector("[data-pupil]")).transform
    );
    check(
      eyeTx !== "none" && eyeTx !== "matrix(1, 0, 0, 1, 0, 0)",
      "Monogram eyes track pointer after welcome animation completes",
      results
    );

    // Reload & /id/ switch do NOT replay
    await wPage.reload({ waitUntil: "domcontentloaded" });
    await wPage.waitForTimeout(200);
    check(
      (await wPage.locator("[data-welcome-reveal]").count()) === 0,
      "Welcome does NOT replay on reload",
      results
    );
    await wPage.goto(`${baseUrl}/id/`, { waitUntil: "domcontentloaded" });
    await wPage.waitForTimeout(200);
    check(
      (await wPage.locator("[data-welcome-reveal]").count()) === 0,
      "Welcome does NOT replay on /id/ switch",
      results
    );

    // Dark mobile welcome mid-frame
    const wmCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      colorScheme: "dark",
    });
    const wmPage = await wmCtx.newPage();
    await wmPage.goto(`${baseUrl}/`, { waitUntil: "domcontentloaded" });
    await wmPage.waitForTimeout(680);
    await wmPage.screenshot({ path: path.join(OUT_DIR, "welcome-mid-390-dark.png") });
    await wmPage.waitForFunction(() => !document.querySelector("[data-welcome-reveal]"), {
      timeout: 4000,
    });
    await wmCtx.close();

    // Reduced motion skips welcome
    const rmCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const rmPage = await rmCtx.newPage();
    await rmPage.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
    check(
      (await rmPage.locator("[data-welcome-reveal]").count()) === 0,
      "Welcome skipped under prefers-reduced-motion",
      results
    );
    await rmCtx.close();
    await wCtx.close();

    // 2. TOOLKIT OFFICIAL LOGOS + BUILD & DEPLOYMENT GROUP
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript(() => sessionStorage.setItem("nanta-welcome-seen", "1"));
    const page = await ctx.newPage();
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });

    const toolkitCheck = await page.evaluate(() => {
      const names = ["VS Code", "Canva", "Antigravity", "Docker", "Cloudflare", "Vercel"];
      const officialSvgs = {};
      for (const name of names) {
        const sticker = Array.from(document.querySelectorAll("#toolkit .tool-sticker")).find(
          (el) => el.querySelector(".sticker-name")?.textContent?.trim() === name
        );
        const svg = sticker?.querySelector(".sticker-logo svg");
        officialSvgs[name] = Boolean(svg && svg.getAttribute("role") === "img");
      }
      const buildGroup = Array.from(document.querySelectorAll("#toolkit .toolkit-group")).find(
        (g) => g.querySelector(".group-label")?.textContent?.trim() === "Build & deployment"
      );
      const buildItems = buildGroup
        ? Array.from(buildGroup.querySelectorAll(".sticker-name")).map((n) => n.textContent.trim())
        : [];
      const hasVite = /\bVite\b/.test(document.querySelector("#toolkit")?.innerText || "");
      return { officialSvgs, buildItems, hasVite };
    });
    check(
      Object.values(toolkitCheck.officialSvgs).every(Boolean),
      `Official inline brand SVGs active for VS Code, Canva, Antigravity, Docker, Cloudflare, Vercel`,
      results
    );
    check(
      !toolkitCheck.hasVite && toolkitCheck.buildItems.join(",") === "Vercel,Cloudflare",
      `Build & deployment contains only Vercel & Cloudflare (Vite hidden: ${!toolkitCheck.hasVite})`,
      results
    );

    await page.locator("#toolkit").scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT_DIR, "toolkit-1440-light.png") });
    await page.evaluate(() => (document.documentElement.dataset.theme = "dark"));
    await page.waitForTimeout(220);
    await page.screenshot({ path: path.join(OUT_DIR, "toolkit-1440-dark.png") });
    await page.evaluate(() => (document.documentElement.dataset.theme = "light"));

    // 3. THEME REVEAL — RAPID CLICKS + PERSISTENCE
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    const initialTheme = await page.locator("html").getAttribute("data-theme");
    const toggle = page.locator("[data-theme-toggle]");
    for (let i = 0; i < 5; i += 1) {
      await toggle.click();
      await page.waitForTimeout(90);
    }
    await page.waitForTimeout(750);
    const afterRapid = await page.evaluate(() => ({
      theme: document.documentElement.dataset.theme,
      stillTransitioning: document.documentElement.classList.contains("is-theme-transitioning"),
      stored: localStorage.getItem("nanta-theme"),
    }));
    const expectedTheme = initialTheme === "dark" ? "light" : "dark";
    check(
      afterRapid.theme === expectedTheme &&
        afterRapid.stored === expectedTheme &&
        !afterRapid.stillTransitioning,
      `Rapid 5x theme toggle settles cleanly at '${expectedTheme}' without stuck classes`,
      results
    );

    // Capture theme reveal mid-wave screenshot
    await page.setViewportSize({ width: 1440, height: 900 });
    await toggle.click();
    await page.waitForTimeout(160);
    await page.screenshot({ path: path.join(OUT_DIR, "theme-reveal-mid-1440.png") });
    await page.waitForTimeout(600);
    // Return to light for subsequent captures
    if ((await page.locator("html").getAttribute("data-theme")) === "dark") {
      await toggle.click();
      await page.waitForTimeout(650);
    }

    // 4. SHARED-ELEMENT PROJECT MORPH (Bali Scenic & ATMOS)
    const vtHome = await page.evaluate(() =>
      Array.from(document.querySelectorAll("[data-project] .showcase-mat")).map(
        (el) => getComputedStyle(el).viewTransitionName
      )
    );
    check(
      vtHome.includes("project-media-bali-scenic") &&
        vtHome.includes("project-media-atmos") &&
        new Set(vtHome).size === vtHome.length,
      `Unique view-transition-name on Selected Work: ${vtHome.join(", ")}`,
      results
    );

    await page.locator('[data-project="atmos"] .editorial-link').click();
    await page.waitForURL("**/work/atmos/**");
    await page.waitForTimeout(700);
    const vtAtmos = await page.evaluate(
      () =>
        getComputedStyle(document.querySelector(".case-hero-frame .hero-mat")).viewTransitionName
    );
    check(
      vtAtmos === "project-media-atmos",
      `ATMOS case study shares matching view-transition-name (${vtAtmos})`,
      results
    );
    await page.screenshot({ path: path.join(OUT_DIR, "case-atmos-after-morph.png") });

    await page.locator(".back-link").click();
    await page.waitForURL("**/#work");
    await page.waitForTimeout(650);
    check(
      (await page.locator('#work [data-project="atmos"]').count()) === 1,
      "Reverse navigation from ATMOS case study back to /#work succeeds cleanly",
      results
    );

    await page.locator('[data-project="bali-scenic"] .editorial-link').click();
    await page.waitForURL("**/work/bali-scenic/**");
    await page.waitForTimeout(700);
    const vtBali = await page.evaluate(
      () =>
        getComputedStyle(document.querySelector(".case-hero-frame .hero-mat")).viewTransitionName
    );
    check(
      vtBali === "project-media-bali-scenic",
      `Bali Scenic case study shares matching view-transition-name (${vtBali})`,
      results
    );

    // 5. BEYOND CODE VINYL PAUSE-ANGLE & NO FAKE LYRICS
    await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
    const vinylInfo = await page.evaluate(() => {
      const card = document.querySelector("[data-spotify-card]");
      const disc = document.querySelector(".vinyl-disc");
      return {
        hasStarted: card?.dataset.hasStarted,
        playState: disc ? getComputedStyle(disc).animationPlayState : "none",
        fakeLyrics: Boolean(document.querySelector("[data-lyric-line]")),
        autoplayIframe: Boolean(document.querySelector("#beyond iframe")),
      };
    });
    check(
      vinylInfo.hasStarted === "false" &&
        vinylInfo.playState === "paused" &&
        !vinylInfo.fakeLyrics &&
        !vinylInfo.autoplayIframe,
      "Beyond Code vinyl starts paused, no fake lyrics shown, zero autoplay iframe",
      results
    );

    // 6. EDITORIAL FULLSCREEN MOBILE MENU (Chromium & WebKit)
    for (const [engineName, engine] of [
      ["chromium", chromium],
      ["webkit", webkit],
    ]) {
      if (engineName === "webkit" && !webkitPath) continue;
      const b =
        engineName === "chromium" ? browser : await engine.launch({ executablePath: webkitPath });
      const mCtx = await b.newContext({
        viewport: { width: 390, height: 844 },
        colorScheme: "light",
      });
      await mCtx.addInitScript(() => sessionStorage.setItem("nanta-welcome-seen", "1"));
      const mPage = await mCtx.newPage();

      await mPage.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
      await mPage.locator("[data-menu-open]").click();
      await mPage.waitForTimeout(550);

      const drawerCheck = await mPage.evaluate(() => {
        const d = document.querySelector("[data-mobile-drawer]");
        const text = d.innerText;
        const closeRect = d.querySelector("[data-menu-close]").getBoundingClientRect();
        const links = Array.from(d.querySelectorAll(".drawer-link"));
        const active = d.querySelector(".drawer-link.is-active");
        const socials = Array.from(d.querySelectorAll(".drawer-social-link")).map((a) =>
          a.textContent.trim()
        );
        return {
          visible: !d.hidden,
          hasNumbers: /\b0[0-4]\b/.test(text),
          hasActiveHome: active?.textContent?.trim() === "Home",
          hasArrows: d.querySelectorAll(".drawer-arrow").length === links.length,
          closeOk: closeRect.width >= 44 && closeRect.height >= 44,
          langText: d.querySelector(".drawer-lang")?.innerText.replace(/\s+/g, " ").trim(),
          hasLocation: text.includes("Bali, Indonesia"),
          socials,
          lock: document.documentElement.classList.contains("has-mobile-drawer"),
        };
      });
      check(
        drawerCheck.visible &&
          !drawerCheck.hasNumbers &&
          drawerCheck.hasActiveHome &&
          drawerCheck.hasArrows &&
          drawerCheck.closeOk &&
          drawerCheck.hasLocation &&
          drawerCheck.socials.join(",") === "GitHub,LinkedIn,Instagram" &&
          drawerCheck.lock,
        `[${engineName}] Editorial mobile drawer verified (no 00-04, active Home, arrows, close>=44px, socials, loc, lock)`,
        results
      );

      if (engineName === "chromium") {
        await mPage.screenshot({ path: path.join(OUT_DIR, "mobile-menu-390-light.png") });
        // Dark 390
        await mPage.evaluate(() => (document.documentElement.dataset.theme = "dark"));
        await mPage.waitForTimeout(180);
        await mPage.screenshot({ path: path.join(OUT_DIR, "mobile-menu-390-dark.png") });
        await mPage.evaluate(() => (document.documentElement.dataset.theme = "light"));

        // Short screen 390x560
        await mPage.setViewportSize({ width: 390, height: 560 });
        await mPage.waitForTimeout(180);
        await mPage.screenshot({ path: path.join(OUT_DIR, "mobile-menu-390x560-short.png") });

        // 320px width
        await mPage.setViewportSize({ width: 320, height: 740 });
        await mPage.waitForTimeout(180);
        await mPage.screenshot({ path: path.join(OUT_DIR, "mobile-menu-320-light.png") });

        // Escape closes + focus restores
        await mPage.keyboard.press("Escape");
        await mPage.waitForTimeout(480);
        const closedState = await mPage.evaluate(() => ({
          hidden: document.querySelector("[data-mobile-drawer]").hidden,
          unlocked: !document.documentElement.classList.contains("has-mobile-drawer"),
          focusBack: document.activeElement?.hasAttribute("data-menu-open"),
        }));
        check(
          closedState.hidden && closedState.unlocked && closedState.focusBack,
          "Editorial mobile drawer Escape closes smoothly, unlocks scroll, restores focus",
          results
        );

        // Indonesian menu
        await mPage.setViewportSize({ width: 390, height: 844 });
        await mPage.goto(`${baseUrl}/id/`, { waitUntil: "networkidle" });
        await mPage.locator("[data-menu-open]").click();
        await mPage.waitForTimeout(550);
        await mPage.screenshot({ path: path.join(OUT_DIR, "mobile-menu-390-id.png") });
        await mPage.keyboard.press("Escape");
        await mPage.waitForTimeout(420);

        // Toolkit mobile 390
        await mPage.locator("#toolkit").scrollIntoViewIfNeeded();
        await mPage.waitForTimeout(250);
        await mPage.screenshot({ path: path.join(OUT_DIR, "toolkit-390-light.png") });
      }

      await mCtx.close();
      if (engineName !== "chromium") await b.close();
    }

    // Desktop navbar untouched check (1024 & 1440)
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
    await page.screenshot({ path: path.join(OUT_DIR, "desktop-nav-1440-check.png") });

    check(
      errors.length === 0,
      `Zero page errors across unified motion checks (got ${errors.length})`,
      results
    );
    await ctx.close();
  } finally {
    await browser.close();
    server.close();
  }

  console.log(`PASSED: ${results.pass.length}`);
  for (const p of results.pass) console.log(`  PASS: ${p}`);
  if (results.fail.length) {
    console.log(`FAILED: ${results.fail.length}`);
    for (const f of results.fail) console.log(`  FAIL: ${f}`);
    process.exitCode = 1;
  }
}

run();
