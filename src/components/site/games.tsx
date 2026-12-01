"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
} from "react";
import { ArrowUpRight } from "lucide-react";
import { games, statusLabel, type GameDetail } from "@/data/games";
import { gamesIntro } from "@/data/site";
import { prefersReducedMotion } from "@/lib/gsap";
import { GodotLogo, JavaLogo, UnityLogo } from "./icons";
import { Scramble } from "./ascii";
import { Reveal } from "./primitives";

const engineLogos: Record<string, ComponentType<{ className?: string }>> = {
  Unity: UnityLogo,
  Java: JavaLogo,
  Godot: GodotLogo,
};

function engineOf(game: GameDetail) {
  const name = game.meta.find((m) => m.label === "Engine")?.value;
  const Logo = name ? engineLogos[name] : undefined;
  return name && Logo ? { name, Logo } : null;
}

/**
 * A game "library": the list on one side, the selected game's art on the other.
 * Selecting a game slides its cover in with a wipe that follows the direction of travel: going
 * to a later game wipes in from the right, going back to an earlier one wipes in from the left,
 * and the old cover drifts out the opposite way. The cover is always shown whole (never cropped).
 * While the section is on screen it also cycles by itself (a thin gold line under the open game
 * shows the time left); hovering, focusing or reduced motion stops that.
 */
export function Games() {
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState(-1);
  const [dir, setDir] = useState<"none" | "next" | "prev">("none");
  const [hold, setHold] = useState(false);
  const [inView, setInView] = useState(false);
  const [auto, setAuto] = useState(false);
  const activeRef = useRef(0);
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAuto(!prefersReducedMotion());
    const el = grid.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.25,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /** `forward` forces the direction (the auto-cycle always moves forward, even when it wraps around). */
  const select = useCallback((i: number, forward?: boolean) => {
    if (i === activeRef.current) return;
    setPrev(activeRef.current);
    setDir((forward ?? i > activeRef.current) ? "next" : "prev");
    activeRef.current = i;
    setActive(i);
  }, []);
  const next = useCallback(() => select((activeRef.current + 1) % games.length, true), [select]);

  const current = games[active];
  const currentEngine = engineOf(current);
  const paused = hold || !inView || !auto;

  return (
    <section id="games" className="section section--paper-2 games">
      <div className="container">
        <div
          ref={grid}
          className="games__grid"
          data-paused={paused ? "true" : "false"}
          data-auto={auto ? "true" : "false"}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setHold(false)}
          onFocus={() => setHold(true)}
          onBlur={() => setHold(false)}
        >
          <Reveal as="header" className="games__head">
            <h2>
              <Scramble text={gamesIntro.title} />
            </h2>
            <p>{gamesIntro.description}</p>
          </Reveal>

          <Reveal className="games__show" delay={0.1}>
            <div className="show" data-dir={dir}>
              <div className="show__frame">
                {games.map((g, i) => (
                  <div
                    key={g.title}
                    className={`layer${i === active ? " is-active" : i === prev ? " is-prev" : ""}`}
                    aria-hidden={i !== active}
                  >
                    <div className="layer__zoom">
                      {g.image ? (
                        <Image
                          src={g.image}
                          alt={i === active ? `${g.title} cover art` : ""}
                          fill
                          sizes="(min-width: 1000px) 46rem, 100vw"
                          className="layer__img"
                        />
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>

              <div className="show__info">
                <div key={`t-${active}`} className="show__text">
                  <p className="show__tag">{current.tagline}</p>
                  <p className="show__title">
                    <Scramble text={current.title} duration={700} />
                  </p>
                </div>
                <div className="show__side">
                  <span key={`s-${active}`} className="show__status">
                    <i className={current.status === "released" ? "dot dot--live" : "dot"} />
                    {statusLabel[current.status]}
                  </span>
                  {currentEngine ? (
                    <span
                      key={`e-${active}`}
                      className="show__engine"
                      role="img"
                      aria-label={`Built with ${currentEngine.name}`}
                      title={`Built with ${currentEngine.name}`}
                    >
                      <currentEngine.Logo className="show__engine-logo" />
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal as="ul" group className="games__list">
            {games.map((g, i) => {
              const on = i === active;
              return (
                <li key={g.title} className={`gitem${on ? " is-on" : ""}`}>
                  <button
                    type="button"
                    className="gitem__head"
                    aria-expanded={on}
                    aria-controls={`game-${i}`}
                    onClick={() => select(i)}
                  >
                    <h3 className="gitem__title">{g.title}</h3>
                    <span className="gitem__status">
                      <i className={g.status === "released" ? "dot dot--live" : "dot"} />
                      {statusLabel[g.status]}
                    </span>
                  </button>
                  <div id={`game-${i}`} className="gitem__body" role="region" aria-label={`${g.title} details`}>
                    <div className="gitem__inner">
                      <p className="gitem__tag">{g.tagline}</p>
                      <p className="gitem__sum">{g.summary}</p>
                      <dl className="gmeta">
                        {g.meta.map((m) => (
                          <div key={m.label}>
                            <dt>{m.label}</dt>
                            <dd>{m.value}</dd>
                          </div>
                        ))}
                      </dl>
                      {g.link ? (
                        <a className="btn btn--ink" href={g.link} target="_blank" rel="noreferrer noopener">
                          Visit project <ArrowUpRight aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                  <span className="gitem__bar" aria-hidden="true">
                    <i
                      key={on ? `run-${active}` : "idle"}
                      onAnimationEnd={(e) => {
                        if (on && e.animationName === "gfill") next();
                      }}
                    />
                  </span>
                </li>
              );
            })}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
