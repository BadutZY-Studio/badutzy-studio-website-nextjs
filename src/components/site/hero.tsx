"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { onIntroDone, prefersReducedMotion } from "@/lib/gsap";
import { clamp01, subscribeScroll } from "@/lib/scroll-bus";
import { games } from "@/data/games";
import { logo } from "@/data/ascii-art";
import { studio } from "@/data/site";
import { AsciiArt } from "./ascii";
import { HexLattice } from "./hex-lattice";
import { GodotLogo, JavaLogo, UnityLogo } from "./icons";
import { Magnetic } from "./primitives";
import { useSmoothScroll } from "./smooth-scroll";

// Facts are computed from the game data so they never go stale.
const engineCount = new Set(
  games.map((g) => g.meta.find((m) => m.label === "Engine")?.value).filter(Boolean),
).size;
const facts = [
  { k: "Projects", v: String(games.length) },
  { k: "Engines", v: String(engineCount) },
  { k: "Developer", v: "1" },
];

// "One vision." / "Every pixel, every line of code." -> two sentences, split into words.
// Indexes are fixed once at module load (not during render) so server and client agree.
let wordCounter = 0;
const sentences = studio.tagline
  .split(/(?<=\.)\s+/)
  .map((s) => s.split(" ").map((word) => ({ word, i: wordCounter++ })));

const clamp = (n: number) => Math.max(-1, Math.min(1, n));

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);
  const { scrollTo } = useSmoothScroll();

  // Entrance animations wait for the preloader curtain to lift.
  useEffect(() => onIntroDone(() => setReady(true)), []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    // Hero recedes while the next section slides over it.
    const offScroll = subscribeScroll(() => {
      el.style.setProperty("--hp", clamp01(window.scrollY / window.innerHeight).toFixed(4));
    });

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine || prefersReducedMotion()) return offScroll;

    // Pointer position, -1..1 across the hero. CSS turns it into tilt and parallax.
    let raf = 0;
    let nx = 0;
    let ny = 0;
    const apply = () => {
      raf = 0;
      el.style.setProperty("--px", nx.toFixed(3));
      el.style.setProperty("--py", ny.toFixed(3));
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      nx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2);
      ny = clamp(((e.clientY - r.top) / r.height - 0.5) * 2);
      queue();
    };
    const onLeave = () => {
      nx = 0;
      ny = 0;
      queue();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      offScroll();
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const jump = (e: MouseEvent, href: string) => {
    e.preventDefault();
    scrollTo(href);
    history.replaceState(null, "", href);
  };

  return (
    <section ref={root} id="top" className="hero" data-ready={ready ? "true" : "false"}>
      <HexLattice className="hero__lattice" />

      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="pill rise" style={{ "--d": "0.1s" } as CSSProperties}>
            <span className="pill__dot" aria-hidden="true" />
            Solo Indie Game Studio
          </p>

          <h1 className="hero__title">
            <span className="sr-only">{studio.name}. </span>
            {sentences.map((words, s) => (
              <span key={s} aria-hidden="true" className={s === 0 ? "hero__s hero__s--dim" : "hero__s"}>
                {words.map(({ word, i }) => (
                  <span key={i}>
                    <span className="word">
                      <span className="word__in" style={{ "--i": i } as CSSProperties}>
                        {word}
                      </span>
                    </span>{" "}
                  </span>
                ))}
              </span>
            ))}
          </h1>

          <p className="hero__lead rise" style={{ "--d": "0.75s" } as CSSProperties}>
            {studio.intro}
          </p>

          <div className="hero__cta rise" style={{ "--d": "0.9s" } as CSSProperties}>
            <Magnetic strength={0.22}>
              <a href="#games" className="btn btn--gold" onClick={(e) => jump(e, "#games")}>
                Explore games <ArrowUpRight aria-hidden="true" />
              </a>
            </Magnetic>
            <a href="#about" className="link-arrow" onClick={(e) => jump(e, "#about")}>
              About the studio <ArrowDown aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="hero__visual" aria-hidden="true">
          <div className="badge">
            <svg className="badge__ring badge__ring--dash" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="49" fill="none" stroke="currentColor" strokeWidth="0.25" strokeDasharray="0.8 1.6" />
            </svg>
            <svg className="badge__ring badge__ring--hex" viewBox="0 0 52 60">
              <path d="M26 .6 51.4 15.3v29.4L26 59.4.6 44.7V15.3Z" fill="none" stroke="currentColor" strokeWidth="0.18" />
            </svg>
            <div className="badge__tilt">
              <AsciiArt art={logo} className="badge__ascii" delay={0.5} />
              <span className="badge__glare" />
            </div>
            <span className="chip chip--a" style={{ "--depth": 26 } as CSSProperties}>
              <span className="chip__in">
                <UnityLogo className="chip__logo" />
              </span>
            </span>
            <span className="chip chip--b" style={{ "--depth": -20 } as CSSProperties}>
              <span className="chip__in">
                <JavaLogo className="chip__logo" />
              </span>
            </span>
            <span className="chip chip--c" style={{ "--depth": 16 } as CSSProperties}>
              <span className="chip__in">
                <GodotLogo className="chip__logo" />
              </span>
            </span>
          </div>
        </div>
      </div>

      <div className="container hero__foot rise" style={{ "--d": "1.1s" } as CSSProperties}>
        <dl className="facts">
          {facts.map((f) => (
            <div key={f.k} className="facts__item">
              <dd>{f.v}</dd>
              <dt>{f.k}</dt>
            </div>
          ))}
        </dl>
        <button type="button" className="cue" aria-label="Scroll to About section" onClick={(e) => jump(e, "#about")}>
          <span>Scroll</span>
          <span className="cue__line" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
