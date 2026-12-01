"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FlaskConical, Lightbulb, PenTool, Rocket, Terminal } from "lucide-react";
import { pipeline } from "@/data/site";
import { gsap } from "@/lib/gsap";
import { HexIcon, Reveal } from "./primitives";

const icons = {
  concept: Lightbulb,
  design: PenTool,
  development: Terminal,
  testing: FlaskConical,
  release: Rocket,
} as const;

/**
 * Five stages in a row. On wide screens the section pins and the row travels sideways as the
 * visitor scrolls; on narrow screens (or with reduced motion) it is a plain vertical timeline
 * that lights the stage crossing the middle of the screen.
 */
export function Process() {
  const pin = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const count = pipeline.stages.length;

  const set = useCallback((i: number) => {
    if (i === activeRef.current) return;
    activeRef.current = i;
    setActive(i);
  }, []);

  useEffect(() => {
    const pinEl = pin.current;
    const vp = viewport.current;
    const tr = track.current;
    if (!pinEl || !vp || !tr) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 960px) and (prefers-reduced-motion: no-preference)", () => {
      const distance = () => Math.max(0, tr.scrollWidth - vp.clientWidth);
      gsap.to(tr, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: pinEl,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            set(Math.min(count - 1, Math.round(self.progress * (count - 1))));
            if (fill.current) fill.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
          },
        },
      });
    });

    mm.add("(max-width: 959px), (prefers-reduced-motion: reduce)", () => {
      const items = Array.from(tr.children);
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) set(items.indexOf(entry.target));
          }
        },
        { rootMargin: "-45% 0px -45% 0px" },
      );
      items.forEach((item) => io.observe(item));
      return () => io.disconnect();
    });

    return () => mm.revert();
  }, [count, set]);

  const stage = pipeline.stages[active];

  return (
    <section id="process" className="section section--ink process">
      <div ref={pin} className="process__pin">
        <div className="container">
          <Reveal as="header" className="process__head">
            <h2>{pipeline.title}</h2>
            <p>{pipeline.description}</p>
          </Reveal>
        </div>

        <div ref={viewport} className="process__viewport">
          <ol ref={track} className="process__track">
            {pipeline.stages.map((s, i) => {
              const Icon = icons[s.key as keyof typeof icons];
              return (
                <li key={s.key} className={`stage${i === active ? " is-on" : ""}`}>
                  <span className="stage__num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <HexIcon>
                    <Icon />
                  </HexIcon>
                  <h3>{s.name}</h3>
                  <p>{s.body}</p>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="container process__rail">
          <span className="rail" aria-hidden="true">
            <span ref={fill} className="rail__fill" />
          </span>
          <p className="rail__label" aria-live="polite">
            Stage {active + 1} of {count}, <b>{stage.name}</b>
          </p>
        </div>
      </div>
    </section>
  );
}
