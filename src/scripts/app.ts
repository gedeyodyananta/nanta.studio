import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { SplitText } from "gsap/SplitText";
import { getSemesterNumber } from "../data/academic";

gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin, SplitText);

const THEME_KEY = "nanta-theme";
const WELCOME_SEEN_KEY = "nanta-welcome-seen";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

let clockTimer: number | null = null;
let blinkTimer: number | null = null;
let welcomeSafetyTimer: number | null = null;
let themeFallbackTimer: number | null = null;
let welcomeTl: gsap.core.Timeline | null = null;
let drawerTl: gsap.core.Timeline | null = null;
let activeThemeTransition: ViewTransition | null = null;
let activeThemeAnim: Animation | null = null;
let activeCtx: gsap.Context | null = null;
let activeDraggables: Draggable[] = [];
let activeSplits: SplitText[] = [];
let activeCleanupFns: Array<() => void> = [];
let topZ = 20;

function prefersReducedMotion(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getStoredTheme(): "light" | "dark" | null {
  try {
    const val = localStorage.getItem(THEME_KEY);
    return val === "light" || val === "dark" ? val : null;
  } catch {
    return null;
  }
}

function setStoredTheme(theme: "light" | "dark"): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage access errors (private browsing / restricted storage)
  }
}

function updateThemeButtonLabel(): void {
  const header = document.querySelector<HTMLElement>("[data-site-header]");
  const btn = document.querySelector<HTMLButtonElement>("[data-theme-toggle]");
  if (!header || !btn) return;
  const isDark = document.documentElement.dataset.theme === "dark";
  const nextLabel = isDark ? header.dataset.labelToLight : header.dataset.labelToDark;
  if (nextLabel) {
    btn.setAttribute("aria-label", nextLabel);
    btn.setAttribute("title", nextLabel);
  }
  btn.setAttribute("aria-pressed", String(isDark));
}

function applyTheme(theme: "light" | "dark"): void {
  document.documentElement.dataset.theme = theme;
  updateThemeButtonLabel();
}

function setupThemeToggle(): void {
  updateThemeButtonLabel();
  const btn = document.querySelector<HTMLButtonElement>("[data-theme-toggle]");
  if (!btn) return;

  const clearThemeClasses = () => {
    document.documentElement.classList.remove("is-theme-transitioning");
    activeThemeAnim = null;
  };

  const onClick = () => {
    const root = document.documentElement;
    const current = root.dataset.theme === "dark" ? "dark" : "light";
    const next = current === "dark" ? "light" : "dark";
    setStoredTheme(next);
    window.dispatchEvent(new CustomEvent("nanta:theme-switch", { detail: { theme: next } }));

    // Abort any in-flight transition cleanly so rapid repeated clicks stay responsive
    if (activeThemeAnim) {
      activeThemeAnim.cancel();
      activeThemeAnim = null;
    }
    if (activeThemeTransition) {
      try {
        activeThemeTransition.skipTransition?.();
      } catch {
        // Ignore already-finished transitions
      }
      activeThemeTransition = null;
    }

    const canTransition =
      typeof document.startViewTransition === "function" && !prefersReducedMotion();

    if (!canTransition) {
      if (themeFallbackTimer !== null) window.clearTimeout(themeFallbackTimer);
      root.classList.add("is-theme-fallback");
      applyTheme(next);
      themeFallbackTimer = window.setTimeout(() => {
        root.classList.remove("is-theme-fallback");
        themeFallbackTimer = null;
      }, 520);
      return;
    }

    // Always originate from the actual visual center of the toggle control
    const rect = btn.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    root.classList.add("is-theme-transitioning");

    const transition = document.startViewTransition(() => {
      applyTheme(next);
    });
    activeThemeTransition = transition;

    transition.ready
      .then(() => {
        if (activeThemeTransition !== transition) return;
        const anim = root.animate(
          {
            clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${maxRadius}px at ${x}px ${y}px)`],
          },
          {
            duration: 520,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
        activeThemeAnim = anim;
        anim.onfinish = () => {
          if (activeThemeAnim === anim) activeThemeAnim = null;
        };
        anim.oncancel = () => {
          if (activeThemeAnim === anim) activeThemeAnim = null;
        };
      })
      .catch(() => {
        // Theme already applied inside callback
      });

    transition.finished
      .catch(() => {
        // Ignore skipped transition rejections
      })
      .finally(() => {
        if (activeThemeTransition === transition) {
          activeThemeTransition = null;
          clearThemeClasses();
        }
      });
  };

  btn.addEventListener("click", onClick);
  activeCleanupFns.push(() => {
    btn.removeEventListener("click", onClick);
    if (themeFallbackTimer !== null) {
      window.clearTimeout(themeFallbackTimer);
      themeFallbackTimer = null;
      document.documentElement.classList.remove("is-theme-fallback");
    }
    if (activeThemeAnim) {
      activeThemeAnim.cancel();
      activeThemeAnim = null;
    }
    if (activeThemeTransition) {
      try {
        activeThemeTransition.skipTransition?.();
      } catch {
        // Ignore
      }
      activeThemeTransition = null;
      document.documentElement.classList.remove("is-theme-transitioning");
    }
  });

  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystemChange = (ev: MediaQueryListEvent) => {
    if (!getStoredTheme()) {
      applyTheme(ev.matches ? "dark" : "light");
    }
  };
  mq.addEventListener("change", onSystemChange);
  activeCleanupFns.push(() => mq.removeEventListener("change", onSystemChange));
}

function setupHeaderScrollState(): void {
  const header = document.querySelector<HTMLElement>("[data-site-header]");
  if (!header) return;
  const sync = () => header.classList.toggle("is-scrolled", window.scrollY > 12);
  sync();
  window.addEventListener("scroll", sync, { passive: true });
  activeCleanupFns.push(() => window.removeEventListener("scroll", sync));
}

function setupMonogramEyes(): void {
  const eyesWidget = document.querySelector<SVGSVGElement>("[data-monogram-eyes]");
  if (!eyesWidget || prefersReducedMotion()) return;

  const lockup = document.querySelector<HTMLAnchorElement>("[data-brand-lockup]");
  const isFine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const pupils = Array.from(eyesWidget.querySelectorAll<SVGGElement>("[data-pupil]"));
  const lids = Array.from(eyesWidget.querySelectorAll<SVGGElement>("[data-eye-lid]"));
  const rightLid = eyesWidget.querySelector<SVGGElement>(".eye-right");

  if (!pupils.length && !lids.length) return;

  gsap.set(lids, { transformOrigin: "center center" });
  gsap.set(eyesWidget, { transformOrigin: "center center" });

  let disposed = false;
  let isDancing = false;
  let isScrolling = false;
  let transientBusy = false; // tap / wink / theme-switch takes top priority
  let danceTl: gsap.core.Timeline | null = null;
  let idleTimer: number | null = null;
  let scrollResetTimer: number | null = null;
  let transientTimer: number | null = null;
  let lastScrollY = window.scrollY;

  const pupilTrackers = pupils.map((el) => ({
    xTo: gsap.quickTo(el, "x", { duration: 0.24, ease: "power3.out" }),
    yTo: gsap.quickTo(el, "y", { duration: 0.24, ease: "power3.out" }),
  }));

  const setGaze = (x: number, y: number) => {
    pupilTrackers.forEach(({ xTo, yTo }) => {
      xTo(x);
      yTo(y);
    });
  };

  const startDance = () => {
    if (disposed || danceTl) return;
    isDancing = true;
    gsap.killTweensOf(eyesWidget);
    danceTl = gsap.timeline({ repeat: -1, yoyo: false });
    // Subtle, playful rhythmic sway + bounce on both desktop and mobile
    danceTl
      .to(eyesWidget, { y: -2.4, rotation: -4.5, duration: 0.28, ease: "power2.out" }, 0)
      .to(pupils, { x: -1.3, y: -0.6, duration: 0.28, ease: "power2.out" }, 0)
      .to(eyesWidget, { y: 0, rotation: 0, duration: 0.24, ease: "power2.in" }, 0.28)
      .to(eyesWidget, { y: -2.4, rotation: 4.5, duration: 0.28, ease: "power2.out" }, 0.52)
      .to(pupils, { x: 1.3, y: -0.6, duration: 0.28, ease: "power2.out" }, 0.52)
      .to(eyesWidget, { y: 0, rotation: 0, duration: 0.24, ease: "power2.in" }, 0.8);

    if (document.hidden) danceTl.pause();
  };

  const stopDance = () => {
    isDancing = false;
    if (danceTl) {
      danceTl.kill();
      danceTl = null;
    }
    gsap.to(eyesWidget, {
      y: 0,
      rotation: 0,
      duration: 0.28,
      ease: "power2.out",
      overwrite: "auto",
    });
    if (!isScrolling) setGaze(0, 0);
  };

  // Sync strictly with existing Spotify playback state (no beat simulation)
  const onMusicPlayback = (ev: Event) => {
    const playing = Boolean((ev as CustomEvent<{ playing?: boolean }>).detail?.playing);
    if (playing) startDance();
    else stopDance();
  };

  // If Spotify is already playing when monogram initializes
  const activeSpotify = document.querySelector<HTMLElement>("[data-spotify-card]");
  if (activeSpotify?.dataset.playing === "true") {
    startDance();
  }

  // Desktop hover: single brief wink on the right eye, then reopen even if cursor stays over the logo
  const onHoverWink = () => {
    if (disposed || !isFine || !rightLid || document.hidden || transientBusy) return;
    transientBusy = true;
    if (transientTimer !== null) window.clearTimeout(transientTimer);
    gsap.killTweensOf(rightLid);
    gsap
      .timeline()
      .to(rightLid, { scaleY: 0.14, duration: 0.1, ease: "power2.in" })
      .to(rightLid, { scaleY: 1, duration: 0.18, ease: "power2.out", delay: 0.06 });
    transientTimer = window.setTimeout(() => {
      transientBusy = false;
      transientTimer = null;
    }, 380);
  };

  // Theme switch: brief gentle close and reopen
  const onThemeSwitch = () => {
    if (disposed || !lids.length) return;
    transientBusy = true;
    if (transientTimer !== null) window.clearTimeout(transientTimer);
    gsap.killTweensOf(lids);
    gsap
      .timeline()
      .to(lids, { scaleY: 0.08, duration: 0.14, ease: "power2.in" })
      .to(lids, { scaleY: 1, duration: 0.24, ease: "power2.out", delay: 0.08 });
    transientTimer = window.setTimeout(() => {
      transientBusy = false;
      transientTimer = null;
    }, 480);
  };

  // Tap reaction: brief widen and bounce without interfering with navigation
  const onTap = () => {
    if (disposed) return;
    transientBusy = true;
    if (transientTimer !== null) window.clearTimeout(transientTimer);
    if (lids.length) {
      gsap.killTweensOf(lids);
      gsap
        .timeline()
        .to(lids, { scaleX: 1.08, scaleY: 1.18, duration: 0.11, ease: "power2.out" })
        .to(lids, { scaleX: 1, scaleY: 1, duration: 0.24, ease: "back.out(2.2)" });
    }
    if (!isDancing) {
      gsap.killTweensOf(eyesWidget);
      gsap
        .timeline()
        .to(eyesWidget, { y: -3, duration: 0.11, ease: "power2.out" })
        .to(eyesWidget, { y: 0, duration: 0.26, ease: "back.out(2.4)" });
    }
    transientTimer = window.setTimeout(() => {
      transientBusy = false;
      transientTimer = null;
    }, 400);
  };

  // Scroll glance: look briefly down when scrolling down, up when scrolling up
  const onScroll = () => {
    const curY = window.scrollY;
    const delta = curY - lastScrollY;
    lastScrollY = curY;
    if (Math.abs(delta) < 10 || isDancing || document.hidden) return;
    isScrolling = true;
    setGaze(0, delta > 0 ? 2.1 : -2.0);
    if (scrollResetTimer !== null) window.clearTimeout(scrollResetTimer);
    scrollResetTimer = window.setTimeout(() => {
      isScrolling = false;
      scrollResetTimer = null;
      if (!isDancing && !isFine) setGaze(0, 0);
    }, 620);
  };

  // Desktop: preserve cursor-tracking
  const onMove = (ev: PointerEvent) => {
    if (!isFine || isDancing || isScrolling || document.hidden) return;
    const rect = eyesWidget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = ev.clientX - cx;
    const dy = ev.clientY - cy;
    const angle = Math.atan2(dy, dx);
    const dist = Math.min(2.6, Math.hypot(dx, dy) / 55);
    setGaze(Math.cos(angle) * dist, Math.sin(angle) * dist);
  };

  const resetGaze = () => {
    if (!isDancing && !isScrolling) setGaze(0, 0);
  };

  // Mobile: subtle idle eye movements and occasional glances
  const scheduleIdleGlance = () => {
    if (disposed || isFine) return;
    const delay = 2600 + Math.random() * 2600;
    idleTimer = window.setTimeout(() => {
      if (disposed) return;
      if (!document.hidden && !isDancing && !isScrolling && !transientBusy) {
        const glances = [
          { x: -1.7, y: -0.4 },
          { x: 1.7, y: -0.3 },
          { x: 0, y: -1.3 },
          { x: 1.2, y: 1.0 },
          { x: -1.2, y: 0.9 },
          { x: 0, y: 0 },
        ];
        const pick = glances[Math.floor(Math.random() * glances.length)];
        setGaze(pick.x, pick.y);
      }
      scheduleIdleGlance();
    }, delay);
  };

  // Natural blinking (desktop & mobile)
  const scheduleBlink = () => {
    if (disposed || !lids.length) return;
    const delay = 3400 + Math.random() * 4400;
    blinkTimer = window.setTimeout(() => {
      if (disposed) return;
      if (document.hidden || transientBusy) {
        scheduleBlink();
        return;
      }
      gsap.to(lids, {
        scaleY: 0.12,
        duration: 0.085,
        ease: "power2.in",
        yoyo: true,
        repeat: 1,
        onComplete: scheduleBlink,
      });
    }, delay);
  };

  // Pause unnecessary animation when tab is hidden
  const onVisibility = () => {
    if (!danceTl) return;
    if (document.hidden) danceTl.pause();
    else if (isDancing) danceTl.resume();
  };

  if (isFine) {
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", resetGaze);
    window.addEventListener("blur", resetGaze);
    lockup?.addEventListener("pointerenter", onHoverWink, { passive: true });
  } else {
    scheduleIdleGlance();
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("nanta:theme-switch", onThemeSwitch);
  window.addEventListener("nanta:music-playback", onMusicPlayback);
  document.addEventListener("visibilitychange", onVisibility);
  lockup?.addEventListener("pointerdown", onTap, { passive: true });

  scheduleBlink();

  activeCleanupFns.push(() => {
    disposed = true;
    if (idleTimer !== null) {
      window.clearTimeout(idleTimer);
      idleTimer = null;
    }
    if (scrollResetTimer !== null) {
      window.clearTimeout(scrollResetTimer);
      scrollResetTimer = null;
    }
    if (transientTimer !== null) {
      window.clearTimeout(transientTimer);
      transientTimer = null;
    }
    if (danceTl) {
      danceTl.kill();
      danceTl = null;
    }
    window.removeEventListener("pointermove", onMove);
    document.documentElement.removeEventListener("mouseleave", resetGaze);
    window.removeEventListener("blur", resetGaze);
    lockup?.removeEventListener("pointerenter", onHoverWink);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("nanta:theme-switch", onThemeSwitch);
    window.removeEventListener("nanta:music-playback", onMusicPlayback);
    document.removeEventListener("visibilitychange", onVisibility);
    lockup?.removeEventListener("pointerdown", onTap);
    gsap.killTweensOf(eyesWidget);
    gsap.killTweensOf(lids);
    gsap.killTweensOf(pupils);
    gsap.set([eyesWidget, ...lids, ...pupils], { clearProps: "transform" });
  });
}

function setupMobileDrawer(): void {
  const openBtn = document.querySelector<HTMLButtonElement>("[data-menu-open]");
  const closeBtn = document.querySelector<HTMLButtonElement>("[data-menu-close]");
  const drawer = document.querySelector<HTMLElement>("[data-mobile-drawer]");
  if (!openBtn || !closeBtn || !drawer) return;

  const root = document.documentElement;
  const items = Array.from(drawer.querySelectorAll<HTMLElement>("[data-drawer-item]"));
  const chrome = Array.from(drawer.querySelectorAll<HTMLElement>("[data-drawer-chrome]"));
  let isOpen = false;

  const getFocusable = () =>
    Array.from(
      drawer.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);

  const killAnim = () => {
    if (drawerTl) {
      drawerTl.kill();
      drawerTl = null;
    }
  };

  const resetInstant = () => {
    killAnim();
    gsap.set([drawer, ...items, ...chrome], {
      clearProps: "transform,translate,rotate,scale,opacity,clipPath",
    });
    drawer.hidden = true;
    isOpen = false;
    openBtn.setAttribute("aria-expanded", "false");
    root.classList.remove("has-mobile-drawer");
  };

  const setOpen = (open: boolean, restoreFocus = true, instant = false) => {
    if (open === isOpen && !instant) return;
    killAnim();

    if (instant || prefersReducedMotion()) {
      drawer.hidden = !open;
      isOpen = open;
      openBtn.setAttribute("aria-expanded", String(open));
      root.classList.toggle("has-mobile-drawer", open);
      gsap.set([drawer, ...items, ...chrome], {
        clearProps: "transform,translate,rotate,scale,opacity,clipPath",
      });
      if (open) {
        drawer.scrollTop = 0;
        closeBtn.focus();
      } else if (restoreFocus) {
        openBtn.focus();
      }
      return;
    }

    if (open) {
      isOpen = true;
      drawer.hidden = false;
      drawer.scrollTop = 0;
      openBtn.setAttribute("aria-expanded", "true");
      root.classList.add("has-mobile-drawer");
      closeBtn.focus();

      drawerTl = gsap.timeline({
        onComplete: () => {
          drawerTl = null;
          gsap.set([drawer, ...items, ...chrome], {
            clearProps: "transform,translate,rotate,scale,opacity,clipPath",
          });
        },
      });
      drawerTl.fromTo(
        drawer,
        { clipPath: "inset(0% 0% 100% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.42, ease: "power3.out" },
        0
      );
      if (chrome.length) {
        drawerTl.fromTo(
          chrome,
          { opacity: 0, y: -10 },
          { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" },
          0.1
        );
      }
      if (items.length) {
        drawerTl.fromTo(
          items,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.38, stagger: 0.045, ease: "power3.out" },
          0.12
        );
      }
    } else {
      isOpen = false;
      openBtn.setAttribute("aria-expanded", "false");
      drawerTl = gsap.timeline({
        onComplete: () => {
          drawerTl = null;
          drawer.hidden = true;
          root.classList.remove("has-mobile-drawer");
          gsap.set([drawer, ...items, ...chrome], {
            clearProps: "transform,translate,rotate,scale,opacity,clipPath",
          });
          if (restoreFocus) openBtn.focus();
        },
      });
      if (items.length) {
        drawerTl.to(
          items,
          {
            opacity: 0,
            y: 12,
            duration: 0.2,
            stagger: { each: 0.025, from: "end" },
            ease: "power2.in",
          },
          0
        );
      }
      if (chrome.length) {
        drawerTl.to(chrome, { opacity: 0, duration: 0.16, ease: "power2.in" }, 0.02);
      }
      drawerTl.to(
        drawer,
        { clipPath: "inset(0% 0% 100% 0%)", duration: 0.32, ease: "power3.inOut" },
        0.08
      );
    }
  };

  const onOpen = () => setOpen(true);
  const onClose = () => setOpen(false, true);
  const onKeyDown = (e: KeyboardEvent) => {
    if (!isOpen && drawer.hidden) return;
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false, true);
      return;
    }
    if (e.key === "Tab") {
      const focusable = getFocusable();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const links = drawer.querySelectorAll<HTMLAnchorElement>("[data-drawer-link], [data-lang-link]");
  const onLinkClick = () => {
    setOpen(false, false, true);
  };

  const desktopMq = window.matchMedia("(min-width: 768px)");
  const onBreakpoint = (ev: MediaQueryListEvent) => {
    if (ev.matches && (isOpen || !drawer.hidden)) {
      setOpen(false, false, true);
    }
  };

  openBtn.addEventListener("click", onOpen);
  closeBtn.addEventListener("click", onClose);
  document.addEventListener("keydown", onKeyDown);
  desktopMq.addEventListener("change", onBreakpoint);
  links.forEach((a) => a.addEventListener("click", onLinkClick));

  activeCleanupFns.push(() => {
    openBtn.removeEventListener("click", onOpen);
    closeBtn.removeEventListener("click", onClose);
    document.removeEventListener("keydown", onKeyDown);
    desktopMq.removeEventListener("change", onBreakpoint);
    links.forEach((a) => a.removeEventListener("click", onLinkClick));
    resetInstant();
  });
}

function setupLanguageHashPreservation(): void {
  const links = document.querySelectorAll<HTMLAnchorElement>("[data-lang-link]");
  if (!links.length) return;

  const syncHashes = () => {
    const hash = window.location.hash;
    links.forEach((link) => {
      const baseHref = link.getAttribute("href")?.split("#")[0] || "/";
      link.setAttribute("href", hash ? `${baseHref}${hash}` : baseHref);
    });
  };

  syncHashes();
  window.addEventListener("hashchange", syncHashes);
  activeCleanupFns.push(() => window.removeEventListener("hashchange", syncHashes));
}

function setupAcademicSemester(): void {
  const nodes = document.querySelectorAll<HTMLElement>("[data-academic-semester]");
  if (!nodes.length) return;
  const sem = getSemesterNumber();
  nodes.forEach((el) => {
    const base = el.textContent?.replace(/Semester\s+\d+/, `Semester ${sem}`);
    if (base) el.textContent = base;
  });
}

function setupBaliClock(): void {
  const shortNodes = document.querySelectorAll<HTMLElement>('[data-bali-clock="short"]');
  const fullNodes = document.querySelectorAll<HTMLElement>('[data-bali-clock="full"]');
  if (!shortNodes.length && !fullNodes.length) return;

  const shortFmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Makassar",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const fullFmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Makassar",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const update = () => {
    const now = new Date();
    const s = shortFmt.format(now);
    const f = fullFmt.format(now);
    shortNodes.forEach((el) => (el.textContent = s));
    fullNodes.forEach((el) => (el.textContent = f));
  };

  update();
  clockTimer = window.setInterval(update, 1000);
}

function setupMarquee(): void {
  const roots = document.querySelectorAll<HTMLElement>("[data-marquee]");
  roots.forEach((root) => {
    const toggleBtn = root.querySelector<HTMLButtonElement>("[data-marquee-toggle]");
    const labelEl = root.querySelector<HTMLElement>("[data-marquee-label]");
    if (!toggleBtn) return;

    const pauseLabel = root.dataset.labelPause || "Pause";
    const playLabel = root.dataset.labelPlay || "Play";
    const pauseAria = root.dataset.ariaPause || "Pause scrolling banner";
    const playAria = root.dataset.ariaPlay || "Resume scrolling banner";

    const setPaused = (paused: boolean) => {
      root.dataset.paused = String(paused);
      toggleBtn.setAttribute("aria-pressed", String(paused));
      const nextAria = paused ? playAria : pauseAria;
      toggleBtn.setAttribute("aria-label", nextAria);
      toggleBtn.setAttribute("title", nextAria);
      if (labelEl) labelEl.textContent = paused ? playLabel : pauseLabel;
    };

    setPaused(prefersReducedMotion());

    const onClick = () => {
      const isPaused = root.dataset.paused === "true";
      setPaused(!isPaused);
    };

    toggleBtn.addEventListener("click", onClick);
    activeCleanupFns.push(() => toggleBtn.removeEventListener("click", onClick));
  });
}

function setupStackLift(): void {
  const items = document.querySelectorAll<HTMLElement>("[data-stack-item]");
  items.forEach((el) => {
    const lift = () => {
      topZ += 1;
      const wrapper = el.closest<HTMLElement>("[data-stack-layer]") ?? el;
      wrapper.style.zIndex = String(topZ);
    };
    el.addEventListener("pointerdown", lift);
    el.addEventListener("focusin", lift);
    activeCleanupFns.push(() => {
      el.removeEventListener("pointerdown", lift);
      el.removeEventListener("focusin", lift);
    });
  });
}

function setupChapterTabs(): void {
  const roots = document.querySelectorAll<HTMLElement>("[data-chapter-tabs]");
  roots.forEach((root) => {
    const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const panels = Array.from(root.querySelectorAll<HTMLElement>('[role="tabpanel"]'));
    if (!tabs.length) return;

    const activate = (nextTab: HTMLButtonElement, moveFocus = false) => {
      const targetId = nextTab.dataset.tabTarget;
      tabs.forEach((tab) => {
        const selected = tab === nextTab;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
      });

      panels.forEach((panel) => {
        const match = panel.dataset.tabPanel === targetId;
        panel.hidden = !match;
        if (match && !prefersReducedMotion()) {
          gsap.fromTo(
            panel,
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.34, ease: "power2.out", clearProps: "transform" }
          );
        }
      });

      if (moveFocus) nextTab.focus();
    };

    const listeners: Array<() => void> = [];
    tabs.forEach((tab, idx) => {
      const onClick = () => activate(tab);
      const onKey = (ev: KeyboardEvent) => {
        if (ev.key === "ArrowRight") {
          ev.preventDefault();
          activate(tabs[(idx + 1) % tabs.length], true);
        } else if (ev.key === "ArrowLeft") {
          ev.preventDefault();
          activate(tabs[(idx - 1 + tabs.length) % tabs.length], true);
        } else if (ev.key === "Home") {
          ev.preventDefault();
          activate(tabs[0], true);
        } else if (ev.key === "End") {
          ev.preventDefault();
          activate(tabs[tabs.length - 1], true);
        }
      };
      tab.addEventListener("click", onClick);
      tab.addEventListener("keydown", onKey);
      listeners.push(() => {
        tab.removeEventListener("click", onClick);
        tab.removeEventListener("keydown", onKey);
      });
    });

    activeCleanupFns.push(() => listeners.forEach((fn) => fn()));
  });
}

function setupPreviewSwitch(): void {
  const roots = document.querySelectorAll<HTMLElement>("[data-preview-switch]");
  roots.forEach((root) => {
    const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-preview-btn]"));
    const panels = Array.from(root.querySelectorAll<HTMLElement>("[data-preview-panel]"));
    if (!tabs.length) return;

    const activate = (nextBtn: HTMLButtonElement, moveFocus = false) => {
      const target = nextBtn.dataset.previewBtn;
      tabs.forEach((tab) => {
        const selected = tab === nextBtn;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
      });
      panels.forEach((panel) => {
        const match = panel.dataset.previewPanel === target;
        panel.hidden = !match;
        if (match && !prefersReducedMotion()) {
          gsap.fromTo(
            panel,
            { opacity: 0, y: 8 },
            { opacity: 1, y: 0, duration: 0.3, ease: "power2.out", clearProps: "transform" }
          );
        }
      });
      if (moveFocus) nextBtn.focus();
    };

    tabs.forEach((tab, idx) => {
      const onClick = () => activate(tab);
      const onKey = (ev: KeyboardEvent) => {
        if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") {
          ev.preventDefault();
          const delta = ev.key === "ArrowRight" ? 1 : -1;
          activate(tabs[(idx + delta + tabs.length) % tabs.length], true);
        }
      };
      tab.addEventListener("click", onClick);
      tab.addEventListener("keydown", onKey);
      activeCleanupFns.push(() => {
        tab.removeEventListener("click", onClick);
        tab.removeEventListener("keydown", onKey);
      });
    });
  });
}

function setupPhotoLightbox(): void {
  const dialog = document.querySelector<HTMLDialogElement>("[data-photo-lightbox]");
  const triggers = Array.from(document.querySelectorAll<HTMLElement>("[data-lightbox-trigger]"));
  if (!dialog || !triggers.length) return;

  const imgEl = dialog.querySelector<HTMLImageElement>("[data-lb-img]");
  const phEl = dialog.querySelector<HTMLElement>("[data-lb-placeholder]");
  const phTitle = dialog.querySelector<HTMLElement>("[data-lb-ph-title]");
  const captionEl = dialog.querySelector<HTMLElement>("[data-lb-caption]");
  const counterEl = dialog.querySelector<HTMLElement>("[data-lb-counter]");
  const closeBtn = dialog.querySelector<HTMLButtonElement>("[data-lb-close]");
  const prevBtn = dialog.querySelector<HTMLButtonElement>("[data-lb-prev]");
  const nextBtn = dialog.querySelector<HTMLButtonElement>("[data-lb-next]");

  let groupItems: HTMLElement[] = [];
  let activeIndex = 0;
  let lastTrigger: HTMLElement | null = null;

  const renderSlide = (idx: number) => {
    const item = groupItems[idx];
    if (!item) return;
    activeIndex = idx;

    const src = item.dataset.lightboxSrc || "";
    const alt = item.dataset.lightboxAlt || "";
    const title = item.dataset.lightboxTitle || "";
    const caption = item.dataset.lightboxCaption || "";
    const isPlaceholder = item.dataset.lightboxPlaceholder === "true" || !src;

    if (imgEl && phEl) {
      if (isPlaceholder) {
        imgEl.hidden = true;
        phEl.hidden = false;
        if (phTitle) phTitle.textContent = title;
      } else {
        phEl.hidden = true;
        imgEl.hidden = false;
        imgEl.src = src;
        imgEl.alt = alt;
      }
    }

    if (captionEl) captionEl.textContent = caption;
    if (counterEl) {
      counterEl.textContent = groupItems.length > 1 ? `${idx + 1} / ${groupItems.length}` : title;
    }

    const showNav = groupItems.length > 1;
    if (prevBtn) prevBtn.hidden = !showNav;
    if (nextBtn) nextBtn.hidden = !showNav;
  };

  const openFor = (trigger: HTMLElement) => {
    lastTrigger = trigger;
    const group = trigger.dataset.lightboxGroup;
    groupItems = group ? triggers.filter((t) => t.dataset.lightboxGroup === group) : [trigger];
    renderSlide(Math.max(0, groupItems.indexOf(trigger)));
    if (typeof dialog.showModal === "function" && !dialog.open) {
      dialog.showModal();
    }
  };

  const stepSlide = (delta: number) => {
    if (groupItems.length <= 1) return;
    renderSlide((activeIndex + delta + groupItems.length) % groupItems.length);
  };

  triggers.forEach((tr) => {
    const onClick = () => openFor(tr);
    tr.addEventListener("click", onClick);
    activeCleanupFns.push(() => tr.removeEventListener("click", onClick));
  });

  const onCloseBtn = () => dialog.close();
  const onPrev = () => stepSlide(-1);
  const onNext = () => stepSlide(1);
  const onBackdrop = (ev: MouseEvent) => {
    if (ev.target === dialog) dialog.close();
  };
  const onKey = (ev: KeyboardEvent) => {
    if (!dialog.open) return;
    if (ev.key === "ArrowLeft") {
      ev.preventDefault();
      stepSlide(-1);
    } else if (ev.key === "ArrowRight") {
      ev.preventDefault();
      stepSlide(1);
    }
  };
  const onDialogClose = () => {
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  closeBtn?.addEventListener("click", onCloseBtn);
  prevBtn?.addEventListener("click", onPrev);
  nextBtn?.addEventListener("click", onNext);
  dialog.addEventListener("click", onBackdrop);
  dialog.addEventListener("keydown", onKey);
  dialog.addEventListener("close", onDialogClose);

  activeCleanupFns.push(() => {
    closeBtn?.removeEventListener("click", onCloseBtn);
    prevBtn?.removeEventListener("click", onPrev);
    nextBtn?.removeEventListener("click", onNext);
    dialog.removeEventListener("click", onBackdrop);
    dialog.removeEventListener("keydown", onKey);
    dialog.removeEventListener("close", onDialogClose);
  });
}

function setupSpotifyEmbed(): void {
  const SPOTIFY_ORIGIN = "https://open.spotify.com";
  const cards = document.querySelectorAll<HTMLElement>("[data-spotify-card]");
  cards.forEach((card) => {
    const toggleBtn = card.querySelector<HTMLButtonElement>("[data-spotify-toggle]");
    const btnLabel = card.querySelector<HTMLElement>("[data-spotify-btn-label]");
    const statusEl = card.querySelector<HTMLElement>("[data-spotify-status]");
    const lyricEl = card.querySelector<HTMLElement>("[data-lyric-line]");
    const apiTarget = card.querySelector<HTMLElement>("[data-spotify-api-target]");
    const fallbackNote = card.querySelector<HTMLElement>("[data-spotify-fallback-note]");
    if (!toggleBtn || !apiTarget) return;

    const spotifyUri = card.dataset.spotifyUri || "";
    const embedUrl = card.dataset.spotifyEmbed || "";
    const iframeTitle = card.dataset.labelTitle || "Spotify player";
    const labelPlay = card.dataset.labelPlay || "Play";
    const labelPause = card.dataset.labelPause || "Pause";
    const labelLoading = card.dataset.labelLoading || "Loading";
    const labelUnavailable = card.dataset.labelUnavailable || "Playback unavailable here.";

    let lyrics: Array<{ timeMs: number; text: string }> = [];
    if (card.dataset.spotifyLyrics) {
      try {
        const parsed = JSON.parse(card.dataset.spotifyLyrics);
        if (Array.isArray(parsed)) lyrics = parsed;
      } catch {
        lyrics = [];
      }
    }

    let iframeEl: HTMLIFrameElement | null = null;
    let isReady = false;
    let pendingPlay = false;
    let isFallback = false;
    let disposed = false;
    let readyTimer: number | null = null;
    let activeLyricText = "";

    const updateLyricsFromPosition = (positionMs?: number, durationMs?: number, ended = false) => {
      if (!lyricEl || !lyrics.length) return;
      if (ended || typeof positionMs !== "number") {
        lyricEl.classList.remove("is-visible");
        activeLyricText = "";
        return;
      }
      if (typeof durationMs === "number" && durationMs > 0 && positionMs >= durationMs - 250) {
        lyricEl.classList.remove("is-visible");
        activeLyricText = "";
        return;
      }
      let nextLine = "";
      for (let i = 0; i < lyrics.length; i += 1) {
        if (positionMs >= lyrics[i].timeMs) nextLine = lyrics[i].text;
        else break;
      }
      if (nextLine) {
        if (nextLine !== activeLyricText) {
          activeLyricText = nextLine;
          lyricEl.textContent = nextLine;
        }
        lyricEl.classList.add("is-visible");
      } else {
        lyricEl.classList.remove("is-visible");
      }
    };

    const setPlayingState = (playing: boolean) => {
      if (playing) card.dataset.hasStarted = "true";
      card.dataset.playing = String(playing);
      toggleBtn.setAttribute("aria-pressed", String(playing));
      if (btnLabel) btnLabel.textContent = playing ? labelPause : labelPlay;
      if (statusEl) statusEl.textContent = playing ? labelPause : labelPlay;
      window.dispatchEvent(new CustomEvent("nanta:music-playback", { detail: { playing } }));
    };

    const sendCommand = (command: string) => {
      try {
        iframeEl?.contentWindow?.postMessage({ command }, SPOTIFY_ORIGIN);
      } catch {
        showCompactFallback();
      }
    };

    const showCompactFallback = () => {
      if (disposed || isFallback) return;
      isFallback = true;
      pendingPlay = false;
      if (readyTimer !== null) {
        window.clearTimeout(readyTimer);
        readyTimer = null;
      }
      setPlayingState(false);
      updateLyricsFromPosition(undefined, undefined, true);
      card.dataset.fallback = "true";
      toggleBtn.disabled = true;
      if (fallbackNote) fallbackNote.hidden = false;
      if (statusEl) statusEl.textContent = labelUnavailable;
    };

    const onMessage = (ev: MessageEvent) => {
      if (disposed || isFallback) return;
      if (ev.origin !== SPOTIFY_ORIGIN) return;
      if (iframeEl?.contentWindow && ev.source !== iframeEl.contentWindow) return;
      const msg = ev.data as {
        type?: string;
        payload?: {
          isPaused?: boolean;
          position?: number;
          duration?: number;
        };
      };
      if (!msg || typeof msg !== "object") return;

      if (msg.type === "ready") {
        if (readyTimer !== null) {
          window.clearTimeout(readyTimer);
          readyTimer = null;
        }
        isReady = true;
        toggleBtn.disabled = false;
        if (btnLabel && card.dataset.playing !== "true") {
          btnLabel.textContent = labelPlay;
        }
        if (pendingPlay) {
          pendingPlay = false;
          sendCommand("toggle");
        }
        return;
      }

      if (msg.type === "playback_update") {
        const data = msg.payload;
        const paused = Boolean(data?.isPaused);
        setPlayingState(!paused);
        const ended =
          paused &&
          typeof data?.duration === "number" &&
          data.duration > 0 &&
          typeof data?.position === "number" &&
          data.position >= data.duration - 250;
        updateLyricsFromPosition(data?.position, data?.duration, ended);
        return;
      }

      if (msg.type === "error") {
        showCompactFallback();
      }
    };

    window.addEventListener("message", onMessage);

    const resolveEmbedUrl = () => {
      if (embedUrl) return embedUrl;
      if (spotifyUri.startsWith("spotify:track:")) {
        const id = spotifyUri.slice("spotify:track:".length);
        return `https://open.spotify.com/embed/track/${id}?utm_source=generator`;
      }
      return "";
    };

    const ensureIframe = () => {
      if (disposed || isFallback || iframeEl) return;
      const src = resolveEmbedUrl();
      if (!src) {
        showCompactFallback();
        return;
      }

      const iframe = document.createElement("iframe");
      iframe.src = src;
      iframe.title = iframeTitle;
      iframe.width = "100%";
      iframe.height = "152";
      iframe.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
      iframe.loading = "eager";
      iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      iframe.style.border = "0";
      iframe.addEventListener("error", () => showCompactFallback(), { once: true });

      readyTimer = window.setTimeout(() => {
        if (!isReady) showCompactFallback();
      }, 10000);

      iframeEl = iframe;
      apiTarget.replaceChildren(iframe);
    };

    const onToggle = () => {
      if (isFallback) return;
      // Single-click path: iframe already pre-initialized & ready, stays inside user gesture
      if (iframeEl && isReady) {
        sendCommand("toggle");
        return;
      }
      pendingPlay = true;
      toggleBtn.disabled = true;
      if (btnLabel) btnLabel.textContent = labelLoading;
      if (statusEl) statusEl.textContent = labelLoading;
      ensureIframe();
    };

    // Pre-initialize lazily when the Music card nears the viewport so the first click plays immediately.
    // Using the official Spotify embed iframe + postMessage protocol avoids Spotify's eval()-based loader script
    // and keeps the site's strict Content Security Policy intact (no 'unsafe-eval').
    let observer: IntersectionObserver | null = null;
    if ((embedUrl || spotifyUri) && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer?.disconnect();
            observer = null;
            ensureIframe();
          }
        },
        { rootMargin: "320px 0px" }
      );
      observer.observe(card);
    }

    toggleBtn.addEventListener("click", onToggle);
    activeCleanupFns.push(() => {
      disposed = true;
      observer?.disconnect();
      observer = null;
      if (readyTimer !== null) {
        window.clearTimeout(readyTimer);
        readyTimer = null;
      }
      window.removeEventListener("message", onMessage);
      toggleBtn.removeEventListener("click", onToggle);
      apiTarget.replaceChildren();
      iframeEl = null;
      isReady = false;
      pendingPlay = false;
      isFallback = false;
      card.dataset.hasStarted = "false";
      card.dataset.fallback = "false";
      if (fallbackNote) fallbackNote.hidden = true;
      updateLyricsFromPosition(undefined, undefined, true);
      setPlayingState(false);
    });
  });
}

function setupBrandEasterEgg(): void {
  const link = document.querySelector<HTMLAnchorElement>("[data-brand-lockup]");
  const toast = document.querySelector<HTMLElement>("[data-brand-toast]");
  if (!link || !toast) return;

  let hideTimer: number | null = null;
  const onClick = (ev: MouseEvent) => {
    const path = window.location.pathname;
    const isHomeTop = (path === "/" || path === "/id/") && window.scrollY < 80;
    if (!isHomeTop) return;

    ev.preventDefault();
    toast.textContent = link.dataset.easterMsg || "Hi from Bali!";
    toast.hidden = false;
    if (!prefersReducedMotion()) {
      gsap.fromTo(
        toast,
        { opacity: 0, y: -4, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.22, ease: "back.out(1.8)" }
      );
    }
    if (hideTimer !== null) window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2200);
  };

  link.addEventListener("click", onClick);
  activeCleanupFns.push(() => {
    link.removeEventListener("click", onClick);
    if (hideTimer !== null) window.clearTimeout(hideTimer);
  });
}

function setupCurrentYear(): void {
  const year = String(new Date().getFullYear());
  document.querySelectorAll<HTMLElement>("[data-current-year]").forEach((el) => {
    el.textContent = year;
  });
}

function setupToolkitFilter(): void {
  const root = document.querySelector<HTMLElement>("[data-toolkit-root]");
  if (!root) return;
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-toolkit-filter]"));
  const groups = Array.from(root.querySelectorAll<HTMLElement>("[data-toolkit-group]"));
  if (!tabs.length || !groups.length) return;

  const activate = (nextTab: HTMLButtonElement, moveFocus = false) => {
    const filter = nextTab.dataset.toolkitFilter || "all";
    tabs.forEach((tab) => {
      const selected = tab === nextTab;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });

    const visibleGroups: HTMLElement[] = [];
    groups.forEach((group) => {
      const match = filter === "all" || group.dataset.category === filter;
      group.hidden = !match;
      if (match) visibleGroups.push(group);
    });

    if (visibleGroups.length && !prefersReducedMotion()) {
      gsap.fromTo(
        visibleGroups,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.28,
          stagger: 0.035,
          ease: "power2.out",
          clearProps: "transform,opacity",
        }
      );
    }

    if (moveFocus) nextTab.focus();
  };

  tabs.forEach((tab, idx) => {
    const onClick = () => activate(tab);
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "ArrowRight") {
        ev.preventDefault();
        activate(tabs[(idx + 1) % tabs.length], true);
      } else if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        activate(tabs[(idx - 1 + tabs.length) % tabs.length], true);
      } else if (ev.key === "Home") {
        ev.preventDefault();
        activate(tabs[0], true);
      } else if (ev.key === "End") {
        ev.preventDefault();
        activate(tabs[tabs.length - 1], true);
      }
    };
    tab.addEventListener("click", onClick);
    tab.addEventListener("keydown", onKey);
    activeCleanupFns.push(() => {
      tab.removeEventListener("click", onClick);
      tab.removeEventListener("keydown", onKey);
    });
  });
}

function setupCopyEmail(): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>("[data-copy-email]");
  buttons.forEach((btn) => {
    const email = btn.dataset.copyEmail;
    const textEl = btn.querySelector<HTMLElement>("[data-copy-text]");
    const announcer = btn.parentElement?.querySelector<HTMLElement>("[data-copy-announcer]");
    if (!email || !textEl) return;

    const onClick = async () => {
      try {
        await navigator.clipboard.writeText(email);
        const msg = btn.dataset.labelCopied || "Copied";
        btn.classList.add("is-copied");
        textEl.textContent = msg;
        if (announcer) announcer.textContent = msg;
        window.setTimeout(() => {
          btn.classList.remove("is-copied");
          textEl.textContent = email;
          if (announcer) announcer.textContent = "";
        }, 2000);
      } catch {
        const msg = btn.dataset.labelFailed || "Copy failed";
        textEl.textContent = msg;
        if (announcer) announcer.textContent = msg;
        window.setTimeout(() => {
          textEl.textContent = email;
          if (announcer) announcer.textContent = "";
        }, 2000);
      }
    };

    btn.addEventListener("click", onClick);
    activeCleanupFns.push(() => btn.removeEventListener("click", onClick));
  });
}

function clearWelcomeOverlay(): void {
  if (welcomeSafetyTimer !== null) {
    window.clearTimeout(welcomeSafetyTimer);
    welcomeSafetyTimer = null;
  }
  if (welcomeTl) {
    welcomeTl.kill();
    welcomeTl = null;
  }
  delete document.documentElement.dataset.welcome;
  document.querySelector<HTMLElement>("[data-welcome-reveal]")?.remove();
}

function setupWelcomeReveal(onComplete: () => void): boolean {
  const overlay = document.querySelector<HTMLElement>("[data-welcome-reveal]");
  const isPending = document.documentElement.dataset.welcome === "pending";

  if (!isPending || !overlay || prefersReducedMotion()) {
    clearWelcomeOverlay();
    return false;
  }

  const layers = Array.from(overlay.querySelectorAll<HTMLElement>("[data-wr-layer]"));
  const mark = overlay.querySelector<HTMLElement>("[data-wr-mark]");

  if (layers.length !== 3 || !mark) {
    clearWelcomeOverlay();
    return false;
  }

  try {
    sessionStorage.setItem(WELCOME_SEEN_KEY, "1");
  } catch {
    // Ignore storage restrictions
  }

  document.documentElement.dataset.welcome = "active";

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearWelcomeOverlay();
    gsap.set("[data-hero-enter], .hero-name .name-dot", { clearProps: "transform,opacity" });
    onComplete();
  };

  welcomeSafetyTimer = window.setTimeout(finish, 2400);

  try {
    // Layers in DOM order: [back: --surface, mid: --accent, front: --bg containing `n.`]
    const [backLayer, midLayer, frontLayer] = layers;

    // Prime hero entrance inside the same timeline so navbar & hero uncover naturally
    const splitTargets = document.querySelectorAll<HTMLElement>("[data-hero-split]");
    const heroDot = document.querySelector<HTMLElement>(".hero-name .name-dot");
    let heroChars: Element[] = [];
    if (splitTargets.length) {
      const split = SplitText.create(splitTargets, {
        type: "chars,lines",
        mask: "lines",
        aria: "none",
      });
      activeSplits.push(split);
      heroChars = split.chars;
      gsap.set(heroChars, { yPercent: 106, opacity: 0 });
    }
    if (heroDot) {
      gsap.set(heroDot, { opacity: 0 });
    }
    const heroEnters = Array.from(document.querySelectorAll<HTMLElement>("[data-hero-enter]"));
    if (heroEnters.length) {
      gsap.set(heroEnters, { y: 20, opacity: 0 });
    }

    welcomeTl = gsap.timeline({
      onComplete: finish,
    });

    // 1. Subtle centered `n.` entrance on the frontmost sheet (~0.28s)
    welcomeTl.fromTo(
      mark,
      { opacity: 0, scale: 0.9, y: 8 },
      { opacity: 1, scale: 1, y: 0, duration: 0.28, ease: "power3.out" },
      0
    );

    // 2. Frontmost layer carries `n.` upward as one unified composition,
    //    followed closely by the accent and surface layers uncovering the page & navbar.
    welcomeTl.to(frontLayer, { yPercent: -100, duration: 0.72, ease: "power3.inOut" }, 0.34);
    welcomeTl.to(midLayer, { yPercent: -100, duration: 0.72, ease: "power3.inOut" }, 0.48);
    welcomeTl.to(backLayer, { yPercent: -100, duration: 0.74, ease: "power3.inOut" }, 0.62);

    // Disable pointer blocking as soon as the final sheet clears above the fold
    welcomeTl.set(overlay, { pointerEvents: "none" }, 0.85);

    // 3. Progressive hero reveal overlapping the receding layers (~1.6s total)
    if (heroChars.length) {
      welcomeTl.to(
        heroChars,
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.66,
          stagger: 0.022,
          ease: "power4.out",
          clearProps: "transform",
        },
        0.92
      );
    }
    if (heroDot) {
      welcomeTl.to(
        heroDot,
        { opacity: 1, duration: 0.36, ease: "power2.out", clearProps: "opacity" },
        1.08
      );
    }
    if (heroEnters.length) {
      welcomeTl.to(
        heroEnters,
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.055,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
        1.0
      );
    }

    return true;
  } catch {
    finish();
    return false;
  }
}

function setupMotion(deferHeroEntrance = false): void {
  const heroStage = document.querySelector<HTMLElement>("[data-hero-stage]");
  const boundsEl = document.querySelector<HTMLElement>("[data-sticker-bounds]");
  const draggables = Array.from(document.querySelectorAll<HTMLElement>("[data-free-drag]"));
  const resetBtn = document.querySelector<HTMLButtonElement>("[data-sticker-reset]");

  // Keep dragging operable via pointer AND keyboard even when motion is reduced
  if (boundsEl && draggables.length) {
    const dragHint = document.querySelector<HTMLElement>("[data-drag-hint]");
    const announcer = document.querySelector<HTMLElement>("[data-drag-announcer]");
    const movedMsg = boundsEl.dataset.dragMovedMsg || "Moved item";
    const resetMsg = boundsEl.dataset.dragResetMsg || "Reset item position";

    const announce = (msg: string) => {
      if (announcer) announcer.textContent = msg;
    };

    const dismissHint = () => {
      if (dragHint) dragHint.classList.add("is-dismissed");
      if (resetBtn) resetBtn.hidden = false;
    };

    activeDraggables = Draggable.create(draggables, {
      type: "x,y",
      bounds: boundsEl,
      inertia: !prefersReducedMotion(),
      edgeResistance: 0.72,
      onPress() {
        topZ += 1;
        const target = this.target as HTMLElement;
        const wrapper = target.closest<HTMLElement>("[data-stack-layer]") ?? target;
        wrapper.style.zIndex = String(topZ);
      },
      onDragStart() {
        if (!prefersReducedMotion()) {
          gsap.to(this.target, { scale: 1.04, duration: 0.16, ease: "power2.out" });
        }
      },
      onDragEnd() {
        if (!prefersReducedMotion()) {
          gsap.to(this.target, { scale: 1, duration: 0.24, ease: "back.out(1.6)" });
        }
        dismissHint();
      },
    });

    // Keyboard movement (Arrow keys + Shift for bigger steps; Home / R resets focused item)
    draggables.forEach((el) => {
      const onKeyDown = (ev: KeyboardEvent) => {
        const key = ev.key;
        const step = ev.shiftKey ? 48 : 16;
        let dx = 0;
        let dy = 0;
        if (key === "ArrowLeft") dx = -step;
        else if (key === "ArrowRight") dx = step;
        else if (key === "ArrowUp") dy = -step;
        else if (key === "ArrowDown") dy = step;
        else if (key === "Home" || key === "r" || key === "R") {
          ev.preventDefault();
          gsap.to(el, {
            x: 0,
            y: 0,
            duration: prefersReducedMotion() ? 0 : 0.3,
            ease: "power2.out",
            onComplete: () => {
              Draggable.get(el)?.update();
            },
          });
          announce(resetMsg);
          return;
        } else {
          return;
        }

        ev.preventDefault();
        topZ += 1;
        const wrapper = el.closest<HTMLElement>("[data-stack-layer]") ?? el;
        wrapper.style.zIndex = String(topZ);

        const bRect = boundsEl.getBoundingClientRect();
        const eRect = el.getBoundingClientRect();
        const curX = Number(gsap.getProperty(el, "x")) || 0;
        const curY = Number(gsap.getProperty(el, "y")) || 0;

        // Clamp next offset inside boundsEl
        const minDx = bRect.left - eRect.left;
        const maxDx = bRect.right - eRect.right;
        const minDy = bRect.top - eRect.top;
        const maxDy = bRect.bottom - eRect.bottom;
        const clampedDx = Math.max(minDx, Math.min(maxDx, dx));
        const clampedDy = Math.max(minDy, Math.min(maxDy, dy));

        gsap.set(el, { x: curX + clampedDx, y: curY + clampedDy });
        Draggable.get(el)?.update();
        dismissHint();
        announce(movedMsg);
      };

      el.addEventListener("keydown", onKeyDown);
      activeCleanupFns.push(() => el.removeEventListener("keydown", onKeyDown));
    });

    if (resetBtn) {
      const onReset = () => {
        gsap.to(draggables, {
          x: 0,
          y: 0,
          duration: prefersReducedMotion() ? 0 : 0.55,
          stagger: prefersReducedMotion() ? 0 : 0.04,
          ease: "back.out(1.3)",
          onComplete: () => {
            activeDraggables.forEach((d) => d.update());
          },
        });
        resetBtn.hidden = true;
        if (dragHint) dragHint.classList.remove("is-dismissed");
        announce(resetMsg);
      };
      resetBtn.addEventListener("click", onReset);
      activeCleanupFns.push(() => resetBtn.removeEventListener("click", onReset));
    }
  }

  if (prefersReducedMotion()) return;

  activeCtx = gsap.context(() => {
    if (!deferHeroEntrance) {
      // 1. Kinetic SplitText entrance on hero word & case study title
      const splitTargets = document.querySelectorAll<HTMLElement>("[data-hero-split]");
      if (splitTargets.length) {
        const split = SplitText.create(splitTargets, {
          type: "chars,lines",
          mask: "lines",
          aria: "none",
        });
        activeSplits.push(split);

        gsap.from(split.chars, {
          yPercent: 106,
          opacity: 0,
          duration: 0.85,
          stagger: 0.026,
          ease: "power4.out",
          clearProps: "transform",
        });
      }

      // 2. Gentle entrance on hero prints & intro
      const heroEnters = document.querySelectorAll<HTMLElement>("[data-hero-enter]");
      if (heroEnters.length) {
        gsap.from(heroEnters, {
          y: 22,
          opacity: 0,
          duration: 0.72,
          stagger: 0.075,
          delay: 0.14,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }
    }

    // 3. Subtle fine-pointer depth parallax (hero wrapper divs only — never Draggable nodes)
    const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (heroStage && isFinePointer) {
      const depthLayers = Array.from(heroStage.querySelectorAll<HTMLElement>("[data-depth]")).map(
        (el) => ({
          factor: Number(el.dataset.depth || 10),
          xTo: gsap.quickTo(el, "x", { duration: 0.55, ease: "power3.out" }),
          yTo: gsap.quickTo(el, "y", { duration: 0.55, ease: "power3.out" }),
        })
      );

      if (depthLayers.length) {
        const onParallax = (ev: PointerEvent) => {
          const rect = heroStage.getBoundingClientRect();
          const nx = (ev.clientX - rect.left) / rect.width - 0.5;
          const ny = (ev.clientY - rect.top) / rect.height - 0.5;
          depthLayers.forEach(({ factor, xTo, yTo }) => {
            xTo(nx * factor);
            yTo(ny * factor);
          });
        };
        heroStage.addEventListener("pointermove", onParallax, { passive: true });
        activeCleanupFns.push(() => heroStage.removeEventListener("pointermove", onParallax));
      }
    }

    // 4. Organic clip-path reveal on main showcase frames (opacity stays 1 for WCAG contrast)
    const reveals = document.querySelectorAll<HTMLElement>("[data-reveal-mask]");
    reveals.forEach((el) => {
      gsap.from(el, {
        clipPath: "inset(7% 4% 7% 4% round 24px)",
        scale: 0.97,
        duration: 0.9,
        ease: "power3.out",
        clearProps: "clipPath,transform",
        scrollTrigger: {
          trigger: el,
          start: "top 86%",
          once: true,
        },
      });
    });

    // 5. Scroll parallax on overlapping frames & nature arch
    const parallaxNodes = document.querySelectorAll<HTMLElement>("[data-parallax-y]");
    parallaxNodes.forEach((el) => {
      const offset = Number(el.dataset.parallaxY || -24);
      gsap.to(el, {
        y: offset,
        ease: "none",
        scrollTrigger: {
          trigger: el.parentElement || el,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.6,
        },
      });
    });

    // 6. Case study reading progress hairline
    const progressEl = document.querySelector<HTMLElement>("[data-read-progress]");
    if (progressEl) {
      gsap.to(progressEl, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.body,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.2,
        },
      });
    }

    // 7. Gentle upward settle on case study narrative rows (opacity kept readable)
    const scrollFades = document.querySelectorAll<HTMLElement>("[data-scroll-fade]");
    scrollFades.forEach((el) => {
      gsap.from(el, {
        y: 26,
        duration: 0.68,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true,
        },
      });
    });

    // 8. Scrapbook / gallery stagger
    const scrapItems = document.querySelectorAll<HTMLElement>("[data-scrap-item]");
    if (scrapItems.length) {
      gsap.from(scrapItems, {
        y: 30,
        duration: 0.72,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: scrapItems[0].parentElement || scrapItems[0],
          start: "top 86%",
          once: true,
        },
      });
    }

    // 9. Subtle magnetic pull for fine-pointer devices only
    if (isFinePointer) {
      const magneticEls = document.querySelectorAll<HTMLElement>("[data-magnetic]");
      magneticEls.forEach((el) => {
        const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" });

        const onMove = (ev: MouseEvent) => {
          const rect = el.getBoundingClientRect();
          const relX = ev.clientX - (rect.left + rect.width / 2);
          const relY = ev.clientY - (rect.top + rect.height / 2);
          xTo(relX * 0.12);
          yTo(relY * 0.18);
        };
        const onLeave = () => {
          xTo(0);
          yTo(0);
        };
        el.addEventListener("mousemove", onMove);
        el.addEventListener("mouseleave", onLeave);
        activeCleanupFns.push(() => {
          el.removeEventListener("mousemove", onMove);
          el.removeEventListener("mouseleave", onLeave);
        });
      });
    }
  });
}

const cursorState = { x: -200, y: -200, rx: -200, ry: -200, visible: false };
let cursorTickerFn: (() => void) | null = null;

function setupCustomCursor(): void {
  const root = document.documentElement;
  const fineMq = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMq = window.matchMedia(REDUCED_MOTION_QUERY);

  const teardownTicker = () => {
    if (cursorTickerFn) {
      gsap.ticker.remove(cursorTickerFn);
      cursorTickerFn = null;
    }
  };

  if (!fineMq.matches || reducedMq.matches) {
    teardownTicker();
    root.classList.remove("has-custom-cursor");
    return;
  }

  // Guard against duplicate persistent nodes after ClientRouter transitions
  const allCursors = document.querySelectorAll<HTMLElement>("[data-custom-cursor]");
  allCursors.forEach((node, idx) => {
    if (idx > 0) node.remove();
  });

  const cursor = allCursors[0];
  const ring = cursor?.querySelector<HTMLElement>("[data-cursor-ring]");
  const dot = cursor?.querySelector<HTMLElement>("[data-cursor-dot]");

  if (!cursor || !ring || !dot) {
    teardownTicker();
    root.classList.remove("has-custom-cursor");
    return;
  }

  const INTERACTIVE_SEL =
    'a[href], button:not(:disabled), summary, [role="tab"], [data-lightbox-trigger], [data-magnetic]';
  const NATIVE_SEL = 'input, textarea, select, [contenteditable="true"], [data-free-drag]';

  let isPressed = false;
  let isNative = false;
  let isHover = false;
  let isDraggingNow = false;
  let angleDeg = 0;

  try {
    teardownTicker();
    root.classList.add("has-custom-cursor");
    cursor.classList.toggle("is-visible", cursorState.visible);

    const syncTarget = (target: EventTarget | null) => {
      const el = target instanceof Element ? target : null;
      const nextNative = Boolean(el && el.closest(NATIVE_SEL));
      const nextHover = !nextNative && Boolean(el && el.closest(INTERACTIVE_SEL));
      if (nextNative !== isNative) {
        isNative = nextNative;
        cursor.classList.toggle("is-native", isNative);
      }
      if (nextHover !== isHover) {
        isHover = nextHover;
        cursor.classList.toggle("is-hover", isHover);
      }
    };

    const onMove = (ev: PointerEvent) => {
      if (ev.pointerType && ev.pointerType !== "mouse" && ev.pointerType !== "pen") return;
      if (!cursorState.visible) {
        cursorState.x = cursorState.rx = ev.clientX;
        cursorState.y = cursorState.ry = ev.clientY;
        cursorState.visible = true;
        cursor.classList.add("is-visible");
      } else {
        cursorState.x = ev.clientX;
        cursorState.y = ev.clientY;
      }
      dot.style.transform = `translate3d(${cursorState.x}px, ${cursorState.y}px, 0)`;
      syncTarget(ev.target);
    };

    const onDown = (ev: PointerEvent) => {
      isPressed = true;
      const el = ev.target instanceof Element ? ev.target : null;
      isDraggingNow = Boolean(el && el.closest("[data-free-drag]"));
      syncTarget(ev.target);
    };

    const onUp = () => {
      isPressed = false;
      isDraggingNow = false;
    };

    const onLeave = () => {
      cursorState.visible = false;
      isPressed = false;
      isDraggingNow = false;
      cursor.classList.remove("is-visible", "is-hover", "is-native");
    };

    const tick = () => {
      if (!cursorState.visible) return;
      const dx = cursorState.x - cursorState.rx;
      const dy = cursorState.y - cursorState.ry;
      cursorState.rx += dx * 0.2;
      cursorState.ry += dy * 0.2;

      const speed = Math.hypot(dx, dy);
      let sx = 1;
      let sy = 1;

      if (isPressed && !isNative) {
        sx = 0.84;
        sy = 0.84;
      } else if (!isNative && !isDraggingNow && speed > 0.6) {
        const stretch = Math.min(0.18, speed * 0.008);
        angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
        sx = 1 + stretch;
        sy = 1 / Math.sqrt(sx);
      }

      ring.style.transform = `translate3d(${cursorState.rx}px, ${cursorState.ry}px, 0) rotate(${angleDeg}deg) scale(${sx}, ${sy})`;
    };

    cursorTickerFn = tick;
    gsap.ticker.add(tick);

    const onPrefChange = () => {
      if (!fineMq.matches || reducedMq.matches) {
        teardownTicker();
        root.classList.remove("has-custom-cursor");
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onLeave);
    fineMq.addEventListener("change", onPrefChange);
    reducedMq.addEventListener("change", onPrefChange);

    activeCleanupFns.push(() => {
      teardownTicker();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
      fineMq.removeEventListener("change", onPrefChange);
      reducedMq.removeEventListener("change", onPrefChange);
      cursor.classList.remove("is-hover", "is-native");
    });
  } catch {
    teardownTicker();
    root.classList.remove("has-custom-cursor");
  }
}

function cleanup(keepPendingWelcome = false): void {
  if (!keepPendingWelcome || document.documentElement.dataset.welcome !== "pending") {
    clearWelcomeOverlay();
  }
  if (clockTimer !== null) {
    window.clearInterval(clockTimer);
    clockTimer = null;
  }
  if (blinkTimer !== null) {
    window.clearTimeout(blinkTimer);
    blinkTimer = null;
  }
  activeDraggables.forEach((d) => d.kill());
  activeDraggables = [];
  activeSplits.forEach((s) => s.revert());
  activeSplits = [];
  if (activeCtx) {
    activeCtx.revert();
    activeCtx = null;
  }
  activeCleanupFns.forEach((fn) => fn());
  activeCleanupFns = [];
}

function setupGithubActivity(): void {
  const sections = document.querySelectorAll<HTMLElement>("[data-github-section]");
  sections.forEach((section) => {
    const bodyEl = section.querySelector<HTMLElement>("[data-gh-state]");
    const loadingEl = section.querySelector<HTMLElement>("[data-gh-loading]");
    const msgEl = section.querySelector<HTMLElement>("[data-gh-message]");
    const staleEl = section.querySelector<HTMLElement>("[data-gh-stale-note]");
    const contentEl = section.querySelector<HTMLElement>("[data-gh-content]");
    const totalWrap = section.querySelector<HTMLElement>("[data-gh-total]");
    const totalCountEl = section.querySelector<HTMLElement>("[data-gh-total-count]");
    const heatmapEl = section.querySelector<HTMLElement>("[data-gh-heatmap]");
    const commitsEl = section.querySelector<HTMLUListElement>("[data-gh-commits]");
    const reposEl = section.querySelector<HTMLUListElement>("[data-gh-repos]");
    const syncEl = section.querySelector<HTMLElement>("[data-gh-sync]");
    if (
      !bodyEl ||
      !loadingEl ||
      !msgEl ||
      !contentEl ||
      !heatmapEl ||
      !commitsEl ||
      !reposEl ||
      !syncEl
    ) {
      return;
    }

    const locale = section.dataset.locale === "id" ? "id-ID" : "en-US";
    const endpoint = section.dataset.endpoint || "/api/github-activity";
    const labelSynced = section.dataset.labelSynced || "Last synced";
    const labelEmpty = section.dataset.labelEmpty || "No recent public activity yet.";
    const labelUnavailable =
      section.dataset.labelUnavailable || "Live GitHub activity is unavailable right now.";
    const labelRateLimited =
      section.dataset.labelRateLimited || "GitHub API rate limit reached. Try again shortly.";
    const labelNoDesc = section.dataset.labelNoDesc || "No description provided.";
    const daySingular = section.dataset.labelDaySingular || "contribution";
    const dayPlural = section.dataset.labelDayPlural || "contributions";

    const safeGithubUrl = (value: unknown): string => {
      if (typeof value !== "string") return "";
      return value.startsWith("https://github.com/") ? value : "";
    };

    const formatShortDate = (iso: string): string => {
      if (!iso) return "";
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return "";
      return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(d);
    };

    const formatSyncTime = (iso: string): string => {
      if (!iso) return "";
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return "";
      return new Intl.DateTimeFormat(locale, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(d);
    };

    const showMessage = (state: string, text: string) => {
      bodyEl.dataset.ghState = state;
      loadingEl.hidden = true;
      contentEl.hidden = true;
      if (totalWrap) totalWrap.hidden = true;
      if (staleEl) staleEl.hidden = true;
      syncEl.hidden = true;
      msgEl.textContent = text;
      msgEl.hidden = false;
    };

    const controller = new AbortController();
    activeCleanupFns.push(() => controller.abort());

    void fetch(endpoint, { signal: controller.signal, headers: { Accept: "application/json" } })
      .then(async (res) => {
        if (controller.signal.aborted) return;
        if (res.status === 429) {
          showMessage("rate-limited", labelRateLimited);
          return;
        }
        if (!res.ok) {
          showMessage("unavailable", labelUnavailable);
          return;
        }

        const data = (await res.json()) as {
          totalContributions?: number;
          weeks?: Array<Array<{ date?: string; count?: number; level?: number }>>;
          recentCommits?: Array<{
            repo?: string;
            message?: string;
            url?: string;
            date?: string;
          }>;
          recentRepos?: Array<{
            name?: string;
            url?: string;
            description?: string | null;
            language?: string | null;
            updatedAt?: string;
          }>;
          syncedAt?: string;
          stale?: boolean;
        };

        if (controller.signal.aborted) return;

        const weeks = Array.isArray(data.weeks) ? data.weeks : [];
        const commits = Array.isArray(data.recentCommits) ? data.recentCommits.slice(0, 3) : [];
        const repos = Array.isArray(data.recentRepos) ? data.recentRepos.slice(0, 3) : [];
        const total = Math.max(0, Number(data.totalContributions ?? 0));

        if (!weeks.length && !commits.length && !repos.length) {
          showMessage("empty", labelEmpty);
          return;
        }

        // Render heatmap cells safely via DOM APIs
        const heatFrag = document.createDocumentFragment();
        for (const week of weeks) {
          if (!Array.isArray(week)) continue;
          for (const day of week) {
            const cell = document.createElement("span");
            const count = Math.max(0, Number(day?.count ?? 0));
            const lvl = Math.min(4, Math.max(0, Number(day?.level ?? 0)));
            cell.className = "gh-cell";
            cell.dataset.level = String(lvl);
            const word = count === 1 ? daySingular : dayPlural;
            if (day?.date) {
              cell.title = `${day.date}: ${count} ${word}`;
            }
            heatFrag.appendChild(cell);
          }
        }
        heatmapEl.replaceChildren(heatFrag);

        // Render 3 recent public commits
        const commitFrag = document.createDocumentFragment();
        if (commits.length) {
          for (const item of commits) {
            const li = document.createElement("li");
            li.className = "gh-row";

            const top = document.createElement("div");
            top.className = "gh-row-top";

            const url = safeGithubUrl(item.url);
            const link = url ? document.createElement("a") : document.createElement("span");
            link.className = "gh-row-link";
            link.textContent = item.repo || "repository";
            if (link instanceof HTMLAnchorElement) {
              link.href = url;
              link.target = "_blank";
              link.rel = "noopener noreferrer";
            }

            const dateEl = document.createElement("span");
            dateEl.className = "gh-row-meta";
            dateEl.textContent = formatShortDate(item.date || "");

            top.append(link, dateEl);

            const msg = document.createElement("p");
            msg.className = "gh-row-sub";
            msg.textContent = item.message || "";

            li.append(top, msg);
            commitFrag.appendChild(li);
          }
        } else {
          const emptyLi = document.createElement("li");
          emptyLi.className = "gh-row";
          const emptySub = document.createElement("p");
          emptySub.className = "gh-row-sub";
          emptySub.textContent = labelEmpty;
          emptyLi.appendChild(emptySub);
          commitFrag.appendChild(emptyLi);
        }
        commitsEl.replaceChildren(commitFrag);

        // Render 3 recently updated public repos
        const repoFrag = document.createDocumentFragment();
        if (repos.length) {
          for (const repo of repos) {
            const li = document.createElement("li");
            li.className = "gh-row";

            const top = document.createElement("div");
            top.className = "gh-row-top";

            const url = safeGithubUrl(repo.url);
            const link = url ? document.createElement("a") : document.createElement("span");
            link.className = "gh-row-link";
            link.textContent = repo.name || "repository";
            if (link instanceof HTMLAnchorElement) {
              link.href = url;
              link.target = "_blank";
              link.rel = "noopener noreferrer";
            }

            const meta = document.createElement("span");
            meta.className = "gh-row-meta";
            meta.textContent = repo.language || formatShortDate(repo.updatedAt || "");

            top.append(link, meta);

            const desc = document.createElement("p");
            desc.className = "gh-row-sub";
            desc.textContent = repo.description || labelNoDesc;

            li.append(top, desc);
            repoFrag.appendChild(li);
          }
        } else {
          const emptyLi = document.createElement("li");
          emptyLi.className = "gh-row";
          const emptySub = document.createElement("p");
          emptySub.className = "gh-row-sub";
          emptySub.textContent = labelEmpty;
          emptyLi.appendChild(emptySub);
          repoFrag.appendChild(emptyLi);
        }
        reposEl.replaceChildren(repoFrag);

        if (totalWrap && totalCountEl) {
          totalCountEl.textContent = total.toLocaleString(locale);
          totalWrap.hidden = false;
        }
        if (staleEl) {
          staleEl.hidden = !data.stale;
        }
        const syncedText = formatSyncTime(data.syncedAt || "");
        if (syncedText) {
          syncEl.textContent = `${labelSynced}: ${syncedText}`;
          syncEl.hidden = false;
        } else {
          syncEl.hidden = true;
        }

        loadingEl.hidden = true;
        msgEl.hidden = true;
        contentEl.hidden = false;
        bodyEl.dataset.ghState = data.stale ? "stale" : "ready";
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        showMessage("unavailable", labelUnavailable);
      });
  });
}

function setupInteractiveDesk(): void {
  const roots = document.querySelectorAll<HTMLElement>("[data-interactive-desk]");
  roots.forEach((root) => {
    const stage = root.querySelector<HTMLElement>("[data-desk-stage]");
    const tiltPlane = root.querySelector<HTMLElement>("[data-desk-tilt]");
    const idleEl = root.querySelector<HTMLElement>("[data-setup-idle]");
    const layers = Array.from(root.querySelectorAll<HTMLElement>("[data-desk-layer]"));
    const hits = Array.from(root.querySelectorAll<SVGElement>("[data-desk-hit]"));
    const triggers = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-setup-trigger]"));
    const rows = Array.from(root.querySelectorAll<HTMLElement>("[data-setup-row]"));
    const details = Array.from(root.querySelectorAll<HTMLElement>("[data-setup-detail]"));
    const resetBtns = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-setup-reset]"));
    if (!stage || !tiltPlane || !layers.length) return;

    const isFine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = prefersReducedMotion();
    const baseZ: Record<string, number> = {
      laptop: 2,
      earphones: 3,
      phone: 4,
      mouse: 5,
      keyboard: 6,
    };

    const layerMap = new Map<string, HTMLElement>();
    layers.forEach((el) => {
      if (el.dataset.deskLayer) layerMap.set(el.dataset.deskLayer, el);
    });

    let selectedId: string | null = null;
    let hoveredId: string | null = null;

    const syncState = () => {
      const activeId = selectedId ?? hoveredId;

      layers.forEach((layer) => {
        const id = layer.dataset.deskLayer || "";
        const isActive = id === activeId;
        layer.dataset.active = String(isActive);
        layer.style.zIndex = String(isActive ? 12 : (baseZ[id] ?? 2));

        const targetY = isActive ? (id === selectedId ? -16 : -12) : 0;
        if (reduced) {
          gsap.set(layer, { y: isActive ? -6 : 0 });
        } else {
          gsap.to(layer, {
            y: targetY,
            duration: isActive ? 0.32 : 0.28,
            ease: isActive ? "power3.out" : "power2.out",
            overwrite: "auto",
          });
        }
      });

      hits.forEach((hit) => {
        const isSelected = hit.dataset.deskHit === selectedId;
        hit.setAttribute("aria-pressed", String(isSelected));
      });

      triggers.forEach((btn) => {
        const isSelected = btn.dataset.setupTrigger === selectedId;
        btn.setAttribute("aria-pressed", String(isSelected));
      });

      rows.forEach((row) => {
        const id = row.dataset.setupRow || "";
        row.dataset.active = String(id === activeId);
      });

      if (idleEl) idleEl.hidden = Boolean(activeId);
      details.forEach((detail) => {
        detail.hidden = detail.dataset.setupDetail !== activeId;
      });
    };

    const selectDevice = (id: string | null, toggle = false) => {
      if (toggle && id && selectedId === id) {
        selectedId = null;
      } else {
        selectedId = id;
      }
      syncState();
    };

    // Subtle cursor-following perspective tilt (±4° max) — desktop fine pointer only
    let rotXTo: gsap.QuickToFunc | null = null;
    let rotYTo: gsap.QuickToFunc | null = null;

    const onStageMove = (ev: PointerEvent) => {
      if (!isFine || reduced || !rotXTo || !rotYTo) return;
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (ev.clientX - rect.left) / rect.width - 0.5; // -0.5..0.5
      const ny = (ev.clientY - rect.top) / rect.height - 0.5;
      rotYTo(nx * 8); // max ±4deg
      rotXTo(-ny * 8); // max ±4deg
    };

    const resetTilt = () => {
      if (rotXTo && rotYTo) {
        rotXTo(0);
        rotYTo(0);
      }
    };

    if (isFine && !reduced) {
      rotXTo = gsap.quickTo(tiltPlane, "rotationX", { duration: 0.45, ease: "power3.out" });
      rotYTo = gsap.quickTo(tiltPlane, "rotationY", { duration: 0.45, ease: "power3.out" });
      stage.addEventListener("pointermove", onStageMove, { passive: true });
      stage.addEventListener("pointerleave", resetTilt, { passive: true });
    }

    // Hit polygon interactions (mouse hover, click/tap, keyboard Enter/Space)
    hits.forEach((hit) => {
      const id = hit.dataset.deskHit || "";
      if (!id) return;

      const onEnter = () => {
        if (!isFine) return;
        hoveredId = id;
        syncState();
      };
      const onLeave = () => {
        if (!isFine) return;
        if (hoveredId === id) {
          hoveredId = null;
          syncState();
        }
      };
      const onClick = (ev: Event) => {
        ev.stopPropagation();
        selectDevice(id, true);
      };
      const onKey = (ev: KeyboardEvent) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          selectDevice(id, true);
        }
      };
      const onFocus = () => {
        hoveredId = id;
        syncState();
      };
      const onBlur = () => {
        if (hoveredId === id) {
          hoveredId = null;
          syncState();
        }
      };

      hit.addEventListener("pointerenter", onEnter, { passive: true });
      hit.addEventListener("pointerleave", onLeave, { passive: true });
      hit.addEventListener("click", onClick);
      hit.addEventListener("keydown", onKey);
      hit.addEventListener("focus", onFocus);
      hit.addEventListener("blur", onBlur);

      activeCleanupFns.push(() => {
        hit.removeEventListener("pointerenter", onEnter);
        hit.removeEventListener("pointerleave", onLeave);
        hit.removeEventListener("click", onClick);
        hit.removeEventListener("keydown", onKey);
        hit.removeEventListener("focus", onFocus);
        hit.removeEventListener("blur", onBlur);
      });
    });

    // Side list button interactions stay perfectly synced with the 2.5D desk
    triggers.forEach((btn) => {
      const id = btn.dataset.setupTrigger || "";
      if (!id) return;

      const onEnter = () => {
        if (!isFine) return;
        hoveredId = id;
        syncState();
      };
      const onLeave = () => {
        if (!isFine) return;
        if (hoveredId === id) {
          hoveredId = null;
          syncState();
        }
      };
      const onClick = (ev: Event) => {
        ev.stopPropagation();
        selectDevice(id, true);
      };

      btn.addEventListener("pointerenter", onEnter, { passive: true });
      btn.addEventListener("pointerleave", onLeave, { passive: true });
      btn.addEventListener("click", onClick);

      activeCleanupFns.push(() => {
        btn.removeEventListener("pointerenter", onEnter);
        btn.removeEventListener("pointerleave", onLeave);
        btn.removeEventListener("click", onClick);
      });
    });

    resetBtns.forEach((btn) => {
      const onReset = (ev: Event) => {
        ev.stopPropagation();
        selectedId = null;
        hoveredId = null;
        syncState();
      };
      btn.addEventListener("click", onReset);
      activeCleanupFns.push(() => btn.removeEventListener("click", onReset));
    });

    const onOutsideClick = (ev: MouseEvent) => {
      if (!selectedId) return;
      const target = ev.target as Node | null;
      if (target && !root.contains(target)) {
        selectedId = null;
        syncState();
      }
    };

    const onEscape = (ev: KeyboardEvent) => {
      if (ev.key === "Escape" && selectedId) {
        selectedId = null;
        syncState();
      }
    };

    document.addEventListener("click", onOutsideClick);
    document.addEventListener("keydown", onEscape);

    activeCleanupFns.push(() => {
      stage.removeEventListener("pointermove", onStageMove);
      stage.removeEventListener("pointerleave", resetTilt);
      document.removeEventListener("click", onOutsideClick);
      document.removeEventListener("keydown", onEscape);
      gsap.killTweensOf(tiltPlane);
      gsap.set(tiltPlane, { clearProps: "transform" });
      layers.forEach((layer) => {
        gsap.killTweensOf(layer);
        gsap.set(layer, { clearProps: "transform" });
        layer.dataset.active = "false";
      });
    });
  });
}

function init(): void {
  cleanup(true);
  const stored = getStoredTheme();
  const sysDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme = stored || (sysDark ? "dark" : "light");

  setupThemeToggle();
  setupHeaderScrollState();
  setupMobileDrawer();
  setupLanguageHashPreservation();
  setupAcademicSemester();
  setupBaliClock();
  setupMarquee();
  setupStackLift();
  setupPreviewSwitch();
  setupChapterTabs();
  setupToolkitFilter();
  setupGithubActivity();
  setupInteractiveDesk();
  setupPhotoLightbox();
  setupSpotifyEmbed();
  setupBrandEasterEgg();
  setupCurrentYear();
  setupCopyEmail();
  setupCustomCursor();

  // Passive no-op touchstart enables consistent CSS :active feedback on iOS Safari
  const onTouchActive = () => {};
  document.addEventListener("touchstart", onTouchActive, { passive: true });
  activeCleanupFns.push(() => document.removeEventListener("touchstart", onTouchActive));

  const welcomeRunning = setupWelcomeReveal(() => {
    setupMonogramEyes();
  });
  if (!welcomeRunning) {
    setupMonogramEyes();
  }
  setupMotion(welcomeRunning);
}

document.addEventListener("astro:page-load", init);
document.addEventListener("astro:before-swap", () => cleanup(false));
document.addEventListener("astro:after-swap", () => {
  const stored = getStoredTheme();
  const sysDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme = stored || (sysDark ? "dark" : "light");
});
