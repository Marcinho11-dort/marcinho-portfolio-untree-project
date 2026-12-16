"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import type { Locale } from "@/lib/i18n";
import { cn, copyText } from "@/lib/utils";

function safeZone(timeZone: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return timeZone;
  } catch {
    return "UTC";
  }
}

function subscribeClock(onTick: () => void) {
  const id = window.setInterval(onTick, 15000);
  return () => window.clearInterval(id);
}

/** Live clock for the owner's time zone. Renders a placeholder on the server. */
export function LocalTime({ timeZone, locale, className }: { timeZone: string; locale: Locale; className?: string }) {
  const zone = useMemo(() => safeZone(timeZone), [timeZone]);
  const format = useMemo(
    () => new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: zone }),
    [locale, zone],
  );
  const offsetFormat = useMemo(() => new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "shortOffset" }), [zone]);

  const time = useSyncExternalStore(subscribeClock, () => format.format(new Date()), () => null);
  const offset = useSyncExternalStore(
    subscribeClock,
    () => offsetFormat.formatToParts(new Date()).find((part) => part.type === "timeZoneName")?.value ?? "",
    () => "",
  );

  return (
    <span className={cn("font-mono font-tabular", className)}>
      <time>{time ?? "--:--"}</time>
      {offset ? <span className="text-paper-faint"> {offset}</span> : null}
    </span>
  );
}

export function CopyButton({
  text,
  label,
  copiedLabel,
  failedLabel,
  className,
  iconOnly = false,
}: {
  text: string;
  label: string;
  copiedLabel: string;
  failedLabel: string;
  className?: string;
  iconOnly?: boolean;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const onClick = async () => {
    const ok = await copyText(text);
    setState(ok ? "copied" : "failed");
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2200);
  };

  const visible = state === "copied" ? copiedLabel : label;
  return (
    <>
      <button
        type="button"
        onClick={onClick}
        aria-label={iconOnly ? visible : undefined}
        className={cn(
          "inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-sm text-paper transition-colors hover:border-paper",
          className,
        )}
      >
        {state === "copied" ? <Check aria-hidden className="size-4 text-marker" /> : <Copy aria-hidden className="size-4" />}
        {iconOnly ? null : <span>{visible}</span>}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {state === "copied" ? copiedLabel : state === "failed" ? failedLabel : ""}
      </span>
    </>
  );
}

/** Wordmark that always spans the full width of its container, whatever the name's length. */
export function FitText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<SVGTextElement>(null);
  // Rough first guess (Unbounded light at 200px); replaced by the measured box after mount.
  const [box, setBox] = useState(() => ({ x: 0, y: -38, width: Math.max(text.length, 4) * 150, height: 248 }));

  // Measured when the wordmark nears the viewport, after fonts load (no layout work at page load).
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      const bounds = element.getBBox();
      if (bounds.width > 0) setBox({ x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height });
    };
    const visibility = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        visibility.disconnect();
        measure();
        document.fonts?.ready.then(measure).catch(() => undefined);
      },
      { rootMargin: "600px 0px" },
    );
    visibility.observe(element.ownerSVGElement ?? element);
    return () => visibility.disconnect();
  }, [text]);

  return (
    <svg
      viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}
      className={cn("block h-auto w-full overflow-visible", className)}
      aria-hidden="true"
      focusable="false"
    >
      <text
        ref={ref}
        x="0"
        y="160"
        fill="currentColor"
        style={{ fontFamily: "var(--font-display)", fontWeight: 300, fontSize: 200, letterSpacing: "-0.055em" }}
      >
        {text}
      </text>
    </svg>
  );
}

export function BackToTop({ label, className }: { label: string; className?: string }) {
  const { scrollTo } = useSmoothScroll();
  return (
    <button
      type="button"
      onClick={() => {
        scrollTo(0);
        document.querySelector<HTMLElement>("[data-site-header] a")?.focus({ preventScroll: true });
      }}
      className={cn("link-line text-paper", className)}
    >
      {label}
    </button>
  );
}
