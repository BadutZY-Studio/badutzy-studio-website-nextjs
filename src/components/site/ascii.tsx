"use client";

import { useEffect, useRef, type CSSProperties, type ElementType } from "react";
import type { AsciiPiece } from "@/data/ascii-art";
import { prefersReducedMotion } from "@/lib/gsap";

/* ==========================================================================
   ASCII effects.
   - AsciiArt: pre-rendered ASCII art (logo, big wordmarks) drawn on ONE canvas. It is alive:
       * entrance: characters decode from random glyphs while a gold scan runs across the art
       * idle: a soft liquid wave plus a light sweep that glides over the art
       * pointer: characters near the cursor are pushed away, get denser and glow gold
       * click / tap: a ripple expands from the point
     The animation loop only runs while the art is on screen, idles at 30fps when nothing is happening,
     and stops completely with "reduced motion" (the art is then drawn once, fully formed).
   - Scramble: short text that decodes from random characters when it first scrolls into view,
     and plays again when you hover it.
   ========================================================================== */

/* ---------- AsciiArt ---------- */

const FONT = '"JetBrains Mono Variable", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';
/** Glyph ramp from light to dense. Every character in the art is mapped onto it. */
const RAMP = " .:-=+*#%@";
const RAMP_LAST = RAMP.length - 1;
const DENSITY: Record<string, number> = {};
for (let i = 0; i < RAMP.length; i++) DENSITY[RAMP[i]] = i;

const CELL_ASPECT = 0.6; // JetBrains Mono advance width is exactly 0.6em
const BASELINE = 0.86; // baseline position inside a line box of line-height 1 (matches the DOM rendering)

const TONE_COLOR: Record<string, string> = {
  text: "#d6c4fc",
  white: "#f7f2ff",
  gold: "#f3d07f",
  fill: "rgba(140, 106, 240, 0.5)",
  ink: "#f5efff",
  red: "#ff5d6b",
  blue: "#52c6ff",
  green: "#4fdc88",
  face: "rgba(214, 196, 252, 0.3)",
};

type CellLayer = {
  color: string;
  gradient: boolean;
  n: number;
  xs: Int16Array;
  ys: Int16Array;
  dens: Uint8Array;
  chars: string[];
};

type Ripple = { x: number; y: number; t0: number; power: number };

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Cheap deterministic hash -> [0, 1). Gives stable "random" values per cell and time step. */
function hash(n: number) {
  n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d);
  n = Math.imul(n ^ (n >>> 12), 0x297a2d39);
  return ((n ^ (n >>> 15)) >>> 0) / 4294967296;
}

function buildLayers(art: AsciiPiece, wordmark: boolean): CellLayer[] {
  return art.layers.map((layer) => {
    const xs: number[] = [];
    const ys: number[] = [];
    const dens: number[] = [];
    const chars: string[] = [];
    layer.rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const c = row[x];
        if (c === " ") continue;
        xs.push(x);
        ys.push(y);
        dens.push(DENSITY[c] ?? 5);
        chars.push(c);
      }
    });
    return {
      color: TONE_COLOR[layer.tone] ?? "#f5efff",
      gradient: wordmark && layer.tone === "text",
      n: xs.length,
      xs: Int16Array.from(xs),
      ys: Int16Array.from(ys),
      dens: Uint8Array.from(dens),
      chars,
    };
  });
}

/**
 * Draws a pre-rendered ASCII piece on a canvas that scales with the width of its box.
 * The box reserves its height up front (aspect-ratio), so nothing shifts when the canvas starts.
 */
export function AsciiArt({
  art,
  label,
  className = "",
  delay = 0,
}: {
  art: AsciiPiece;
  /** Accessible name; the art itself is hidden from assistive tech. Leave empty if the text is already on the page. */
  label?: string;
  className?: string;
  /** Seconds to wait before the entrance starts. */
  delay?: number;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const wordmark = art.layers.length === 1 && art.layers[0].tone === "text";
    const layers = buildLayers(art, wordmark);
    const total = layers.reduce((s, l) => s + l.n, 0);
    const cols = art.cols;
    const rows = art.rows;

    // Look and feel differs a little between a wide wordmark and the logo.
    const waveAmp = wordmark ? 0.085 : 0.028;
    const pushAmp = wordmark ? 1.25 : 1.05;

    /* ----- geometry ----- */
    let W = 0;
    let H = 0;
    let cw = 0;
    let chh = 0;
    let fs = 0;
    let gradient: CanvasGradient | null = null;

    const resize = () => {
      const w = host.clientWidth;
      if (w < 2) {
        W = 0;
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = w;
      cw = W / cols;
      chh = cw / CELL_ASPECT;
      fs = chh;
      H = chh * rows;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `500 ${fs}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";

      // Same lavender -> white -> gold sweep the CSS wordmark used (100deg).
      const a = (100 * Math.PI) / 180;
      const dx = Math.sin(a);
      const dy = -Math.cos(a);
      const len = Math.abs(W * dx) + Math.abs(H * dy);
      const mx = W / 2;
      const my = H / 2;
      gradient = ctx.createLinearGradient(mx - (dx * len) / 2, my - (dy * len) / 2, mx + (dx * len) / 2, my + (dy * len) / 2);
      gradient.addColorStop(0, "#d6c4fc");
      gradient.addColorStop(0.38, "#ffffff");
      gradient.addColorStop(0.78, "#f3d07f");
      gradient.addColorStop(1, "#e8b84b");
    };

    /* ----- state ----- */
    let startAt = -1; // seconds (performance clock) when the entrance begins; -1 = not started
    let raf = 0;
    let visible = false;
    let fontOk = false;
    let lastDraw = 0;
    let lastFrame = 0;
    let autoRipple = false;
    const ripples: Ripple[] = [];

    const ptr = { cx: 0, cy: 0, has: false, touchUntil: 0, x: 0, y: 0, s: 0, speed: 0, px: 0, py: 0, snapped: false };

    // Scratch buffers for the glow pass (drawn after every layer, on top).
    const gX = new Float32Array(total);
    const gY = new Float32Array(total);
    const gA = new Float32Array(total);
    const gC: string[] = new Array(total).fill("");

    const entranceDur = rows * 0.026 + cols * 0.004 + 0.9;

    const addRipple = (x: number, y: number, power = 1) => {
      ripples.push({ x, y, t0: performance.now() / 1000, power });
      if (ripples.length > 6) ripples.shift();
    };

    /* ----- one frame ----- */
    const draw = (now: number, final: boolean) => {
      if (W === 0) return;
      const t = now / 1000;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
      lastFrame = now;
      const te = final ? 99 : startAt < 0 ? -1 : t - startAt;

      // Pointer, mapped into the canvas' own pixel space (works through CSS transforms too).
      const rect = canvas.getBoundingClientRect();
      const sx = rect.width > 0 ? W / rect.width : 1;
      const sy = rect.height > 0 ? H / rect.height : 1;
      const lx = (ptr.cx - rect.left) * sx;
      const ly = (ptr.cy - rect.top) * sy;
      const R = Math.min(Math.max(W * 0.14, 90), 175);
      const ddx = Math.max(-lx, 0, lx - W);
      const ddy = Math.max(-ly, 0, ly - H);
      const near = ptr.has && Math.hypot(ddx, ddy) < R * 0.9;
      const target = !final && ((finePointer && near) || now < ptr.touchUntil) ? 1 : 0;
      if (target && !ptr.snapped) {
        ptr.x = lx;
        ptr.y = ly;
        ptr.px = lx;
        ptr.py = ly;
        ptr.snapped = true;
      }
      if (!target) ptr.snapped = ptr.s > 0.02 ? ptr.snapped : false;
      const follow = 1 - Math.exp(-dt * 16);
      ptr.x += (lx - ptr.x) * follow;
      ptr.y += (ly - ptr.y) * follow;
      ptr.s += (target - ptr.s) * (1 - Math.exp(-dt * (target ? 9 : 5)));
      const moved = Math.hypot(lx - ptr.px, ly - ptr.py) / dt;
      ptr.px = lx;
      ptr.py = ly;
      ptr.speed += (moved - ptr.speed) * (1 - Math.exp(-dt * 9));
      const S = ptr.s * (0.62 + 0.38 * Math.min(1, ptr.speed / 900));
      const R2 = R * R;

      // Entrance "hello" ripple from the middle once the art has mostly formed.
      if (!final && !autoRipple && te > entranceDur * 0.8) {
        autoRipple = true;
        if (!reduced) addRipple(W / 2, H / 2, 0.8);
      }
      for (let i = ripples.length - 1; i >= 0; i--) if (t - ripples[i].t0 > 2.6) ripples.splice(i, 1);

      // Light sweep position (diagonal), 0..1 across the art, with pauses off screen on both sides.
      const sweepU = ((t * 0.17) % 1.7) - 0.35;
      const rippleSpeed = Math.max(380, W * 0.85);
      const rippleW = chh * 3.4;

      ctx.clearRect(0, 0, W, H);
      if (te < 0) return;

      let gn = 0;
      let lastAlpha = -1;
      let cellIndex = 0;

      for (const layer of layers) {
        ctx.fillStyle = layer.gradient && gradient ? gradient : layer.color;
        const { xs, ys, dens, chars, n } = layer;
        for (let i = 0; i < n; i++) {
          const x = xs[i];
          const y = ys[i];
          const id = cellIndex + i;
          const cx = (x + 0.5) * cw;
          const cy = (y + BASELINE) * chh;
          const midY = (y + 0.5) * chh;

          // entrance: diagonal wipe, glyphs decode from noise, brief gold scan on the leading edge
          let alpha = 1;
          let ox = 0;
          let oy = 0;
          let glow = 0;
          let idx = dens[i];
          let ch = chars[i];
          let life = 1;
          if (te < entranceDur) {
            const p = clamp01((te - delay - y * 0.026 - x * 0.004) / 0.9);
            if (p <= 0) continue;
            life = 1 - Math.pow(1 - p, 3);
            alpha = life;
            oy += (1 - life) * chh * 0.6;
            if (p < 1) {
              if (hash(id * 7 + Math.floor(te * 18)) > p * 1.05) {
                idx = 1 + Math.floor(hash(id * 3 + Math.floor(te * 18)) * RAMP_LAST);
                ch = RAMP[idx];
              }
              glow += Math.sin(p * Math.PI) * 0.6;
            }
          }

          // idle: liquid wave + a quiet twinkle on the light characters
          if (!final) {
            const wv = waveAmp * life;
            ox += Math.cos(y * 0.42 + t * 1.15 + x * 0.1) * cw * wv * 0.7;
            oy += Math.sin(x * 0.16 + t * 1.3 + y * 0.35) * chh * wv;
            if (dens[i] <= 4 && hash(id * 13 + Math.floor(t * 5)) < 0.014) {
              idx = Math.min(RAMP_LAST, idx + 1);
              ch = RAMP[idx];
            }
            const d = (x / cols) * 0.78 + (y / rows) * 0.22 - sweepU;
            glow += Math.exp(-(d * d) / 0.011) * 0.5 * life;
          }

          // pointer: push away, get denser, sparkle, glow
          if (S > 0.003) {
            const dx = cx - ptr.x;
            const dy = midY - ptr.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < R2) {
              const d = Math.sqrt(d2) || 0.0001;
              const f = smooth(1 - d / R) * S;
              ox += (dx / d) * f * chh * pushAmp;
              oy += (dy / d) * f * chh * pushAmp;
              if (f > 0.12) {
                const jitter = Math.floor(hash(id * 5 + Math.floor(t * 14)) * 3) - 1;
                idx = Math.max(1, Math.min(RAMP_LAST, idx + Math.round(f * 2) + jitter));
                ch = RAMP[idx];
              }
              glow += f * 0.95;
            }
          }

          // ripples
          for (let r = 0; r < ripples.length; r++) {
            const rp = ripples[r];
            const age = t - rp.t0;
            const amp = Math.exp(-age * 1.7) * rp.power;
            const dx = cx - rp.x;
            const dy = midY - rp.y;
            const d = Math.sqrt(dx * dx + dy * dy) || 0.0001;
            const k = (d - age * rippleSpeed) / rippleW;
            if (k > 2.4 || k < -2.4) continue;
            const w = Math.exp(-k * k) * amp;
            if (w < 0.01) continue;
            ox += (dx / d) * w * chh * 1.3;
            oy += (dy / d) * w * chh * 1.3;
            glow += w * 0.9;
            if (w > 0.2) {
              idx = Math.min(RAMP_LAST, idx + Math.round(w * 3));
              ch = RAMP[idx];
            }
          }

          if (alpha < 0.012) continue;
          if (Math.abs(alpha - lastAlpha) > 0.015) {
            ctx.globalAlpha = alpha;
            lastAlpha = alpha;
          }
          ctx.fillText(ch, cx + ox, cy + oy);

          if (glow > 0.08) {
            gX[gn] = cx + ox;
            gY[gn] = cy + oy;
            gA[gn] = Math.min(1, glow) * alpha;
            gC[gn] = ch;
            gn++;
          }
        }
        cellIndex += n;
      }

      // glow pass: one fill colour, per-glyph alpha. Warm gold, fading to white at full strength.
      if (gn > 0) {
        ctx.fillStyle = "#ffe9a8";
        for (let i = 0; i < gn; i++) {
          ctx.globalAlpha = gA[i] * 0.85;
          ctx.fillText(gC[i], gX[i], gY[i]);
        }
      }
      ctx.globalAlpha = 1;
    };

    /* ----- loop ----- */
    const loop = (now: number) => {
      raf = 0;
      if (!visible) return;
      const busy = now < ptr.touchUntil || ptr.s > 0.01 || ripples.length > 0 || startAt < 0 || now / 1000 - startAt < entranceDur + 0.1;
      // Quiet idle: ambient motion at ~30fps. Anything interactive runs at the display rate.
      if (busy || now - lastDraw >= 32) {
        lastDraw = now;
        draw(now, false);
      }
      raf = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!raf && visible && !reduced) raf = requestAnimationFrame(loop);
    };

    /* ----- start conditions: on screen, font ready, and (for the hero) the intro has finished ----- */
    const gate = host.closest<HTMLElement>("[data-ready]");
    const gateOpen = () => !gate || gate.dataset.ready === "true";
    const tryStart = () => {
      if (startAt >= 0 || !fontOk || !visible || !gateOpen()) return;
      startAt = performance.now() / 1000;
      if (reduced) draw(performance.now(), true);
      else kick();
    };

    const ro = new ResizeObserver(() => {
      resize();
      if (reduced && startAt >= 0) draw(performance.now(), true);
    });
    ro.observe(host);
    resize();

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          tryStart();
          kick();
        } else if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0.1 },
    );
    io.observe(host);

    let mo: MutationObserver | null = null;
    if (gate) {
      mo = new MutationObserver(tryStart);
      mo.observe(gate, { attributes: true, attributeFilter: ["data-ready"] });
    }

    let cancelled = false;
    const fonts = document.fonts;
    const ready = fonts
      ? Promise.race([fonts.load(`500 32px ${FONT}`), new Promise((r) => window.setTimeout(r, 1800))])
      : Promise.resolve();
    ready
      .catch(() => {})
      .then(() => {
        if (cancelled) return;
        fontOk = true;
        ctx.font = `500 ${fs}px ${FONT}`;
        tryStart();
      });

    /* ----- pointer input (window level, so overlapping elements never block it) ----- */
    const onMove = (e: PointerEvent) => {
      ptr.cx = e.clientX;
      ptr.cy = e.clientY;
      ptr.has = true;
      if (e.pointerType !== "mouse") ptr.touchUntil = performance.now() + 700;
      kick();
    };
    const onDown = (e: PointerEvent) => {
      if (reduced || startAt < 0 || W === 0) return;
      const rect = canvas.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) return;
      ptr.cx = e.clientX;
      ptr.cy = e.clientY;
      ptr.has = true;
      if (e.pointerType !== "mouse") ptr.touchUntil = performance.now() + 900;
      addRipple((e.clientX - rect.left) * (W / rect.width), (e.clientY - rect.top) * (H / rect.height), 1);
      kick();
    };
    const onLeaveDoc = () => {
      ptr.has = false;
    };
    if (!reduced) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeaveDoc);
      window.addEventListener("blur", onLeaveDoc);
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo?.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeaveDoc);
      window.removeEventListener("blur", onLeaveDoc);
    };
  }, [art, delay]);

  return (
    <div
      ref={hostRef}
      className={`aa ${className}`}
      style={{ aspectRatio: `${art.cols * CELL_ASPECT} / ${art.rows}` } as CSSProperties}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : "true"}
    >
      <canvas ref={canvasRef} className="aa__canvas" aria-hidden="true" />
    </div>
  );
}

/* ---------- Scramble ---------- */

const SCRAMBLE_GLYPHS = "!<>-_\\/[]{}=+*^?#%&01";
const randGlyph = () => SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
const esc = (c: string) => (c === "&" ? "&amp;" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : c);

/**
 * Text that decodes from random characters, left to right, the first time it is on screen,
 * and again whenever a mouse hovers it. The real text always stays in the DOM (hidden only visually
 * while it scrambles) so it keeps its layout and screen readers read it normally; the scrambling
 * happens in an overlay.
 */
export function Scramble({
  text,
  as = "span",
  className = "",
  delay = 0,
  duration = 900,
  hover = true,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  delay?: number;
  duration?: number;
  /** Replay the decode when a mouse pointer enters the text. */
  hover?: boolean;
}) {
  const hostRef = useRef<HTMLElement>(null);
  const liveRef = useRef<HTMLSpanElement>(null);
  const Tag = as;

  useEffect(() => {
    const host = hostRef.current;
    const live = liveRef.current;
    if (!host || !live || prefersReducedMotion()) return;

    let raf = 0;
    let timer = 0;
    let busy = false;
    let lastEnd = 0;
    const chars = Array.from(text);

    const stop = () => {
      cancelAnimationFrame(raf);
      live.textContent = "";
      host.classList.remove("is-scrambling");
      busy = false;
    };

    const play = (dur: number) => {
      cancelAnimationFrame(raf);
      busy = true;
      const count = Math.max(1, chars.length);
      const resolveAt = chars.map((_, i) => (i / count) * dur * 0.7 + Math.random() * dur * 0.3);
      const glyphs = chars.map(randGlyph);
      const t0 = performance.now();
      let lastSwap = 0;
      host.classList.add("is-scrambling");

      const frame = (now: number) => {
        const el = now - t0;
        // Glyphs change ~20 times a second: calmer and easier to read than changing every frame.
        const swap = now - lastSwap > 48;
        if (swap) lastSwap = now;
        let html = "";
        let lead = true;
        let done = true;
        for (let i = 0; i < chars.length; i++) {
          const c = chars[i];
          if (c === " " || el >= resolveAt[i]) {
            html += esc(c);
          } else {
            done = false;
            if (swap) glyphs[i] = randGlyph();
            html += lead ? `<i class="is-lead">${esc(glyphs[i])}</i>` : `<i>${esc(glyphs[i])}</i>`;
            lead = false;
          }
        }
        live.innerHTML = html;
        if (done) {
          stop();
          lastEnd = performance.now();
        } else raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(() => play(duration), delay * 1000);
      },
      { threshold: 0.5 },
    );
    io.observe(host);

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || busy) return;
      if (performance.now() - lastEnd < 500) return; // do not retrigger while the mouse jitters on the edge
      play(Math.min(duration, 650));
    };
    if (hover) host.addEventListener("pointerenter", onEnter);

    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      host.removeEventListener("pointerenter", onEnter);
      stop();
    };
  }, [text, delay, duration, hover]);

  return (
    <Tag ref={hostRef} className={`scr ${className}`}>
      <span className="scr__hold">{text}</span>
      <span ref={liveRef} className="scr__live" aria-hidden="true" />
    </Tag>
  );
}