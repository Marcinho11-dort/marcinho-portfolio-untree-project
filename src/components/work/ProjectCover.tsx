"use client";

import type { PointerEvent, ReactNode } from "react";
import { TransitionLink } from "@/components/navigation/TransitionLink";
import { cn } from "@/lib/utils";

/**
 * Linked project cover. Pointer position feeds `--px`/`--py`, which the cover's
 * `.art-layer` groups use for depth parallax (fine pointers only).
 */
export function ProjectCover({
  href,
  label,
  cursorLabel,
  children,
  titleBlock,
  className,
}: {
  href: string;
  label: string;
  cursorLabel: string;
  children: ReactNode;
  titleBlock: ReactNode;
  className?: string;
}) {
  const onMove = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== "mouse") return;
    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    element.style.setProperty("--px", (((event.clientX - rect.left) / rect.width) * 2 - 1).toFixed(3));
    element.style.setProperty("--py", (((event.clientY - rect.top) / rect.height) * 2 - 1).toFixed(3));
  };
  const onLeave = (event: PointerEvent<HTMLAnchorElement>) => {
    event.currentTarget.style.setProperty("--px", "0");
    event.currentTarget.style.setProperty("--py", "0");
  };

  return (
    <TransitionLink
      href={href}
      // The title and "Read the case study" links below lead to the same page, so the
      // cover is a mouse-only shortcut: skipped by keyboard and screen readers.
      tabIndex={-1}
      aria-hidden="true"
      title={label}
      data-cursor={cursorLabel}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn("group relative block aspect-[16/10] overflow-hidden bg-ink-raised", className)}
    >
      <span className="absolute inset-0 block transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.03]">
        {children}
      </span>
      <span className="absolute inset-0 border border-line transition-colors duration-500 group-hover:border-line-strong" />
      {titleBlock}
    </TransitionLink>
  );
}
