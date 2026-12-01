import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };

/** True when the visitor asked their OS for less motion. Safe to call in effects only. */
export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Shared scroll state, written by the Lenis provider and read by effects like the ticker. */
export const scrollState = { velocity: 0 };

/** Easing curves shared by every animation so the whole site moves with one personality. */
export const EASE = {
  out: "expo.out",
  inOut: "expo.inOut",
  soft: "power3.out",
} as const;
/** The same expo-out curve for Motion (framer-motion) and CSS cubic-bezier users. */
export const EASE_BEZIER: [number, number, number, number] = [0.16, 1, 0.3, 1];

/* ---- Intro (preloader) hand-off ----------------------------------------------------
 * The preloader curtain covers the first paint. Everything that has an entrance
 * animation (hero text, ASCII emblem, nav) waits for `finishIntro()` so the visitor
 * actually sees it play instead of it finishing behind the curtain.
 */
export const introState = { done: false };
const introListeners = new Set<() => void>();

/** Runs `cb` once the intro is over (immediately if it already is). Returns an unsubscribe. */
export function onIntroDone(cb: () => void) {
  if (introState.done) {
    cb();
    return () => {};
  }
  introListeners.add(cb);
  return () => {
    introListeners.delete(cb);
  };
}

export function finishIntro() {
  if (introState.done) return;
  introState.done = true;
  introListeners.forEach((fn) => fn());
  introListeners.clear();
}
