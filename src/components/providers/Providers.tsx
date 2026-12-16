"use client";

import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { InquiryProvider } from "./Inquiry";
import { SmoothScrollProvider } from "./SmoothScroll";
import { TransitionProvider } from "./Transition";

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    // The intro plays once per session. After it finishes, pages reached by
    // client-side navigation reveal without waiting for the loader.
    const id = window.setTimeout(() => {
      document.documentElement.dataset.intro = "skip";
    }, 2000);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <SmoothScrollProvider>
          <TransitionProvider>
            <InquiryProvider>{children}</InquiryProvider>
          </TransitionProvider>
        </SmoothScrollProvider>
      </MotionConfig>
    </LazyMotion>
  );
}
