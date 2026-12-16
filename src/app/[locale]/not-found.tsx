import { locale as rootLocale } from "next/root-params";
import { TransitionLink } from "@/components/navigation/TransitionLink";
import { getDictionary } from "@/content";
import { defaultLocale, isLocale, localePath } from "@/lib/i18n";
import { buttonClass } from "@/lib/styles";

/** Rendered inside the site layout when a page calls notFound() (e.g. an unknown project). */
export default async function NotFound() {
  const value = await rootLocale();
  const locale = isLocale(value) ? value : defaultLocale;
  const t = getDictionary(locale);
  return (
    <section className="shell flex min-h-[80svh] flex-col justify-center gap-8 pb-20 pt-[calc(var(--header-h)+4rem)]">
      <p className="font-mono text-sm text-paper-faint">404</p>
      <h1 className="max-w-[16ch] font-display text-display font-light text-paper">{t.notFound.title}</h1>
      <p className="max-w-[40ch] text-lead text-paper-dim">{t.notFound.text}</p>
      <div>
        <TransitionLink href={localePath(locale, "/")} className={buttonClass("primary")}>
          {t.notFound.cta}
        </TransitionLink>
      </div>
    </section>
  );
}
