import { getDictionary, isProjectSlug, profile, projectSlugs } from "@/content";
import { defaultLocale, isLocale, locales } from "@/lib/i18n";
import { ogSize, renderOgImage } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Case study preview";

export function generateStaticParams() {
  return locales.flatMap((locale) => projectSlugs.map((slug) => ({ locale, slug })));
}

export default async function Image({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: value, slug } = await params;
  const locale = isLocale(value) ? value : defaultLocale;
  const t = getDictionary(locale);
  const copy = isProjectSlug(slug) ? t.projects[slug] : null;
  return renderOgImage({
    kicker: copy?.category ?? t.work.title,
    title: copy?.title ?? t.meta.ogHeadline,
    footer: `${profile.name} — ${t.meta.role}`,
  });
}
