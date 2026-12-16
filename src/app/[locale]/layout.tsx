import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import "../globals.css";
import { fontVariables } from "../fonts";
import { Footer } from "@/components/navigation/Footer";
import { Header } from "@/components/navigation/Header";
import { Providers } from "@/components/providers/Providers";
import { Cursor } from "@/components/ui/Cursor";
import { Loader } from "@/components/ui/Static";
import { getDictionary, profile } from "@/content";
import { alternatesFor, isLocale, localePath, locales, ogLocale } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

type LayoutParams = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: LayoutParams): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  const title = `${profile.name} — ${t.meta.role}`;
  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: `%s — ${profile.name}` },
    description: t.meta.description,
    applicationName: profile.name,
    authors: [{ name: profile.name }],
    creator: profile.name,
    alternates: alternatesFor(locale, "/"),
    openGraph: {
      type: "website",
      siteName: profile.name,
      title,
      description: t.meta.description,
      url: localePath(locale, "/"),
      locale: ogLocale[locale],
      alternateLocale: locales.filter((code) => code !== locale).map((code) => ogLocale[code]),
    },
    twitter: { card: "summary_large_image", title, description: t.meta.description },
    robots: { index: true, follow: true },
    formatDetection: { email: false, telephone: false, address: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#0f0f0e",
  colorScheme: "dark",
};

/**
 * Runs before first paint: the intro plays once per session and never for
 * visitors who prefer reduced motion.
 */
const INTRO_SCRIPT = `(function(){var d=document.documentElement;try{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||sessionStorage.getItem('intro-seen')){d.dataset.intro='skip'}else{sessionStorage.setItem('intro-seen','1')}}catch(e){}})();`;

/** Without JavaScript, scroll-triggered content must still be visible. */
const NOSCRIPT_CSS = `[data-reveal]{opacity:1!important;transform:none!important;clip-path:none!important}[data-scrub]{color:#ede8de!important}`;

export default async function LocaleLayout({ children, params }: LayoutParams & { children: ReactNode }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);

  return (
    <html lang={locale} className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          {t.common.skip}
        </a>
        <Providers>
          <Header
            locale={locale}
            name={profile.name}
            email={profile.email}
            links={profile.links}
            availability={{ status: profile.availability, label: t.availability[profile.availability] }}
            t={{
              nav: t.nav,
              common: {
                languageLabel: t.common.languageLabel,
                copy: t.common.copy,
                copied: t.common.copied,
                copyFailed: t.common.copyFailed,
                opensInNewTab: t.common.opensInNewTab,
              },
            }}
          />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer
            locale={locale}
            name={profile.name}
            email={profile.email}
            timeZone={profile.timeZone}
            links={profile.links}
            t={{ footer: t.footer, nav: t.nav, common: t.common, hero: t.hero }}
          />
        </Providers>
        <Loader name={profile.name} />
        <Cursor />
        <div className="grain" aria-hidden="true" />
        <noscript>
          <style>{NOSCRIPT_CSS}</style>
        </noscript>
      </body>
    </html>
  );
}
