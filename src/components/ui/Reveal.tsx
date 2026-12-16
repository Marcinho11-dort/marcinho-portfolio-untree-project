"use client";

import { m } from "motion/react";
import { Fragment, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Unveils a block (usually imagery) with a clip from the bottom when it enters the viewport. */
export function Unveil({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <m.div
      data-reveal=""
      className={className}
      initial={{ clipPath: "inset(14% 0% 14% 0%)", opacity: 0.4 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 1.1, ease: EASE, delay }}
    >
      {children}
    </m.div>
  );
}

type HeadingTag = "h1" | "h2" | "h3" | "p";

/**
 * Text whose words rise from behind a mask when scrolled into view.
 * Screen readers get the plain sentence; the animated words are hidden from them.
 */
export function RevealText({
  text,
  as: Tag = "h2",
  className,
  id,
  delay = 0,
}: {
  text: string;
  as?: HeadingTag;
  className?: string;
  id?: string;
  delay?: number;
}) {
  const words = text.split(" ");
  return (
    <Tag id={id} className={className}>
      <span className="sr-only">{text}</span>
      <m.span
        aria-hidden="true"
        className="block"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "0px 0px -8% 0px" }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.055, delayChildren: delay } } }}
      >
        {words.map((word, index) => (
          <Fragment key={`${word}-${index}`}>
            <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
              <m.span
                data-reveal=""
                className="inline-block"
                variants={{
                  hidden: { y: "108%" },
                  show: { y: "0%", transition: { duration: 0.95, ease: EASE } },
                }}
              >
                {word}
              </m.span>
            </span>
            {index < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </m.span>
    </Tag>
  );
}

/** Section header: a marginal section name beside a large heading. */
export function SectionIntro({
  id,
  label,
  heading,
  intro,
  className,
}: {
  id: string;
  label: string;
  heading: string;
  intro?: string;
  className?: string;
}) {
  return (
    <header className={cn("layout-grid gap-y-5 mb-[clamp(3rem,7vw,6.5rem)]", className)}>
      <p className="col-span-4 pt-[0.6em] text-sm text-paper-faint md:col-span-3">{label}</p>
      <RevealText as="h2" id={id} text={heading} className="col-span-4 text-display font-light md:col-span-9" />
      {intro ? (
        <p className="col-span-4 max-w-[42ch] text-lead text-paper-dim md:col-span-6 md:col-start-4">{intro}</p>
      ) : null}
    </header>
  );
}
