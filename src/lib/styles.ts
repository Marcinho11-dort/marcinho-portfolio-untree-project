import { cn } from "./utils";

export type ButtonVariant = "primary" | "secondary" | "light";
export type ButtonSize = "sm" | "md";

/** Shared button styles (usable from server and client components). */
export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md") {
  return cn(
    "group inline-flex shrink-0 select-none items-center justify-center gap-2.5 whitespace-nowrap rounded-full font-medium",
    "transition-[background-color,color,border-color] duration-300 disabled:cursor-not-allowed disabled:opacity-60",
    size === "sm" ? "h-10 px-5 text-sm" : "h-14 px-7 text-[0.95rem]",
    variant === "primary" && "bg-marker text-ink hover:bg-paper",
    variant === "secondary" && "border border-line-strong text-paper hover:border-paper hover:bg-paper hover:text-ink",
    variant === "light" && "bg-paper text-ink hover:bg-marker",
  );
}

/** Small uppercase-free label style used for meta captions. */
export const metaLabel = "text-sm text-paper-faint";
