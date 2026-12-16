"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { InquiryProjectType } from "@/content/types";

export interface InquiryPrefill {
  projectType?: InquiryProjectType;
  description?: string;
}

interface InquiryApi {
  prefill: (InquiryPrefill & { id: number }) | null;
  setPrefill: (value: InquiryPrefill) => void;
}

const InquiryContext = createContext<InquiryApi | null>(null);

/** Lets Project Blueprint hand a finished brief to the contact form. */
export function InquiryProvider({ children }: { children: ReactNode }) {
  const [prefill, setPrefillState] = useState<InquiryApi["prefill"]>(null);
  const setPrefill = useCallback((value: InquiryPrefill) => {
    setPrefillState((current) => ({ ...value, id: (current?.id ?? 0) + 1 }));
  }, []);
  const api = useMemo(() => ({ prefill, setPrefill }), [prefill, setPrefill]);
  return <InquiryContext.Provider value={api}>{children}</InquiryContext.Provider>;
}

export function useInquiry(): InquiryApi {
  const context = useContext(InquiryContext);
  if (!context) throw new Error("useInquiry must be used inside InquiryProvider");
  return context;
}
