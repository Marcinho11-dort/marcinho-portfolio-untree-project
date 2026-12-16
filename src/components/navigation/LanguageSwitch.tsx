"use client";

import { usePathname } from "next/navigation";
import { locales, localePath, stripLocale, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { TransitionLink } from "./TransitionLink";

const names: Record<Locale, string> = { en: "English", ru: "Русский" };

/**
 * Segmented RU / EN toggle. The current language is highlighted; the other one
 * links to the same page in that language.
 */
export function LanguageSwitch({
  locale,
  label,
  className,
  onNavigate,
}: {
  locale: Locale;
  label: string;
  className?: string;
  /** Called when the visitor switches language (e.g. to close the mobile menu). */
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const basePath = stripLocale(pathname);
  const segment = "grid h-full min-w-11 place-items-center rounded-full px-2.5 transition-colors duration-300";

  return (
    <div
      role="group"
      aria-label={label}
      className={cn("flex h-11 shrink-0 items-center rounded-full border border-line-strong p-1 font-mono text-micro", className)}
    >
      {locales.map((code) =>
        code === locale ? (
          <span key={code} aria-current="true" className={cn(segment, "bg-paper text-ink")}>
            <span className="sr-only">{names[code]}</span>
            <span aria-hidden="true">{code.toUpperCase()}</span>
          </span>
        ) : (
          <TransitionLink
            key={code}
            href={localePath(code, basePath)}
            hrefLang={code}
            lang={code}
            onClick={onNavigate}
            className={cn(segment, "text-paper-dim hover:bg-ink-high hover:text-paper")}
          >
            <span className="sr-only">{names[code]}</span>
            <span aria-hidden="true">{code.toUpperCase()}</span>
          </TransitionLink>
        ),
      )}
    </div>
  );
}
