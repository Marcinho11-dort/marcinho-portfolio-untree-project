import { ArrowUpRight } from "lucide-react";
import type { Dictionary } from "@/content";
import type { ProjectMeta } from "@/content/types";
import { TransitionLink } from "@/components/navigation/TransitionLink";
import { localizeHref, type Locale } from "@/lib/i18n";
import { cn, isExternal, pad2 } from "@/lib/utils";

export function StatusBadge({
  status,
  t,
  className,
}: {
  status: ProjectMeta["status"];
  t: Pick<Dictionary["common"], "live" | "sample" | "sampleHint">;
  className?: string;
}) {
  if (status === "live") {
    return (
      <span className={cn("inline-flex items-center gap-1.5 text-paper", className)}>
        <span aria-hidden="true" className="size-1.5 rounded-full bg-marker" />
        {t.live}
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center border border-line-strong px-2 py-0.5 text-micro text-paper-dim", className)} title={t.sampleHint}>
      {t.sample}
      <span className="sr-only">: {t.sampleHint}</span>
    </span>
  );
}

/** Only renders links that exist. Internal links (e.g. "/#blueprint") stay in the site. */
export function ProjectLinks({
  project,
  locale,
  t,
  className,
}: {
  project: ProjectMeta;
  locale: Locale;
  t: Pick<Dictionary["work"], "visitLive" | "tryLive" | "viewSource" | "linksPending"> & { opensInNewTab: string };
  className?: string;
}) {
  const { live, repo } = project.links;
  const external = "inline-flex items-center gap-1 text-paper-dim transition-colors hover:text-paper";
  if (!live && !repo) {
    return project.status === "sample" ? <p className={cn("text-sm text-paper-faint", className)}>{t.linksPending}</p> : null;
  }
  return (
    <ul className={cn("flex flex-wrap items-center gap-x-6 gap-y-2 text-sm", className)}>
      {live ? (
        <li>
          {isExternal(live) ? (
            <a href={live} target="_blank" rel="noreferrer" className={external}>
              {t.visitLive}
              <ArrowUpRight aria-hidden className="size-3.5" />
              <span className="sr-only">({t.opensInNewTab})</span>
            </a>
          ) : (
            <TransitionLink href={localizeHref(locale, live)} className="text-paper-dim transition-colors hover:text-paper">
              {t.tryLive}
            </TransitionLink>
          )}
        </li>
      ) : null}
      {repo ? (
        <li>
          <a href={repo} target="_blank" rel="noreferrer" className={external}>
            {t.viewSource}
            <ArrowUpRight aria-hidden className="size-3.5" />
            <span className="sr-only">({t.opensInNewTab})</span>
          </a>
        </li>
      ) : null}
    </ul>
  );
}

/** Drawing-sheet title block used as the custom project numbering on covers. */
export function TitleBlock({
  number,
  total,
  year,
  t,
}: {
  number: number;
  total: number;
  year: string;
  t: Pick<Dictionary["work"], "sheet" | "year">;
}) {
  return (
    <span className="absolute bottom-0 right-0 grid grid-cols-[auto_auto] gap-x-5 gap-y-0.5 border-l border-t border-line-strong bg-ink/90 px-4 py-3 font-mono text-micro text-paper-faint">
      <span>{t.sheet}</span>
      <span className="text-right text-paper">
        {pad2(number)} / {pad2(total)}
      </span>
      <span>{t.year}</span>
      <span className="text-right text-paper">{year}</span>
    </span>
  );
}
