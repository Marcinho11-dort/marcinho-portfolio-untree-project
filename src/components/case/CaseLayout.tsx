import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import type { Dictionary } from "@/content";
import { archEdges, archGroups, archNodes, chapterKeys } from "@/content/caseStudy";
import { blueprintScreens, screenSize, screenSrc } from "@/content/projects";
import type { ProjectMeta } from "@/content/types";
import { NodeGraph } from "@/components/graph/NodeGraph";
import { TransitionLink } from "@/components/navigation/TransitionLink";
import { CopyButton } from "@/components/ui/Bits";
import { ButtonLink } from "@/components/ui/Button";
import { RevealText, Unveil } from "@/components/ui/Reveal";
import { ProjectArt } from "@/components/work/ProjectArt";
import { ProjectLinks, StatusBadge } from "@/components/work/ProjectBits";
import { highlight, type TokenType } from "@/lib/highlight";
import { localePath, type Locale } from "@/lib/i18n";
import { pad2 } from "@/lib/utils";
import { ChapterNav, ScreensGallery } from "./CaseClient";

type CaseT = Pick<Dictionary, "caseStudy" | "work" | "projects" | "common" | "featuredCase">;

export function CaseHeader({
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
  t: CaseT;
}) {
  const copy = t.projects[project.slug];
  const lead = project.featured ? t.featuredCase.lead : copy.summary;

  return (
    <header className="shell pt-[calc(var(--header-h)+clamp(2rem,6vw,5rem))]">
      <TransitionLink
        href={`${localePath(locale, "/")}#work`}
        className="inline-flex items-center gap-2 text-sm text-paper-dim transition-colors hover:text-paper"
      >
        <ArrowLeft aria-hidden className="size-4" />
        {t.caseStudy.back}
      </TransitionLink>

      <div className="layout-grid mt-12 gap-y-6">
        <p className="col-span-4 flex flex-col gap-1.5 pt-[0.7em] text-sm text-paper-faint md:col-span-3">
          <span className="font-mono text-micro">
            {t.work.sheet} {pad2(index + 1)} / {pad2(total)}
          </span>
          <span>{copy.category}</span>
        </p>
        <RevealText as="h1" text={copy.title} className="col-span-4 font-display text-display font-light text-paper md:col-span-9" />
        <p className="col-span-4 max-w-[46ch] text-lead text-paper-dim md:col-span-7 md:col-start-4">{lead}</p>
      </div>

      <dl className="layout-grid mt-14 gap-y-6 border-t border-line pt-6 text-sm">
        <div className="col-span-4 md:col-span-3">
          <dt className="text-paper-faint">{t.caseStudy.role}</dt>
          <dd className="mt-1 text-paper">{copy.role}</dd>
        </div>
        <div className="col-span-2 md:col-span-2">
          <dt className="text-paper-faint">{t.caseStudy.year}</dt>
          <dd className="mt-1 font-mono text-paper">{project.year}</dd>
        </div>
        <div className="col-span-2 md:col-span-3">
          <dt className="text-paper-faint">{t.caseStudy.stack}</dt>
          <dd className="mt-1">
            <ul className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-micro text-paper">
              {project.stack.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
          </dd>
        </div>
        <div className="col-span-4 md:col-span-4">
          <dt className="text-paper-faint">{t.caseStudy.status}</dt>
          <dd className="mt-1 flex flex-col items-start gap-2">
            <StatusBadge status={project.status} t={t.common} />
            <ProjectLinks project={project} locale={locale} t={{ ...t.work, opensInNewTab: t.common.opensInNewTab }} />
          </dd>
        </div>
      </dl>

      <Unveil className="mt-12">
        <div className="relative aspect-[16/10] overflow-hidden border border-line bg-ink-raised md:aspect-[21/9]">
          <ProjectArt kind={project.art} />
        </div>
      </Unveil>
    </header>
  );
}

export function StandardCase({ project, t }: { project: ProjectMeta; t: CaseT }) {
  const copy = t.projects[project.slug];
  const blocks = [
    { id: "challenge", label: t.caseStudy.challenge, text: copy.challenge },
    { id: "solution", label: t.caseStudy.solution, text: copy.solution },
    { id: "outcome", label: t.caseStudy.outcome, text: copy.outcome },
  ];
  return (
    <div className="shell section-y">
      {project.status === "sample" ? (
        <p role="note" className="mb-14 max-w-3xl border-l-2 border-marker bg-ink-raised px-5 py-4 text-paper">
          {t.caseStudy.sampleBanner}
        </p>
      ) : null}
      {blocks.map((block, index) => (
        <section key={block.id} aria-labelledby={`${block.id}-title`} className="layout-grid gap-y-4 border-t border-line py-12 md:py-16">
          <h2 id={`${block.id}-title`} className="col-span-4 flex items-baseline gap-3 font-sans text-sm text-paper-faint md:col-span-3">
            <span className="font-mono text-micro">{pad2(index + 1)}</span>
            {block.label}
          </h2>
          <p className="col-span-4 max-w-[40ch] font-display text-subtitle font-light leading-[1.42] tracking-[-0.02em] text-paper md:col-span-8 md:col-start-5">
            {block.text}
          </p>
        </section>
      ))}
    </div>
  );
}

function Chapter({ id, number, title, children }: { id: string; number: number; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-line pb-20 pt-10 first:border-t-0 first:pt-0 md:pb-28">
      <h2 id={`${id}-title`} className="mb-8 flex items-baseline gap-4 font-display text-title font-light text-paper">
        <span className="font-mono text-sm text-paper-faint">{pad2(number)}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

const TOKEN_CLASS: Record<TokenType, string> = {
  plain: "",
  comment: "text-paper-faint italic",
  string: "text-sand",
  keyword: "text-marker",
  type: "text-steel",
  number: "text-sage",
};

function CodeBlock({ code, caption, t }: { code: string; caption: string; t: CaseT }) {
  const tokens = highlight(code);
  return (
    <figure className="mt-8 min-w-0 border border-line-strong bg-ink-raised">
      <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-2.5">
        <figcaption className="truncate font-mono text-micro text-paper-faint">{caption}</figcaption>
        <CopyButton
          text={code}
          label={t.caseStudy.copyCode}
          copiedLabel={t.caseStudy.codeCopied}
          failedLabel={t.common.copyFailed}
          className="shrink-0 px-3 py-1.5 text-micro"
        />
      </div>
      <pre tabIndex={0} className="max-h-[34rem] overflow-auto p-5 font-mono text-[0.78rem] leading-relaxed text-paper-dim [font-variant-ligatures:none]">
        <code>
          {tokens.map((token, index) =>
            token.type === "plain" ? (
              token.text
            ) : (
              <span key={index} className={TOKEN_CLASS[token.type]}>
                {token.text}
              </span>
            ),
          )}
        </code>
      </pre>
    </figure>
  );
}

export function FeaturedCase({ locale, t, excerpt }: { locale: Locale; t: CaseT; excerpt: string | null }) {
  const fc = t.featuredCase;
  const chapters = chapterKeys.map((key) => ({ id: key, label: t.caseStudy.chapters[key] }));
  const n = (key: (typeof chapterKeys)[number]) => chapterKeys.indexOf(key) + 1;

  return (
    <div className="shell section-y">
      <div className="layout-grid">
        <aside className="hidden lg:col-span-3 lg:block">
          <ChapterNav chapters={chapters} label={t.caseStudy.contents} />
        </aside>

        <div className="col-span-4 min-w-0 md:col-span-12 lg:col-span-8 lg:col-start-5">
          <Chapter id="overview" number={n("overview")} title={t.caseStudy.chapters.overview}>
            <p className="max-w-[52ch] text-lead text-paper">{fc.overview}</p>
          </Chapter>

          <Chapter id="problem" number={n("problem")} title={t.caseStudy.chapters.problem}>
            <p className="max-w-[40ch] font-display text-subtitle font-light leading-[1.45] tracking-[-0.02em] text-paper">
              {fc.problem}
            </p>
          </Chapter>

          <Chapter id="research" number={n("research")} title={t.caseStudy.chapters.research}>
            <p className="max-w-[52ch] text-lead text-paper-dim">{fc.research.text}</p>
            <ol className="mt-8 divide-y divide-line border-y border-line">
              {fc.research.points.map((point, index) => (
                <li key={point} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 py-5">
                  <span className="pt-1 font-mono text-micro text-paper-faint">{pad2(index + 1)}</span>
                  <span className="text-paper">{point}</span>
                </li>
              ))}
            </ol>
            <blockquote className="mt-10 max-w-[40ch] border-l-2 border-marker pl-6 font-display text-subtitle font-light leading-[1.4] text-paper">
              {fc.research.note}
            </blockquote>
          </Chapter>

          <Chapter id="decisions" number={n("decisions")} title={t.caseStudy.chapters.decisions}>
            <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2">
              {fc.decisions.map((decision, index) => (
                <div key={decision.title}>
                  <p className="font-mono text-micro text-marker">{pad2(index + 1)}</p>
                  <h3 className="mt-3 font-display text-subtitle font-light tracking-[-0.02em] text-paper">{decision.title}</h3>
                  <p className="mt-3 text-paper-dim">{decision.text}</p>
                </div>
              ))}
            </div>
          </Chapter>

          <Chapter id="architecture" number={n("architecture")} title={t.caseStudy.chapters.architecture}>
            <p className="mb-12 max-w-[52ch] text-lead text-paper-dim">{fc.architecture.intro}</p>
            <NodeGraph
              layout="stacked"
              groups={archGroups.map((id) => ({ id, label: fc.architecture.groups[id] }))}
              nodes={archNodes.map((node) => ({ ...node, ...fc.architecture.nodes[node.id] }))}
              edges={archEdges}
              initial="reducer"
              labels={{ graph: t.caseStudy.chapters.architecture, connects: fc.architecture.connects, hint: fc.architecture.hint }}
            />
          </Chapter>

          <Chapter id="implementation" number={n("implementation")} title={t.caseStudy.chapters.implementation}>
            <p className="max-w-[52ch] text-lead text-paper-dim">{fc.implementation.intro}</p>
            {excerpt ? <CodeBlock code={excerpt} caption={fc.implementation.caption} t={t} /> : null}
          </Chapter>

          <Chapter id="screens" number={n("screens")} title={t.caseStudy.chapters.screens}>
            <p className="max-w-[52ch] text-lead text-paper-dim">{fc.screens.intro}</p>
            <ScreensGallery
              items={blueprintScreens.map((name, index) => ({
                src: screenSrc(locale, name),
                ...screenSize,
                caption: fc.screens.captions[index] ?? "",
              }))}
              labels={{ region: t.caseStudy.screensLabel, prev: t.caseStudy.prevScreen, next: t.caseStudy.nextScreen }}
            />
          </Chapter>

          <Chapter id="results" number={n("results")} title={t.caseStudy.chapters.results}>
            <p className="max-w-[52ch] text-lead text-paper-dim">{fc.results.intro}</p>
            <ul className="mt-8 divide-y divide-line border-y border-line">
              {fc.results.points.map((point) => (
                <li key={point} className="flex gap-4 py-5 text-paper">
                  <span aria-hidden="true" className="mt-[0.7em] h-px w-4 shrink-0 bg-marker" />
                  {point}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-paper-faint">{fc.results.note}</p>
            <div className="mt-10">
              <ButtonLink href={`${localePath(locale, "/")}#blueprint`}>{t.caseStudy.tryIt}</ButtonLink>
            </div>
          </Chapter>
        </div>
      </div>
    </div>
  );
}

export function NextProject({ project, locale, t }: { project: ProjectMeta; locale: Locale; t: CaseT }) {
  const copy = t.projects[project.slug];
  return (
    <TransitionLink
      href={localePath(locale, `/work/${project.slug}`)}
      data-cursor={t.work.openCaseCursor}
      className="group block border-t border-line"
    >
      <span className="shell flex flex-col gap-3 py-16 md:py-24">
        <span className="text-sm text-paper-faint">{t.caseStudy.next}</span>
        <span className="flex items-end justify-between gap-6">
          <span className="font-display text-display font-light text-paper transition-colors duration-300 group-hover:text-marker">
            {copy.title}
          </span>
          <ArrowRight aria-hidden className="mb-3 size-8 shrink-0 text-paper transition-transform duration-500 group-hover:translate-x-2 md:size-12" />
        </span>
        <span className="text-paper-dim">{copy.category}</span>
      </span>
    </TransitionLink>
  );
}
