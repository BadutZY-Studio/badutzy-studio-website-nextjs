"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { Compass, Target } from "lucide-react";
import { vision } from "@/data/site";
import { prefersReducedMotion } from "@/lib/gsap";
import { subscribeScroll } from "@/lib/scroll-bus";
import { HexIcon, Reveal, ScrollWords } from "./primitives";

const icons = { vision: Compass, mission: Target } as const;

function Panel({ item }: { item: (typeof vision.items)[number] }) {
  const ref = useRef<HTMLElement>(null);
  const Icon = icons[item.key as keyof typeof icons];

  // The outlined word drifts sideways with scroll.
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    return subscribeScroll(() => {
      const r = el.getBoundingClientRect();
      const t = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      el.style.setProperty("--sx", Math.max(-1.2, Math.min(1.2, t)).toFixed(3));
    });
  }, []);

  // A soft light follows the pointer across the panel.
  const onMove = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <article ref={ref} className="panel" onPointerMove={onMove}>
      <span className="panel__word" aria-hidden="true">
        {item.label}
      </span>
      <HexIcon className="panel__icon">
        <Icon />
      </HexIcon>
      <h3>{item.label}</h3>
      <p>{item.body}</p>
    </article>
  );
}

export function VisionMission() {
  return (
    <section id="vision" className="section section--ink vision">
      <div className="container">
        <Reveal as="header" className="vision__head">
          <h2>{vision.title}</h2>
          <p className="vision__lead">
            <ScrollWords text={vision.lead} />
          </p>
        </Reveal>

        <div className="vision__panels">
          {vision.items.map((item, i) => (
            <Reveal key={item.key} className="panel-cell" delay={i * 0.12}>
              <Panel item={item} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
