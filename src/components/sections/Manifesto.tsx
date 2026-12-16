"use client";

import { m, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  // Colour (not opacity) so unread words still meet AA contrast: paper-faint → paper.
  const color = useTransform(progress, range, ["#85807a", "#ede8de"]);
  return (
    <>
      <m.span data-scrub="" style={{ color }}>
        {children}
      </m.span>{" "}
    </>
  );
}

/** The positioning statement, brightening word by word as it is read. */
export function Manifesto({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.88", "end 0.5"] });
  const words = text.split(" ");

  return (
    <div className="section-y">
      <div className="shell layout-grid">
        <p
          ref={ref}
          className="col-span-4 font-display text-title font-light leading-[1.2] tracking-[-0.03em] text-paper md:col-span-10 md:col-start-2"
        >
          {words.map((word, index) => (
            <Word key={`${word}-${index}`} progress={scrollYProgress} range={[index / words.length, (index + 1) / words.length]}>
              {word}
            </Word>
          ))}
        </p>
      </div>
    </div>
  );
}
