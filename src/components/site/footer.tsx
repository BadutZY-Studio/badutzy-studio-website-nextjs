"use client";

import Image from "next/image";
import { ArrowUp, Github, Globe } from "lucide-react";
import { orgLinks, studio } from "@/data/site";
import { wordmarkStacked, wordmarkWide } from "@/data/ascii-art";
import { AsciiArt } from "./ascii";
import { Magnetic, Reveal } from "./primitives";
import { useSmoothScroll } from "./smooth-scroll";

const orgIcon = { website: Globe, github: Github } as const;

export function SiteFooter() {
  const { scrollTo } = useSmoothScroll();

  return (
    <footer className="footer">
      <div className="container">
        <p className="sr-only">{studio.name}</p>
        <Reveal decorative className="wordmark">
          <AsciiArt art={wordmarkWide} className="wordmark__wide" />
          <AsciiArt art={wordmarkStacked} className="wordmark__stacked" />
        </Reveal>

        <div className="footer__row">
          <div className="footer__brand">
            <Image src="/badutzy-logo.png" alt="" width={44} height={44} />
            <div>
              <p className="footer__name">{studio.name}</p>
              <p className="footer__line">{studio.footerLine}</p>
            </div>
          </div>

          <ul className="footer__links">
            {orgLinks.map((l) => {
              const Icon = orgIcon[l.key as keyof typeof orgIcon];
              return (
                <li key={l.key}>
                  <a href={l.href} target="_blank" rel="noreferrer noopener" className="pill-link">
                    <Icon aria-hidden="true" /> {l.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <Magnetic strength={0.35}>
            <button type="button" className="totop" aria-label="Back to top" onClick={() => scrollTo(0)}>
              <ArrowUp aria-hidden="true" />
            </button>
          </Magnetic>
        </div>

        <p className="footer__copy">
          © {new Date().getFullYear()} {studio.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
