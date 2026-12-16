"use client";

import { useEffect, useRef } from "react";

const PAPER = "237, 232, 222";
const MARKER = "255, 77, 166";

/** Deterministic pseudo-random value in [0, 1) for a grid cell. */
function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function smoothstep(t: number) {
  return t * t * (3 - 2 * t);
}

/** Interpolates line angles (period π) along the shortest rotation. */
function lerpLine(from: number, to: number, t: number) {
  const diff = ((((to - from) % Math.PI) + Math.PI * 1.5) % Math.PI) - Math.PI / 2;
  return from + diff * t;
}

/**
 * The hero's alignment field. Loose strokes drift at random; near the focus
 * point (the cursor, a touch, or a slowly wandering point when idle) they snap
 * into a precise grid of registration crosses. A click sends a ripple of order
 * outward. Rendering pauses off-screen and in background tabs; with reduced
 * motion a single still frame is drawn.
 */
export function AlignmentField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const ctx = context;
    const host = canvas.parentElement ?? canvas;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let spacing = 30;
    let radius = 180;
    let small = false;
    let count = 0;
    let baseX = new Float32Array(0);
    let baseY = new Float32Array(0);
    let jitterX = new Float32Array(0);
    let jitterY = new Float32Array(0);
    let seed = new Float32Array(0);
    let order = new Float32Array(0);

    const focus = { x: 0, y: 0, ready: false };
    const pointer = { x: 0, y: 0, active: false, holdUntil: 0 };
    const pulses: Array<{ x: number; y: number; start: number }> = [];
    const startTime = performance.now();
    let frame = 0;
    let running = false;
    let inView = true;

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      small = width < 768;
      spacing = small ? 26 : 30;
      radius = small ? 120 : Math.min(230, Math.max(160, width * 0.13));
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      count = cols * rows;
      baseX = new Float32Array(count);
      baseY = new Float32Array(count);
      jitterX = new Float32Array(count);
      jitterY = new Float32Array(count);
      seed = new Float32Array(count);
      order = new Float32Array(count);
      const offsetX = (width - (cols - 1) * spacing) / 2;
      const offsetY = (height - (rows - 1) * spacing) / 2;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const i = row * cols + col;
          baseX[i] = offsetX + col * spacing;
          baseY[i] = offsetY + row * spacing;
          seed[i] = hash(col, row);
          jitterX[i] = (hash(col + 101, row + 7) - 0.5) * spacing * 0.55;
          jitterY[i] = (hash(col + 13, row + 211) - 0.5) * spacing * 0.55;
        }
      }
      if (!focus.ready) {
        const idle = idlePoint(0);
        focus.x = idle.x;
        focus.y = idle.y;
        focus.ready = true;
      }
    };

    /** Where the focus wanders when nobody is interacting. */
    const idlePoint = (t: number) =>
      small
        ? { x: width * (0.52 + 0.3 * Math.sin(t * 0.23)), y: height * (0.3 + 0.06 * Math.sin(t * 0.31 + 1.1)) }
        : { x: width * (0.71 + 0.15 * Math.sin(t * 0.21)), y: height * (0.44 + 0.22 * Math.sin(t * 0.33 + 1.2)) };

    const draw = (now: number, animate: boolean) => {
      const t = (now - startTime) / 1000;
      const following = pointer.active || now < pointer.holdUntil;
      const target = following ? pointer : idlePoint(t);
      if (animate) {
        focus.x += (target.x - focus.x) * (following ? 0.14 : 0.05);
        focus.y += (target.y - focus.y) * (following ? 0.14 : 0.05);
      } else {
        focus.x = target.x;
        focus.y = target.y;
      }

      for (let p = pulses.length - 1; p >= 0; p--) {
        if (now - pulses[p].start > 1500) pulses.splice(p, 1);
      }

      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      const loose = new Path2D();
      const levels = [new Path2D(), new Path2D(), new Path2D(), new Path2D(), new Path2D()];

      for (let i = 0; i < count; i++) {
        const bx = baseX[i];
        const by = baseY[i];
        const dx = bx - focus.x;
        const dy = by - focus.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        let goal = distance < radius ? smoothstep(1 - distance / radius) : 0;

        for (const pulse of pulses) {
          const age = now - pulse.start;
          const ring = age * 0.6;
          const px = bx - pulse.x;
          const py = by - pulse.y;
          const offRing = Math.abs(Math.sqrt(px * px + py * py) - ring);
          if (offRing < 48) goal = Math.max(goal, (1 - offRing / 48) * (1 - age / 1500) * 0.9);
        }

        const current = order[i];
        const value = animate ? current + (goal - current) * (goal > current ? 0.24 : 0.045) : goal;
        order[i] = value;

        const x = bx + jitterX[i] * (1 - value);
        const y = by + jitterY[i] * (1 - value);
        const drift = seed[i] * Math.PI * 2 + Math.sin(t * 0.35 + seed[i] * 12) * 0.6;
        const half = spacing * (0.34 - 0.13 * value);

        if (value < 0.02) {
          const cos = Math.cos(drift) * half;
          const sin = Math.sin(drift) * half;
          loose.moveTo(x - cos, y - sin);
          loose.lineTo(x + cos, y + sin);
          continue;
        }

        const a = lerpLine(drift, 0, value);
        const b = lerpLine(drift + 0.2, Math.PI / 2, value);
        const path = levels[Math.min(4, Math.floor(value * 5))];
        path.moveTo(x - Math.cos(a) * half, y - Math.sin(a) * half);
        path.lineTo(x + Math.cos(a) * half, y + Math.sin(a) * half);
        path.moveTo(x - Math.cos(b) * half, y - Math.sin(b) * half);
        path.lineTo(x + Math.cos(b) * half, y + Math.sin(b) * half);
      }

      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${PAPER}, 0.16)`;
      ctx.stroke(loose);
      const styles = [
        `rgba(${PAPER}, 0.28)`,
        `rgba(${PAPER}, 0.42)`,
        `rgba(${PAPER}, 0.6)`,
        `rgba(${MARKER}, 0.7)`,
        `rgba(${MARKER}, 1)`,
      ];
      for (let level = 0; level < levels.length; level++) {
        ctx.lineWidth = level >= 3 ? 1.35 : 1.1;
        ctx.strokeStyle = styles[level];
        ctx.stroke(levels[level]);
      }

      if (!following) {
        ctx.fillStyle = `rgb(${MARKER})`;
        ctx.beginPath();
        ctx.arc(focus.x, focus.y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (now: number) => {
      draw(now, true);
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduceMotion || !inView || document.hidden) return;
      running = true;
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    build();
    draw(performance.now(), false);

    const resizeObserver = new ResizeObserver(() => {
      build();
      if (!running) draw(performance.now(), false);
    });
    resizeObserver.observe(canvas);

    if (reduceMotion) {
      return () => resizeObserver.disconnect();
    }

    const toLocal = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };
    const onMove = (event: PointerEvent) => {
      const point = toLocal(event);
      pointer.x = point.x;
      pointer.y = point.y;
      pointer.active = true;
      if (event.pointerType !== "mouse") pointer.holdUntil = performance.now() + 1800;
    };
    const onLeave = (event: PointerEvent) => {
      pointer.active = false;
      pointer.holdUntil = performance.now() + (event.pointerType === "mouse" ? 250 : 1800);
    };
    const onDown = (event: PointerEvent) => {
      const point = toLocal(event);
      pointer.x = point.x;
      pointer.y = point.y;
      pointer.holdUntil = performance.now() + 1800;
      pulses.push({ ...point, start: performance.now() });
      if (pulses.length > 3) pulses.shift();
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    const intersection = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else stop();
    });
    intersection.observe(canvas);

    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointercancel", onLeave);
    host.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      resizeObserver.disconnect();
      intersection.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointercancel", onLeave);
      host.removeEventListener("pointerdown", onDown);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="field-canvas pointer-events-none absolute inset-0 -z-10 h-full w-full touch-pan-y"
    />
  );
}
