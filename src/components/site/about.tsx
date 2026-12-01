"use client";

import { useEffect, useRef } from "react";
import { about } from "@/data/site";
import { prefersReducedMotion } from "@/lib/gsap";
import { subscribeScroll } from "@/lib/scroll-bus";
import { HEX_PATH, Reveal, ScrollWords } from "./primitives";

export function About() {
  const deco = useRef<SVGSVGElement>(null);

  // The oversized hexagon behind the section turns slowly as it scrolls past.
  useEffect(() => {
    const el = deco.current;
    if (!el || prefersReducedMotion()) return;
    return subscribeScroll(() => {
      const r = el.getBoundingClientRect();
      const t = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      el.style.setProperty("--rot", `${(t * -45).toFixed(2)}deg`);
    });
  }, []);

  return (
    <section id="about" className="section section--paper about">
      <svg ref={deco} className="about__deco" viewBox="0 0 52 60" aria-hidden="true">
        <path d={HEX_PATH} fill="none" stroke="currentColor" strokeWidth="0.2" />
        <path d="M26 9.4 43.6 19.7v20.6L26 50.6 8.4 40.3V19.7Z" fill="none" stroke="currentColor" strokeWidth="0.2" />
      </svg>

      <div className="container">
        <h2 className="about__title">
          <ScrollWords text={about.title} />
        </h2>

        <div className="about__grid">
          <Reveal className="about__desc">
            <p>{about.description}</p>
          </Reveal>

          <Reveal as="ul" group className="about__list">
            {about.points.map((point) => (
              <li key={point.title} className="point">
                <svg className="point__mark" viewBox="0 0 52 60" aria-hidden="true">
                  <path d={HEX_PATH} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                  <path className="point__gem" d="M26 22.5 31.5 30 26 37.5 20.5 30Z" />
                </svg>
                <div>
                  <h3>{point.title}</h3>
                  <p>{point.body}</p>
                </div>
              </li>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
