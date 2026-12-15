import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { MotionPathHelper } from "gsap/MotionPathHelper";
import { Flip } from "gsap/Flip";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { Observer } from "gsap/Observer";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { TextPlugin } from "gsap/TextPlugin";

let registered = false;

export function registerGsapPlugins() {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(
    ScrollTrigger,
    ScrollSmoother,
    ScrollToPlugin,
    DrawSVGPlugin,
    MorphSVGPlugin,
    MotionPathPlugin,
    MotionPathHelper,
    Flip,
    Draggable,
    InertiaPlugin,
    Observer,
    SplitText,
    ScrambleTextPlugin,
    TextPlugin,
  );
  registered = true;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function smoothScrollTo(
  target: string | number | HTMLElement,
  offsetY = 0,
  duration = 1.05,
) {
  if (typeof window === "undefined") return;
  registerGsapPlugins();

  const smoother = ScrollSmoother.get();
  if (prefersReducedMotion()) {
    if (typeof target === "number") {
      window.scrollTo(0, target);
    } else if (typeof target === "string") {
      const el = document.querySelector<HTMLElement>(target);
      el?.scrollIntoView({ behavior: "auto" });
    } else {
      target.scrollIntoView({ behavior: "auto" });
    }
    return;
  }

  if (smoother && typeof target !== "number") {
    const resolved =
      typeof target === "string"
        ? document.querySelector<HTMLElement>(target)
        : target;
    if (resolved) {
      smoother.scrollTo(resolved, true, `top ${offsetY}px`);
      return;
    }
  }

  gsap.to(window, {
    scrollTo:
      typeof target === "number"
        ? { y: target, autoKill: true }
        : { y: target, offsetY, autoKill: true },
    duration,
    ease: "power3.inOut",
  });
}

export function attachMotionPathDebug(
  target: gsap.DOMTarget,
  path: gsap.DOMTarget,
) {
  if (typeof window === "undefined") return null;
  registerGsapPlugins();
  const params = new URLSearchParams(window.location.search);
  if (params.get("motionDebug") !== "1") return null;

  return MotionPathHelper.create(target, {
    path,
    pathColor: "#a574f4",
    pathWidth: 2,
    pathOpacity: 0.7,
    selected: false,
  });
}

export function handleInkPointerMove(
  event:
    | React.MouseEvent<HTMLElement>
    | React.PointerEvent<HTMLElement>,
) {
  const rect = event.currentTarget.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
  const y = ((event.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
  event.currentTarget.style.setProperty("--x", `${x}%`);
  event.currentTarget.style.setProperty("--y", `${y}%`);
}

export function createEditorialTrigger(
  trigger: gsap.DOMTarget,
  overrides: Partial<ScrollTrigger.Vars> = {},
): ScrollTrigger.Vars {
  return {
    trigger,
    start: "top 86%",
    end: "bottom 14%",
    toggleActions: "play reverse play reverse",
    ...overrides,
  };
}

export function createLineSplit(target: gsap.DOMTarget | null) {
  if (!target) return null;
  return SplitText.create(target, {
    type: "lines",
    mask: "lines",
    linesClass: "nc-split-line-mask",
  });
}

export {
  gsap,
  ScrollTrigger,
  ScrollSmoother,
  ScrollToPlugin,
  DrawSVGPlugin,
  MorphSVGPlugin,
  MotionPathPlugin,
  MotionPathHelper,
  Flip,
  Draggable,
  InertiaPlugin,
  Observer,
  SplitText,
  ScrambleTextPlugin,
  TextPlugin,
};
