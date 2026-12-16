import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReadingProgress } from "@/components/case/CaseClient";
import { CaseHeader, FeaturedCase, NextProject, StandardCase } from "@/components/case/CaseLayout";
import { JsonLd } from "@/components/ui/Static";
import { getDictionary, getNextProject, getProject, isProjectSlug, profile, projects, projectSlugs } from "@/content";
import { readBlueprintExcerpt } from "@/lib/excerpt";
import { alternatesFor, isLocale, localePath, locales, ogLocale } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => projectSlugs.map((slug) => ({ locale, slug })));
}

type PageParams = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !isProjectSlug(slug)) return {};
  const t = getDictionary(locale);
  const copy = t.projects[slug];
  const project = getProject(slug);
  const path = `/work/${slug}`;
  const title = `${copy.title} — ${profile.name}`;
  return {
    title: copy.title,
    description: copy.summary,
    alternates: alternatesFor(locale, path),
    openGraph: {
      type: "article",
      siteName: profile.name,
      title,
      description: copy.summary,
      url: localePath(locale, path),
      locale: ogLocale[locale],
    },
    twitter: { card: "summary_large_image", title, description: copy.summary },
    // Placeholder entries stay out of search results until they're replaced.
    robots: project.status === "sample" ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export default async function CaseStudyPage({ params }: PageParams) {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !isProjectSlug(slug)) notFound();
  const t = getDictionary(locale);
  const project = getProject(slug);
  const copy = t.projects[slug];
  const index = projects.findIndex((item) => item.slug === slug);
  const excerpt = project.featured ? await readBlueprintExcerpt() : null;

  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: copy.title,
          headline: copy.title,
          description: copy.summary,
          genre: copy.category,
          url: `${siteUrl}${localePath(locale, `/work/${slug}`)}`,
          inLanguage: locale,
          keywords: project.stack.join(", "),
          ...(/^\d{4}$/.test(project.year) ? { dateCreated: project.year } : {}),
          author: { "@type": "Person", "@id": `${siteUrl}/#person`, name: profile.name },
        }}
      />
      {project.featured ? <ReadingProgress /> : null}
      <CaseHeader project={project} index={index} total={projects.length} locale={locale} t={t} />
      {project.featured ? <FeaturedCase locale={locale} t={t} excerpt={excerpt} /> : <StandardCase project={project} t={t} />}
      <NextProject project={getNextProject(slug)} locale={locale} t={t} />
    </article>
  );
}
