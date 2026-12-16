import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { localePath } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const entry = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${siteUrl}${localePath("en", path)}`,
    lastModified,
    changeFrequency: "monthly",
    priority,
    alternates: {
      languages: {
        en: `${siteUrl}${localePath("en", path)}`,
        ru: `${siteUrl}${localePath("ru", path)}`,
      },
    },
  });

  // Sample (placeholder) projects are excluded until they're replaced with real work.
  const caseStudies = projects.filter((project) => project.status === "live").map((project) => entry(`/work/${project.slug}`, 0.8));

  return [entry("/", 1), ...caseStudies].flatMap((item) => [
    item,
    { ...item, url: item.alternates?.languages?.ru ?? item.url },
  ]);
}
