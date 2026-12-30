import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";

const WIDTHS = [320, 375, 390, 430, 768, 1024, 1440, 1920];
const ROUTES = [
  "/",
  "/id/",
  "/work/bali-scenic/",
  "/id/proyek/bali-scenic/",
  "/work/atmos/",
  "/id/proyek/atmos/",
];

test.describe("Nanta Portfolio (Hybrid Studio Integration)", () => {
  test("excludes /explore/* routes from production dist/ and includes both case studies in sitemap", async () => {
    expect(fs.existsSync(path.resolve("dist/explore"))).toBe(false);
    const sitemap = fs.readFileSync(path.resolve("dist/sitemap-0.xml"), "utf8");
    expect(sitemap).not.toContain("/explore/");
    expect(sitemap).toContain("/work/bali-scenic/");
    expect(sitemap).toContain("/id/proyek/bali-scenic/");
    expect(sitemap).toContain("/work/atmos/");
    expect(sitemap).toContain("/id/proyek/atmos/");
  });

  test("permits the built inline scripts under the Pages policy", () => {
    const headers = fs.readFileSync("public/_headers", "utf8");
    const policy = headers.match(/script-src ([^;]+)/)?.[1];
    expect(policy).not.toContain("unsafe-inline");
    for (const route of ROUTES) {
      const html = fs.readFileSync(path.join("dist", route, "index.html"), "utf8");
      for (const [, body] of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) {
        if (!body.trim()) continue;
        const hash = createHash("sha256").update(body).digest("base64");
        expect(policy, route).toContain(`'sha256-${hash}'`);
      }
    }
  });

  test("renders EN & ID routes with zero console errors, proper lang & hreflang", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    for (const route of ROUTES) {
      await page.goto(route, { waitUntil: "networkidle" });
      const expectedLang = route.startsWith("/id/") ? "id" : "en";
      await expect(page.locator("html")).toHaveAttribute("lang", expectedLang);
      await expect(page.locator("h1")).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="id"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
      await expect(page.locator("[data-monogram-eyes]")).toBeVisible();
    }

    expect(errors, `Unexpected console/page errors: ${errors.join("; ")}`).toHaveLength(0);
  });

  test("has no horizontal overflow across all target widths (EN & ID)", async ({ page }) => {
    test.setTimeout(90_000);
    for (const route of ["/", "/id/", "/work/bali-scenic/", "/work/atmos/"]) {
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(route, { waitUntil: "networkidle" });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth
        );
        expect(
          overflow,
          `Horizontal overflow on ${route} at ${width}px: ${overflow}px`
        ).toBeLessThanOrEqual(1);
      }
    }
  });

  test("persists theme toggle across reload and respects explicit URLs", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const initial = await page.locator("html").getAttribute("data-theme");
    const expected = initial === "dark" ? "light" : "dark";
    await page.locator("[data-theme-toggle]").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", expected);

    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", expected);

    await page.goto("/id/", { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("lang", "id");
    await expect(page.locator("html")).toHaveAttribute("data-theme", expected);
  });

  test("tracks pointer with monogram eyes and resets on mouseleave", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === "webkit", "Synthetic mouseleave behaves inconsistently in WebKit");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForFunction(() => !document.querySelector("[data-welcome-reveal]"));
    await page.waitForTimeout(150);
    const getPupil = () =>
      page.evaluate(() => {
        const el = document.querySelector("[data-pupil]");
        return el ? getComputedStyle(el).transform : "none";
      });
    await page.mouse.move(1180, 720);
    await page.waitForTimeout(450);
    const looking = await getPupil();
    expect(looking).not.toBe("none");
    expect(looking).not.toBe("matrix(1, 0, 0, 1, 0, 0)");

    await page.evaluate(() =>
      document.documentElement.dispatchEvent(new MouseEvent("mouseleave", { bubbles: false }))
    );
    await page.waitForTimeout(450);
    const reset = await getPupil();
    expect(reset === "none" || reset === "matrix(1, 0, 0, 1, 0, 0)").toBe(true);
  });

  test("animates marquee, pauses on draggable interaction without toggle button, and starts paused under reduced motion", async ({
    page,
    browser,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator("[data-marquee-toggle]")).toHaveCount(0);

    const getTx = () =>
      page.evaluate(() => {
        const el = document.querySelector(".marquee-track");
        return el ? getComputedStyle(el).transform : "none";
      });
    const tx1 = await getTx();
    await page.waitForTimeout(550);
    const tx2 = await getTx();
    expect(tx1).not.toBe(tx2);

    const print = page.locator(".print-work");
    const box = (await print.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page.locator("[data-marquee]")).toHaveAttribute("data-paused", "true");
    await page.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    );
    const p1 = await getTx();
    await page.waitForTimeout(500);
    const p2 = await getTx();
    expect(p1).toBe(p2);

    await page.mouse.move(10, 10);
    await expect(page.locator("[data-marquee]")).toHaveAttribute("data-paused", "false");

    const rmCtx = await browser.newContext({ reducedMotion: "reduce" });
    const rmPage = await rmCtx.newPage();
    await rmPage.goto("/", { waitUntil: "networkidle" });
    await expect(rmPage.locator("[data-marquee]")).toHaveAttribute("data-paused", "true");
    await rmCtx.close();
  });

  test("lets the mobile Hero scroll fully before Work overlaps it", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/id/", { waitUntil: "networkidle" });
    const hero = page.locator("[data-hero-stage]");
    await expect(hero).toHaveCSS("position", "sticky");
    const nature = hero.locator(".hero-photo-nature");
    await expect(nature).toBeVisible();
    await expect
      .poll(() => nature.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);

    const sheet = page.locator("[data-work-sheet]");
    const start = await sheet.evaluate(
      (el) => el.getBoundingClientRect().top + scrollY - innerHeight
    );
    expect(start).toBeGreaterThan(0);
    for (const distance of [0, 340, 140]) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), start + distance);
      const bottom = await hero.evaluate((el) => el.getBoundingClientRect().bottom);
      const edge = await sheet.evaluate((el) => el.getBoundingClientRect().top);
      expect(Math.abs(bottom - 844)).toBeLessThan(2);
      expect(Math.abs(bottom - edge - distance)).toBeLessThan(2);
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(hero).toHaveCSS("position", "relative");
  });

  test("moves the Hero work print across the desk without covering the identity", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });
    const print = page.locator(".print-work");
    await print.focus();
    for (let i = 0; i < 10; i++) await page.keyboard.press("Shift+ArrowUp");
    for (let i = 0; i < 18; i++) await page.keyboard.press("Shift+ArrowLeft");
    const name = (await page.locator(".name-lockup").boundingBox())!;
    expect((await print.boundingBox())!.x).toBeLessThan(name.x + name.width / 2);
    for (let i = 0; i < 12; i++) await page.keyboard.press("Shift+ArrowDown");
    const stopped = (await print.boundingBox())!;
    expect(stopped.y + stopped.height).toBeLessThan(name.y);
  });

  test("drags hero print, lifts z-index, and resets via Tidy desk", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForFunction(() => !document.querySelector("[data-welcome-reveal]"));
    await page.waitForTimeout(150);
    await page.waitForFunction(() => {
      const el = document.querySelector(".print-work");
      return el && getComputedStyle(el).opacity === "1";
    });
    await page.waitForTimeout(300);
    const card = page.locator(".print-work");
    const before = await card.boundingBox();
    expect(before).not.toBeNull();
    const zBefore = await page.evaluate(() =>
      Number(getComputedStyle(document.querySelector(".layer-work")!).zIndex)
    );

    await page.mouse.move(before!.x + before!.width / 2, before!.y + before!.height / 2);
    await page.mouse.down();
    await page.mouse.move(
      before!.x + before!.width / 2 - 110,
      before!.y + before!.height / 2 - 60,
      {
        steps: 12,
      }
    );
    await page.waitForTimeout(80);
    await page.mouse.up();
    await page.waitForTimeout(300);

    const after = await card.boundingBox();
    const zAfter = await page.evaluate(() =>
      Number(getComputedStyle(document.querySelector(".layer-work")!).zIndex)
    );
    expect(Math.abs(after!.x - before!.x)).toBeGreaterThan(20);
    expect(zAfter).toBeGreaterThan(zBefore);
    const tidy = page.locator("[data-sticker-reset]");
    await expect(tidy).toBeVisible();
    await tidy.click();
    await expect(tidy).toBeHidden();
  });

  test("features only Bali Scenic and ATMOS with More on GitHub link", async ({ page }) => {
    for (const route of ["/", "/id/"]) {
      await page.goto(route, { waitUntil: "networkidle" });
      await expect(page.locator("#work [data-project]")).toHaveCount(2);
      await expect(page.locator('#work [data-project="bali-scenic"]')).toBeVisible();
      await expect(page.locator('#work [data-project="atmos"]')).toBeVisible();

      const bodyText = await page.locator("main").innerText();
      expect(bodyText.toLowerCase()).not.toContain("linkvault");
      expect(bodyText.toLowerCase()).not.toContain("ukmcc");

      const moreLink = page.locator("#work .more-github-link");
      await expect(moreLink).toHaveAttribute(
        "href",
        "https://github.com/gedeyodyananta?tab=repositories"
      );
      await expect(moreLink).toContainText(
        route === "/id/" ? "Lainnya di GitHub" : "More on GitHub"
      );
    }

    // Verify ATMOS live demo and GitHub repo links on homepage
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(
      page.locator('[data-project="atmos"] a[href="https://atmos-weather-azure.vercel.app"]')
    ).toBeVisible();
    await expect(
      page.locator(
        '[data-project="atmos"] a[href="https://github.com/gedeyodyananta/atmos-weather"]'
      )
    ).toBeVisible();
  });

  test("switches Bali Scenic desktop/mobile preview and operates photo lightbox", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    // Switch Desktop -> Mobile via click & back via ArrowLeft
    const desktopTab = page.locator("#bali-scenic-preview-desktop");
    const mobileTab = page.locator("#bali-scenic-preview-mobile");
    await mobileTab.click();
    await expect(mobileTab).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#bali-scenic-panel-mobile")).toBeVisible();
    await page.keyboard.press("ArrowLeft");
    await expect(desktopTab).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#bali-scenic-panel-desktop")).toBeVisible();

    // Open accessible lightbox: subtle desktop arrows exist (reveal on hover/focus), drag & keyboard work
    const trigger = page.locator("#bali-scenic-panel-desktop [data-lightbox-trigger]");
    await trigger.click();
    const dialog = page.locator("[data-photo-lightbox]");
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("[data-lb-prev]")).toBeAttached();
    await expect(dialog.locator("[data-lb-next]")).toBeAttached();
    await expect(dialog.locator("[data-lb-hint]")).toBeVisible();
    await expect(page.locator("[data-lb-counter]")).toContainText("1 / 4");

    // Hover reveals arrows on desktop
    const stageBox = (await dialog.locator(".lb-stage").boundingBox())!;
    await page.mouse.move(stageBox.x + stageBox.width / 2, stageBox.y + stageBox.height / 2);
    await expect(dialog.locator("[data-lb-next]")).toHaveCSS("opacity", /0\.9|1/);

    // Mouse drag left -> next slide
    const figBox = (await dialog.locator("[data-lb-figure]").boundingBox())!;
    const midY = figBox.y + figBox.height / 2;
    await page.mouse.move(figBox.x + figBox.width * 0.65, midY);
    await page.mouse.down();
    await page.mouse.move(figBox.x + figBox.width * 0.25, midY, { steps: 6 });
    await page.mouse.up();
    await expect(page.locator("[data-lb-counter]")).toContainText("2 / 4");

    // Clicking next arrow also works on desktop
    await dialog.locator("[data-lb-next]").click();
    await expect(page.locator("[data-lb-counter]")).toContainText("3 / 4");

    await page.keyboard.press("ArrowRight");
    await expect(page.locator("[data-lb-counter]")).toContainText("4 / 4");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();

    // ATMOS mobile triptych renders 3 independent mobile screenshots
    await page.locator("#atmos-preview-mobile").click();
    await expect(page.locator("#atmos-panel-mobile")).toBeVisible();
    await expect(page.locator("#atmos-panel-mobile [data-lightbox-trigger]")).toHaveCount(3);
    await expect(page.locator("#bali-scenic-panel-desktop")).toBeVisible();

    // About image trail is completely removed
    await expect(page.locator("#about[data-image-trail-root]")).toHaveCount(0);
    await expect(page.locator("#about .trail-layer")).toHaveCount(0);
    // Both Bali Scenic and ATMOS render real responsive screenshots
    await expect(page.locator("#bali-scenic-panel-desktop img.real-preview-img")).toBeVisible();
    await page.locator("#atmos-preview-desktop").click();
    await expect(page.locator("#atmos-panel-desktop img.real-preview-img")).toBeVisible();
    // No autoplay audio elements anywhere
    await expect(page.locator("audio[autoplay]")).toHaveCount(0);
  });

  test("matches project crops and places touch notes below the selected row", async ({
    browser,
  }) => {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      reducedMotion: "reduce",
    });
    try {
      await page.goto("/id/", { waitUntil: "networkidle" });
      const frames = [];
      for (const project of ["bali-scenic", "atmos"]) {
        const desktop = page.locator("#" + project + "-panel-desktop");
        const dims = await desktop.evaluate((e) => [e.clientWidth, e.clientHeight]);
        await page.locator("#" + project + "-preview-mobile").tap();
        const panel = page.locator("#" + project + "-panel-mobile");
        expect(await panel.evaluate((e) => [e.clientWidth, e.clientHeight])).toEqual(dims);
        const shots = panel.locator("img");
        await expect(shots).toHaveCount(3);
        frames.push(
          await shots.evaluateAll((images) => images.map((i) => [i.clientWidth, i.clientHeight]))
        );
        await panel.locator("button").nth(1).tap();
        const photo = page.locator("[data-lb-img]");
        await expect(photo).toHaveCSS("object-fit", "cover");
        await expect(photo).toHaveCSS(
          "object-position",
          await shots.nth(1).evaluate((i) => getComputedStyle(i).objectPosition)
        );
        expect(await photo.evaluate((i) => i.clientWidth / i.clientHeight)).toBeCloseTo(
          780 / 1800,
          2
        );
        await page.locator("[data-lb-prev]").tap();
        await expect(page.locator("[data-lb-counter]")).toContainText("2 / 4");
        await page.locator("[data-lb-close]").tap();
      }
      expect(frames[0]).toEqual(frames[1]);
      for (const id of ["astro", "mysql", "copilot"]) {
        const tool = page.locator('[data-tool="' + id + '"]');
        await tool.tap();
        const note = page.locator('[data-note="' + id + '"]');
        await expect(note).toBeInViewport({ ratio: 0.95 });
        const box = await tool.boundingBox();
        const gap = (await note.boundingBox())!.y - box!.y - box!.height;
        expect(gap).toBeGreaterThanOrEqual(0);
        expect(gap).toBeLessThan(40);
      }
    } finally {
      await page.close();
    }
  });

  test("opens Case Study galleries inside lightbox and steps through slots", async ({ page }) => {
    for (const [route, expected] of [
      ["/work/bali-scenic/", "1 / 8"],
      ["/work/atmos/", "1 / 7"],
    ] as const) {
      await page.goto(route, { waitUntil: "networkidle" });
      await page.locator(".gallery-card.slot-0 [data-lightbox-trigger]").click();
      await expect(page.locator("[data-lb-counter]")).toContainText(expected);
      await page.keyboard.press("ArrowRight");
      await expect(page.locator("[data-lb-counter]")).toContainText(expected.replace("1 /", "2 /"));
      await page.keyboard.press("Escape");
      await expect(page.locator("[data-photo-lightbox]")).toBeHidden();
    }
  });

  test("moves draggable hero items via keyboard arrows and resets with Home", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForFunction(() => !document.querySelector("[data-welcome-reveal]"));
    await page.waitForTimeout(150);
    await page.waitForFunction(() => {
      const el = document.querySelector(".canvas-note");
      return el && getComputedStyle(el).opacity === "1";
    });
    await page.waitForTimeout(250);

    // All 6 draggable items must be keyboard-focusable with role description
    const count = await page.locator("[data-free-drag][tabindex='0']").count();
    expect(count).toBe(6);

    const note = page.locator(".canvas-note");
    const before = await note.boundingBox();
    expect(before).not.toBeNull();
    await note.focus();
    await page.keyboard.press("Shift+ArrowLeft");
    await page.keyboard.press("Shift+ArrowDown");
    const afterMove = await note.boundingBox();
    expect(afterMove!.x).toBeLessThan(before!.x - 20);
    expect(afterMove!.y).toBeGreaterThan(before!.y + 20);

    // Drag hint fades out and Tidy desk appears
    await expect(page.locator("[data-drag-hint]")).toHaveClass(/is-dismissed/);
    await expect(page.locator("[data-sticker-reset]")).toBeVisible();

    // Home resets focused item back to origin
    await page.keyboard.press("Home");
    await page.waitForTimeout(450);
    const afterReset = await note.boundingBox();
    expect(Math.abs(afterReset!.x - before!.x)).toBeLessThanOrEqual(4);
    expect(Math.abs(afterReset!.y - before!.y)).toBeLessThanOrEqual(4);
  });

  test("keeps mobile tap targets >=44px, skip-link hidden off-focus, and chapter tabs stable", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });

    // Skip link invisible by default, visible on focus
    const skipOpacity = await page.evaluate(
      () => getComputedStyle(document.querySelector(".skip-link")!).opacity
    );
    expect(skipOpacity).toBe("0");

    // Check key mobile tap targets
    const smallTargets = await page.evaluate(() => {
      const bad: string[] = [];
      document
        .querySelectorAll("header .lang-btn, [role='tab'], [data-theme-toggle], [data-menu-open]")
        .forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) return;
          if (r.width < 43.5 || r.height < 43.5) {
            bad.push(
              `${el.textContent?.trim() || el.getAttribute("aria-label")} (${Math.round(r.width)}x${Math.round(r.height)})`
            );
          }
        });
      return bad;
    });
    expect(smallTargets, `Sub-44px tap targets: ${smallTargets.join(", ")}`).toHaveLength(0);

    // Case study mobile metadata last item spans both columns (no orphan cell)
    await page.goto("/work/bali-scenic/", { waitUntil: "networkidle" });
    const lastSpan = await page.evaluate(
      () => getComputedStyle(document.querySelector(".case-meta-item:last-child")!).gridColumnStart
    );
    expect(lastSpan).toContain("span 2");

    // Desktop #beyond height stays compact with the Interactive Desk 2.5D subsection
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForFunction(() => !document.querySelector("[data-welcome-reveal]"));
    await page.waitForTimeout(150);
    const beyondH = await page.evaluate(
      () => document.getElementById("beyond")!.getBoundingClientRect().height
    );
    expect(beyondH).toBeLessThan(1750);

    // My Setup renders exactly 5 interactive items with no affiliate links/disclosure when URLs are unset
    const setupRows = page.locator("#beyond .setup-row");
    await expect(setupRows).toHaveCount(5);
    await expect(page.locator("#beyond .setup-subsection a")).toHaveCount(0);
    await expect(page.locator("#beyond .setup-disclosure")).toHaveCount(0);
  });

  test("switches chapter tabs via click and keyboard arrows", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const firstTab = page.locator("#bali-scenic-tab-overview");
    await firstTab.click();
    await expect(firstTab).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#bali-scenic-tab-features")).toHaveAttribute(
      "aria-selected",
      "true"
    );
    await expect(page.locator("#bali-scenic-panel-features")).toBeVisible();
    await page.locator("#bali-scenic-tab-stack").click();
    await expect(page.locator("#bali-scenic-panel-stack")).toContainText("Midtrans Sandbox");

    // ATMOS tabs operate independently
    await page.locator("#atmos-tab-haze").click();
    await expect(page.locator("#atmos-panel-haze")).toContainText("Palangkaraya");
    await expect(page.locator("#bali-scenic-panel-stack")).toBeVisible();
  });

  test("filters Toolkit workbench, keeps Docker/Hermes under Exploring, and renders LinkedIn/email", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    // Navbar includes Toolkit link
    await expect(page.locator('header .desktop-nav a[href$="#toolkit"]')).toBeVisible();

    // Toolkit tabs filter cleanly + keyboard arrows work
    const exploringTab = page.locator("#toolkit-tab-exploring");
    await exploringTab.click();
    await expect(exploringTab).toHaveAttribute("aria-selected", "true");
    const exploringGroup = page.locator('[data-toolkit-group][data-category="exploring"]');
    await expect(exploringGroup).toBeVisible();
    await expect(exploringGroup).toContainText("Docker");
    await expect(exploringGroup).toContainText("Hermes Agent");
    await expect(exploringGroup).toContainText("Python");
    await expect(page.locator('[data-toolkit-group][data-category="build"]').first()).toBeHidden();

    // Keyboard ArrowRight wraps from Exploring back to All
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#toolkit-tab-all")).toHaveAttribute("aria-selected", "true");

    // Journey milestones: exact degree, Semester 3, both CV internships, UKM & CHAT with real dates & certificates
    const journey = page.locator("#about .journey-list");
    await expect(journey).toContainText(
      "Applied Bachelor's Degree in Software Engineering Technology"
    );
    await expect(journey).toContainText("Semester 3");
    await expect(journey).toContainText("Alpha Creative");
    await expect(journey).toContainText("Junior Computer");
    await expect(journey).toContainText("UKM Computer Club");
    await expect(journey).toContainText("2025 - 2026");
    await expect(journey).toContainText("1 October 2026");
    await expect(journey).toContainText("CHAT");
    await expect(journey).toContainText("November 2026");
    await expect(journey).toContainText("19 November 2026");
    await expect(journey.locator(".journey-period", { hasText: "—" })).toHaveCount(0);
    await expect(journey.locator(".journey-cert-btn")).toHaveCount(2);
    await expect(journey).not.toContainText("Working toward AI Engineering");
    const about = page.locator("#about .about-copy");
    await expect(about).toContainText("UKM Computer Club");
    await expect(about).toContainText("Bali Scenic");
    await expect(about).toContainText("CHAT");
    await expect(about).toContainText("ATMOS");
    await expect(about).toContainText("exploring machine learning and AI");
    await expect(about).not.toContainText("AI Engineer");
    await expect(page.locator("#home")).toContainText("Explore Bali. Book nature trips.");
    await expect(page.locator("#work")).toContainText("University team project");

    // Single Resume action (EN: "View Resume", no Download button or "Résumé")
    const resumeLink = page.locator('#about a[href="/cv/CV_Nanta_EN.pdf"]');
    await expect(resumeLink).toHaveCount(1);
    await expect(resumeLink).toHaveText("View Resume");
    await expect(resumeLink).toHaveAttribute("target", "_blank");
    await expect(page.locator("#about .credentials-block")).toHaveCount(0);

    // Toolkit hides Testing, PHPUnit, Vitest, Playwright, and Vite; shows Vercel & Cloudflare in Build & deployment
    const toolkitText = await page.locator("#toolkit").innerText();
    expect(toolkitText).not.toMatch(/\b(PHPUnit|Vitest|Playwright|Testing|Vite)\b/i);
    const tools = page.locator("#toolkit [data-tool]");
    await expect(tools).toHaveCount(18);
    await expect(page.locator('[data-category="tools"] .specimen-name')).toHaveText([
      "VS Code",
      "Git",
      "GitHub",
      "Laragon",
      "Figma",
      "Vercel",
      "Cloudflare",
    ]);
    await page.locator('[data-tool="gsap"]').hover();
    await expect(page.locator('[data-note="gsap"]')).toBeVisible();
    await page.keyboard.press("Tab");
    await page.locator('[data-tool="mysql"]').press("Enter");
    await expect(page.locator('[data-tool="mysql"]')).toBeFocused();
    await expect(page.locator('[data-note="mysql"]')).toBeVisible();
    await expect(page.locator('[data-note="mysql"]')).toContainText("relational database");
    await expect(page.locator("#tool-note a, #tool-note .note-eyebrow")).toHaveCount(0);
    await expect(page.locator("#tool-note")).not.toContainText(/Bali Scenic|ATMOS|Nanta Studio/);

    // Beyond Code vinyl displays Raindance by Dave & Tems with direct Spotify iFrame API trigger
    await expect(page.locator("#beyond")).toContainText("Raindance");
    await expect(page.locator("#beyond")).toContainText("Dave & Tems");
    await expect(page.locator("#beyond [data-spotify-toggle]")).toBeVisible();
    await expect(page.locator("#beyond [data-spotify-toggle]")).toContainText("Play");
    await expect(page.locator("#beyond iframe")).toHaveCount(0);

    // Minimal footer has n., Gede Yodyananta, copyright year, last updated, and Back to top
    const footer = page.locator("footer");
    await expect(footer).toContainText("n.");
    await expect(footer).toContainText("Gede Yodyananta");
    await expect(footer).toContainText(String(new Date().getFullYear()));
    await expect(footer).toContainText("Updated");
    await expect(footer.locator("[data-back-to-top]")).toBeVisible();

    // Subtle n. logo easter egg works at top of homepage without reloading
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator("[data-brand-lockup]").click();
    await expect(page.locator("[data-brand-toast]")).toBeVisible();
    await expect(page.locator("[data-brand-toast]")).toContainText("Hi from Bali!");

    // No em dashes, en dashes, or "Résumé" in rendered main copy
    const mainTextEn = await page.locator("main").innerText();
    expect(mainTextEn).not.toMatch(/[—–]/);
    expect(mainTextEn).not.toContain("Résumé");

    // Contact displays updated LinkedIn, Spotify profile, and copyable public email
    await expect(
      page.locator('#contact a[href="https://www.linkedin.com/in/gedeyodyananta"]')
    ).toBeVisible();
    await expect(
      page.locator('#contact a[href="https://open.spotify.com/user/31wndz4iatn2rm7euvxgncpbiyo4"]')
    ).toBeVisible();
    await expect(
      page.locator('#contact [data-copy-email="gedeyodyananta14@gmail.com"]')
    ).toBeVisible();

    // Indonesian route swaps CV action ("Lihat CV") & degree wording and stays free of em/en dashes
    await page.goto("/id/", { waitUntil: "networkidle" });
    const cvLink = page.locator('#about a[href="/cv/CV_Nanta_ID.pdf"]');
    await expect(cvLink).toHaveCount(1);
    await expect(cvLink).toHaveText("Lihat CV");
    await expect(page.locator("#about .journey-list")).toContainText(
      "Sarjana Terapan Teknologi Rekayasa Perangkat Lunak"
    );
    await expect(page.locator("#home")).toContainText("Jelajahi dan pesan wisata alam Bali.");
    await expect(page.locator("#about .about-copy")).toContainText("program CHAT");
    await page.locator('[data-tool="laravel"]').click();
    await expect(page.locator('[data-note="laravel"]')).toBeVisible();
    await expect(page.locator('[data-note="laravel"]')).toContainText("Framework PHP");
    const mainTextId = await page.locator("main").innerText();
    expect(mainTextId).not.toMatch(/[—–]/);

    // Branded 404 page renders cleanly with bilingual links
    await page.goto("/tidak-ada/", { waitUntil: "networkidle" });
    await expect(page.locator("h1")).toContainText("404");
    await expect(page.locator('main a[href="/"]')).toBeVisible();
    await expect(page.locator('main a[href="/id/"]')).toBeVisible();
  });

  test("links the public Bali Scenic project and resets device details", async ({ page }) => {
    const repo = 'a[href="https://github.com/gedeyodyananta/baliscenic-pbl-3a2"]';
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const lang of ["en", "id"]) {
      await page.goto(lang === "en" ? "/" : "/id/", { waitUntil: "networkidle" });
      await expect(page.locator('[data-project="bali-scenic"] ' + repo)).toBeVisible();
      const mouse = page.locator('[data-setup-trigger="mouse"]');
      await mouse.click();
      const detail = page.locator('[data-setup-detail="mouse"]');
      await expect(detail).toBeVisible();
      await expect(detail).toContainText("Rexus TP10");
      await expect(page.locator("[data-setup-detail] a")).toHaveCount(0);
      await detail.locator("[data-setup-reset]").click();
      await expect(page.locator("[data-setup-idle]")).toBeVisible();
      await expect(mouse).toHaveAttribute("aria-pressed", "false");
      await page.goto(lang === "en" ? "/work/bali-scenic/" : "/id/proyek/bali-scenic/");
      await expect(page.locator("main " + repo)).toBeVisible();
      await expect(page.locator("main")).toContainText("PBL");
    }
  });

  test("opens and closes mobile drawer with Escape", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });
    const openBtn = page.locator("[data-menu-open]");
    const drawer = page.locator("[data-mobile-drawer]");
    await expect(page.locator("header .lang-switch")).toBeHidden();
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(page.locator("header .lang-switch [data-lang-link]")).toHaveText(["ID", "EN"]);
    await page.setViewportSize({ width: 390, height: 844 });
    const theme = await page.locator("html").getAttribute("data-theme");
    await page.locator("[data-theme-toggle]").click();
    await expect(page.locator("html")).toHaveAttribute(
      "data-theme",
      theme === "dark" ? "light" : "dark"
    );
    await expect(drawer).toBeHidden();
    await openBtn.click();
    await expect(drawer).toBeVisible();
    await expect(drawer.locator('.drawer-top [data-lang-link="id"]')).toBeVisible();
    await expect(drawer.locator(".lang-switch.is-drawer [data-lang-link]")).toHaveText([
      "ID",
      "EN",
    ]);
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(openBtn).toBeFocused();
    await openBtn.click();
    await drawer.locator('[data-lang-link="id"]').click();
    await expect(page.locator("html")).toHaveAttribute("lang", "id");
  });

  test("preserves active section hash across language switch", async ({ page }) => {
    await page.goto("/#about", { waitUntil: "networkidle" });
    const idLink = page.locator('header [data-lang-link="id"]').first();
    await expect(idLink).toHaveAttribute("href", "/id/#about");
  });

  test("keeps core content readable without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("h1")).toContainText("Nanta");
    await expect(page.locator("#work")).toBeVisible();
    await expect(page.locator("#about")).toBeVisible();
    await expect(page.locator("#contact")).toBeVisible();
    await context.close();
  });

  test("passes axe-core WCAG AA checks in light and dark themes", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await page.goto("/", { waitUntil: "networkidle" });
      await page.waitForFunction(() => {
        const els = Array.from(document.querySelectorAll("[data-hero-enter]"));
        return els.length > 0 && els.every((el) => getComputedStyle(el).opacity === "1");
      });
      await page.evaluate((th) => {
        document.documentElement.dataset.theme = th;
      }, theme);
      await page.waitForTimeout(250);

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
        .analyze();

      expect(
        results.violations,
        `axe violations (${theme}): ${results.violations.map((v) => `${v.id}: ${v.help}`).join(" | ")}`
      ).toHaveLength(0);
    }
  });
});
