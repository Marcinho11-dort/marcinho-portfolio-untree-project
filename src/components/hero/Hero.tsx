import type { CSSProperties } from "react";
import type { Dictionary } from "@/content";
import { profile } from "@/content/profile";
import { LocalTime } from "@/components/ui/Bits";
import { ButtonLink } from "@/components/ui/Button";
import { AvailabilityBadge } from "@/components/ui/Static";
import { localePath, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { AlignmentField } from "./AlignmentField";

interface HeroProps {
  locale: Locale;
  t: Pick<Dictionary, "hero" | "availability">;
}

/** Line indents give the headline its editorial stagger on wider screens. */
const LINE_INDENT = ["", "md:pl-[13%]", ""];

export function Hero({ locale, t }: HeroProps) {
  const home = localePath(locale, "/");
  const lines = t.hero.headline;

  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      <AlignmentField />

      <div className="shell relative flex flex-1 flex-col pb-10 pt-[calc(var(--header-h)+clamp(1.75rem,6vh,4.5rem))] md:pb-14">
        <div
          className="intro-fade flex flex-wrap items-center gap-x-8 gap-y-2.5 text-sm text-paper-dim"
          style={{ "--d": "0.55s" } as CSSProperties}
        >
          <span className="text-paper">{t.hero.role}</span>
          <AvailabilityBadge status={profile.availability} label={t.availability[profile.availability]} />
          <span className="hidden sm:inline">
            {t.hero.localTime} <LocalTime timeZone={profile.timeZone} locale={locale} className="ml-1 text-paper" />
          </span>
        </div>

        <h1
          id="hero-title"
          className="mt-auto pt-[clamp(3rem,12vh,9rem)] font-display text-hero font-light text-paper [overflow-wrap:break-word]"
        >
          {lines.map((line, index) => (
            <span key={line} className={cn("hero-line", LINE_INDENT[index])}>
              <span className="hero-line__inner" style={{ "--i": index } as CSSProperties}>
                {line}
              </span>
              {index < lines.length - 1 ? " " : null}
            </span>
          ))}
        </h1>

        <div className="intro-rise layout-grid mt-10 gap-y-8 md:mt-14" style={{ "--d": "0.25s" } as CSSProperties}>
          <p className="col-span-4 max-w-[36ch] text-lead text-paper-dim md:col-span-5">{t.hero.statement}</p>
          <div className="col-span-4 flex flex-col items-start gap-5 md:col-span-6 md:col-start-7 md:items-end">
            <div className="flex flex-wrap gap-3 md:justify-end">
              <ButtonLink href={`${home}#work`} variant="primary">
                {t.hero.primaryCta}
              </ButtonLink>
              <ButtonLink href={`${home}#contact`} variant="secondary">
                {t.hero.secondaryCta}
              </ButtonLink>
            </div>
            <p className="flex items-center gap-2.5 text-micro text-paper-faint">
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-marker" />
              <span className="pointer-coarse:hidden">{t.hero.fieldHint}</span>
              <span className="hidden pointer-coarse:inline">{t.hero.fieldHintTouch}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
