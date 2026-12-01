"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion, scrollState } from "@/lib/gsap";
import { disciplines } from "@/data/site";
import { Hex } from "./primitives";

const BASE_DURATION = 46000; // ms for one full loop at rest

function Group({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="marquee__group" aria-hidden={hidden ? "true" : undefined}>
      {Array.from({ length: 3 }).flatMap((_, k) =>
        disciplines.map((word) => (
          <span key={`${k}-${word}`} className="marquee__cell">
            <span className="marquee__item">{word}</span>
            <Hex className="marquee__hex" />
          </span>
        )),
      )}
    </div>
  );
}

/**
 * The disciplines one developer covers, on a gold band between hero and content.
 * The loop speeds up with scroll velocity and eases back down when scrolling stops.
 */
export function Marquee() {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el || prefersReducedMotion() || typeof el.animate !== "function") return;
    const anim = el.animate(
      [{ transform: "translate3d(0, 0, 0)" }, { transform: "translate3d(-50%, 0, 0)" }],
      { duration: BASE_DURATION, iterations: Infinity, easing: "linear" },
    );
    let rate = 1;
    let raf = 0;
    const tick = () => {
      const target = 1 + Math.min(Math.abs(scrollState.velocity), 50) * 0.18;
      rate += (target - rate) * 0.08;
      anim.playbackRate = rate;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      anim.cancel();
    };
  }, []);

  return (
    <section className="marquee" aria-label="Concept, design, programming, art direction and release, all by one developer">
      <div ref={track} className="marquee__track">
        <Group />
        <Group hidden />
      </div>
    </section>
  );
}
