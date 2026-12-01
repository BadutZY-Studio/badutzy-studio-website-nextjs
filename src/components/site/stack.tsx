"use client";

import { useCallback, useEffect, useRef, useState, type ComponentType, type CSSProperties, type PointerEvent } from "react";
import { Layers, Monitor, Rocket, Zap } from "lucide-react";
import { games } from "@/data/games";
import { stack, type ToolKey } from "@/data/site";
import { scrollState } from "@/lib/gsap";
import { CSharpLogo, GDScriptLogo, GodotLogo, GradleLogo, JavaLogo, UnityLogo } from "./icons";
import { Scramble } from "./ascii";
import { HexIcon, Reveal } from "./primitives";

type Logo = ComponentType<{ className?: string }>;

const toolLogos: Record<ToolKey, Logo> = {
  unity: UnityLogo,
  csharp: CSharpLogo,
  java: JavaLogo,
  gradle: GradleLogo,
  godot: GodotLogo,
  gdscript: GDScriptLogo,
};

const reasonIcons = { zap: Zap, layers: Layers, monitor: Monitor, rocket: Rocket } as const;

const platformColumns = ["Windows", "Linux", "macOS", "Android"] as const;

function platformsOf(value: string) {
  return {
    Windows: /windows/i.test(value),
    Linux: /linux/i.test(value),
    macOS: /mac/i.test(value),
    Android: /android/i.test(value),
  };
}

/** Where each game runs, computed from the game data so it follows it. */
function PlatformMatrix() {
  return (
    <Reveal className="matrix">
      <h3>Where each game runs</h3>
      <div className="matrix__scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Game</th>
              <th scope="col">Engine</th>
              {platformColumns.map((p) => (
                <th key={p} scope="col">
                  {p}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {games.map((g) => {
              const engine = g.meta.find((m) => m.label === "Engine")?.value ?? "";
              const on = platformsOf(g.meta.find((m) => m.label === "Platform")?.value ?? "");
              return (
                <tr key={g.title}>
                  <th scope="row">{g.title}</th>
                  <td>{engine}</td>
                  {platformColumns.map((p) => (
                    <td key={p}>
                      <span className={on[p] ? "mark mark--on" : "mark"} />
                      <span className="sr-only">{on[p] ? "Supported" : "Not supported"}</span>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Reveal>
  );
}

export function TechStack() {
  // -1 = nothing open: with no pointer on the panels, every panel stays closed.
  const [open, setOpen] = useState(-1);
  const openRef = useRef(-1);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const show = useCallback((i: number) => {
    clearTimeout(timer.current);
    openRef.current = i;
    setOpen(i);
  }, []);
  const hide = useCallback(() => {
    clearTimeout(timer.current);
    openRef.current = -1;
    setOpen(-1);
  }, []);

  /**
   * Mouse: a panel opens after a short pause once the pointer is on it (not while the page is being
   * scrolled), and everything closes shortly after the pointer leaves the panels. Moving between panels
   * cancels the close, so the open panel hands over smoothly.
   * Touch, pen and keyboard: tapping a panel's header toggles it.
   */
  const hover = useCallback(
    (i: number, e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      clearTimeout(timer.current);
      if (i === openRef.current) return;
      if (Math.abs(scrollState.velocity) > 0.6) return;
      timer.current = setTimeout(() => show(i), 90);
    },
    [show],
  );
  const leave = useCallback(
    (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      clearTimeout(timer.current);
      timer.current = setTimeout(hide, 220);
    },
    [hide],
  );
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <section id="stack" className="section section--paper stack">
      <div className="container">
        <Reveal as="header" className="stack__head">
          <h2>
            <Scramble text={stack.title} />
          </h2>
          <p>{stack.description}</p>
        </Reveal>

        <Reveal group className="chains" style={{ "--count": stack.groups.length } as CSSProperties}>
          {stack.groups.map((group, i) => {
            const on = i === open;
            const Primary = toolLogos[group.tools[0].key];
            return (
              <article
                key={group.id}
                className={`chain${on ? " is-open" : ""}`}
                onPointerEnter={(e) => hover(i, e)}
                onPointerMove={(e) => hover(i, e)}
                onPointerLeave={leave}
              >
                <button
                  type="button"
                  className="chain__head"
                  aria-expanded={on}
                  aria-controls={`chain-${group.id}`}
                  onClick={(e) => {
                    const type = (e.nativeEvent as globalThis.PointerEvent).pointerType;
                    if (type === "mouse") show(i);
                    else if (openRef.current === i) hide();
                    else show(i);
                  }}
                  onFocus={(e) => {
                    if (e.currentTarget.matches(":focus-visible")) show(i);
                  }}
                >
                  <span className="logo-tile">
                    <Primary className="logo-tile__img" />
                  </span>
                  <h3>{group.title}</h3>
                </button>
                <div id={`chain-${group.id}`} className="chain__body" role="region" aria-label={group.title}>
                  <div className="chain__inner">
                    <p className="chain__sub">{group.subtitle}</p>
                    <ul className="tools">
                      {group.tools.map((t) => {
                        const L = toolLogos[t.key];
                        return (
                          <li key={t.key} className="tool">
                            <span className="logo-tile logo-tile--sm">
                              <L className="logo-tile__img" />
                            </span>
                            <div>
                              <h4>
                                {t.name} <span className="tool__level">{t.level}</span>
                              </h4>
                              <p className="tool__cat">{t.category}</p>
                              <p className="tool__body">{t.body}</p>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </article>
            );
          })}
        </Reveal>

        <Reveal as="ul" group className="reasons">
          {stack.reasons.map((r) => {
            const Icon = reasonIcons[r.key as keyof typeof reasonIcons];
            return (
              <li key={r.key}>
                <HexIcon className="hexicon--sm">
                  <Icon />
                </HexIcon>
                <h3>{r.title}</h3>
                <p>{r.body}</p>
              </li>
            );
          })}
        </Reveal>

        <PlatformMatrix />
      </div>
    </section>
  );
}
