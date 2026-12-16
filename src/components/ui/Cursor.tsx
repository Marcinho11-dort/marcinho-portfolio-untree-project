"use client";

import { useEffect, useRef } from "react";

const INTERACTIVE = "a, button, label, summary, [role='button'], [data-cursor]";
const TEXT_ENTRY = "input:not([type='radio']):not([type='checkbox']), textarea, select, [contenteditable='true']";

/**
 * Custom cursor for mouse users: a marker dot plus a trailing ring that grows
 * over interactive elements and can show a short label (`data-cursor="Open case"`).
 * Disabled on touch devices and when reduced motion is requested.
 */
export function Cursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = rootRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!finePointer.matches || reduce.matches || !root || !dot || !ring || !label) return;

    document.documentElement.classList.add("has-cursor");
    let x = -100;
    let y = -100;
    let ringX = -100;
    let ringY = -100;
    let frame = 0;

    const render = () => {
      ringX += (x - ringX) * 0.2;
      ringY += (y - ringY) * 0.2;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
      frame = requestAnimationFrame(render);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x = event.clientX;
      y = event.clientY;
      if (root.dataset.visible !== "true") {
        ringX = x;
        ringY = y;
        root.dataset.visible = "true";
      }
    };

    const onOver = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (!target?.closest) return;
      if (target.closest(TEXT_ENTRY)) {
        root.dataset.mode = "text";
        return;
      }
      const interactive = target.closest(INTERACTIVE);
      const text = interactive?.getAttribute("data-cursor");
      if (text) {
        label.textContent = text;
        root.dataset.mode = "label";
      } else {
        root.dataset.mode = interactive ? "link" : "default";
      }
    };

    const onLeave = () => {
      root.dataset.visible = "false";
    };

    frame = requestAnimationFrame(render);
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return (
    <div ref={rootRef} className="cursor" aria-hidden="true" data-mode="default" data-visible="false">
      <div ref={ringRef} className="cursor__ring">
        <span ref={labelRef} className="cursor__label" />
      </div>
      <div ref={dotRef} className="cursor__dot" />
    </div>
  );
}
