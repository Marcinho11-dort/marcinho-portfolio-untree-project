import type { ProjectMeta, ProjectSlug } from "./types";

/**
 * Project list, in display order. Text for each project lives in the locale
 * dictionaries (`locales/en.ts`, `locales/ru.ts`) under `projects[slug]`.
 *
 * Rules for this file:
 * - Never invent clients, results or numbers.
 * - Mark placeholder work as `status: "sample"` until it is replaced.
 * - Only add links that really exist.
 */
export const projects: ProjectMeta[] = [
  {
    slug: "project-blueprint",
    year: "2026",
    status: "live",
    featured: true,
    stack: ["React", "TypeScript", "Next.js", "Motion"],
    links: { live: "/#blueprint" },
    art: "blueprint",
  },
  {
    slug: "portfolio-system",
    year: "2026",
    status: "live",
    stack: ["Next.js", "TypeScript", "React", "Tailwind CSS", "Node.js"],
    // Add `repo: "https://github.com/you/your-portfolio"` once the code is public.
    links: {},
    art: "portfolio",
  },
  {
    slug: "orbit-analytics",
    year: "—",
    status: "sample",
    stack: ["React", "TypeScript", "Node.js", "REST API"],
    links: {},
    art: "dashboard",
  },
  {
    slug: "atelier-store",
    year: "—",
    status: "sample",
    stack: ["Next.js", "TypeScript", "APIs"],
    links: {},
    art: "storefront",
  },
];

export const projectSlugs = projects.map((project) => project.slug);

export function isProjectSlug(value: string): value is ProjectSlug {
  return (projectSlugs as string[]).includes(value);
}

export function getProject(slug: ProjectSlug): ProjectMeta {
  const project = projects.find((item) => item.slug === slug);
  if (!project) throw new Error(`Unknown project: ${slug}`);
  return project;
}

export function getNextProject(slug: ProjectSlug): ProjectMeta {
  const index = projects.findIndex((item) => item.slug === slug);
  return projects[(index + 1) % projects.length];
}

/** Screenshots for the featured case study: real captures of the live tool, per language. */
export const blueprintScreens = ["step-type", "step-features", "brief"] as const;
export const screenSize = { width: 1600, height: 1000 } as const;

export function screenSrc(locale: string, name: (typeof blueprintScreens)[number]): string {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/work/project-blueprint/${locale}/${name}.webp`;
}
