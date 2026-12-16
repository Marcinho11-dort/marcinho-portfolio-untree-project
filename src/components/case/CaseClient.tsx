"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { m, useScroll } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { cn, pad2 } from "@/lib/utils";

export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <m.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[55] h-0.5 origin-left bg-marker"
      style={{ scaleX: scrollYProgress }}
    />
  );
}

/** Sticky table of contents that follows the chapter being read. */
export function ChapterNav({ chapters, label }: { chapters: Array<{ id: string; label: string }>; label: string }) {
  const [active, setActive] = useState(chapters[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    chapters.forEach((chapter) => {
      const element = document.getElementById(chapter.id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [chapters]);

  return (
    <nav aria-label={label} className="sticky top-[calc(var(--header-h)+2.5rem)]">
      <p className="mb-5 text-sm text-paper-faint">{label}</p>
      <ol className="flex flex-col gap-1 border-l border-line">
        {chapters.map((chapter, index) => {
          const current = chapter.id === active;
          return (
            <li key={chapter.id}>
              <a
                href={`#${chapter.id}`}
                aria-current={current ? "location" : undefined}
                className={cn(
                  "-ml-px flex items-baseline gap-3 border-l py-1.5 pl-4 text-sm transition-colors duration-300",
                  current ? "border-marker text-paper" : "border-transparent text-paper-dim hover:text-paper",
                )}
              >
                <span className="font-mono text-micro text-paper-faint">{pad2(index + 1)}</span>
                {chapter.label}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Horizontal, snap-scrolling gallery with buttons and arrow-key support. */
export function ScreensGallery({
  items,
  labels,
}: {
  items: Array<{ src: string; width: number; height: number; caption: string }>;
  labels: { region: string; prev: string; next: string };
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setIndex(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { root, threshold: 0.6 },
    );
    Array.from(root.children).forEach((child) => observer.observe(child));
    return () => observer.disconnect();
  }, []);

  const go = (target: number) => {
    const root = scroller.current;
    const next = Math.max(0, Math.min(items.length - 1, target));
    const child = root?.children[next] as HTMLElement | undefined;
    if (!root || !child) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.scrollTo({ left: child.offsetLeft - root.offsetLeft, behavior: reduce ? "auto" : "smooth" });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(index + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(index - 1);
    }
  };

  return (
    <div className="mt-10 min-w-0">
      <div
        ref={scroller}
        role="region"
        aria-label={labels.region}
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="flex min-w-0 snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-color:var(--color-line-strong)_transparent] [scrollbar-width:thin]"
      >
        {items.map((item, itemIndex) => (
          <figure key={item.src} data-index={itemIndex} className="w-[88%] min-w-0 shrink-0 snap-start sm:w-[82%]">
            <div className="relative aspect-[16/10] overflow-hidden border border-line bg-ink-raised">
              <Image
                src={item.src}
                alt={item.caption}
                fill
                sizes="(min-width: 1024px) 55vw, 88vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 flex gap-3 text-sm text-paper-dim">
              <span className="pt-0.5 font-mono text-micro text-paper-faint">{pad2(itemIndex + 1)}</span>
              {item.caption}
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={() => go(index - 1)}
          disabled={index === 0}
          aria-label={labels.prev}
          className="grid size-11 place-items-center rounded-full border border-line-strong text-paper transition-colors hover:border-paper disabled:opacity-35"
        >
          <ArrowLeft aria-hidden className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => go(index + 1)}
          disabled={index === items.length - 1}
          aria-label={labels.next}
          className="grid size-11 place-items-center rounded-full border border-line-strong text-paper transition-colors hover:border-paper disabled:opacity-35"
        >
          <ArrowRight aria-hidden className="size-4" />
        </button>
        <span className="ml-3 font-mono text-micro text-paper-faint" aria-live="polite">
          {pad2(index + 1)} / {pad2(items.length)}
        </span>
      </div>
    </div>
  );
}
