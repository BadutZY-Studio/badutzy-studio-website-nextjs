"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { finishIntro, prefersReducedMotion } from "@/lib/gsap";
import { HEX_PATH } from "./primitives";

const DURATION = 2300;
const STORAGE_KEY = "bzy-intro";

/**
 * Opening sequence: the emblem outline draws itself while a counter climbs, then the curtain
 * lifts upward. It plays once per browser session (an inline script in the layout sets
 * `data-intro="skip"` on <html> for returning visits) and can be skipped. Smooth scrolling is
 * held until `finishIntro()` fires, and the hero starts its own entrance from the same signal.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const skipRef = useRef<() => void>(() => {});
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const html = document.documentElement;
    const remember = () => {
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        /* storage can be blocked; the intro then simply plays again next visit */
      }
    };

    if (html.dataset.intro === "skip" || prefersReducedMotion()) {
      finishIntro();
      remember();
      const t = window.setTimeout(() => setGone(true), 0);
      return () => window.clearTimeout(t);
    }

    html.classList.add("is-loading");
    const count = el.querySelector<HTMLElement>("[data-count]");
    const timers: number[] = [];
    let raf = 0;
    let phase: "run" | "out" | "done" = "run";
    const started = performance.now();

    const paint = (p: number) => {
      el.style.setProperty("--p", p.toFixed(4));
      if (count) count.textContent = String(Math.round(p * 100)).padStart(3, "0");
    };

    const out = () => {
      if (phase !== "run") return;
      phase = "out";
      cancelAnimationFrame(raf);
      paint(1);
      el.dataset.state = "out";
      // Release scrolling and start the hero while the curtain is still rising.
      timers.push(
        window.setTimeout(() => {
          finishIntro();
          html.classList.remove("is-loading");
        }, 560),
      );
      timers.push(
        window.setTimeout(() => {
          phase = "done";
          remember();
          setGone(true);
        }, 1300),
      );
    };

    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / DURATION);
      paint(1 - Math.pow(1 - t, 3));
      if (t >= 1) {
        timers.push(window.setTimeout(out, 260));
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    skipRef.current = out;
    el.dataset.state = "run";
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach((id) => window.clearTimeout(id));
      html.classList.remove("is-loading");
    };
  }, []);

  if (gone) return null;

  return (
    <div ref={root} className="preloader" role="status" aria-label="Loading BadutZY Studio">
      <div className="preloader__stage">
        <div className="preloader__mark">
          <svg viewBox="0 0 52 60" className="preloader__hex" aria-hidden="true">
            <path d={HEX_PATH} pathLength={1} fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinejoin="round" />
          </svg>
          <Image
            src="/badutzy-studio.png"
            alt=""
            width={1024}
            height={1024}
            priority
            sizes="220px"
            className="preloader__logo"
          />
        </div>
        <p className="preloader__name">BadutZY Studio</p>
        <div className="preloader__meter" aria-hidden="true">
          <span className="preloader__fill" />
        </div>
        <span className="preloader__count" data-count aria-hidden="true">
          000
        </span>
      </div>
      <button type="button" className="preloader__skip" onClick={() => skipRef.current()}>
        Skip intro
      </button>
    </div>
  );
}
