"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import Lenis from "lenis";
import {
  gsap,
  ScrollTrigger,
  introState,
  onIntroDone,
  prefersReducedMotion,
  scrollState,
} from "@/lib/gsap";

type SmoothScrollApi = {
  /** Scroll to an element id ("#about"), a selector or a pixel offset. */
  scrollTo: (target: string | number, opts?: { immediate?: boolean }) => void;
  stop: () => void;
  start: () => void;
};

const SmoothScrollContext = createContext<SmoothScrollApi | null>(null);

export function useSmoothScroll() {
  const ctx = useContext(SmoothScrollContext);
  if (!ctx) throw new Error("useSmoothScroll must be used inside <SmoothScroll>");
  return ctx;
}

/**
 * Lenis drives inertial scrolling and GSAP's ticker drives Lenis, so every
 * ScrollTrigger on the page reads the same smoothed scroll position.
 * With "reduce motion" on, Lenis is skipped and the browser scrolls natively.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    // Hold the page still while the preloader curtain is up, then release it.
    let offIntro = () => {};
    if (!introState.done) {
      lenis.stop();
      offIntro = onIntroDone(() => lenis.start());
    }

    lenis.on("scroll", (e: Lenis) => {
      scrollState.velocity = e.velocity;
      ScrollTrigger.update();
    });
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Fonts and images shift layout after first paint; re-measure every trigger once they settle.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh).catch(() => undefined);

    return () => {
      offIntro();
      window.removeEventListener("load", refresh);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
      scrollState.velocity = 0;
    };
  }, []);

  const scrollTo = useCallback<SmoothScrollApi["scrollTo"]>((target, opts) => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(target, { duration: opts?.immediate ? 0 : 1.4, immediate: opts?.immediate });
      return;
    }
    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "auto" });
      return;
    }
    const el = document.querySelector(target);
    if (el) el.scrollIntoView({ behavior: "auto", block: "start" });
    else window.scrollTo({ top: 0 });
  }, []);

  const api = useMemo<SmoothScrollApi>(
    () => ({
      scrollTo,
      stop: () => lenisRef.current?.stop(),
      start: () => lenisRef.current?.start(),
    }),
    [scrollTo],
  );

  return <SmoothScrollContext.Provider value={api}>{children}</SmoothScrollContext.Provider>;
}
