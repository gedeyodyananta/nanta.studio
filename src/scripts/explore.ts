import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(Draggable, InertiaPlugin, SplitText);

const THEME_KEY = "nanta-theme";
const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Theme switcher
const themeBtn = document.querySelector<HTMLButtonElement>("[data-explore-theme]");
themeBtn?.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // ignore storage limits
  }
});

// Live WITA time (Asia/Makassar)
const clockNodes = document.querySelectorAll<HTMLElement>("[data-wita]");
if (clockNodes.length) {
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Makassar",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const tick = () => {
    const val = fmt.format(new Date());
    clockNodes.forEach((n) => (n.textContent = val));
  };
  tick();
  window.setInterval(tick, 15000);
}

// Expressive pointer-tracking eyes next to the `n.` monogram (fine-pointer + motion-safe only)
const eyesWidget = document.querySelector<SVGSVGElement>("[data-monogram-eyes]");
if (eyesWidget && !prefersReduced()) {
  const isFine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const pupils = Array.from(eyesWidget.querySelectorAll<SVGGElement>("[data-pupil]"));
  const blinkTargets = Array.from(eyesWidget.querySelectorAll<SVGGElement>("[data-eye-lid]"));

  if (isFine && pupils.length) {
    const trackers = pupils.map((el) => ({
      xTo: gsap.quickTo(el, "x", { duration: 0.24, ease: "power3.out" }),
      yTo: gsap.quickTo(el, "y", { duration: 0.24, ease: "power3.out" }),
    }));

    const lookAt = (clientX: number, clientY: number) => {
      const rect = eyesWidget.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const angle = Math.atan2(dy, dx);
      const dist = Math.min(2.6, Math.hypot(dx, dy) / 55);
      const ox = Math.cos(angle) * dist;
      const oy = Math.sin(angle) * dist;
      trackers.forEach(({ xTo, yTo }) => {
        xTo(ox);
        yTo(oy);
      });
    };

    const resetGaze = () => {
      trackers.forEach(({ xTo, yTo }) => {
        xTo(0);
        yTo(0);
      });
    };

    window.addEventListener("pointermove", (ev) => lookAt(ev.clientX, ev.clientY), {
      passive: true,
    });
    document.documentElement.addEventListener("mouseleave", resetGaze);
    window.addEventListener("blur", resetGaze);
  }

  // Gentle, natural occasional blink (non-robotic randomized delay)
  if (blinkTargets.length) {
    const scheduleBlink = () => {
      const delay = 3400 + Math.random() * 4200;
      window.setTimeout(() => {
        if (document.hidden) {
          scheduleBlink();
          return;
        }
        gsap.to(blinkTargets, {
          scaleY: 0.12,
          transformOrigin: "center center",
          duration: 0.085,
          ease: "power2.in",
          yoyo: true,
          repeat: 1,
          onComplete: scheduleBlink,
        });
      }, delay);
    };
    scheduleBlink();
  }
}

// Accessible seamless marquee pause/play control (honors reduced motion)
const marqueeRoots = document.querySelectorAll<HTMLElement>("[data-marquee]");
marqueeRoots.forEach((root) => {
  const toggleBtn = root.querySelector<HTMLButtonElement>("[data-marquee-toggle]");
  const labelEl = root.querySelector<HTMLElement>("[data-marquee-label]");
  if (!toggleBtn) return;

  const setPaused = (paused: boolean) => {
    root.dataset.paused = String(paused);
    toggleBtn.setAttribute("aria-pressed", String(paused));
    const nextAria = paused ? "Resume scrolling banner" : "Pause scrolling banner";
    toggleBtn.setAttribute("aria-label", nextAria);
    toggleBtn.setAttribute("title", nextAria);
    if (labelEl) labelEl.textContent = paused ? "Play" : "Pause";
  };

  setPaused(prefersReduced());

  toggleBtn.addEventListener("click", () => {
    const isPaused = root.dataset.paused === "true";
    setPaused(!isPaused);
  });
});

// Click/focus brings layered desk prints to front
const stackItems = document.querySelectorAll<HTMLElement>("[data-stack-item]");
let topZ = 20;
stackItems.forEach((el) => {
  const lift = () => {
    topZ += 1;
    // Lift parent parallax wrapper if present so stacking contexts reorder properly
    const wrapper = el.closest<HTMLElement>("[data-stack-layer]") ?? el;
    wrapper.style.zIndex = String(topZ);
  };
  el.addEventListener("pointerdown", lift);
  el.addEventListener("focusin", lift);
});

// Free-canvas GSAP motion + integrated draggable objects
const hero = document.querySelector<HTMLElement>("[data-explore-hero]");
const draggables = Array.from(document.querySelectorAll<HTMLElement>("[data-free-drag]"));

if (hero && draggables.length) {
  const resetBtn = document.querySelector<HTMLButtonElement>("[data-drag-reset]");
  Draggable.create(draggables, {
    type: "x,y",
    bounds: hero,
    inertia: !prefersReduced(),
    edgeResistance: 0.72,
    onPress() {
      topZ += 1;
      const target = this.target as HTMLElement;
      const wrapper = target.closest<HTMLElement>("[data-stack-layer]") ?? target;
      wrapper.style.zIndex = String(topZ);
    },
    onDragStart() {
      if (!prefersReduced()) {
        gsap.to(this.target, { scale: 1.04, duration: 0.16, ease: "power2.out" });
      }
    },
    onDragEnd() {
      if (!prefersReduced()) {
        gsap.to(this.target, { scale: 1, duration: 0.24, ease: "back.out(1.6)" });
      }
      if (resetBtn) resetBtn.hidden = false;
    },
  });

  resetBtn?.addEventListener("click", () => {
    gsap.to(draggables, {
      x: 0,
      y: 0,
      duration: prefersReduced() ? 0 : 0.55,
      stagger: 0.04,
      ease: "back.out(1.3)",
    });
    resetBtn.hidden = true;
  });
}

if (!prefersReduced()) {
  // Subtle kinetic entrance on monumental display text
  const splitTargets = document.querySelectorAll<HTMLElement>("[data-ex-split]");
  if (splitTargets.length) {
    const split = SplitText.create(splitTargets, {
      type: "chars,lines",
      mask: "lines",
      aria: "none",
    });
    gsap.from(split.chars, {
      yPercent: 105,
      opacity: 0,
      duration: 0.85,
      stagger: 0.022,
      ease: "power4.out",
      clearProps: "transform",
    });
  }

  // Gentle depth entrance on hero frames/objects
  const enters = document.querySelectorAll<HTMLElement>("[data-ex-enter]");
  if (enters.length) {
    gsap.from(enters, {
      y: 26,
      opacity: 0,
      duration: 0.75,
      stagger: 0.08,
      delay: 0.16,
      ease: "power3.out",
      clearProps: "transform,opacity",
    });
  }

  // Fine-pointer subtle parallax for depth planes
  if (hero && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const depthLayers = Array.from(document.querySelectorAll<HTMLElement>("[data-depth]")).map(
      (el) => ({
        el,
        factor: Number(el.dataset.depth || 12),
        xTo: gsap.quickTo(el, "x", { duration: 0.55, ease: "power3.out" }),
        yTo: gsap.quickTo(el, "y", { duration: 0.55, ease: "power3.out" }),
      })
    );

    if (depthLayers.length) {
      hero.addEventListener("pointermove", (ev) => {
        const rect = hero.getBoundingClientRect();
        const nx = (ev.clientX - rect.left) / rect.width - 0.5;
        const ny = (ev.clientY - rect.top) / rect.height - 0.5;
        depthLayers.forEach(({ factor, xTo, yTo }) => {
          xTo(nx * factor);
          yTo(ny * factor);
        });
      });
    }
  }
}
