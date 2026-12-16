import { ArrowUpRight } from "lucide-react";
import type { Dictionary } from "@/content";
import { localePath, type Locale } from "@/lib/i18n";
import { fill } from "@/lib/utils";
import { BackToTop, FitText, LocalTime } from "@/components/ui/Bits";
import { TransitionLink } from "./TransitionLink";

interface FooterProps {
  locale: Locale;
  name: string;
  email: string;
  timeZone: string;
  links: ReadonlyArray<{ label: string; href: string }>;
  t: Pick<Dictionary, "footer" | "nav" | "common" | "hero">;
}

export function Footer({ locale, name, email, timeZone, links, t }: FooterProps) {
  const home = localePath(locale, "/");
  const year = new Date().getFullYear();
  const sitemap = [
    { id: "work", label: t.nav.work },
    { id: "about", label: t.nav.about },
    { id: "services", label: t.nav.services },
    { id: "stack", label: t.nav.stack },
    { id: "process", label: t.nav.process },
    { id: "blueprint", label: t.nav.blueprint },
    { id: "contact", label: t.nav.contact },
  ];

  return (
    <footer className="relative overflow-hidden border-t border-line pb-8 pt-16 md:pt-24">
      <div className="shell">
        <div className="layout-grid gap-y-12">
          <div className="col-span-4 md:col-span-5">
            <p className="mb-3 text-sm text-paper-faint">{t.footer.contact}</p>
            <a
              href={`mailto:${email}`}
              className="link-line break-all font-display text-subtitle font-light tracking-[-0.02em] text-paper"
            >
              {email}
            </a>
            <p className="mt-6 text-sm text-paper-dim">
              {t.hero.localTime} <LocalTime timeZone={timeZone} locale={locale} className="ml-1 text-paper" />
            </p>
          </div>

          <nav aria-label={t.footer.sitemap} className="col-span-2 md:col-span-3 md:col-start-7">
            <p className="mb-3 text-sm text-paper-faint">{t.footer.sitemap}</p>
            <ul className="flex flex-col gap-1.5">
              {sitemap.map((item) => (
                <li key={item.id}>
                  <TransitionLink href={`${home}#${item.id}`} className="text-paper-dim transition-colors hover:text-paper">
                    {item.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-2 md:col-span-3">
            <p className="mb-3 text-sm text-paper-faint">{t.footer.elsewhere}</p>
            <ul className="flex flex-col gap-1.5">
              {links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-paper-dim transition-colors hover:text-paper"
                  >
                    {link.label}
                    <ArrowUpRight aria-hidden className="size-3.5" />
                    <span className="sr-only">({t.common.opensInNewTab})</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <FitText text={name} className="mt-16 text-paper md:mt-24" />

        <div className="mt-8 flex flex-col gap-3 border-t border-line pt-6 text-micro text-paper-faint sm:flex-row sm:items-center sm:justify-between">
          <p>{fill(t.footer.rights, { year, name })}</p>
          <p>{fill(t.footer.built, { name })}</p>
          <BackToTop label={t.common.backToTop} className="self-start sm:self-auto" />
        </div>
      </div>
    </footer>
  );
}
