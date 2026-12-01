"use client";

import Image from "next/image";
import { type ComponentType, type PointerEvent } from "react";
import { ArrowUpRight, Github, Globe, Instagram, Youtube } from "lucide-react";
import { founder, type SocialKey } from "@/data/site";
import { TwitterXIcon } from "./icons";
import { Reveal } from "./primitives";

const socialIcon: Partial<Record<SocialKey, ComponentType<{ className?: string }>>> = {
  website: Globe,
  github: Github,
  x: TwitterXIcon,
  instagram: Instagram,
  youtube: Youtube,
};

/** Links that stay out of the Founder section (they still exist in the data for other places). */
const hiddenKeys: SocialKey[] = ["modrinth", "curseforge"];
const founderLinks = founder.links.filter((l) => !hiddenKeys.includes(l.key));

export function Founder() {
  const onTilt = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--tx", (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
    e.currentTarget.style.setProperty("--ty", (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
  };
  const onLeave = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--tx", "0");
    e.currentTarget.style.setProperty("--ty", "0");
  };

  return (
    <section id="founder" className="section section--ink founder">
      <div className="container">
        <div className="founder__top">
          <Reveal className="founder__name">
            <h2 className="founder__title">{founder.title}</h2>
          </Reveal>
          <Reveal className="founder__emblem" delay={0.2}>
            <div className="emblem" onPointerMove={onTilt} onPointerLeave={onLeave}>
              <svg className="emblem__ring" viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="49" fill="none" stroke="currentColor" strokeWidth="0.3" strokeDasharray="0.8 1.6" />
              </svg>
              <div className="emblem__art">
                <Image
                  src="/BadutZY.png"
                  alt="BadutZY, the studio founder's clown emblem"
                  width={480}
                  height={457}
                  sizes="(max-width: 699px) 60vw, 22rem"
                  className="emblem__img"
                />
              </div>
            </div>
          </Reveal>
        </div>

        <div className="founder__grid">
          <Reveal className="founder__bio">
            <p className="founder__role">{founder.role}</p>
            <p className="founder__lead">{founder.description}</p>
            <p>{founder.bio}</p>
          </Reveal>

          <Reveal as="ul" group className="links">
            {founderLinks.map((l) => {
              const Icon = socialIcon[l.key];
              if (!Icon) return null;
              return (
                <li key={l.key}>
                  <a className="linkrow" href={l.href} target="_blank" rel="noreferrer noopener">
                    <Icon className="linkrow__icon" />
                    <span className="linkrow__label">{l.label}</span>
                    <span className="linkrow__hint">{l.hint}</span>
                    <ArrowUpRight className="linkrow__arrow" aria-hidden="true" />
                  </a>
                </li>
              );
            })}
          </Reveal>
        </div>
      </div>
    </section>
  );
}