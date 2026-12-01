"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { Github, Globe, Instagram, Youtube } from "lucide-react";
import { useIsoLayoutEffect } from "@/lib/use-iso-layout-effect";
import { clamp01, subscribeScroll } from "@/lib/scroll-bus";
import { founder, navLinks, studio } from "@/data/site";
import { CurseforgeIcon, ModrinthIcon, TwitterXIcon } from "./icons";
import { useSmoothScroll } from "./smooth-scroll";

const socialIcon = {
  website: Globe,
  github: Github,
  x: TwitterXIcon,
  instagram: Instagram,
  youtube: Youtube,
  modrinth: ModrinthIcon,
  curseforge: CurseforgeIcon,
} as const;

export function SiteNav() {
  const { scrollTo, stop, start } = useSmoothScroll();
  const [active, setActive] = useState<string>("");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [ind, setInd] = useState({ x: 0, w: 0, on: false });

  const header = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  // Scroll progress hairline + compact state.
  useEffect(() => {
    const el = header.current;
    if (!el) return;
    return subscribeScroll(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      el.style.setProperty("--sp", (max > 0 ? clamp01(window.scrollY / max) : 0).toFixed(4));
      setScrolled(window.scrollY > 24);
    });
  }, []);

  // Which section is in the middle of the screen.
  useEffect(() => {
    const targets = navLinks
      .map((l) => document.getElementById(l.href.slice(1)))
      .filter((n): n is HTMLElement => Boolean(n));
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        }
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );
    targets.forEach((t) => io.observe(t));
    // Back at the very top: nothing is highlighted.
    const offTop = subscribeScroll(() => {
      if (window.scrollY < window.innerHeight * 0.5) setActive("");
    });
    return () => {
      io.disconnect();
      offTop();
    };
  }, []);

  // Slide the highlight under the active link.
  const measure = useCallback(() => {
    const ul = list.current;
    if (!ul) return;
    const a = ul.querySelector<HTMLElement>("a.is-active");
    if (!a) {
      setInd((p) => (p.on ? { ...p, on: false } : p));
      return;
    }
    setInd({ x: a.offsetLeft, w: a.offsetWidth, on: true });
  }, []);
  useIsoLayoutEffect(measure, [active, measure]);
  useEffect(() => {
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure).catch(() => undefined);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  // Mobile menu: lock scroll, Escape closes, focus moves in and back out.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    html.classList.add("is-locked");
    stop();
    firstLink.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      html.classList.remove("is-locked");
      start();
      window.removeEventListener("keydown", onKey);
    };
  }, [open, start, stop]);

  const go = (e: MouseEvent, href: string, delay = 0) => {
    e.preventDefault();
    const run = () => {
      scrollTo(href === "#top" ? 0 : href);
      history.replaceState(null, "", href === "#top" ? window.location.pathname : href);
    };
    if (open) {
      setOpen(false);
      window.setTimeout(run, delay);
    } else {
      run();
    }
  };

  return (
    <header ref={header} className={`nav${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}>
      <nav className="nav__pill" aria-label="Main">
        <a href="#top" className="nav__brand" onClick={(e) => go(e, "#top", 300)}>
          <Image src="/badutzy-logo.png" alt="" width={32} height={32} className="nav__logo" />
          <span>{studio.name}</span>
        </a>

        <ul ref={list} className="nav__links">
          <li
            className="nav__ind"
            aria-hidden="true"
            style={{ transform: `translate3d(${ind.x}px, 0, 0)`, width: ind.w, opacity: ind.on ? 1 : 0 }}
          />
          {navLinks.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className={active === l.href ? "is-active" : undefined}
                aria-current={active === l.href ? "location" : undefined}
                onClick={(e) => go(e, l.href)}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <button
          ref={toggle}
          type="button"
          className="nav__toggle"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="nav__bars" aria-hidden="true" />
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        </button>
        <span className="nav__progress" aria-hidden="true" />
      </nav>

      <div id="site-menu" className="menu" inert={!open} aria-hidden={!open}>
        <ul className="menu__links">
          {navLinks.map((l, i) => (
            <li key={l.href} style={{ "--i": i } as CSSProperties}>
              <a
                ref={i === 0 ? firstLink : undefined}
                href={l.href}
                className={active === l.href ? "is-active" : undefined}
                onClick={(e) => go(e, l.href, 520)}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <ul className="menu__social" style={{ "--i": navLinks.length } as CSSProperties}>
          {founder.links.map((s) => {
            const Icon = socialIcon[s.key];
            return (
              <li key={s.key}>
                <a href={s.href} target="_blank" rel="noreferrer noopener" aria-label={s.label}>
                  <Icon className="menu__icon" />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </header>
  );
}
