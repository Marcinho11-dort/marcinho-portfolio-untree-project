export const locales = ["en", "ru"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

/** Set for static hosting (GitHub Pages): no rewrites there, so English gets an /en prefix too. */
const prefixDefault = process.env.NEXT_PUBLIC_PREFIX_DEFAULT_LOCALE === "1";
/** Sub-path the site is served from on static hosts, e.g. "/my-repo". Empty on Vercel. */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

/**
 * Public URL path for a locale. English is served from the root,
 * other locales from a prefix: ("ru", "/work/x") → "/ru/work/x".
 */
export function localePath(locale: Locale, path = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === defaultLocale && !prefixDefault) return clean;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

/** Localizes an internal href ("/#blueprint" → "/ru#blueprint"); external URLs pass through. */
export function localizeHref(locale: Locale, href: string): string {
  if (!href.startsWith("/")) return href;
  const hashIndex = href.indexOf("#");
  const path = hashIndex === -1 ? href : href.slice(0, hashIndex) || "/";
  const hash = hashIndex === -1 ? "" : href.slice(hashIndex);
  return `${localePath(locale, path)}${hash}`;
}

/** Removes a locale prefix: "/ru/work/x" → "/work/x", "/en" → "/". */
export function stripLocale(pathname: string): string {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  for (const locale of locales) {
    if (normalized === `/${locale}`) return "/";
    if (normalized.startsWith(`/${locale}/`)) return normalized.slice(locale.length + 1);
  }
  return normalized;
}

export function localeFromPathname(pathname: string): Locale {
  const first = pathname.split("/")[1];
  return isLocale(first) ? first : defaultLocale;
}

/** Canonical + hreflang alternates for a locale-independent path. */
export function alternatesFor(locale: Locale, path: string) {
  return {
    canonical: basePath + localePath(locale, path),
    languages: {
      en: basePath + localePath("en", path),
      ru: basePath + localePath("ru", path),
      "x-default": basePath + localePath(defaultLocale, path),
    },
  };
}

export const ogLocale: Record<Locale, string> = { en: "en_US", ru: "ru_RU" };
