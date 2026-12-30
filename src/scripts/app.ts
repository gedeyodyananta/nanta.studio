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

// Paper carries the composition, Living follows input, Interface confirms actions.
const motion = {
  paper: { settle: 0.66, ease: "power3.out", turn: "power3.inOut", scrub: 0.28 },
  living: { follow: 0.4, respond: 0.24, ease: "power3.out" },
  interface: { duration: 0.24, ease: "power2.out", overwrite: "auto" },
} as const;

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
    xTo: gsap.quickTo(el, "x", { duration: motion.living.respond, ease: motion.living.ease }),
    yTo: gsap.quickTo(el, "y", { duration: motion.living.respond, ease: motion.living.ease }),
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

  const setSection = (hash: string) => {
    for (const link of links) link.setAttribute("href", link.pathname + hash);
  };

  const syncHashes = () => {
    let hash = location.hash;
    if (document.querySelector("[data-hero-stage]")) {
      const sections = document.querySelectorAll<HTMLElement>(
        "main section[id], [data-project], #music, #setup"
      );
      const probe = window.innerHeight * 0.42;
      for (const section of sections) {
        const box = section.getBoundingClientRect();
        if (box.top <= probe && box.bottom > probe) {
          hash = section.id === "home" ? "" : "#" + section.id;
        }
      }
    }
    setSection(hash);
  };

  // Resolve the visible section before the router handles a tap or keyboard activation.
  for (const link of links) {
    link.addEventListener("click", syncHashes, true);
    link.addEventListener("focus", syncHashes);
    activeCleanupFns.push(() => {
      link.removeEventListener("click", syncHashes, true);
      link.removeEventListener("focus", syncHashes);
    });
  }
  setSection(location.hash);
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

let setMarqueePauseReason: ((reason: string, paused: boolean) => void) | null = null;

function setupMarquee(): void {
  const roots = Array.from(document.querySelectorAll<HTMLElement>("[data-marquee]"));
  if (!roots.length) {
    setMarqueePauseReason = null;
    return;
  }

  const pauseReasons = new Set<string>();
  const sync = () => {
    const paused = String(pauseReasons.size > 0);
    roots.forEach((root) => {
      root.dataset.paused = paused;
    });
  };

  setMarqueePauseReason = (reason: string, paused: boolean) => {
    if (paused) pauseReasons.add(reason);
    else pauseReasons.delete(reason);
    sync();
  };

  const reduced = window.matchMedia(REDUCED_MOTION_QUERY);
  const syncReduced = () => setMarqueePauseReason?.("reduced", reduced.matches);
  syncReduced();

  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const dragItems = Array.from(document.querySelectorAll<HTMLElement>("[data-free-drag]"));

  const onDragEnter = () => {
    if (finePointer.matches) setMarqueePauseReason?.("drag-hover", true);
  };
  const onDragLeave = () => setMarqueePauseReason?.("drag-hover", false);
  const onDragFocus = () => setMarqueePauseReason?.("drag-focus", true);
  const onDragBlur = () => setMarqueePauseReason?.("drag-focus", false);
  const onDragPress = () => setMarqueePauseReason?.("drag-press", true);
  const onGlobalRelease = () => setMarqueePauseReason?.("drag-press", false);

  dragItems.forEach((el) => {
    el.addEventListener("pointerenter", onDragEnter);
    el.addEventListener("pointerleave", onDragLeave);
    el.addEventListener("focusin", onDragFocus);
    el.addEventListener("focusout", onDragBlur);
    el.addEventListener("pointerdown", onDragPress);
  });

  const onMarqueeEnter = () => {
    if (finePointer.matches) setMarqueePauseReason?.("marquee-hover", true);
  };
  const onMarqueeLeave = () => setMarqueePauseReason?.("marquee-hover", false);
  roots.forEach((root) => {
    root.addEventListener("pointerenter", onMarqueeEnter);
    root.addEventListener("pointerleave", onMarqueeLeave);
  });

  window.addEventListener("pointerup", onGlobalRelease);
  window.addEventListener("pointercancel", onGlobalRelease);
  reduced.addEventListener("change", syncReduced);

  activeCleanupFns.push(() => {
    dragItems.forEach((el) => {
      el.removeEventListener("pointerenter", onDragEnter);
      el.removeEventListener("pointerleave", onDragLeave);
      el.removeEventListener("focusin", onDragFocus);
      el.removeEventListener("focusout", onDragBlur);
      el.removeEventListener("pointerdown", onDragPress);
    });
    roots.forEach((root) => {
      root.removeEventListener("pointerenter", onMarqueeEnter);
      root.removeEventListener("pointerleave", onMarqueeLeave);
    });
    window.removeEventListener("pointerup", onGlobalRelease);
    window.removeEventListener("pointercancel", onGlobalRelease);
    reduced.removeEventListener("change", syncReduced);
    setMarqueePauseReason = null;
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

function onHorizontalSwipe(
  surface: HTMLElement | null,
  step: (direction: number) => void,
  opts?: { enableMouseDrag?: boolean; canDrag?: () => boolean }
) {
  if (!surface) return;
  let start: Touch | undefined;
  const begin = (event: TouchEvent) => {
    start = event.touches.length === 1 ? event.touches[0] : undefined;
  };
  const finish = (event: TouchEvent) => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = start.clientX - end.clientX;
    const dy = start.clientY - end.clientY;
    start = undefined;
    if (Math.abs(dx) >= 44 && Math.abs(dx) > 1.6 * Math.abs(dy)) step(Math.sign(dx));
  };
  surface.addEventListener("touchstart", begin, { passive: true });
  surface.addEventListener("touchend", finish, { passive: true });

  let mouseStart: { x: number; y: number; id: number } | undefined;
  const clearVisual = () => {
    surface.classList.remove("is-dragging");
    if (!prefersReducedMotion()) {
      gsap.to(surface, { x: 0, duration: 0.2, ease: "power2.out", clearProps: "transform" });
    } else {
      surface.style.transform = "";
    }
  };
  const onPointerDown = (event: PointerEvent) => {
    if (!opts?.enableMouseDrag || event.pointerType === "touch" || event.button !== 0) return;
    if (opts.canDrag && !opts.canDrag()) return;
    mouseStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
    surface.classList.add("is-dragging");
    try {
      surface.setPointerCapture(event.pointerId);
    } catch {
      // ignore if capture unavailable
    }
    event.preventDefault();
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!mouseStart || event.pointerId !== mouseStart.id || prefersReducedMotion()) return;
    const dx = gsap.utils.clamp(-72, 72, event.clientX - mouseStart.x);
    surface.style.transform = `translate3d(${dx * 0.6}px, 0, 0)`;
  };
  const onPointerEnd = (event: PointerEvent) => {
    if (!mouseStart || event.pointerId !== mouseStart.id) return;
    const dx = mouseStart.x - event.clientX;
    const dy = mouseStart.y - event.clientY;
    const id = mouseStart.id;
    mouseStart = undefined;
    try {
      if (surface.hasPointerCapture(id)) surface.releasePointerCapture(id);
    } catch {
      // ignore
    }
    surface.classList.remove("is-dragging");
    if (Math.abs(dx) >= 44 && Math.abs(dx) > 1.4 * Math.abs(dy)) {
      surface.style.transform = "";
      step(Math.sign(dx));
    } else {
      clearVisual();
    }
  };

  if (opts?.enableMouseDrag) {
    surface.addEventListener("pointerdown", onPointerDown);
    surface.addEventListener("pointermove", onPointerMove);
    surface.addEventListener("pointerup", onPointerEnd);
    surface.addEventListener("pointercancel", onPointerEnd);
  }

  activeCleanupFns.push(() => {
    surface.removeEventListener("touchstart", begin);
    surface.removeEventListener("touchend", finish);
    if (opts?.enableMouseDrag) {
      surface.removeEventListener("pointerdown", onPointerDown);
      surface.removeEventListener("pointermove", onPointerMove);
      surface.removeEventListener("pointerup", onPointerEnd);
      surface.removeEventListener("pointercancel", onPointerEnd);
    }
  });
}

function swipeTabs(
  surface: HTMLElement | null,
  tabs: HTMLButtonElement[],
  activate: (tab: HTMLButtonElement) => void
) {
  onHorizontalSwipe(surface, (direction) => {
    const current = tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
    const next = tabs[current + direction];
    if (!next) return;
    activate(next);
    const rail = next.parentElement;
    if (rail && rail.scrollWidth > rail.clientWidth) {
      rail.scrollLeft += next.getBoundingClientRect().left - rail.getBoundingClientRect().left - 12;
    }
  });
}

function attachSlidingIndicator(
  container: HTMLElement,
  mode: "pill" | "bar",
  insetX = 0
): (target: HTMLElement | null, immediate?: boolean) => void {
  const indicator = document.createElement("span");
  indicator.setAttribute(mode === "pill" ? "data-sliding-pill" : "data-sliding-bar", "");
  indicator.setAttribute("aria-hidden", "true");
  container.classList.add("has-sliding-indicator");
  container.prepend(indicator);

  let currentTarget: HTMLElement | null = null;
  let initialized = false;

  const move = (target: HTMLElement | null, immediate = false) => {
    currentTarget = target;
    if (!target || !target.offsetWidth) {
      indicator.style.opacity = "0";
      return;
    }

    const x = target.offsetLeft + insetX;
    const width = Math.max(0, target.offsetWidth - insetX * 2);
    const props =
      mode === "pill"
        ? { x, y: target.offsetTop, width, height: target.offsetHeight, opacity: 1 }
        : { x, width, opacity: 1 };

    if (immediate || !initialized || prefersReducedMotion()) {
      gsap.killTweensOf(indicator);
      gsap.set(indicator, props);
      initialized = true;
      return;
    }

    gsap.to(indicator, {
      ...props,
      duration: 0.26,
      ease: motion.living.ease,
      overwrite: "auto",
    });
  };

  let lastContainerWidth = container.offsetWidth;
  const ro = new ResizeObserver(() => {
    const nextWidth = container.offsetWidth;
    if (Math.abs(nextWidth - lastContainerWidth) < 0.5) return;
    lastContainerWidth = nextWidth;
    if (currentTarget) move(currentTarget, true);
  });
  ro.observe(container);
  activeCleanupFns.push(() => {
    ro.disconnect();
    gsap.killTweensOf(indicator);
    indicator.remove();
    container.classList.remove("has-sliding-indicator");
  });

  return move;
}

function setupHeaderIndicators(): void {
  const LANG_PREV_KEY = "nanta-prev-lang";
  let prevLang: string | null = null;
  try {
    prevLang = sessionStorage.getItem(LANG_PREV_KEY);
    if (prevLang) sessionStorage.removeItem(LANG_PREV_KEY);
  } catch {
    prevLang = null;
  }

  document.querySelectorAll<HTMLElement>("[data-lang-switch]").forEach((switcher) => {
    const moveLang = attachSlidingIndicator(switcher, "bar", 10);
    const activeLang = switcher.querySelector<HTMLAnchorElement>("[data-lang-link].is-active");
    const prevLink =
      prevLang && prevLang !== activeLang?.dataset.langLink
        ? switcher.querySelector<HTMLAnchorElement>(`[data-lang-link="${prevLang}"]`)
        : null;

    if (prevLink && activeLang && prevLink.offsetWidth && !prefersReducedMotion()) {
      moveLang(prevLink, true);
      requestAnimationFrame(() => moveLang(activeLang));
    } else {
      moveLang(activeLang, true);
    }

    switcher.querySelectorAll<HTMLAnchorElement>("[data-lang-link]").forEach((link) => {
      const onClick = () => {
        const targetLang = link.dataset.langLink;
        const currentLang = activeLang?.dataset.langLink;
        if (!targetLang || targetLang === currentLang) return;
        try {
          if (currentLang) sessionStorage.setItem(LANG_PREV_KEY, currentLang);
        } catch {
          // Ignore restricted storage
        }
        moveLang(link);
      };
      link.addEventListener("click", onClick);
      activeCleanupFns.push(() => link.removeEventListener("click", onClick));
    });
  });

  const nav = document.querySelector<HTMLElement>(".desktop-nav");
  if (!nav) return;
  const moveNav = attachSlidingIndicator(nav, "pill", 0);
  const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>(".nav-link"));
  const initialActive = links.find((l) => l.getAttribute("aria-current") === "page") ?? null;
  moveNav(initialActive, true);

  const sectionPairs = links
    .map((link) => {
      const hash = link.getAttribute("href")?.split("#")[1];
      const el = hash ? document.getElementById(hash) : null;
      return el ? { link, el } : null;
    })
    .filter((pair): pair is { link: HTMLAnchorElement; el: HTMLElement } => Boolean(pair));

  if (!sectionPairs.length) return;

  const setActiveNav = (activeLink: HTMLAnchorElement | null) => {
    links.forEach((l) => {
      if (l === activeLink) l.setAttribute("aria-current", "page");
      else l.removeAttribute("aria-current");
    });
    moveNav(activeLink);
  };

  const ratios = new Map<HTMLElement, number>();
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => ratios.set(e.target as HTMLElement, e.intersectionRatio));
      if (window.scrollY < 180) {
        setActiveNav(null);
        return;
      }
      let best: { link: HTMLAnchorElement; el: HTMLElement } | null = null;
      let bestRatio = 0.08;
      for (const pair of sectionPairs) {
        const r = ratios.get(pair.el) ?? 0;
        if (r > bestRatio) {
          bestRatio = r;
          best = pair;
        }
      }
      if (best) setActiveNav(best.link);
    },
    { threshold: [0, 0.12, 0.28, 0.5, 0.75], rootMargin: "-14% 0px -32% 0px" }
  );

  sectionPairs.forEach(({ el }) => observer.observe(el));
  activeCleanupFns.push(() => observer.disconnect());
}

function setupChapterTabs(): void {
  const roots = document.querySelectorAll<HTMLElement>("[data-chapter-tabs]");
  roots.forEach((root) => {
    const tablist = root.querySelector<HTMLElement>(".chapter-tablist");
    const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const panels = Array.from(root.querySelectorAll<HTMLElement>('[role="tabpanel"]'));
    if (!tabs.length) return;

    const moveBar = tablist ? attachSlidingIndicator(tablist, "bar", 4) : null;
    let currentIdx = Math.max(
      0,
      tabs.findIndex((t) => t.getAttribute("aria-selected") === "true")
    );
    moveBar?.(tabs[currentIdx], true);

    const activate = (nextTab: HTMLButtonElement, moveFocus = false) => {
      const nextIdx = tabs.indexOf(nextTab);
      const dir = nextIdx >= currentIdx ? 1 : -1;
      currentIdx = nextIdx;

      const targetId = nextTab.dataset.tabTarget;
      tabs.forEach((tab) => {
        const selected = tab === nextTab;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
      });
      moveBar?.(nextTab);

      panels.forEach((panel) => {
        const match = panel.dataset.tabPanel === targetId;
        panel.hidden = !match;
        if (match && !prefersReducedMotion()) {
          gsap.killTweensOf(panel);
          gsap.fromTo(
            panel,
            { opacity: 0, x: dir * 10 },
            {
              opacity: 1,
              x: 0,
              duration: 0.22,
              ease: "power2.out",
              overwrite: "auto",
              clearProps: "transform,opacity",
            }
          );
        }
      });

      if (moveFocus) nextTab.focus();
    };

    swipeTabs(root.querySelector(".chapter-panels"), tabs, activate);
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
    const tablist = root.querySelector<HTMLElement>(".preview-tablist");
    const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-preview-btn]"));
    const panels = Array.from(root.querySelectorAll<HTMLElement>("[data-preview-panel]"));
    if (!tabs.length) return;

    const movePill = tablist ? attachSlidingIndicator(tablist, "pill", 0) : null;
    let currentIdx = Math.max(
      0,
      tabs.findIndex((t) => t.getAttribute("aria-selected") === "true")
    );
    let transitionSeq = 0;
    movePill?.(tabs[currentIdx], true);

    const activate = (nextBtn: HTMLButtonElement, moveFocus = false) => {
      const nextIdx = tabs.indexOf(nextBtn);
      if (nextIdx === currentIdx) {
        if (moveFocus) nextBtn.focus();
        return;
      }
      const prevIdx = currentIdx;
      const dir = nextIdx >= prevIdx ? 1 : -1;
      currentIdx = nextIdx;
      const seq = ++transitionSeq;

      const target = nextBtn.dataset.previewBtn;
      const outgoing = panels.find(
        (p) => p.dataset.previewPanel === tabs[prevIdx]?.dataset.previewBtn
      );
      const incoming = panels.find((p) => p.dataset.previewPanel === target);

      tabs.forEach((tab) => {
        const selected = tab === nextBtn;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
      });
      movePill?.(nextBtn);

      if (prefersReducedMotion() || !incoming) {
        panels.forEach((panel) => {
          gsap.killTweensOf(panel);
          panel.classList.remove("is-exiting");
          panel.removeAttribute("aria-hidden");
          panel.hidden = panel !== incoming;
          gsap.set(panel, { clearProps: "transform,opacity,zIndex" });
        });
        if (moveFocus) nextBtn.focus();
        return;
      }

      // Synchronized interruptible cross-slide on shared 16:10 grid stage (no blank/dark flash).
      panels.forEach((panel) => {
        if (panel === incoming || panel === outgoing) return;
        gsap.killTweensOf(panel);
        panel.classList.remove("is-exiting");
        panel.hidden = true;
        gsap.set(panel, { clearProps: "transform,opacity,zIndex" });
      });

      const currentInX = Number(gsap.getProperty(incoming, "x")) || 0;
      const currentInOpacity = incoming.hidden ? 0 : Number(gsap.getProperty(incoming, "opacity"));

      if (outgoing && outgoing !== incoming) {
        gsap.killTweensOf(outgoing);
        outgoing.hidden = false;
        outgoing.classList.add("is-exiting");
        outgoing.setAttribute("aria-hidden", "true");
        gsap.set(outgoing, { zIndex: 1 });
        gsap.to(outgoing, {
          opacity: 0,
          x: -dir * 16,
          duration: 0.24,
          ease: motion.living.ease,
          overwrite: "auto",
          onComplete: () => {
            if (seq !== transitionSeq) return;
            outgoing.classList.remove("is-exiting");
            outgoing.hidden = true;
            outgoing.removeAttribute("aria-hidden");
            gsap.set(outgoing, { clearProps: "transform,opacity,zIndex" });
          },
        });
      }

      gsap.killTweensOf(incoming);
      const wasHidden = incoming.hidden;
      incoming.classList.remove("is-exiting");
      incoming.removeAttribute("aria-hidden");
      incoming.hidden = false;
      gsap.set(incoming, { zIndex: 2 });
      gsap.fromTo(
        incoming,
        {
          opacity: wasHidden ? 0 : Math.min(currentInOpacity, 0.92),
          x: wasHidden ? dir * 16 : currentInX || dir * 16,
        },
        {
          opacity: 1,
          x: 0,
          duration: 0.28,
          ease: motion.living.ease,
          overwrite: "auto",
          clearProps: "transform,opacity,zIndex",
        }
      );

      if (moveFocus) nextBtn.focus();
    };

    swipeTabs(root.querySelector(".showcase-mat"), tabs, activate);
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
  const figureEl = dialog.querySelector<HTMLElement>("[data-lb-figure]");
  const hintEl = dialog.querySelector<HTMLElement>("[data-lb-hint]");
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
        phEl.toggleAttribute("data-flow", Boolean(item.dataset.flowTitle));
        const tag = phEl.querySelector("[data-lb-ph-tag]");
        if (tag) tag.textContent = item.dataset.flowTitle || dialog.dataset.placeholderTag || "";
        if (phTitle) phTitle.textContent = title;
      } else {
        phEl.hidden = true;
        imgEl.hidden = false;
        imgEl.dataset.projectCrop = item.dataset.projectCrop ?? "";
        imgEl.style.setProperty("--focus-y", item.style.getPropertyValue("--focus-y"));
        imgEl.src = src;
        imgEl.alt = alt;
      }
    }

    if (captionEl) captionEl.textContent = caption;
    if (counterEl) {
      counterEl.textContent = groupItems.length > 1 ? `${idx + 1} / ${groupItems.length}` : title;
    }

    const canBrowse = groupItems.length > 1;
    if (prevBtn) prevBtn.hidden = !canBrowse;
    if (nextBtn) nextBtn.hidden = !canBrowse;
    if (hintEl) hintEl.hidden = !canBrowse;
    if (figureEl) figureEl.classList.toggle("is-draggable", canBrowse);
  };

  const openFor = (trigger: HTMLElement) => {
    lastTrigger = trigger;
    const group = trigger.dataset.lightboxGroup;
    groupItems = group ? triggers.filter((t) => t.dataset.lightboxGroup === group) : [trigger];
    renderSlide(Math.max(0, groupItems.indexOf(trigger)));
    const originRect = trigger.getBoundingClientRect();
    if (typeof dialog.showModal === "function" && !dialog.open) {
      dialog.showModal();
    }
    if (!prefersReducedMotion() && imgEl && !imgEl.hidden) {
      const targetRect = imgEl.getBoundingClientRect();
      if (targetRect.width > 0 && originRect.width > 0) {
        const dx =
          originRect.left + originRect.width / 2 - (targetRect.left + targetRect.width / 2);
        const dy =
          originRect.top + originRect.height / 2 - (targetRect.top + targetRect.height / 2);
        const s = Math.max(0.28, Math.min(1, originRect.width / targetRect.width));
        gsap.killTweensOf(imgEl);
        gsap.fromTo(
          imgEl,
          { x: dx, y: dy, scale: s, opacity: 0.72 },
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.34,
            ease: motion.paper.ease,
            clearProps: "transform,opacity",
          }
        );
      }
    }
    const shell = dialog.querySelector<HTMLElement>(".lb-shell");
    if (shell && !prefersReducedMotion()) {
      gsap.killTweensOf(shell);
      gsap.fromTo(
        shell,
        { opacity: 0, scale: 0.97 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.24,
          ease: "power2.out",
          clearProps: "transform,opacity",
        }
      );
    }
  };

  let isClosing = false;
  const closeWithMotion = () => {
    if (!dialog.open || isClosing) return;
    if (prefersReducedMotion()) {
      dialog.close();
      return;
    }
    const shell = dialog.querySelector<HTMLElement>(".lb-shell");
    if (!shell) {
      dialog.close();
      return;
    }
    isClosing = true;
    gsap.killTweensOf(shell);
    if (imgEl && lastTrigger && !imgEl.hidden) {
      const targetRect = imgEl.getBoundingClientRect();
      const destRect = lastTrigger.getBoundingClientRect();
      if (targetRect.width > 0 && destRect.width > 0) {
        const dx = destRect.left + destRect.width / 2 - (targetRect.left + targetRect.width / 2);
        const dy = destRect.top + destRect.height / 2 - (targetRect.top + targetRect.height / 2);
        const s = Math.max(0.32, Math.min(1, destRect.width / targetRect.width));
        gsap.to(imgEl, {
          x: dx,
          y: dy,
          scale: s,
          opacity: 0.35,
          duration: 0.2,
          ease: "power2.in",
        });
      }
    }
    gsap.to(shell, {
      opacity: 0,
      scale: 0.96,
      duration: 0.2,
      ease: "power2.in",
      onComplete: () => {
        isClosing = false;
        gsap.set(shell, { clearProps: "transform,opacity" });
        if (imgEl) gsap.set(imgEl, { clearProps: "transform,opacity" });
        if (dialog.open) dialog.close();
      },
    });
  };

  const stepSlide = (delta: number) => {
    if (groupItems.length <= 1) return;
    renderSlide((activeIndex + delta + groupItems.length) % groupItems.length);
    if (figureEl && !prefersReducedMotion()) {
      gsap.killTweensOf(figureEl);
      gsap.fromTo(
        figureEl,
        { x: delta * 24, opacity: 0.65 },
        { x: 0, opacity: 1, ...motion.interface, clearProps: "transform,opacity" }
      );
    }
  };
  onHorizontalSwipe(figureEl, stepSlide, {
    enableMouseDrag: true,
    canDrag: () => groupItems.length > 1,
  });

  triggers.forEach((tr) => {
    const onClick = () => openFor(tr);
    tr.addEventListener("click", onClick);
    activeCleanupFns.push(() => tr.removeEventListener("click", onClick));
  });

  const onCloseBtn = () => closeWithMotion();
  const onPrev = () => stepSlide(-1);
  const onNext = () => stepSlide(1);
  const onBackdrop = (ev: MouseEvent) => {
    if (ev.target === dialog) closeWithMotion();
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
  const onCancel = (ev: Event) => {
    if (prefersReducedMotion()) return;
    ev.preventDefault();
    closeWithMotion();
  };
  const onDialogClose = () => {
    isClosing = false;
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
  dialog.addEventListener("cancel", onCancel);
  dialog.addEventListener("close", onDialogClose);

  activeCleanupFns.push(() => {
    closeBtn?.removeEventListener("click", onCloseBtn);
    prevBtn?.removeEventListener("click", onPrev);
    nextBtn?.removeEventListener("click", onNext);
    dialog.removeEventListener("click", onBackdrop);
    dialog.removeEventListener("keydown", onKey);
    dialog.removeEventListener("cancel", onCancel);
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

    // Warm the embed when the record is in view, before its controls arrive.
    // Using the official Spotify embed iframe + postMessage protocol avoids Spotify's eval()-based loader script
    // and keeps the site's strict Content Security Policy intact (no 'unsafe-eval').
    let observer: IntersectionObserver | null = null;
    let preloadTimer: number | undefined;
    if ((embedUrl || spotifyUri) && "IntersectionObserver" in window) {
      const visibleFraction = 0.33;
      observer = new IntersectionObserver(
        (entries) => {
          // A filter change can briefly move the card through the viewport.
          window.clearTimeout(preloadTimer);
          if ((entries.at(-1)?.intersectionRatio ?? 0) < visibleFraction) return;
          preloadTimer = window.setTimeout(() => {
            observer?.disconnect();
            observer = null;
            ensureIframe();
          }, motion.interface.duration * 1000);
        },
        { threshold: visibleFraction }
      );
      observer.observe(card);
    }

    toggleBtn.addEventListener("click", onToggle);
    activeCleanupFns.push(() => {
      disposed = true;
      window.clearTimeout(preloadTimer);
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
  const tablist = root.querySelector<HTMLElement>("[data-toolkit-tablist]");
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-toolkit-filter]"));
  const groups = Array.from(root.querySelectorAll<HTMLElement>("[data-toolkit-group]"));
  if (!tabs.length || !groups.length) return;

  const moveBar = tablist ? attachSlidingIndicator(tablist, "bar", 4) : null;
  let currentIdx = Math.max(
    0,
    tabs.findIndex((t) => t.getAttribute("aria-selected") === "true")
  );
  moveBar?.(tabs[currentIdx], true);

  const activate = (nextTab: HTMLButtonElement, moveFocus = false) => {
    const nextIdx = tabs.indexOf(nextTab);
    const dir = nextIdx >= currentIdx ? 1 : -1;
    currentIdx = nextIdx;

    const filter = nextTab.dataset.toolkitFilter || "all";
    tabs.forEach((tab) => {
      const selected = tab === nextTab;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    moveBar?.(nextTab);

    const visibleGroups: HTMLElement[] = [];
    groups.forEach((group) => {
      const match = filter === "all" || group.dataset.category === filter;
      group.hidden = !match;
      if (match) visibleGroups.push(group);
    });

    root.querySelector("studio-workbench")?.dispatchEvent(new Event("toolkit-filter"));
    if (visibleGroups.length && !prefersReducedMotion()) {
      gsap.killTweensOf(visibleGroups);
      gsap.fromTo(
        visibleGroups,
        { opacity: 0, x: dir * 10 },
        {
          opacity: 1,
          x: 0,
          duration: 0.22,
          ease: "power2.out",
          stagger: 0.03,
          overwrite: "auto",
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

  let heroChars: Element[] = [];
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearWelcomeOverlay();
    if (heroChars.length) gsap.set(heroChars, { clearProps: "opacity,transform" });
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
    welcomeTl.to(frontLayer, { yPercent: -100, duration: 0.72, ease: motion.paper.turn }, 0.34);
    welcomeTl.to(midLayer, { yPercent: -114, duration: 0.74, ease: motion.paper.turn }, 0.48);
    welcomeTl.to(backLayer, { yPercent: -114, duration: 0.76, ease: motion.paper.turn }, 0.62);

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

function setupWorkSheet(hero: HTMLElement) {
  const sheet = document.querySelector<HTMLElement>("[data-work-sheet]");
  const header = document.querySelector<HTMLElement>("[data-site-header]");
  const deck = hero.parentElement;
  if (!sheet || !header || !deck) return;

  // A tall Hero must scroll past the header before its bottom can stick.
  // CSS tracks browser chrome changes via dvh without intercepting touch.
  const sizeHero = () => {
    hero.style.setProperty("--hero-height", `${hero.offsetHeight}px`);
  };
  const observer = new ResizeObserver(sizeHero);
  observer.observe(hero);
  sizeHero();

  const media = gsap.matchMedia();
  media.add(
    "(prefers-reduced-motion: no-preference)",
    () => {
      hero.setAttribute("data-layered", "");
      // The leading edge travels with the document. Only the depth behind it
      // and the two reading beats inside the sheet follow the scrub.

      const turn = gsap.timeline({
        defaults: { ease: "sine.inOut" },
        scrollTrigger: {
          trigger: sheet,
          start: "top bottom",
          end: "top top",
          scrub: true,
        },
      });
      turn
        .fromTo("[data-sheet-shadow]", { opacity: 0 }, { opacity: 1, duration: 0.26 }, 0)
        .to("[data-hero-scrim]", { opacity: 1, duration: 0.84 }, 0)
        .to(".hybrid-canvas", { scale: 0.973, y: -8, duration: 0.76 }, 0)
        .to(".layer-portrait", { yPercent: 4, duration: 0.72 }, 0)
        .to(".layer-outdoors", { yPercent: -5, duration: 0.62 }, 0)
        .to(".layer-note", { yPercent: -18, duration: 0.68 }, 0.04)
        .from("[data-work-reveal='head']", { y: 18, duration: 0.47, ease: "sine.out" }, 0.16)
        .from("[data-work-reveal='stage']", { y: 32, duration: 0.66, ease: "sine.out" }, 0.34);

      // Tab focus can land on the pinned layer while the Work sheet covers it.
      const revealFocus = (event: FocusEvent) => {
        const target = event.target;
        if (!(target instanceof HTMLElement) || !target.matches(":focus-visible")) return;
        const box = target.getBoundingClientRect();
        const start = header.getBoundingClientRect().bottom + 10;
        const end = Math.min(innerHeight, sheet.getBoundingClientRect().top) - 10;
        if (box.top >= start && box.bottom <= end) return;

        const offset = box.top - hero.getBoundingClientRect().top;
        const origin = scrollY + deck.getBoundingClientRect().top;
        const beforeOverlap = origin - parseFloat(getComputedStyle(hero).top);
        window.scrollTo({
          top: Math.max(0, Math.min(beforeOverlap, origin + offset - start)),
          behavior: "instant",
        });
      };
      hero.addEventListener("focusin", revealFocus);
      return () => {
        hero.removeEventListener("focusin", revealFocus);
        hero.removeAttribute("data-layered");
      };
    },
    deck
  );
  activeCleanupFns.push(() => {
    observer.disconnect();
    media.revert();
    hero.style.removeProperty("--hero-height");
  });
}

function setupSectionTransitions(): void {
  // Keep the Subak silhouette intact. The terrace layers move inside the cut.
  const subakContainers = document.querySelectorAll<HTMLElement>("[data-subak-container]");
  subakContainers.forEach((container) => {
    const work = container.classList.contains("is-work");
    const turn = gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start: work ? "top bottom" : "top 99%",
        end: work ? "top 24%" : "max",
        scrub: true,
      },
    });
    if (work) {
      turn
        .fromTo(
          container.querySelector(".is-surface"),
          { scaleY: 0.25 },
          { scaleY: 1.16, duration: 1 },
          0
        )
        .fromTo(
          container.querySelector(".is-tint"),
          { scaleY: 0.5 },
          { scaleY: 1.08, duration: 0.83 },
          0.17
        );
    }
    const strata = container.querySelectorAll<SVGElement>("[data-subak-drift]");
    strata.forEach((node) => {
      const shift = Number(node.dataset.subakDrift || 0);
      if (!shift) return;
      turn.fromTo(node, { y: -shift }, { y: shift, duration: 1, ease: "sine.inOut" }, 0);
    });
  });

  // Gentle vertical paper-layer rhythm across sections without competing
  // sideways jitter or transforms on view-transitioned media frames.
  const travel = () => Math.min(44, innerHeight * 0.048);
  const seam = (trigger: string | Element, edge = "top", end = "28%") =>
    gsap.timeline({
      defaults: { ease: "sine.inOut", duration: 1 },
      scrollTrigger: {
        trigger,
        start: `${edge} 96%`,
        end: `clamp(${edge} ${end})`,
        scrub: true,
        invalidateOnRefresh: true,
      },
    });

  // Subtle vertical settle for each project band's text column (leaving
  // .showcase-mat free for shared-element View Transition continuity).
  document.querySelectorAll<HTMLElement>("#work [data-project]").forEach((band, idx) => {
    if (idx === 0) return;
    const body = band.querySelector(".showcase-body");
    if (!body) return;
    seam(band, "top", "35%").from(body, { y: () => travel() * 0.72, duration: 0.85 }, 0);
  });

  // Calm editorial handoff between major sections.
  seam("#about", "top", "32%")
    .to("#work .work-inner", { y: () => travel() * 0.25 }, 0)
    .from("#about .about-grid", { y: () => travel() * 0.65, duration: 0.82 }, 0.04);

  seam("#toolkit", "top", "32%")
    .to("#about .about-grid", { y: () => -travel() * 0.24 }, 0)
    .from(
      ".toolkit-head, .toolkit-groups",
      { y: () => travel() * 0.62, stagger: 0.08, duration: 0.78 },
      0.04
    );

  seam("#github", "top", "36%")
    .to("#toolkit > .container-shell", { y: () => -travel() * 0.24 }, 0)
    .from("#github > .container-shell", { y: () => travel() * 0.45, duration: 0.8 }, 0);

  const journal = document.querySelector<HTMLElement>(".journal");
  if (journal) {
    seam("#beyond", "top", "42%")
      .to(".gh-head, .gh-body", { y: () => -travel() * 0.2, stagger: 0.08 }, 0)
      .from(journal, { y: () => travel() * 0.55, duration: 0.82 }, 0);
  }

  seam("#setup", "top", "36%")
    .to(".scrapbook-wall", { y: () => travel() * 0.22 }, 0.08)
    .from(".setup-head", { y: () => Math.min(18, travel() * 0.4), duration: 0.76 }, 0);

  seam("#contact", "top", "22%")
    .to(".setup-panel", { y: () => travel() * 0.3 }, 0)
    .from(".contact-grid", { y: () => travel() * 0.55, duration: 0.82 }, 0.04);

  gsap
    .timeline({
      defaults: { ease: "sine.inOut", duration: 1 },
      scrollTrigger: { trigger: ".site-footer", start: "top bottom", end: "max", scrub: true },
    })
    .from(".footer-inner", { y: 16 }, 0);

  // Distinct restrained accents per section: Polaroid settle, WITA poster settle, Endek loom reveal.
  const polaroid = document.querySelector<HTMLElement>("#about .studio-polaroid");
  if (polaroid) {
    gsap.from(polaroid, {
      y: 22,
      rotation: 4.2,
      duration: 0.72,
      ease: motion.paper.ease,
      clearProps: "transform",
      scrollTrigger: { trigger: polaroid, start: "top 86%", once: true },
    });
  }

  const witaPoster = document.querySelector<HTMLElement>("#contact .wita-poster");
  if (witaPoster) {
    gsap.from(witaPoster, {
      y: 18,
      rotation: -2.8,
      duration: 0.65,
      ease: motion.paper.ease,
      clearProps: "transform",
      scrollTrigger: { trigger: witaPoster, start: "top 88%", once: true },
    });
  }

  const endek = document.querySelector<HTMLElement>(".endek-selvedge");
  if (endek) {
    gsap.from(endek, {
      clipPath: "inset(0 100% 0 0)",
      duration: 0.9,
      ease: "power2.out",
      clearProps: "clipPath",
      scrollTrigger: { trigger: ".site-footer", start: "top 96%", once: true },
    });
  }
}

function setupMotion(deferHeroEntrance = false): void {
  const heroStage = document.querySelector<HTMLElement>("[data-hero-stage]");
  const boundsEl = document.querySelector<HTMLElement>("[data-sticker-bounds]");
  const draggables = Array.from(document.querySelectorAll<HTMLElement>("[data-free-drag]"));
  const resetBtn = document.querySelector<HTMLButtonElement>("[data-sticker-reset]");
  if (heroStage) {
    setupWorkSheet(heroStage);
    const transitions = gsap.matchMedia();
    transitions.add("(prefers-reduced-motion: no-preference)", setupSectionTransitions);
    activeCleanupFns.push(() => transitions.revert());
  }

  // Keep dragging operable via pointer AND keyboard even when motion is reduced
  if (heroStage && boundsEl && draggables.length) {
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

    const identity = boundsEl.querySelector<HTMLElement>(".identity-foreground")!;
    const touch = window.matchMedia("(any-pointer: coarse)");

    // Express the canvas and protected text in the same translation coordinates
    // GSAP uses. Measure once per gesture, never on every pointer event.
    const movementArea = (el: HTMLElement) => {
      const canvas = boundsEl.getBoundingClientRect();
      const stage = heroStage.getBoundingClientRect();
      const item = el.getBoundingClientRect();
      const scale = canvas.width / boundsEl.offsetWidth;
      const x = Number(gsap.getProperty(el, "x"));
      const y = Number(gsap.getProperty(el, "y"));
      const horizontal = (delta: number) => x + delta / scale;
      const vertical = (delta: number) => y + delta / scale;
      const lift = el.classList.contains("desk-print") ? 14 : 0;
      const pad = 5 + Math.abs(Number(el.parentElement?.dataset.depth ?? 0)) * 0.5;
      const bounds = {
        minX: horizontal(stage.left - item.left) + pad,
        maxX: horizontal(stage.right - item.right) - pad,
        minY: vertical(canvas.top - item.top) + pad + lift,
        maxY: vertical(canvas.bottom - item.bottom) - pad,
      };

      // Subtract the translations that would put any part of the rotated
      // print over the copy. The remaining strips include the corners.
      let areas = [bounds];
      for (const target of identity.querySelectorAll<HTMLElement>(
        ".name-lockup, .identity-bio, .work-link, .tidy-btn"
      )) {
        if (!target.offsetWidth) continue;
        const rect = target.getBoundingClientRect();
        const gap = pad + 6;
        const left = horizontal(rect.left - item.right) - gap;
        const right = horizontal(rect.right - item.left) + gap;
        const above = vertical(rect.top - item.bottom) - gap;
        const below = vertical(rect.bottom - item.top) + gap + lift;
        areas = areas.flatMap((area) => {
          if (area.maxX <= left || area.minX >= right || area.maxY <= above || area.minY >= below)
            return [area];
          return [
            { ...area, maxX: left },
            { ...area, minX: right },
            { ...area, maxY: above },
            { ...area, minY: below },
          ].filter((r) => r.minX <= r.maxX && r.minY <= r.maxY);
        });
      }

      const constrain = (point: gsap.Point2D) => {
        let best = { x: 0, y: 0 };
        let distance = Infinity;
        for (const area of areas) {
          const px = gsap.utils.clamp(area.minX, area.maxX, point.x);
          const py = gsap.utils.clamp(area.minY, area.maxY, point.y);
          const d = (px - point.x) ** 2 + (py - point.y) ** 2;
          if (d < distance) {
            distance = d;
            best = { x: px, y: py };
            if (d === 0) break;
          }
        }
        return best;
      };
      return { bounds, constrain };
    };

    // Only the grip captures a two-axis touch gesture. The rest of each
    // print stays available for native vertical scrolling and pinch zoom.
    activeDraggables = draggables.map((el) => {
      const grip = el.querySelector<HTMLElement>("[data-drag-grip]")!;
      let area: ReturnType<typeof movementArea>;
      const [drag] = Draggable.create(el, {
        trigger: touch.matches ? grip : el,
        type: "x,y",
        inertia: !prefersReducedMotion(),
        edgeResistance: 1,
        liveSnap: { points: (point: gsap.Point2D) => area?.constrain(point) ?? point },
        onPressInit() {
          area = movementArea(el);
          this.vars.bounds = area.bounds;
          this.vars.inertia = !prefersReducedMotion();
        },
        onDragStart() {
          dismissHint();
          setMarqueePauseReason?.("dragging", true);
          area = movementArea(el);
          if (!prefersReducedMotion()) {
            gsap.to(el, { scale: 1.025, duration: 0.16, ease: "power2.out" });
          }
        },
        onDragEnd() {
          setMarqueePauseReason?.("dragging", false);
          if (!prefersReducedMotion()) {
            gsap.to(el, { scale: 1, duration: 0.24, ease: "back.out(1.6)" });
          }
        },
      });
      if (touch.matches) {
        const mouseDrag = (event: PointerEvent) => {
          if (event.pointerType === "mouse" && event.button === 0 && event.target !== grip) {
            drag.startDrag(event);
          }
        };
        el.addEventListener("pointerdown", mouseDrag);
        activeCleanupFns.push(() => el.removeEventListener("pointerdown", mouseDrag));
      }
      return drag;
    });

    const layout = new ResizeObserver(() => {
      for (const drag of activeDraggables) {
        const el = drag.target as HTMLElement;
        if (!el.offsetWidth || !(drag.x || drag.y) || drag.isPressed) continue;
        const area = movementArea(el);
        gsap.killTweensOf(el, "x,y");
        gsap.set(el, area.constrain(drag));
        drag.applyBounds(area.bounds);
      }
    });
    layout.observe(boundsEl);
    layout.observe(identity);
    activeCleanupFns.push(() => layout.disconnect());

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
          gsap.killTweensOf(el, "x,y");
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

        dismissHint();
        gsap.killTweensOf(el, "x,y");
        const area = movementArea(el);
        gsap.set(
          el,
          area.constrain({
            x: Number(gsap.getProperty(el, "x")) + dx,
            y: Number(gsap.getProperty(el, "y")) + dy,
          })
        );
        Draggable.get(el)?.update();
        announce(movedMsg);
      };

      el.addEventListener("keydown", onKeyDown);
      activeCleanupFns.push(() => el.removeEventListener("keydown", onKeyDown));
    });

    if (resetBtn) {
      const onReset = () => {
        gsap.killTweensOf(draggables, "x,y");
        gsap.to(draggables, {
          x: 0,
          y: 0,
          duration: prefersReducedMotion() ? 0 : 0.55,
          stagger: prefersReducedMotion() ? 0 : 0.04,
          ease: motion.paper.ease,
          onComplete: () => {
            activeDraggables.forEach((d) => {
              d.update();
              d.target.parentElement?.style.removeProperty("z-index");
            });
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
          xTo: gsap.quickTo(el, "x", { duration: motion.living.follow, ease: motion.living.ease }),
          yTo: gsap.quickTo(el, "y", { duration: motion.living.follow, ease: motion.living.ease }),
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

    // Move the image inside the print, leaving the frame free to respond to touch.
    const parallaxNodes = document.querySelectorAll<HTMLElement>("[data-parallax-y]");
    parallaxNodes.forEach((el) => {
      const offset = Number(el.dataset.parallaxY || -24);
      gsap.fromTo(
        el.querySelector(".scrap-photo") ?? el,
        { y: -offset / 2, scale: 1.1 },
        {
          y: offset / 2,
          ease: "none",
          scrollTrigger: {
            trigger: el.parentElement || el,
            start: "top bottom",
            end: "bottom top",
            scrub: motion.paper.scrub,
          },
        }
      );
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
        y: 18,
        duration: motion.paper.settle,
        ease: motion.paper.ease,
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true,
        },
      });
    });

    // Standalone case studies keep the shorter gallery reveal.
    const prints = document.querySelectorAll<HTMLElement>(
      ".gallery-grid:not(.flow-index) [data-scrap-item]"
    );
    for (const print of prints) {
      const target = print.querySelector(
        ".gallery-mat, .polaroid-frame, .scrap-photo, .vinyl-slot"
      );
      if (!target) continue;
      gsap.from(target, {
        clipPath: "inset(0 0 12% 0)",
        ease: motion.paper.ease,
        duration: motion.paper.settle,
        clearProps: "clipPath",
        scrollTrigger: { trigger: print, start: "top 84%", once: true },
      });
    }

    if (!isFinePointer) {
      // Touch users move the page under the prints instead of hovering over them.
      for (const layer of document.querySelectorAll<HTMLElement>("[data-depth]")) {
        if (!layer.offsetWidth) continue;
        gsap.fromTo(
          layer,
          { y: 0 },
          {
            y: -Number(layer.dataset.depth) * 0.65,
            ease: "none",
            scrollTrigger: {
              trigger: layer,
              start: "center 65%",
              end: "bottom top",
              scrub: motion.paper.scrub,
            },
          }
        );
      }
    }

    // Filtering the toolkit or expanding notes moves every subsequent scroll cue.
    const main = document.querySelector("main");
    if (main) {
      let height = main.offsetHeight;
      const observer = new ResizeObserver(() => {
        if (main.offsetHeight === height) return;
        height = main.offsetHeight;
        ScrollTrigger.refresh(true);
      });
      observer.observe(main);
      activeCleanupFns.push(() => observer.disconnect());
    }
    const trim = document.querySelector(".endek-selvedge");
    if (trim) {
      gsap.from(trim, {
        scaleX: 0.75,
        transformOrigin: "left",
        ease: "none",
        scrollTrigger: {
          trigger: trim.parentElement,
          start: "top bottom",
          end: "bottom bottom",
          scrub: true,
        },
      });
    }

    // 9. Subtle magnetic pull for fine-pointer devices only
    if (isFinePointer) {
      const magneticEls = document.querySelectorAll<HTMLElement>("[data-magnetic]");
      magneticEls.forEach((el) => {
        const xTo = gsap.quickTo(el, "x", {
          duration: motion.living.respond,
          ease: motion.living.ease,
        });
        const yTo = gsap.quickTo(el, "y", {
          duration: motion.living.respond,
          ease: motion.living.ease,
        });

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

      triggers.forEach((btn) => {
        const isSelected = btn.dataset.setupTrigger === selectedId;
        btn.setAttribute("aria-pressed", String(isSelected));
      });

      rows.forEach((row) => {
        const id = row.dataset.setupRow || "";
        row.dataset.active = String(id === activeId);
      });

      if (idleEl) idleEl.hidden = Boolean(activeId);
      hits.forEach((hit) => {
        hit.dataset.active = String(hit.dataset.deskHit === activeId);
      });
      details.forEach((detail) => {
        const isMatch = detail.dataset.setupDetail === activeId;
        const wasHidden = detail.hidden;
        detail.hidden = !isMatch;
        if (isMatch && wasHidden && !reduced) {
          gsap.killTweensOf(detail);
          gsap.fromTo(
            detail,
            { opacity: 0, y: 8 },
            {
              opacity: 1,
              y: 0,
              duration: 0.24,
              ease: "power2.out",
              overwrite: "auto",
              clearProps: "transform,opacity",
            }
          );
        }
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

    onHorizontalSwipe(stage, (direction) => {
      const index = triggers.findIndex((button) => button.dataset.setupTrigger === selectedId);
      const next =
        index < 0
          ? direction > 0
            ? 0
            : triggers.length - 1
          : (index + direction + triggers.length) % triggers.length;
      selectDevice(triggers[next].dataset.setupTrigger ?? null);
    });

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
      rotXTo = gsap.quickTo(tiltPlane, "rotationX", {
        duration: motion.living.follow,
        ease: motion.living.ease,
      });
      rotYTo = gsap.quickTo(tiltPlane, "rotationY", {
        duration: motion.living.follow,
        ease: motion.living.ease,
      });
      stage.addEventListener("pointermove", onStageMove, { passive: true });
      stage.addEventListener("pointerleave", resetTilt, { passive: true });
    }

    // Hit polygon pointer sync (keyboard & screen reader access lives on HTML list buttons)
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

      hit.addEventListener("pointerenter", onEnter, { passive: true });
      hit.addEventListener("pointerleave", onLeave, { passive: true });
      hit.addEventListener("click", onClick);

      activeCleanupFns.push(() => {
        hit.removeEventListener("pointerenter", onEnter);
        hit.removeEventListener("pointerleave", onLeave);
        hit.removeEventListener("click", onClick);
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

    const restoreTriggerFocus = (id: string | null) => {
      if (!id) return;
      const trigger = triggers.find((btn) => btn.dataset.setupTrigger === id);
      trigger?.focus();
    };

    resetBtns.forEach((btn) => {
      const onReset = (ev: Event) => {
        ev.stopPropagation();
        const prev = selectedId;
        selectedId = null;
        hoveredId = null;
        syncState();
        restoreTriggerFocus(prev);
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
        const prev = selectedId;
        const active = document.activeElement;
        const insideDetail = Boolean(
          active && root.querySelector(".setup-detail-slot")?.contains(active)
        );
        selectedId = null;
        syncState();
        if (insideDetail) restoreTriggerFocus(prev);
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

function setupProjectReturnContinuity(): void {
  const RETURN_KEY = "nanta-return-project";

  // Track the exact project opened from Selected Work so browser Back / Back to work restores it.
  document.querySelectorAll<HTMLAnchorElement>("[data-project-nav]").forEach((link) => {
    const onClick = () => {
      const id = link.dataset.projectNav;
      if (!id) return;
      try {
        sessionStorage.setItem("nanta-last-project", id);
      } catch {
        // Ignore restricted storage
      }
    };
    link.addEventListener("click", onClick);
    activeCleanupFns.push(() => link.removeEventListener("click", onClick));
  });

  // Also restore on scroll-back near top to keep header active indicator clear.
  const navClear = () => {
    if (window.scrollY < 160) {
      document.querySelectorAll<HTMLAnchorElement>(".desktop-nav .nav-link").forEach((l) => {
        if (!location.pathname.includes("/work/") && !location.pathname.includes("/proyek/")) {
          l.removeAttribute("aria-current");
        }
      });
      const pill = document.querySelector<HTMLElement>(".desktop-nav [data-sliding-pill]");
      if (
        pill &&
        !location.pathname.includes("/work/") &&
        !location.pathname.includes("/proyek/")
      ) {
        pill.style.opacity = "0";
      }
    }
  };
  window.addEventListener("scroll", navClear, { passive: true });
  activeCleanupFns.push(() => window.removeEventListener("scroll", navClear));

  document.querySelectorAll<HTMLAnchorElement>("[data-return-project]").forEach((link) => {
    const onClick = () => {
      const id = link.dataset.returnProject;
      if (!id) return;
      try {
        sessionStorage.setItem(RETURN_KEY, id);
      } catch {
        // Ignore restricted storage
      }
    };
    link.addEventListener("click", onClick);
    activeCleanupFns.push(() => link.removeEventListener("click", onClick));
  });

  if (!document.querySelector("#work")) return;

  let returnId: string | null = null;
  try {
    returnId = sessionStorage.getItem(RETURN_KEY);
    if (returnId) sessionStorage.removeItem(RETURN_KEY);
  } catch {
    returnId = null;
  }

  const targetId = returnId || window.location.hash.slice(1);
  if (!targetId) return;
  const target = document.getElementById(targetId);
  if (!target || !target.hasAttribute("data-project")) return;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: "instant", block: "start" });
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
  setupHeaderIndicators();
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
  setupProjectReturnContinuity();
}

document.addEventListener("astro:page-load", init);
document.addEventListener("astro:before-swap", () => cleanup(false));
document.addEventListener("astro:after-swap", () => {
  const stored = getStoredTheme();
  const sysDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme = stored || (sysDark ? "dark" : "light");
});
