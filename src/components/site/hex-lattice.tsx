"use client";

import { useEffect, useRef } from "react";
import { onIntroDone, prefersReducedMotion } from "@/lib/gsap";

type Cell = { x: number; y: number; i: number };
type Ripple = { x: number; y: number; t: number };

const SQRT3 = Math.sqrt(3);

function hexPath(c: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  c.beginPath();
  for (let k = 0; k < 6; k++) {
    const a = (Math.PI / 180) * (60 * k - 30);
    const px = cx + r * Math.cos(a);
    const py = cy + r * Math.sin(a);
    if (k === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.closePath();
}

/**
 * A field of pointy-top hexagons, the shape of the studio emblem. Cells near the pointer
 * light up in gold and fade out slowly, a click sends a ripple through the field, and when
 * nobody is touching it a virtual pointer wanders around so it never looks dead (this is
 * also what touch screens see). The static grid is pre-rendered once per resize and only
 * the lit cells are redrawn each frame.
 */
export function HexLattice({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    const reduce = prefersReducedMotion();
    let w = 0;
    let h = 0;
    let dpr = 1;
    let R = 30;
    let cells: Cell[] = [];
    let base: HTMLCanvasElement | null = null;
    const pointer = { x: 0, y: 0, active: false, last: -1e9 };
    const ripples: Ripple[] = [];
    let raf = 0;
    let visible = true;
    let last = performance.now();

    const build = () => {
      const rect = host.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      R = w < 700 ? 22 : w < 1280 ? 28 : 32;

      const cw = SQRT3 * R;
      const rowStep = 1.5 * R;
      const cols = Math.ceil(w / cw) + 3;
      const rows = Math.ceil(h / rowStep) + 3;
      cells = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          cells.push({ x: (c - 1) * cw + (r % 2 ? cw / 2 : 0), y: (r - 1) * rowStep, i: 0 });
        }
      }

      base = document.createElement("canvas");
      base.width = canvas.width;
      base.height = canvas.height;
      const b = base.getContext("2d");
      if (b) {
        b.scale(dpr, dpr);
        b.strokeStyle = "rgba(214, 196, 252, 0.085)";
        b.lineWidth = 1;
        for (const cell of cells) {
          hexPath(b, cell.x, cell.y, R - 0.5);
          b.stroke();
        }
      }
    };

    const ripple = (x: number, y: number) => {
      ripples.push({ x, y, t: 0 });
      if (ripples.length > 5) ripples.shift();
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // Source of light: the real pointer, or a slow wandering one when it has been idle.
      const idle = !pointer.active || now - pointer.last > 2500;
      let sx = pointer.x;
      let sy = pointer.y;
      if (idle) {
        const t = now / 1000;
        sx = w * (0.64 + 0.26 * Math.sin(t * 0.37));
        sy = h * (0.5 + 0.28 * Math.sin(t * 0.53 + 1));
      }
      const radius = Math.min(230, Math.max(140, w * 0.16));
      const strength = idle ? 0.7 : 1;
      const decay = Math.pow(0.9, dt * 60);

      for (const rp of ripples) rp.t += dt;
      while (ripples.length && ripples[0].t > 1.8) ripples.shift();

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (base) ctx.drawImage(base, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      for (const cell of cells) {
        let target = 0;
        const dx = cell.x - sx;
        const dy = cell.y - sy;
        const d2 = dx * dx + dy * dy;
        if (d2 < radius * radius) {
          const k = 1 - Math.sqrt(d2) / radius;
          target = k * k * strength;
        }
        for (const rp of ripples) {
          const d = Math.hypot(cell.x - rp.x, cell.y - rp.y);
          const band = Math.abs(d - rp.t * 560);
          if (band < 46) target = Math.max(target, (1 - band / 46) * 0.95 * Math.max(0, 1 - rp.t / 1.8));
        }
        cell.i = Math.max(cell.i * decay, target);
        if (cell.i < 0.02) continue;

        const v = cell.i;
        hexPath(ctx, cell.x, cell.y, R - 1.5);
        ctx.fillStyle = `rgba(232, 184, 75, ${0.14 * v})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(${Math.round(214 + 18 * v)}, ${Math.round(196 - 12 * v)}, ${Math.round(252 - 177 * v)}, ${0.18 + 0.7 * v})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        hexPath(ctx, cell.x, cell.y, R * 0.42 * v);
        ctx.fillStyle = `rgba(243, 208, 127, ${0.5 * v})`;
        ctx.fill();
      }
    };

    const loop = (now: number) => {
      raf = 0;
      draw(now);
      if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (reduce || raf || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const local = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top, rect };
    };
    const onMove = (e: PointerEvent) => {
      const { x, y, rect } = local(e);
      const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      pointer.active = inside;
      if (inside) {
        pointer.x = x;
        pointer.y = y;
        pointer.last = performance.now();
      }
    };
    const onDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (target?.closest("a, button, [data-cursor]")) return;
      const { x, y, rect } = local(e);
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      pointer.x = x;
      pointer.y = y;
      pointer.last = performance.now();
      pointer.active = true;
      ripple(x, y);
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    build();
    if (reduce) {
      pointer.x = w * 0.7;
      pointer.y = h * 0.5;
      pointer.active = true;
      pointer.last = performance.now();
      draw(performance.now() + 16);
    }

    const ro = new ResizeObserver(() => {
      build();
      if (reduce) draw(performance.now() + 16);
    });
    ro.observe(host);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      },
      { threshold: 0 },
    );
    io.observe(host);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    // One ripple from behind the emblem when the curtain lifts.
    const offIntro = onIntroDone(() => ripple(w * 0.72, h * 0.5));
    start();

    return () => {
      stop();
      offIntro();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
