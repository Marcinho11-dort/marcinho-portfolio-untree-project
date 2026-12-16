import type { Dictionary } from "@/content";
import { chapterKeys } from "@/content/caseStudy";
import { projects } from "@/content/projects";
import type { ProjectMeta } from "@/content/types";
import { TransitionLink } from "@/components/navigation/TransitionLink";
import { SectionIntro, Unveil } from "@/components/ui/Reveal";
import { ProjectArt } from "@/components/work/ProjectArt";
import { ProjectLinks, StatusBadge, TitleBlock } from "@/components/work/ProjectBits";
import { ProjectCover } from "@/components/work/ProjectCover";
import { localePath, type Locale } from "@/lib/i18n";
import { cn, pad2 } from "@/lib/utils";

type WorkT = Pick<Dictionary, "work" | "projects" | "common" | "caseStudy" | "nav">;

/** Alternating asymmetric placements for cover and text (featured entry first). */
const LAYOUTS = [
  { cover: "col-span-4 md:col-span-12", text: "col-span-4 md:col-span-12" },
  { cover: "col-span-4 md:col-span-8", text: "col-span-4 md:col-span-4 md:self-end" },
  {
    cover: "col-span-4 md:col-span-8 md:col-start-5 md:row-start-1",
    text: "col-span-4 md:col-span-4 md:col-start-1 md:row-start-1 md:self-start md:pt-[12%]",
  },
  { cover: "col-span-4 md:col-span-7 md:col-start-2", text: "col-span-4 md:col-span-4 md:col-start-9 md:self-center" },
];

function layoutFor(index: number) {
  return index < LAYOUTS.length ? LAYOUTS[index] : LAYOUTS[1 + ((index - 1) % (LAYOUTS.length - 1))];
}

function ProjectEntry({
  project,
  index,
  total,
  locale,
  t,
}: {
  project: ProjectMeta;
  index: number;
  total: number;
  locale: Locale;
  t: WorkT;
}) {
  const copy = t.projects[project.slug];
  const href = localePath(locale, `/work/${project.slug}`);
  const layout = layoutFor(index);
  const featured = project.featured && index === 0;

  const details = (
    <div className="flex flex-col gap-4">
      <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-paper-faint">
        <span>{copy.category}</span>
        <StatusBadge status={project.status} t={t.common} />
      </p>
      <h3 className={cn("font-display font-light text-paper", featured ? "text-display" : "text-title")}>
        <TransitionLink href={href} className="transition-colors duration-300 hover:text-marker">
          {copy.title}
        </TransitionLink>
      </h3>
      <p className="max-w-[46ch] text-paper-dim">{copy.summary}</p>
      <ul aria-label={t.work.stack} className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-micro text-paper-faint">
        {project.stack.map((tech) => (
          <li key={tech}>{tech}</li>
        ))}
      </ul>
      <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
        <TransitionLink href={href} className="link-line text-paper">
          {t.work.openCase}
        </TransitionLink>
        <ProjectLinks project={project} locale={locale} t={{ ...t.work, opensInNewTab: t.common.opensInNewTab }} />
      </div>
    </div>
  );

  return (
    <li className="layout-grid gap-y-8">
      <Unveil className={layout.cover}>
        <ProjectCover
          href={href}
          label={`${t.work.openCase}: ${copy.title}`}
          cursorLabel={t.work.openCaseCursor}
          className={featured ? "md:aspect-[21/10]" : undefined}
          titleBlock={<TitleBlock number={index + 1} total={total} year={project.year} t={t.work} />}
        >
          <ProjectArt kind={project.art} />
        </ProjectCover>
      </Unveil>

      {featured ? (
        <div className={cn(layout.text, "layout-grid gap-y-10")}>
          <div className="col-span-4 md:col-span-6">
            <p className="mb-3 text-sm text-marker">{t.work.featured}</p>
            {details}
          </div>
          <nav aria-label={t.work.chaptersLabel} className="col-span-4 md:col-span-5 md:col-start-8 md:pt-9">
            <p className="mb-4 text-sm text-paper-faint">{t.work.chaptersLabel}</p>
            <ol className="grid grid-cols-1 gap-x-8 gap-y-2.5 text-sm xs:grid-cols-2">
              {chapterKeys.map((key, chapterIndex) => (
                <li key={key}>
                  <TransitionLink
                    href={`${href}#${key}`}
                    className="flex items-baseline gap-3 text-paper-dim transition-colors hover:text-paper"
                  >
                    <span className="font-mono text-micro text-paper-faint">{pad2(chapterIndex + 1)}</span>
                    {t.caseStudy.chapters[key]}
                  </TransitionLink>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      ) : (
        <div className={layout.text}>{details}</div>
      )}
    </li>
  );
}

export function Work({ locale, t }: { locale: Locale; t: WorkT }) {
  return (
    <section id="work" aria-labelledby="work-title" className="section-y">
      <div className="shell">
        <SectionIntro id="work-title" label={t.nav.work} heading={t.work.title} intro={t.work.intro} />
        <ol className="flex flex-col gap-[clamp(5rem,12vw,11rem)]">
          {projects.map((project, index) => (
            <ProjectEntry
              key={project.slug}
              project={project}
              index={index}
              total={projects.length}
              locale={locale}
              t={t}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
