"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/gsap";
import { clamp01, subscribeScroll } from "@/lib/scroll-bus";

/** Pointy-top hexagon, the shape of the studio emblem. Drawn in a 52 x 60 box. */
export const HEX_PATH = "M26 1.2 50.8 15.6v28.8L26 58.8 1.2 44.4V15.6Z";

export function Hex({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 52 60" className={className} aria-hidden="true" focusable="false">
      <path d={HEX_PATH} fill="currentColor" />
    </svg>
  );
}

/** A hexagon outline with a glyph centred inside it. */
export function HexIcon({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`hexicon ${className}`}>
      <svg viewBox="0 0 52 60" aria-hidden="true" focusable="false">
        <path d={HEX_PATH} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
      <span className="hexicon__glyph">{children}</span>
    </span>
  );
}

type RevealProps = {
  children: ReactNode;
  className?: string;
  as?: "div" | "ul" | "ol" | "p" | "header" | "article";
  /** Seconds to wait before the entrance starts. */
  delay?: number;
  /** Animate each direct child in sequence instead of the wrapper itself. */
  group?: boolean;
  /** Purely visual content (for example split letters): hide it from assistive tech. */
  decorative?: boolean;
  /** Extra inline style, merged with the reveal delay. */
  style?: CSSProperties;
};

/**
 * Fades and lifts its content in once, when it scrolls into view. The motion itself is plain
 * CSS (see `.reveal` in site.css); this only flips the `is-in` class. With reduced motion on,
 * content is shown straight away.
 */
export function Reveal({
  children,
  className = "",
  as = "div",
  delay = 0,
  group = false,
  decorative = false,
  style,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      el.classList.add("is-in");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const Tag = as as ElementType;
  return (
    <Tag
      ref={ref}
      className={`reveal ${group ? "reveal--group" : ""} ${className}`}
      aria-hidden={decorative ? "true" : undefined}
      style={delay || style ? ({ ...style, ...(delay ? { "--delay": `${delay}s` } : null) } as CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}

/**
 * Text whose words light up one by one as the reader scrolls through it.
 * Scroll progress is written to `--lit`; each word reads it in CSS.
 */
export function ScrollWords({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const words = text.split(" ");
  const count = words.length;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.style.setProperty("--lit", String(count + 1));
      return;
    }
    return subscribeScroll(() => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.9;
      const end = vh * 0.4;
      const p = clamp01((start - rect.top) / (start - end + rect.height));
      el.style.setProperty("--lit", (p * (count + 0.5)).toFixed(3));
    });
  }, [count]);

  return (
    <span ref={ref} className={`swords ${className}`} style={{ "--lit": 0 } as CSSProperties}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} className="w" style={{ "--i": i } as CSSProperties}>
          {word}{" "}
        </span>
      ))}
    </span>
  );
}

/** Pulls its child a little toward the pointer. Desktop mouse only. */
export function Magnetic({
  children,
  strength = 0.3,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate3d(${x * strength}px, ${y * strength}px, 0)`;
    };
    const leave = () => {
      el.style.transform = "";
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [strength]);

  return (
    <span ref={ref} className={`magnetic ${className}`}>
      {children}
    </span>
  );
}
