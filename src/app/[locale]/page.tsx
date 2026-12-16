import { notFound } from "next/navigation";
import { Hero } from "@/components/hero/Hero";
import { About } from "@/components/sections/About";
import {
  BlueprintSection,
  ContactSection,
  ProcessSection,
  ServicesSection,
  StackSection,
} from "@/components/sections/HomeSections";
import { Manifesto } from "@/components/sections/Manifesto";
import { Work } from "@/components/sections/Work";
import { JsonLd } from "@/components/ui/Static";
import { getDictionary, profile } from "@/content";
import { techNodes } from "@/content/stack";
import { isLocale, localePath } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";

type PageParams = { params: Promise<{ locale: string }> };

export default async function HomePage({ params }: PageParams) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const url = `${siteUrl}${localePath(locale, "/")}`;
  const sameAs = profile.links.map((link) => link.href).filter((href) => new URL(href).pathname.length > 1);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Person",
              "@id": `${siteUrl}/#person`,
              name: profile.name,
              jobTitle: t.meta.role,
              description: t.meta.description,
              url,
              email: `mailto:${profile.email}`,
              knowsLanguage: ["en", "ru"],
              knowsAbout: techNodes.map((node) => node.label),
              ...(sameAs.length ? { sameAs } : {}),
            },
            {
              "@type": "WebSite",
              "@id": `${siteUrl}/#website`,
              url,
              name: profile.name,
              inLanguage: locale,
              publisher: { "@id": `${siteUrl}/#person` },
            },
          ],
        }}
      />
      <Hero locale={locale} t={t} />
      <Manifesto text={t.manifesto} />
      <Work locale={locale} t={t} />
      <About locale={locale} t={t} />
      <ServicesSection locale={locale} t={t} />
      <StackSection t={t} />
      <ProcessSection t={t} />
      <BlueprintSection locale={locale} t={t} />
      <ContactSection locale={locale} t={t} />
    </>
  );
}
