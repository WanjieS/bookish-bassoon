"use client";

import { useEffect, useRef } from "react";

/**
 * An ASCII gingham picnic blanket rendered on a 2D canvas.
 * The fabric is a procedural gingham field sampled through a displacement wave:
 * a radial ripple follows the cursor (or finger), plus a slow ambient "breeze".
 * Characters are batched by colour so each frame is ~4 fillStyle changes.
 */

const RAMP_NONE = "  ..··";
const RAMP_ONE = ":-=+*";
const RAMP_BOTH = "#%&@";
const COLORS = {
  none: "rgba(18,18,18,0.32)",
  one: "#ff8a70",
  both: "#ff5436",
  hot: "#121212",
} as const;

export default function AsciiBlanket({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d", { alpha: true })!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0, h = 0, dpr = 1, fontSize = 13, cw = 8, ch = 13, cols = 0, rows = 0;
    let raf = 0, running = false, visible = true;
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, energy: 0.4, active: false, lastMove: 0 };
    const splashes: { x: number; y: number; t0: number }[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width; h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fontSize = w < 500 ? 11 : 13;
      ctx.font = `500 ${fontSize}px ${getComputedStyle(document.body).getPropertyValue("--font-mono") || "monospace"}, monospace`;
      cw = ctx.measureText("M").width || fontSize * 0.6;
      ch = fontSize * 1.05;
      cols = Math.ceil(w / cw) + 1;
      rows = Math.ceil(h / ch) + 1;
      ctx.textBaseline = "top";
      if (!ptr.active) { ptr.x = ptr.tx = w * 0.6; ptr.y = ptr.ty = h * 0.45; }
      if (reduced) draw(0);
    };

    const buckets: Record<keyof typeof COLORS, number[]> = { none: [], one: [], both: [], hot: [] };
    const chars: Record<keyof typeof COLORS, string[]> = { none: [], one: [], both: [], hot: [] };

    const draw = (tMs: number) => {
      const t = tMs / 1000;
      // Idle: the ripple source drifts on a lissajous path so the hero is never static.
      if (!ptr.active || tMs - ptr.lastMove > 2500) {
        ptr.tx = w * (0.55 + 0.3 * Math.sin(t * 0.37));
        ptr.ty = h * (0.5 + 0.32 * Math.sin(t * 0.53 + 1.3));
        ptr.energy += (0.45 - ptr.energy) * 0.02;
      } else {
        ptr.energy += (1 - ptr.energy) * 0.06;
      }
      ptr.x += (ptr.tx - ptr.x) * 0.12;
      ptr.y += (ptr.ty - ptr.y) * 0.12;

      for (const k in buckets) { buckets[k as keyof typeof COLORS].length = 0; chars[k as keyof typeof COLORS].length = 0; }

      const band = Math.max(36, Math.min(w, h) / 7);
      const live = splashes.filter((s) => t - s.t0 < 2.2);
      splashes.length = 0; splashes.push(...live);

      for (let r = 0; r < rows; r++) {
        const y = r * ch;
        for (let c = 0; c < cols; c++) {
          const x = c * cw;
          const dx = x - ptr.x, dy = y - ptr.y;
          const d = Math.sqrt(dx * dx + dy * dy) + 0.001;
          let wave = Math.sin(d * 0.05 - t * 3.4) * Math.exp(-d / 230) * ptr.energy;
          for (const s of live) {
            const sx = x - s.x, sy = y - s.y;
            const sd = Math.sqrt(sx * sx + sy * sy);
            const age = t - s.t0;
            wave += Math.sin(sd * 0.06 - age * 9) * Math.exp(-Math.abs(sd - age * 260) / 50) * (1 - age / 2.2);
          }
          const breeze = Math.sin(x * 0.011 + t * 0.8) * Math.cos(y * 0.016 - t * 0.6);
          const sxp = x + (dx / d) * wave * 22 + breeze * 6;
          const syp = y + (dy / d) * wave * 22 + breeze * 9;
          const stripeX = Math.floor(sxp / band) & 1;
          const stripeY = Math.floor(syp / band) & 1;
          const level = stripeX + stripeY;
          const shade = Math.min(0.999, Math.max(0, 0.5 + wave * 0.55 + breeze * 0.15));

          let key: keyof typeof COLORS;
          let glyph: string;
          if (wave > 0.62) { key = "hot"; glyph = "{}<>/\\"[(c + r) % 6]; }
          else if (level === 2) { key = "both"; glyph = RAMP_BOTH[(shade * RAMP_BOTH.length) | 0]; }
          else if (level === 1) { key = "one"; glyph = RAMP_ONE[(shade * RAMP_ONE.length) | 0]; }
          else { key = "none"; glyph = RAMP_NONE[(shade * RAMP_NONE.length) | 0]; }
          if (glyph === " ") continue;
          buckets[key].push(x, y);
          chars[key].push(glyph);
        }
      }

      ctx.clearRect(0, 0, w, h);
      for (const k of Object.keys(COLORS) as (keyof typeof COLORS)[]) {
        ctx.fillStyle = COLORS[k];
        const pos = buckets[k], gl = chars[k];
        for (let i = 0; i < gl.length; i++) ctx.fillText(gl[i], pos[i * 2], pos[i * 2 + 1]);
      }
    };

    const loop = (tMs: number) => {
      draw(tMs);
      raf = requestAnimationFrame(loop);
    };
    const start = () => { if (!running && visible && !reduced) { running = true; raf = requestAnimationFrame(loop); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      ptr.tx = e.clientX - rect.left;
      ptr.ty = e.clientY - rect.top;
      ptr.active = true;
      ptr.lastMove = performance.now();
    };
    const onDown = (e: PointerEvent) => {
      onMove(e);
      splashes.push({ x: ptr.tx, y: ptr.ty, t0: performance.now() / 1000 });
    };
    const onLeave = () => { ptr.active = false; };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start(); else stop();
    });
    io.observe(canvas);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerleave", onLeave);

    resize();
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="An animated ASCII-art gingham picnic blanket that ripples when you move your cursor or tap"
      className={`block h-full w-full touch-pan-y select-none ${className}`}
    />
  );
}
