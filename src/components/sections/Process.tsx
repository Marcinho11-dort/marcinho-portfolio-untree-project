"use client";

import { AnimatePresence, m } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/content";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import { cn, fill, pad2 } from "@/lib/utils";

/**
 * Interactive timeline. On large screens a sticky panel tracks the stage you're
 * reading (big numeral, title and a stage ruler you can click); on small screens
 * a rail on the left fills as you go.
 */
export function ProcessTimeline({ t }: { t: Dictionary["process"] }) {
  const [active, setActive] = useState(0);
  const steps = useRef<Array<HTMLLIElement | null>>([]);
  const { scrollTo } = useSmoothScroll();
  const total = t.steps.length;

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    steps.current.forEach((element) => element && observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const goTo = (index: number) => {
    const element = steps.current[index];
    if (element) scrollTo(element, { offset: -(window.innerHeight * 0.3) });
  };

  const progress = total > 1 ? active / (total - 1) : 1;

  return (
    <div className="layout-grid">
      <div className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-[calc(var(--header-h)+3rem)]">
          <p className="text-sm text-paper-faint">{t.labels.stage}</p>
          <div className="relative mt-2 h-[clamp(8rem,13vw,12rem)] overflow-hidden" aria-hidden="true">
            <AnimatePresence initial={false}>
              <m.span
                key={active}
                className="absolute left-0 top-0 block font-display text-[clamp(8rem,13vw,12rem)] font-extralight leading-none tracking-[-0.06em] text-paper"
                initial={{ y: "60%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: "-60%", opacity: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                {pad2(active + 1)}
              </m.span>
            </AnimatePresence>
          </div>
          <p className="mt-4 font-display text-subtitle font-light text-paper" aria-hidden="true">
            {t.steps[active].title}
          </p>

          <ol className="mt-12 flex max-w-sm items-end justify-between" aria-label={t.heading}>
            {t.steps.map((step, index) => (
              <li key={step.title} className="flex-1">
                <button
                  type="button"
                  onClick={() => goTo(index)}
                  title={fill(t.labels.jumpTo, { n: index + 1, title: step.title })}
                  aria-current={index === active ? "step" : undefined}
                  className="group flex w-full flex-col items-start gap-2 py-2"
                >
                  <span
                    className={cn(
                      "block w-px transition-[height,background-color] duration-500",
                      index === active ? "h-8 bg-marker" : index < active ? "h-5 bg-paper" : "h-5 bg-line-strong group-hover:bg-paper",
                    )}
                  />
                  <span className={cn("font-mono text-micro transition-colors", index === active ? "text-paper" : "text-paper-faint")}>
                    {pad2(index + 1)}
                    <span className="sr-only"> {step.title}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className="mt-2 h-px max-w-sm bg-line">
            <div className="h-px origin-left bg-marker transition-transform duration-700" style={{ transform: `scaleX(${progress})` }} />
          </div>
        </div>
      </div>

      <ol className="relative col-span-4 md:col-span-12 lg:col-span-6 lg:col-start-7">
        <span aria-hidden="true" className="absolute bottom-0 left-[0.45rem] top-2 w-px bg-line lg:hidden">
          <span className="block w-px origin-top bg-marker transition-transform duration-700" style={{ height: "100%", transform: `scaleY(${progress})` }} />
        </span>
        {t.steps.map((step, index) => (
          <li
            key={step.title}
            ref={(element) => {
              steps.current[index] = element;
            }}
            data-index={index}
            className="relative border-t border-line pb-14 pl-8 pt-8 lg:min-h-[46vh] lg:pl-0"
          >
            <span
              aria-hidden="true"
              className={cn(
                "absolute left-0 top-10 size-[0.95rem] rounded-full border-2 border-ink transition-colors lg:hidden",
                index <= active ? "bg-marker" : "bg-line-strong",
              )}
            />
            <p className={cn("font-mono text-sm transition-colors duration-500", index === active ? "text-marker" : "text-paper-faint")}>
              {pad2(index + 1)}
            </p>
            <h3
              className={cn(
                "mt-2 font-display text-title font-light transition-colors duration-500",
                index === active ? "text-paper" : "text-paper-dim",
              )}
            >
              {step.title}
            </h3>
            <p className="mt-4 max-w-[44ch] text-lead text-paper-dim">{step.summary}</p>
            <div className="mt-8 grid gap-8 sm:grid-cols-2">
              <div>
                <h4 className="font-sans text-sm text-paper-faint">{t.labels.activities}</h4>
                <ul className="mt-3 space-y-1.5 text-paper">
                  {step.activities.map((activity) => (
                    <li key={activity}>{activity}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-sans text-sm text-paper-faint">{t.labels.outcome}</h4>
                <p className="mt-3 text-paper">{step.outcome}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
