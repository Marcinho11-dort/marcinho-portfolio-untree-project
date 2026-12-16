"use client";

import { m } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useSmoothScroll } from "./SmoothScroll";

type Phase = "idle" | "covering" | "covered" | "revealing";

interface TransitionApi {
  navigate: (href: string) => void;
}

const TransitionContext = createContext<TransitionApi | null>(null);

const EASE = [0.76, 0, 0.24, 1] as const;

/**
 * Page transitions: a graphite curtain covers the page, the route changes
 * underneath, and the curtain lifts to reveal the new page. Skipped entirely
 * for visitors who prefer reduced motion.
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { scrollTo, scrollToHash } = useSmoothScroll();
  const [phase, setPhase] = useState<Phase>("idle");
  const target = useRef<string | null>(null);
  const lastPath = useRef(pathname);
  const fallbackTimer = useRef<number | null>(null);

  const navigate = useCallback(
    (href: string) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        router.push(href);
        return;
      }
      target.current = href;
      setPhase("covering");
    },
    [router],
  );

  const onAnimationComplete = useCallback(() => {
    if (phase === "covering" && target.current) {
      setPhase("covered");
      router.push(target.current);
      // Never leave the curtain down if a navigation stalls.
      fallbackTimer.current = window.setTimeout(() => setPhase("revealing"), 4000);
    } else if (phase === "revealing") {
      setPhase("idle");
      target.current = null;
    }
  }, [phase, router]);

  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (fallbackTimer.current) window.clearTimeout(fallbackTimer.current);
    // Prefer the hash of the link that started the navigation; fall back to the address bar.
    const hash = target.current ? new URL(target.current, window.location.href).hash : window.location.hash;
    requestAnimationFrame(() => {
      if (hash) scrollToHash(hash, { immediate: true });
      else scrollTo(0, { immediate: true });
    });
    setPhase((current) => (current === "covering" || current === "covered" ? "revealing" : current));
  }, [pathname, scrollTo, scrollToHash]);

  useEffect(
    () => () => {
      if (fallbackTimer.current) window.clearTimeout(fallbackTimer.current);
    },
    [],
  );

  const api = useMemo(() => ({ navigate }), [navigate]);
  const isDown = phase === "covering" || phase === "covered";

  return (
    <TransitionContext.Provider value={api}>
      {children}
      <m.div
        aria-hidden="true"
        className="fixed inset-0 z-[95] bg-ink"
        style={{ pointerEvents: isDown ? "auto" : "none", visibility: phase === "idle" ? "hidden" : "visible" }}
        initial={false}
        animate={{ y: isDown ? "0%" : phase === "revealing" ? "-100%" : "100%" }}
        transition={phase === "idle" ? { duration: 0 } : { duration: 0.6, ease: EASE }}
        onAnimationComplete={onAnimationComplete}
      >
        <div className="absolute inset-x-0 top-0 h-px bg-marker" />
      </m.div>
    </TransitionContext.Provider>
  );
}

export function useTransitionNav(): TransitionApi {
  const context = useContext(TransitionContext);
  if (!context) throw new Error("useTransitionNav must be used inside TransitionProvider");
  return context;
}
