import { getDictionary, profile } from "@/content";
import { defaultLocale, isLocale, locales } from "@/lib/i18n";
import { ogSize, renderOgImage } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Creative & full-stack developer portfolio";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: value } = await params;
  const locale = isLocale(value) ? value : defaultLocale;
  const t = getDictionary(locale);
  return renderOgImage({
    kicker: `${profile.name} — ${t.meta.role}`,
    title: t.meta.ogHeadline,
    footer: t.availability[profile.availability],
  });
}
