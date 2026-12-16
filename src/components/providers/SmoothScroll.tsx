"use client";

import Lenis from "lenis";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";

type ScrollTarget = HTMLElement | string | number;

interface ScrollOptions {
  immediate?: boolean;
  offset?: number;
  onComplete?: () => void;
}

interface SmoothScrollApi {
  scrollTo: (target: ScrollTarget, options?: ScrollOptions) => void;
  /** Scrolls to an in-page anchor and moves keyboard focus there. */
  scrollToHash: (hash: string, options?: Omit<ScrollOptions, "onComplete">) => void;
  stop: () => void;
  start: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollApi | null>(null);

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function headerOffset() {
  const header = document.querySelector<HTMLElement>("[data-site-header]");
  return (header?.offsetHeight ?? 72) + 12;
}

function focusWithoutScroll(element: HTMLElement) {
  if (!element.hasAttribute("tabindex") && !element.matches("a, button, input, select, textarea")) {
    element.setAttribute("tabindex", "-1");
  }
  element.focus({ preventScroll: true });
}

/**
 * Inertial scrolling (Lenis) on devices with a fine pointer only.
 * Touch devices and visitors who prefer reduced motion keep native scrolling.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer || prefersReducedMotion()) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.12, anchors: false });
    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = useCallback((target: ScrollTarget, options: ScrollOptions = {}) => {
    const element = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
    if (element === null) return;
    const lenis = lenisRef.current;
    if (lenis) {
      // Lenis already honours the CSS scroll-padding-top (the header height) for element targets.
      lenis.scrollTo(element, {
        offset: options.offset ?? 0,
        immediate: options.immediate,
        force: true,
        duration: 1.2,
        onComplete: () => options.onComplete?.(),
      });
      return;
    }
    const offset = options.offset ?? (typeof element === "number" ? 0 : -headerOffset());
    const instant = options.immediate || prefersReducedMotion();
    const top =
      typeof element === "number" ? element : element.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: instant ? "auto" : "smooth" });
    if (options.onComplete) window.setTimeout(options.onComplete, instant ? 0 : 700);
  }, []);

  const scrollToHash = useCallback(
    (hash: string, options: Omit<ScrollOptions, "onComplete"> = {}) => {
      const id = decodeURIComponent(hash.replace(/^#/, ""));
      const element = id ? document.getElementById(id) : null;
      if (!element) {
        scrollTo(0, options);
        return;
      }
      scrollTo(element, { ...options, onComplete: () => focusWithoutScroll(element) });
    },
    [scrollTo],
  );

  // Plain in-page anchors anywhere in the content ("#section") use the same scroller.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href^='#']");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      const hash = anchor.getAttribute("href") ?? "";
      if (hash.length < 2 || !document.getElementById(decodeURIComponent(hash.slice(1)))) return;
      event.preventDefault();
      history.replaceState(null, "", hash);
      scrollToHash(hash);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [scrollToHash]);

  const api = useMemo<SmoothScrollApi>(
    () => ({
      scrollTo,
      scrollToHash,
      stop: () => lenisRef.current?.stop(),
      start: () => lenisRef.current?.start(),
    }),
    [scrollTo, scrollToHash],
  );

  return <SmoothScrollContext.Provider value={api}>{children}</SmoothScrollContext.Provider>;
}

export function useSmoothScroll(): SmoothScrollApi {
  const context = useContext(SmoothScrollContext);
  if (!context) throw new Error("useSmoothScroll must be used inside SmoothScrollProvider");
  return context;
}
